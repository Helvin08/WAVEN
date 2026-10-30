import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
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

  // R2 Direct Upload triggers
  addLocalAudioFiles: (files: FileList | File[]) => Promise<Track[]>;
  addDirectAudioUrl: (url: string, title?: string, artist?: string) => Track;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(getInitialUser);
  const [isAdmin, setIsAdmin] = useState<boolean>(false); // Secure default: false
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

  // Playback state - Starts clean with null track (R2 Only)
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolumeState] = useState<number>(0.8);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isShuffle, setIsShuffle] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  
  const [queue, setQueue] = useState<Track[]>([]);
  const [queueIndex, setQueueIndex] = useState<number>(0);
  const [history, setHistory] = useState<Track[]>([]);
  
  const [favorites, setFavorites] = useState<string[]>(getStoredFavorites);
  const [customPlaylists, setCustomPlaylists] = useState<Playlist[]>(getStoredPlaylists);
  const [ambientColor, setAmbientColor] = useState<string>('#8ca9ff');
  
  const [isPlayerExpanded, setPlayerExpanded] = useState<boolean>(false);
  const [showQueueModal, setShowQueueModal] = useState<boolean>(false);
  const [selectedAlbumModal, setSelectedAlbumModal] = useState<any | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Fetch Firestore Catalog & Check Worker Status on Mount
  const refreshCatalog = async () => {
    setIsCatalogLoading(true);
    try {
      const tracks = await getCatalogTracks(isAdmin);
      const r2Tracks = tracks.filter(isValidR2Track).map(formatR2Track);
      setCatalogTracks(r2Tracks);

      const dynamicAlbums = generateAlbumsFromTracks(r2Tracks);
      setCatalogAlbums(dynamicAlbums);

      if (r2Tracks.length > 0) {
        // If no track is currently selected or playing, set the first published R2 track as current
        if (!currentTrack || !r2Tracks.some((t) => t.id === currentTrack.id)) {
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
      console.warn('WAVEN: Catalog load notice:', err);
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

    // 1. Initial Catalog Load
    refreshCatalog();

    // 2. Check Cloudflare Worker Health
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

  // Global HTML5 Audio Element Initialization
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.crossOrigin = 'anonymous';
    audioRef.current = audio;

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const onDurationChange = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    const onEnded = () => {
      handleTrackEnded();
    };

    const onError = (e: any) => {
      console.warn("WAVEN Audio Element error notice:", e);
      setIsPlaying(false);
      if (currentTrack) {
        setCatalogError(`Audio file for "${currentTrack.title}" is unavailable in Cloudflare R2 bucket "waven" (Key: ${currentTrack.audioKey || 'unspecified'}). Playback stopped.`);
      }
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('durationchange', onDurationChange);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('durationchange', onDurationChange);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      audio.pause();
      audio.src = '';
    };
  }, []);

  // Update Audio source when currentTrack changes
  useEffect(() => {
    if (!audioRef.current || !currentTrack) return;
    const audio = audioRef.current;

    // Strictly ensure audioUrl is an R2 stream URL
    const realAudioUrl = currentTrack.audioUrl || getR2AudioStreamUrl(currentTrack.audioKey || '');

    const playCurrentAudio = async () => {
      try {
        if (!realAudioUrl) {
          setIsPlaying(false);
          setCatalogError(`Audio source missing for "${currentTrack.title}". Please verify R2 object.`);
          return;
        }

        if (audio.src !== realAudioUrl) {
          audio.src = realAudioUrl;
          audio.load();
        }
        if (isPlaying) {
          await audio.play();
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.warn('Playback initiation prevented:', err);
          setIsPlaying(false);
        }
      }
    };

    playCurrentAudio();

    // Update ambient accent color
    if (currentTrack.accentColor) {
      setAmbientColor(currentTrack.accentColor);
    }
  }, [currentTrack]);

  // Sync play/pause state
  useEffect(() => {
    if (!audioRef.current) return;
    const audio = audioRef.current;

    if (isPlaying) {
      if (audio.paused && currentTrack) {
        audio.play().catch((err) => {
          if (err.name !== 'AbortError') {
            console.warn('Playback error:', err);
            setIsPlaying(false);
          }
        });
      }
    } else {
      if (!audio.paused) {
        audio.pause();
      }
    }
  }, [isPlaying]);

  // Volume & Mute sync
  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  // Playback Control Handlers
  const playTrack = (track: Track, newQueue?: Track[]) => {
    // Strictly verify track is from Cloudflare R2
    if (!isValidR2Track(track)) {
      setCatalogError(`Cannot play "${track.title}": Only tracks stored in Cloudflare R2 bucket "waven" can be played.`);
      setIsPlaying(false);
      return;
    }

    const formatted = formatR2Track(track);
    setCurrentTrack(formatted);
    setIsPlaying(true);
    setCatalogError(null);

    // Queue must also contain ONLY valid R2 tracks
    const rawQueue = newQueue && newQueue.length > 0 ? newQueue : queue;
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
    setIsPlaying((prev) => !prev);
  };

  const seek = (seconds: number) => {
    if (audioRef.current && !isNaN(seconds)) {
      audioRef.current.currentTime = seconds;
      setCurrentTime(seconds);
    }
  };

  const setVolume = (val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    setVolumeState(clamped);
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

  const playNext = () => {
    if (queue.length === 0) return;

    if (repeatMode === 'one' && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(console.error);
      return;
    }

    if (isShuffle) {
      const randomIndex = Math.floor(Math.random() * queue.length);
      setQueueIndex(randomIndex);
      setCurrentTrack(queue[randomIndex]);
      return;
    }

    const nextIndex = queueIndex + 1;
    if (nextIndex < queue.length) {
      setQueueIndex(nextIndex);
      setCurrentTrack(queue[nextIndex]);
    } else if (repeatMode === 'all') {
      setQueueIndex(0);
      setCurrentTrack(queue[0]);
    } else {
      setIsPlaying(false);
    }
  };

  const playPrevious = () => {
    if (currentTime > 3 && audioRef.current) {
      audioRef.current.currentTime = 0;
      return;
    }

    const prevIndex = queueIndex - 1;
    if (prevIndex >= 0) {
      setQueueIndex(prevIndex);
      setCurrentTrack(queue[prevIndex]);
    } else if (queue.length > 0) {
      setQueueIndex(queue.length - 1);
      setCurrentTrack(queue[queue.length - 1]);
    }
  };

  const handleTrackEnded = () => {
    if (repeatMode === 'one' && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(console.error);
    } else {
      playNext();
    }
  };

  const addToQueue = (track: Track) => {
    if (!isValidR2Track(track)) {
      setCatalogError(`Cannot queue "${track.title}": Only Cloudflare R2 tracks are permitted.`);
      return;
    }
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
      setQueueIndex((prev) => prev - 1);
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

  // Favorites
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

  // Playlists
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
    if (!isValidR2Track(track)) {
      setCatalogError('Only Cloudflare R2 tracks can be added to playlists.');
      return;
    }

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

  // User Authentication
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

  // Direct Audio / Local upload handler: redirected to Cloudflare R2 uploader modal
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

  const clearCatalogError = () => {
    setCatalogError(null);
  };

  return (
    <AudioContext.Provider
      value={{
        currentTrack,
        isPlaying,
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
