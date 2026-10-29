import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Track, Album, Playlist, RepeatMode, UserProfile } from '../types/music';
import { TRACKS, ALBUMS, PLAYLISTS } from '../data/mockMusic';
import { 
  getStoredFavorites, 
  saveStoredFavorites, 
  getStoredPlaylists, 
  saveStoredPlaylists,
  getInitialUser,
  logOutUser,
  signInWithGuestOrApple
} from '../services/firebase';
import { 
  getCatalogTracks, 
  generateAlbumsFromTracks 
} from '../services/firestoreTracks';
import { checkR2WorkerHealth } from '../services/r2';

const LOCAL_TRACKS_STORAGE_KEY = 'waven_user_local_tracks';

export const getStoredLocalTracks = (): Track[] => {
  try {
    const raw = localStorage.getItem(LOCAL_TRACKS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveStoredLocalTracks = (tracks: Track[]) => {
  try {
    localStorage.setItem(LOCAL_TRACKS_STORAGE_KEY, JSON.stringify(tracks));
  } catch (e) {
    console.error(e);
  }
};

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
  loginUser: (name?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshCatalog: () => Promise<void>;
  clearCatalogError: () => void;

  // Alternative Audio Source Handlers
  addLocalAudioFiles: (files: FileList | File[]) => Promise<Track[]>;
  addDirectAudioUrl: (url: string, title?: string, artist?: string) => Track;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(getInitialUser);
  const [isAdmin, setIsAdmin] = useState<boolean>(true); // Default to admin for full R2 access in local/dev
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);

  // Cloudflare R2 & Firestore Catalog State
  const [catalogTracks, setCatalogTracks] = useState<Track[]>([]);
  const [catalogAlbums, setCatalogAlbums] = useState<Album[]>([]);
  const [isCatalogLoading, setIsCatalogLoading] = useState<boolean>(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [workerConnected, setWorkerConnected] = useState<boolean>(false);

  // Playback state
  const [currentTrack, setCurrentTrack] = useState<Track | null>(TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(TRACKS[0].duration);
  const [volume, setVolumeState] = useState<number>(0.8);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isShuffle, setIsShuffle] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  
  const [queue, setQueue] = useState<Track[]>(TRACKS);
  const [queueIndex, setQueueIndex] = useState<number>(0);
  const [history, setHistory] = useState<Track[]>([]);
  
  const [favorites, setFavorites] = useState<string[]>(getStoredFavorites);
  const [customPlaylists, setCustomPlaylists] = useState<Playlist[]>(getStoredPlaylists);
  const [localTracks, setLocalTracks] = useState<Track[]>(getStoredLocalTracks);
  const [ambientColor, setAmbientColor] = useState<string>(TRACKS[0].accentColor || '#8ca9ff');
  
  const [isPlayerExpanded, setPlayerExpanded] = useState<boolean>(false);
  const [showQueueModal, setShowQueueModal] = useState<boolean>(false);
  const [selectedAlbumModal, setSelectedAlbumModal] = useState<any | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Fetch Firestore Catalog & Check Worker Status on Mount
  const refreshCatalog = async () => {
    setIsCatalogLoading(true);
    try {
      const tracks = await getCatalogTracks(isAdmin);
      setCatalogTracks(tracks);

      if (tracks.length > 0) {
        const dynamicAlbums = generateAlbumsFromTracks(tracks);
        setCatalogAlbums(dynamicAlbums);

        // If currently playing the mock initial track, transition to first R2 track
        if (currentTrack?.id === TRACKS[0].id) {
          setCurrentTrack(tracks[0]);
          setQueue(tracks);
          setDuration(tracks[0].duration);
          if (tracks[0].accentColor) {
            setAmbientColor(tracks[0].accentColor);
          }
        }
      } else {
        setCatalogAlbums(ALBUMS);
      }
    } catch (err: any) {
      console.warn('WAVEN: Catalog load notice:', err);
      setCatalogError(err.message || 'Unable to load Cloudflare R2 catalog.');
    } finally {
      setIsCatalogLoading(false);
    }
  };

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
      if (currentTrack?.source === 'r2') {
        setCatalogError(`Audio stream error for "${currentTrack.title}". Please verify the Cloudflare Worker URL and audio object in R2 bucket "waven".`);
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

    const playCurrentAudio = async () => {
      try {
        if (audio.src !== currentTrack.audioUrl) {
          audio.src = currentTrack.audioUrl;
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
      if (audio.paused) {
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
    setCurrentTrack(track);
    setIsPlaying(true);
    setCatalogError(null);

    if (newQueue && newQueue.length > 0) {
      setQueue(newQueue);
      const idx = newQueue.findIndex((t) => t.id === track.id);
      setQueueIndex(idx !== -1 ? idx : 0);
    } else {
      const idx = queue.findIndex((t) => t.id === track.id);
      if (idx !== -1) {
        setQueueIndex(idx);
      } else {
        const updated = [track, ...queue];
        setQueue(updated);
        setQueueIndex(0);
      }
    }

    setHistory((prev) => [track, ...prev.filter((t) => t.id !== track.id)].slice(0, 50));
  };

  const togglePlayPause = () => {
    if (!currentTrack && queue.length > 0) {
      playTrack(queue[0]);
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
    setQueue((prev) => [...prev, track]);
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
      source: 'waven',
    };

    const updated = [newPlaylist, ...customPlaylists];
    setCustomPlaylists(updated);
    saveStoredPlaylists(updated);
    return newPlaylist;
  };

  const addTrackToPlaylist = (playlistId: string, track: Track) => {
    setCustomPlaylists((prev) => {
      const updated = prev.map((pl) => {
        if (pl.id === playlistId) {
          const exists = pl.tracks.some((t) => t.id === track.id);
          return exists ? pl : { ...pl, tracks: [...pl.tracks, track] };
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
    await logOutUser();
    setUser(getInitialUser());
  };

  // Local Audio Files & Direct Streams
  const addLocalAudioFiles = async (files: FileList | File[]): Promise<Track[]> => {
    const fileArray = Array.from(files);
    const newTracks: Track[] = [];

    for (const file of fileArray) {
      const objectUrl = URL.createObjectURL(file);
      const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');

      const track: Track = {
        id: `local-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        title: cleanTitle,
        artist: 'Local Acoustic Master',
        album: 'Offline Device Library',
        artwork: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
        audioUrl: objectUrl,
        duration: 210,
        genre: 'Local Audio',
        spatialAudio: true,
        accentColor: '#00D2FF',
        source: 'local',
        fileName: file.name,
        fileSize: file.size,
      };

      newTracks.push(track);
    }

    const updated = [...newTracks, ...localTracks];
    setLocalTracks(updated);
    saveStoredLocalTracks(updated);

    if (newTracks.length > 0) {
      playTrack(newTracks[0], updated);
    }

    return newTracks;
  };

  const addDirectAudioUrl = (url: string, title?: string, artist?: string): Track => {
    const track: Track = {
      id: `direct-${Date.now()}`,
      title: title || 'Direct Stream Streamer',
      artist: artist || 'Custom Source',
      album: 'Network Audio Streams',
      artwork: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
      audioUrl: url,
      duration: 180,
      genre: 'Direct Stream',
      spatialAudio: true,
      accentColor: '#CC0FE0',
      source: 'direct',
    };

    const updated = [track, ...localTracks];
    setLocalTracks(updated);
    saveStoredLocalTracks(updated);
    playTrack(track, updated);

    return track;
  };

  const clearCatalogError = () => {
    setCatalogError(null);
  };

  const allPlaylists: Playlist[] = [...customPlaylists, ...PLAYLISTS];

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
        playlists: allPlaylists,
        localTracks,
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
