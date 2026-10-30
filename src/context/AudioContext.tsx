import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { Track, Album, Playlist, RepeatMode, UserProfile } from '../types/music';
import { 
  getStoredFavorites, 
  saveStoredFavorites, 
  getStoredPlaylists, 
  saveStoredPlaylists,
  getInitialUser,
  logOutUser,
  signInWithGuestOrApple,
  checkUserAdminStatus,
  subscribeToAuthState,
  signOutAdmin,
  AdminAuthCheckResult
} from '../services/firebase';
import { 
  getCatalogTracks, 
  generateAlbumsFromTracks,
  isValidR2Track,
  formatR2Track
} from '../services/firestoreTracks';
import { checkR2WorkerHealth, getR2AudioStreamUrl } from '../services/r2';

interface AudioContextType {
  currentTrack: Track | null;
  isPlaying: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  queue: Track[];
  queueIndex: number;
  history: Track[];
  favorites: string[];
  playlists: Playlist[];
  localTracks: Track[];
  user: UserProfile;
  ambientColor: string;
  isPlayerExpanded: boolean;
  showQueueModal: boolean;
  selectedAlbumModal: any | null;
  audioError: string | null;
  isScrubbing: boolean;

  // Cloudflare R2 & Firestore Catalog State
  catalogTracks: Track[];
  catalogAlbums: Album[];
  isCatalogLoading: boolean;
  catalogError: string | null;
  isAdmin: boolean;
  adminUser: any | null;
  adminCheckResult: AdminAuthCheckResult | null;
  isVerifyingAdmin: boolean;
  showAdminModal: boolean;
  workerConnected: boolean;

