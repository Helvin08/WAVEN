import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Track, Album, Playlist, RepeatMode, UserProfile } from '../types/music';
import { SpotifyUser, SpotifySyncData } from '../types/spotify';
import { TRACKS, ALBUMS, PLAYLISTS } from '../data/mockMusic';
import { 
  getStoredFavorites, 
  saveStoredFavorites, 
  getStoredPlaylists, 
  saveStoredPlaylists,
  getInitialUser,
  logOutUser,
  signInWithGuestOrApple,
  saveSpotifyAccountToFirestore,
  getSpotifyAccountFromFirestore
} from '../services/firebase';
import {
  initiateSpotifyLogin,
  exchangeSpotifyCode,
  getStoredSpotifyTokens,
  clearSpotifyTokens,
  fetchSpotifyUserProfile,
  getStoredSpotifyUserProfile,
  fetchSpotifySyncData,
  getStoredSpotifySyncData,
  convertSpotifyTrackToWaven,
  convertSpotifyAlbumToWaven,
  convertSpotifyPlaylistToWaven,
  getValidSpotifyToken,
  getSpotifyClientId,
  setSpotifyClientId,
} from '../services/spotify';
import { spotifyPlayerSdk } from '../services/spotifyPlayerSdk';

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
  user: UserProfile;
  ambientColor: string;
  isPlayerExpanded: boolean;
  showQueueModal: boolean;
  selectedAlbumModal: any | null;
  
  // Spotify Integration State
  spotifyUser: SpotifyUser | null;
  isSpotifyConnected: boolean;
  isSpotifySyncing: boolean;
  spotifySyncData: SpotifySyncData | null;
  spotifyError: string | null;
  spotifyPremium: boolean;
  spotifySdkReady: boolean;
  spotifyPlaylists: Playlist[];
  spotifyTracks: Track[];
  spotifyAlbums: Album[];
  spotifyClientId: string;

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
  loginUser: (name?: string) => Promise<void>;
  logout: () => Promise<void>;

  // Spotify Actions
  connectSpotify: () => Promise<void>;
  disconnectSpotify: () => void;
  syncSpotifyData: () => Promise<void>;
  openInSpotify: (uriOrUrl?: string) => void;
  clearSpotifyError: () => void;
  setSpotifyClientIdCustom: (id: string) => void;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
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
  const [user, setUser] = useState<UserProfile>(getInitialUser);
  const [ambientColor, setAmbientColor] = useState<string>(TRACKS[0].accentColor || '#8ca9ff');
  
  const [isPlayerExpanded, setPlayerExpanded] = useState<boolean>(false);
  const [showQueueModal, setShowQueueModal] = useState<boolean>(false);
  const [selectedAlbumModal, setSelectedAlbumModal] = useState<any | null>(null);

  // Spotify State
  const [spotifyUser, setSpotifyUser] = useState<SpotifyUser | null>(getStoredSpotifyUserProfile);
  const [isSpotifyConnected, setIsSpotifyConnected] = useState<boolean>(() => {
    const { accessToken } = getStoredSpotifyTokens();
    return !!accessToken;
  });
  const [isSpotifySyncing, setIsSpotifySyncing] = useState<boolean>(false);
  const [spotifySyncData, setSpotifySyncData] = useState<SpotifySyncData | null>(getStoredSpotifySyncData);
  const [spotifyError, setSpotifyError] = useState<string | null>(null);
  const [spotifyPremium, setSpotifyPremium] = useState<boolean>(() => {
    const profile = getStoredSpotifyUserProfile();
    return profile?.product === 'premium';
  });
  const [spotifySdkReady, setSpotifySdkReady] = useState<boolean>(false);
  const [spotifyClientIdVal, setSpotifyClientIdVal] = useState<string>(getSpotifyClientId);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize Native WAVEN Audio Element
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const onTimeUpdate = () => {
      // Only track if not currently playing from Spotify SDK
      if (currentTrack?.source !== 'spotify') {
        setCurrentTime(audio.currentTime);
      }
    };

    const onLoadedMetadata = () => {
      if (currentTrack?.source !== 'spotify' && !isNaN(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };

    const onEnded = () => {
      if (currentTrack?.source !== 'spotify') {
        handleTrackEnd();
      }
    };

    const onPlay = () => {
      if (currentTrack?.source !== 'spotify') {
        setIsPlaying(true);
      }
    };

    const onPause = () => {
      if (currentTrack?.source !== 'spotify') {
        setIsPlaying(false);
      }
    };

    const onError = (e: any) => {
      if (currentTrack?.source !== 'spotify') {
        console.warn("WAVEN Audio Element encountered playback buffer notice:", e);
      }
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
      audio.pause();
    };
  }, [currentTrack]);

  // Subscribe to Spotify Web Playback SDK
  useEffect(() => {
    const unsubStatus = spotifyPlayerSdk.subscribeStatus((status) => {
      setSpotifySdkReady(status.isReady);
      setSpotifyPremium(status.isPremium);
      if (status.error && !status.isReady) {
        setSpotifyError(status.error);
      }
    });

    const unsubState = spotifyPlayerSdk.subscribeState((state) => {
      if (currentTrack?.source === 'spotify') {
        setIsPlaying(state.isPlaying);
        setCurrentTime(state.position);
        if (state.duration > 0) {
          setDuration(state.duration);
        }
      }
    });

    return () => {
      unsubStatus();
      unsubState();
    };
  }, [currentTrack]);

  // Handle Spotify OAuth Callback (code & state in URL search params)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    const errorParam = params.get('error');

    if (errorParam) {
      setSpotifyError(`Spotify authorization cancelled or denied (${errorParam}).`);
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }

    if (code && state) {
      setIsSpotifySyncing(true);
      exchangeSpotifyCode(code, state)
        .then(async () => {
          setIsSpotifyConnected(true);
          const profile = await fetchSpotifyUserProfile();
          setSpotifyUser(profile);
          setSpotifyPremium(profile.product === 'premium');

          // Link with Firebase user profile if available
          if (user?.uid) {
            saveSpotifyAccountToFirestore(user.uid, profile);
          }

          // Initial sync
          const syncRes = await fetchSpotifySyncData();
          setSpotifySyncData(syncRes);

          // Initialize Web Playback SDK
          await spotifyPlayerSdk.initialize();
        })
        .catch((err) => {
          console.error('Spotify OAuth Error:', err);
          setSpotifyError(err.message || 'Spotify authorization failed.');
        })
        .finally(() => {
          setIsSpotifySyncing(false);
          window.history.replaceState({}, document.title, window.location.pathname);
        });
    } else if (isSpotifyConnected) {
      // If already connected, ensure SDK initializes and profile is verified
      getValidSpotifyToken().then((token) => {
        if (token) {
          spotifyPlayerSdk.initialize();
        } else {
          setIsSpotifyConnected(false);
        }
      });
    }
  }, []);

  // Update volume & mute on audio ref and Spotify SDK
  useEffect(() => {
    const targetVol = isMuted ? 0 : volume;
    if (audioRef.current) {
      audioRef.current.volume = targetVol;
    }
    spotifyPlayerSdk.setVolume(targetVol);
  }, [volume, isMuted]);

  // Update ambient color when current track changes
  useEffect(() => {
    if (currentTrack) {
      setAmbientColor(currentTrack.accentColor || '#A9C7FF');
    }
  }, [currentTrack]);

  // Play a specific track (Strict audio engine distinction)
  const playTrack = (track: Track, newQueue?: Track[]) => {
    if (newQueue && newQueue.length > 0) {
      setQueue(newQueue);
      const idx = newQueue.findIndex((t) => t.id === track.id);
      setQueueIndex(idx !== -1 ? idx : 0);
    } else {
      const existingIdx = queue.findIndex((t) => t.id === track.id);
      if (existingIdx !== -1) {
        setQueueIndex(existingIdx);
      } else {
        const updated = [...queue, track];
        setQueue(updated);
        setQueueIndex(updated.length - 1);
      }
    }

    setCurrentTrack(track);
    setDuration(track.duration);
    setCurrentTime(0);

    // Record in listening history
    setHistory((prev) => {
      const filtered = prev.filter((t) => t.id !== track.id);
      return [track, ...filtered].slice(0, 30);
    });

    if (track.source === 'spotify') {
      // Strictly pause HTML5 audio player and never pass Spotify metadata to HTML5 audio element
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }

      // Check Spotify Web Playback capability
      if (spotifySdkReady && spotifyPremium && track.spotifyUri) {
        spotifyPlayerSdk.playTrack(track.spotifyUri).then((success) => {
          if (!success) {
            setIsPlaying(false);
            setSpotifyError('Unable to stream track via Spotify Web Playback. Click "Play on Spotify" to open in the Spotify app.');
          } else {
            setIsPlaying(true);
          }
        });
      } else {
        setIsPlaying(false);
        if (!spotifyPremium) {
          setSpotifyError(
            'Spotify Web Playback requires Spotify Premium (Spotify Developer Policy). Use "Play on Spotify" to stream in your Spotify app.'
          );
        } else if (!spotifySdkReady) {
          setSpotifyError('Connecting to Spotify Web Playback player... Please ensure your Spotify device is active or click "Play on Spotify".');
        }
      }
    } else {
      // Normal WAVEN HTML5 audio playback
      spotifyPlayerSdk.pause();
      if (audioRef.current) {
        audioRef.current.src = track.audioUrl;
        audioRef.current.play().catch((err) => {
          console.log("Audio autoplay policy handled:", err);
        });
      }
    }
  };

  const togglePlayPause = () => {
    if (!currentTrack) return;

    if (currentTrack.source === 'spotify') {
      if (spotifySdkReady && spotifyPremium) {
        if (isPlaying) {
          spotifyPlayerSdk.pause();
          setIsPlaying(false);
        } else {
          if (currentTrack.spotifyUri) {
            spotifyPlayerSdk.playTrack(currentTrack.spotifyUri);
            setIsPlaying(true);
          } else {
            spotifyPlayerSdk.resume();
            setIsPlaying(true);
          }
        }
      } else {
        openInSpotify(currentTrack.spotifyUrl || currentTrack.spotifyUri);
      }
      return;
    }

    // WAVEN HTML5 Player
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      if (!audioRef.current.src) {
        audioRef.current.src = currentTrack.audioUrl;
      }
      audioRef.current.play().catch((e) => console.log(e));
    }
  };

  const seek = (seconds: number) => {
    if (currentTrack?.source === 'spotify') {
      spotifyPlayerSdk.seek(seconds);
      setCurrentTime(seconds);
      return;
    }

    if (!audioRef.current) return;
    audioRef.current.currentTime = seconds;
    setCurrentTime(seconds);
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
    setRepeatMode((prev) => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  };

  const handleTrackEnd = () => {
    if (repeatMode === 'one' && currentTrack && audioRef.current && currentTrack.source !== 'spotify') {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
      return;
    }
    playNext();
  };

  const playNext = () => {
    if (queue.length === 0) return;

    if (isShuffle) {
      const randomIdx = Math.floor(Math.random() * queue.length);
      const nextTrack = queue[randomIdx];
      setQueueIndex(randomIdx);
      playTrack(nextTrack);
      return;
    }

    const nextIndex = queueIndex + 1;
    if (nextIndex < queue.length) {
      setQueueIndex(nextIndex);
      playTrack(queue[nextIndex]);
    } else if (repeatMode === 'all') {
      setQueueIndex(0);
      playTrack(queue[0]);
    } else {
      setIsPlaying(false);
    }
  };

  const playPrevious = () => {
    if (currentTime > 3) {
      seek(0);
      return;
    }

    if (queue.length === 0) return;
    const prevIndex = queueIndex - 1;
    if (prevIndex >= 0) {
      setQueueIndex(prevIndex);
      playTrack(queue[prevIndex]);
    } else {
      setQueueIndex(queue.length - 1);
      playTrack(queue[queue.length - 1]);
    }
  };

  const addToQueue = (track: Track) => {
    setQueue((prev) => [...prev, track]);
  };

  const removeFromQueue = (index: number) => {
    setQueue((prev) => prev.filter((_, i) => i !== index));
    if (index === queueIndex) {
      playNext();
    } else if (index < queueIndex) {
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

  const toggleFavorite = (trackId: string) => {
    setFavorites((prev) => {
      const updated = prev.includes(trackId)
        ? prev.filter((id) => id !== trackId)
        : [...prev, trackId];
      saveStoredFavorites(updated);
      return updated;
    });
  };

  const isFavorite = (trackId: string) => {
    return favorites.includes(trackId);
  };

  const createPlaylist = (title: string, description: string = ''): Playlist => {
    const newPl: Playlist = {
      id: 'pl-custom-' + Date.now(),
      title,
      description,
      artwork: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
      tracks: [],
      createdBy: user.displayName,
      isCustom: true,
      accentColor: '#A9C7FF',
    };
    const updated = [newPl, ...customPlaylists];
    setCustomPlaylists(updated);
    saveStoredPlaylists(updated);
    return newPl;
  };

  const addTrackToPlaylist = (playlistId: string, track: Track) => {
    const updated = customPlaylists.map((pl) => {
      if (pl.id === playlistId && !pl.tracks.some((t) => t.id === track.id)) {
        return { ...pl, tracks: [...pl.tracks, track] };
      }
      return pl;
    });
    setCustomPlaylists(updated);
    saveStoredPlaylists(updated);
  };

  const loginUser = async (name: string = "Acoustic Explorer") => {
    const u = await signInWithGuestOrApple(name);
    setUser(u);
    // Check if user has linked Spotify data in Firestore
    if (u?.uid) {
      const firestoreSpotify = await getSpotifyAccountFromFirestore(u.uid);
      if (firestoreSpotify && !spotifyUser) {
        setSpotifyUser(firestoreSpotify);
      }
    }
  };

  const logout = async () => {
    await logOutUser();
    setUser(getInitialUser());
  };

  // Spotify integration actions
  const connectSpotify = async () => {
    setSpotifyError(null);
    try {
      await initiateSpotifyLogin();
    } catch (err: any) {
      setSpotifyError(err.message || 'Failed to initiate Spotify connection.');
    }
  };

  const disconnectSpotify = () => {
    clearSpotifyTokens();
    spotifyPlayerSdk.disconnect();
    setSpotifyUser(null);
    setIsSpotifyConnected(false);
    setSpotifySyncData(null);
    setSpotifyError(null);
  };

  const syncSpotifyData = async () => {
    if (!isSpotifyConnected) return;
    setIsSpotifySyncing(true);
    setSpotifyError(null);
    try {
      const profile = await fetchSpotifyUserProfile();
      setSpotifyUser(profile);
      setSpotifyPremium(profile.product === 'premium');

      const data = await fetchSpotifySyncData();
      setSpotifySyncData(data);
    } catch (err: any) {
      console.error('Spotify Sync Error:', err);
      setSpotifyError(err.message || 'Failed to sync Spotify library.');
    } finally {
      setIsSpotifySyncing(false);
    }
  };

  const openInSpotify = (uriOrUrl?: string) => {
    const target = uriOrUrl || currentTrack?.spotifyUrl || currentTrack?.spotifyUri;
    if (target) {
      if (target.startsWith('http')) {
        window.open(target, '_blank', 'noopener,noreferrer');
      } else {
        window.open(`https://open.spotify.com/track/${target.split(':').pop()}`, '_blank', 'noopener,noreferrer');
      }
    }
  };

  const clearSpotifyError = () => {
    setSpotifyError(null);
  };

  const setSpotifyClientIdCustom = (id: string) => {
    setSpotifyClientId(id);
    setSpotifyClientIdVal(id);
  };

  // Convert Synced Spotify Data to WAVEN format
  const spotifyPlaylists: Playlist[] = (spotifySyncData?.playlists || []).map((p) =>
    convertSpotifyPlaylistToWaven(p)
  );

  const spotifyTracks: Track[] = [
    ...(spotifySyncData?.savedTracks || []).map((t) => convertSpotifyTrackToWaven(t)),
    ...(spotifySyncData?.recentlyPlayed || []).map((t) => convertSpotifyTrackToWaven(t)),
  ];

  const spotifyAlbums: Album[] = (spotifySyncData?.savedAlbums || []).map((a) =>
    convertSpotifyAlbumToWaven(a)
  );

  const allPlaylists = [...PLAYLISTS, ...customPlaylists, ...spotifyPlaylists];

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
        user,
        ambientColor,
        isPlayerExpanded,
        showQueueModal,
        selectedAlbumModal,
        spotifyUser,
        isSpotifyConnected,
        isSpotifySyncing,
        spotifySyncData,
        spotifyError,
        spotifyPremium,
        spotifySdkReady,
        spotifyPlaylists,
        spotifyTracks,
        spotifyAlbums,
        spotifyClientId: spotifyClientIdVal,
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
        loginUser,
        logout,
        connectSpotify,
        disconnectSpotify,
        syncSpotifyData,
        openInSpotify,
        clearSpotifyError,
        setSpotifyClientIdCustom,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error('useAudio must be used within an AudioProvider');
  return ctx;
};