  // Actions
  playTrack: (track: Track, newQueue?: Track[]) => void;
  togglePlayPause: () => void;
  seek: (seconds: number) => void;
  setIsScrubbing: (scrubbing: boolean) => void;
  setVolume: (val: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  playNext: () => void;
  playPrevious: () => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  toggleFavorite: (trackId: string) => void;
  isFavorite: (trackId: string) => boolean;
  createPlaylist: (title: string, description?: string) => Playlist;
  addTrackToPlaylist: (playlistId: string, track: Track) => void;
  setPlayerExpanded: (expanded: boolean) => void;
  setShowQueueModal: (show: boolean) => void;
  setSelectedAlbumModal: (album: any | null) => void;
  setShowAdminModal: (show: boolean) => void;
  setIsAdmin: (admin: boolean) => void;
  recheckAdminStatus: () => Promise<void>;
  loginUser: (name?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshCatalog: () => Promise<void>;
  clearCatalogError: () => void;
  clearAudioError: () => void;

  // R2 Direct Upload triggers
  addLocalAudioFiles: (files: FileList | File[]) => Promise<Track[]>;
  addDirectAudioUrl: (url: string, title?: string, artist?: string) => Track;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(getInitialUser);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [adminUser, setAdminUser] = useState<any | null>(null);
  const [adminCheckResult, setAdminCheckResult] = useState<AdminAuthCheckResult | null>(null);
  const [isVerifyingAdmin, setIsVerifyingAdmin] = useState<boolean>(true);
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);

  // Cloudflare R2 & Firestore Catalog State
  const [catalogTracks, setCatalogTracks] = useState<Track[]>([]);
  const [catalogAlbums, setCatalogAlbums] = useState<Album[]>([]);
  const [isCatalogLoading, setIsCatalogLoading] = useState<boolean>(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [workerConnected, setWorkerConnected] = useState<boolean>(false);

  // Playback state
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolumeState] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('waven_volume');
      return saved ? parseFloat(saved) : 0.85;
    } catch {
      return 0.85;
    }
  });
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isShuffle, setIsShuffle] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [audioError, setAudioError] = useState<string | null>(null);
  const [isScrubbing, setIsScrubbing] = useState<boolean>(false);
  
  const [queue, setQueue] = useState<Track[]>([]);
  const [queueIndex, setQueueIndex] = useState<number>(0);
  const [history, setHistory] = useState<Track[]>([]);
  
  const [favorites, setFavorites] = useState<string[]>(getStoredFavorites);
  const [customPlaylists, setCustomPlaylists] = useState<Playlist[]>(getStoredPlaylists);
  const [ambientColor, setAmbientColor] = useState<string>('#8ca9ff');
  
  const [isPlayerExpanded, setPlayerExpanded] = useState<boolean>(false);
  const [showQueueModal, setShowQueueModal] = useState<boolean>(false);
  const [selectedAlbumModal, setSelectedAlbumModal] = useState<any | null>(null);

  // Single persistent HTML5 Audio Element Ref
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playRequestIdRef = useRef<number>(0);

  // Live state refs to guarantee event listeners always access current values without tearing down audio
  const currentTrackRef = useRef<Track | null>(null);
  currentTrackRef.current = currentTrack;

  const isPlayingRef = useRef<boolean>(false);
  isPlayingRef.current = isPlaying;

  const queueRef = useRef<Track[]>([]);
  queueRef.current = queue;

  const queueIndexRef = useRef<number>(0);
  queueIndexRef.current = queueIndex;

  const repeatModeRef = useRef<RepeatMode>('off');
  repeatModeRef.current = repeatMode;

  const isShuffleRef = useRef<boolean>(false);
  isShuffleRef.current = isShuffle;

  const isScrubbingRef = useRef<boolean>(false);
  isScrubbingRef.current = isScrubbing;

  // Track playback coordinator: loads source and coordinates play/pause safely without AbortError races
  const syncPlayback = useCallback(async (track: Track | null, shouldPlay: boolean) => {
    const audio = audioRef.current;
    if (!audio) return;

    const reqId = ++playRequestIdRef.current;

    if (!track) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      setIsPlaying(false);
      setIsBuffering(false);
      setCurrentTime(0);
      setDuration(0);
      return;
    }

    const streamUrl = track.audioUrl || getR2AudioStreamUrl(track.audioKey || '');
    if (!streamUrl) {
      setIsPlaying(false);
      setIsBuffering(false);
      setAudioError(`Audio stream URL missing for "${track.title}".`);
      return;
    }

    // Load new stream if source changed
    if (audio.src !== streamUrl) {
      setIsBuffering(true);
      audio.src = streamUrl;
      audio.load();
    }

    if (shouldPlay) {
      try {
        setIsBuffering(true);
        await audio.play();
        if (reqId === playRequestIdRef.current) {
          setIsBuffering(false);
          setIsPlaying(true);
          setAudioError(null);
        }
      } catch (err: any) {
        if (err.name === 'AbortError') {
          // Play request superseded by a newer request; safe to ignore
          return;
        }
        if (reqId === playRequestIdRef.current) {
          console.warn('[WAVEN Audio] Playback prevented:', err);
          setIsBuffering(false);
          setIsPlaying(false);
          setAudioError(err.message || 'Playback error.');
        }
      }
    } else {
      audio.pause();
      setIsPlaying(false);
      setIsBuffering(false);
    }
  }, []);

  // Update MediaSession API for lockscreen and keyboard media controls
  const updateMediaSession = useCallback((track: Track | null) => {
    if (!('mediaSession' in navigator) || !track) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist || 'WAVEN Producer',
        album: track.album || 'WAVEN Masterpieces',
        artwork: [
          { src: track.artwork || '', sizes: '512x512', type: 'image/jpeg' },
        ],
      });
    } catch (e) {
      // Ignore mediaSession metadata errors in unsupported environments
    }
  }, []);

  // Initialize Audio Element exactly once
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.crossOrigin = 'anonymous';
    try {
      audio.volume = isMuted ? 0 : volume;
    } catch {
      // Ignore on mobile
    }
    audioRef.current = audio;

    const onTimeUpdate = () => {
      if (!isScrubbingRef.current) {
        setCurrentTime(audio.currentTime);
      }
    };

    const onDurationChange = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      } else if (currentTrackRef.current?.duration) {
        setDuration(currentTrackRef.current.duration);
      }
    };

    const onWaiting = () => {
      setIsBuffering(true);
    };

    const onPlaying = () => {
      setIsBuffering(false);
      setIsPlaying(true);
      setAudioError(null);
    };

    const onCanPlay = () => {
      setIsBuffering(false);
    };

    const onEnded = () => {
      handleTrackEnded();
    };

    const onError = (e: any) => {
      console.warn('[WAVEN Audio] Element error event:', e);
      setIsBuffering(false);
      setIsPlaying(false);
      if (currentTrackRef.current) {
        setAudioError(`Audio stream failed for "${currentTrackRef.current.title}".`);
      }
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('durationchange', onDurationChange);
    audio.addEventListener('loadedmetadata', onDurationChange);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    // Register MediaSession action handlers
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.setActionHandler('play', () => togglePlayPause());
        navigator.mediaSession.setActionHandler('pause', () => togglePlayPause());
        navigator.mediaSession.setActionHandler('previoustrack', () => playPrevious());
        navigator.mediaSession.setActionHandler('nexttrack', () => playNext());
        navigator.mediaSession.setActionHandler('seekto', (details) => {
          if (details.seekTime != null) seek(details.seekTime);
        });
      } catch {
        // Ignore unsupported handlers
      }
    }

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('durationchange', onDurationChange);
      audio.removeEventListener('loadedmetadata', onDurationChange);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    };
  }, []);

  // Update volume on audio element
  useEffect(() => {
    if (!audioRef.current) return;
    try {
      audioRef.current.volume = isMuted ? 0 : volume;
    } catch {
      // Ignored on iOS where hardware controls volume
    }
  }, [volume, isMuted]);

  // Advance track (handles automatic end vs manual user click)
  const advanceTrack = (isAutoEnd: boolean) => {
    const q = queueRef.current;
    if (q.length === 0) return;

    if (isAutoEnd && repeatModeRef.current === 'one' && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(console.error);
      return;
    }

    if (isShuffleRef.current && q.length > 1) {
      let nextIdx = Math.floor(Math.random() * q.length);
      if (nextIdx === queueIndexRef.current) {
        nextIdx = (nextIdx + 1) % q.length;
      }
      setQueueIndex(nextIdx);
      const nextTrack = q[nextIdx];
      setCurrentTrack(nextTrack);
      syncPlayback(nextTrack, true);
      updateMediaSession(nextTrack);
      return;
    }

    const nextIdx = queueIndexRef.current + 1;
    if (nextIdx < q.length) {
      setQueueIndex(nextIdx);
      const nextTrack = q[nextIdx];
      setCurrentTrack(nextTrack);
      syncPlayback(nextTrack, true);
      updateMediaSession(nextTrack);
    } else if (repeatModeRef.current === 'all' && q.length > 0) {
      setQueueIndex(0);
      const nextTrack = q[0];
      setCurrentTrack(nextTrack);
      syncPlayback(nextTrack, true);
      updateMediaSession(nextTrack);
    } else {
      setIsPlaying(false);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    }
  };

  const handleTrackEnded = () => {
    advanceTrack(true);
  };

  // Next Track Logic (Manual User Trigger)
  const playNext = () => {
    advanceTrack(false);
  };

  // Previous Track Logic
  const playPrevious = () => {
    if (currentTime > 3 && audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }

    const q = queueRef.current;
    if (q.length === 0) return;

    const prevIdx = queueIndexRef.current - 1;
    if (prevIdx >= 0) {
      setQueueIndex(prevIdx);
      const prevTrack = q[prevIdx];
      setCurrentTrack(prevTrack);
      syncPlayback(prevTrack, true);
      updateMediaSession(prevTrack);
    } else if (q.length > 0) {
      const lastIdx = q.length - 1;
      setQueueIndex(lastIdx);
      const lastTrack = q[lastIdx];
      setCurrentTrack(lastTrack);
      syncPlayback(lastTrack, true);
      updateMediaSession(lastTrack);
    }
  };

  // Play a specific track
  const playTrack = (track: Track, newQueue?: Track[]) => {
    if (!isValidR2Track(track)) {
      setCatalogError(`Cannot play "${track.title}": Only Cloudflare R2 tracks are permitted.`);
      setIsPlaying(false);
      return;
    }

    const formatted = formatR2Track(track);
    setCurrentTrack(formatted);
    setAudioError(null);
    setCatalogError(null);

    const rawQueue = newQueue && newQueue.length > 0 ? newQueue : queueRef.current;
    const verifiedQueue = rawQueue.filter(isValidR2Track).map(formatR2Track);

    if (verifiedQueue.length > 0) {
      const exists = verifiedQueue.some((t) => t.id === formatted.id);
      const finalQueue = exists ? verifiedQueue : [formatted, ...verifiedQueue];
      setQueue(finalQueue);
      const idx = finalQueue.findIndex((t) => t.id === formatted.id);
      setQueueIndex(idx !== -1 ? idx : 0);
    } else {
      setQueue([formatted]);
      setQueueIndex(0);
    }

    setHistory((prev) => [formatted, ...prev.filter((t) => t.id !== formatted.id)].slice(0, 50));
    if (formatted.accentColor) {
      setAmbientColor(formatted.accentColor);
    }

    syncPlayback(formatted, true);
    updateMediaSession(formatted);
  };

  const togglePlayPause = () => {
    if (!currentTrack) {
      if (queue.length > 0) {
        playTrack(queue[0]);
      } else if (catalogTracks.length > 0) {
        playTrack(catalogTracks[0]);
      }
      return;
    }

    const nextState = !isPlaying;
    setIsPlaying(nextState);
    syncPlayback(currentTrack, nextState);
  };

  const seek = (seconds: number) => {
    if (audioRef.current && !isNaN(seconds) && isFinite(seconds)) {
      const bounded = Math.max(0, Math.min(duration || 0, seconds));
      audioRef.current.currentTime = bounded;
      setCurrentTime(bounded);
    }
  };

  const setVolume = (val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    setVolumeState(clamped);
    try {
      localStorage.setItem('waven_volume', clamped.toString());
    } catch {
      // Ignore
    }
    if (clamped > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    setIsMuted((prev) => !prev);
  };

  const toggleShuffle = () => {
    setIsShuffle((prev) => !prev);
  };

  const cycleRepeat = () => {
    const modes: RepeatMode[] = ['off', 'all', 'one'];
    const nextIdx = (modes.indexOf(repeatMode) + 1) % modes.length;
    setRepeatMode(modes[nextIdx]);
  };

  const addToQueue = (track: Track) => {
    if (!isValidR2Track(track)) return;
    const formatted = formatR2Track(track);
    setQueue((prev) => [...prev, formatted]);
  };

  const removeFromQueue = (index: number) => {
    setQueue((prev) => {
      const updated = [...prev];
      updated.splice(index, 1);
      return updated;
    });
    if (index < queueIndex) {
      setQueueIndex((prev) => Math.max(0, prev - 1));
    }
  };

  const clearQueue = () => {
    if (currentTrack) {
      setQueue([currentTrack]);
      setQueueIndex(0);
    } else {
      setQueue([]);
      setQueueIndex(0);
    }
  };

  const toggleFavorite = (trackId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(trackId)
        ? prev.filter((id) => id !== trackId)
        : [...prev, trackId];
      saveStoredFavorites(next);
      return next;
    });
  };

  const isFavorite = (trackId: string): boolean => {
    return favorites.includes(trackId);
  };

  const createPlaylist = (title: string, description: string = ''): Playlist => {
    const newPlaylist: Playlist = {
      id: `pl-${Date.now()}`,
      title,
      description,
      artwork: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
      tracks: [],
      createdBy: user.displayName,
      isCustom: true,
      accentColor: '#8ca9ff',
      source: 'r2',
    };

    const updated = [newPlaylist, ...customPlaylists];
    setCustomPlaylists(updated);
    saveStoredPlaylists(updated);
    return newPlaylist;
  };

  const addTrackToPlaylist = (playlistId: string, track: Track) => {
    if (!isValidR2Track(track)) return;
    const formatted = formatR2Track(track);
    setCustomPlaylists((prev) => {
      const updated = prev.map((pl) => {
        if (pl.id === playlistId) {
          const exists = pl.tracks.some((t) => t.id === formatted.id);
          return exists ? pl : { ...pl, tracks: [...pl.tracks, formatted] };
        }
        return pl;
      });
      saveStoredPlaylists(updated);
      return updated;
    });
  };

  // Fetch Firestore Catalog
  const refreshCatalog = async () => {
    setIsCatalogLoading(true);
    try {
      const tracks = await getCatalogTracks(isAdmin);
      const r2Tracks = tracks.filter(isValidR2Track).map(formatR2Track);
      setCatalogTracks(r2Tracks);

      const dynamicAlbums = generateAlbumsFromTracks(r2Tracks);
      setCatalogAlbums(dynamicAlbums);

      if (r2Tracks.length > 0) {
        if (!currentTrackRef.current || !r2Tracks.some((t) => t.id === currentTrackRef.current?.id)) {
          setCurrentTrack(r2Tracks[0]);
          setQueue(r2Tracks);
          setDuration(r2Tracks[0].duration || 0);
          if (r2Tracks[0].accentColor) {
            setAmbientColor(r2Tracks[0].accentColor);
          }
        }
      } else {
        setCurrentTrack(null);
        setQueue([]);
        setDuration(0);
      }
    } catch (err: any) {
      console.warn('[WAVEN Catalog] Load notice:', err);
      setCatalogError(err.message || 'Unable to load Cloudflare R2 catalog.');
    } finally {
      setIsCatalogLoading(false);
    }
  };

  // Firebase Auth State Listener & Server Admin Check
  const recheckAdminStatus = async () => {
    setIsVerifyingAdmin(true);
    try {
      if (adminUser) {
        const check = await checkUserAdminStatus(adminUser);
        setAdminCheckResult(check);
        setIsAdmin(check.isAdmin);
      } else {
        setIsAdmin(false);
        setAdminCheckResult(null);
      }
    } finally {
      setIsVerifyingAdmin(false);
    }
  };

  useEffect(() => {
    const unsubscribe = subscribeToAuthState(async (fbUser) => {
      setIsVerifyingAdmin(true);
      if (fbUser) {
        setAdminUser(fbUser);
        const check = await checkUserAdminStatus(fbUser);
        setAdminCheckResult(check);
        setIsAdmin(check.isAdmin);

        if (check.isAdmin) {
          setUser({
            uid: fbUser.uid,
            displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Administrator',
            email: fbUser.email || 'admin@waven.space',
            photoURL: fbUser.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
            isAnonymous: false,
          });
        }
      } else {
        setAdminUser(null);
        setAdminCheckResult(null);
        setIsAdmin(false);
      }
      setIsVerifyingAdmin(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let isCancelled = false;
    refreshCatalog();

    checkR2WorkerHealth()
      .then((status) => {
        if (!isCancelled) {
          setWorkerConnected(status.connected);
        }
      })
      .catch(() => {
        if (!isCancelled) setWorkerConnected(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [isAdmin]);

  const loginUser = async (name: string = "Helvetic Explorer") => {
    const newUser = await signInWithGuestOrApple(name);
    setUser(newUser);
  };

  const logout = async () => {
    await signOutAdmin();
    await logOutUser();
    setUser(getInitialUser());
    setIsAdmin(false);
    setAdminUser(null);
    setAdminCheckResult(null);
  };

  const addLocalAudioFiles = async (_files: FileList | File[]): Promise<Track[]> => {
    setShowAdminModal(true);
    setCatalogError('To stream music in WAVEN, please upload your audio files directly to Cloudflare R2 bucket "waven" using the manager modal.');
    return [];
  };

  const addDirectAudioUrl = (_url: string, _title?: string, _artist?: string): Track => {
    setShowAdminModal(true);
    setCatalogError('External and direct stream URLs are disabled. Please upload your audio files to Cloudflare R2 bucket "waven".');
    throw new Error('Direct URLs are disabled. Cloudflare R2 is the only music source.');
  };

  const clearCatalogError = () => setCatalogError(null);
  const clearAudioError = () => setAudioError(null);

  return (
    <AudioContext.Provider
      value={{
        currentTrack,
        isPlaying,
        isBuffering,
        currentTime,
        duration,
        volume,
        isMuted,
        isShuffle,
        repeatMode,
        queue,
        queueIndex,
        history,
        favorites,
        playlists: customPlaylists,
        localTracks: [],
        user,
        ambientColor,
        isPlayerExpanded,
        showQueueModal,
        selectedAlbumModal,
        audioError,
        isScrubbing,

        // R2 & Firestore Catalog State
        catalogTracks,
        catalogAlbums,
        isCatalogLoading,
        catalogError,
        isAdmin,
        adminUser,
        adminCheckResult,
        isVerifyingAdmin,
        showAdminModal,
        workerConnected,

        // Actions
        playTrack,
        togglePlayPause,
        seek,
        setIsScrubbing,
        setVolume,
        toggleMute,
        toggleShuffle,
        cycleRepeat,
        playNext,
        playPrevious,
        addToQueue,
        removeFromQueue,
        clearQueue,
        toggleFavorite,
        isFavorite,
        createPlaylist,
        addTrackToPlaylist,
        setPlayerExpanded,
        setShowQueueModal,
        setSelectedAlbumModal,
        setShowAdminModal,
        setIsAdmin,
        recheckAdminStatus,
        loginUser,
        logout,
        refreshCatalog,
        clearCatalogError,
        clearAudioError,
        addLocalAudioFiles,
        addDirectAudioUrl,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = (): AudioContextType => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
};
