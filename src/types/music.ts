export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  artwork: string;
  audioUrl: string;
  duration: number; // in seconds
  genre: string;
  spatialAudio?: boolean;
  accentColor?: string;
  plays?: number;
  releaseYear?: number;
  source?: 'waven' | 'spotify';
  spotifyUri?: string;
  spotifyUrl?: string;
  spotifyId?: string;
  isPlayableOnWeb?: boolean;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  artwork: string;
  releaseYear: number;
  description: string;
  genre: string;
  tracks: Track[];
  accentColor: string;
  spatialAudio?: boolean;
  curatorNote?: string;
  source?: 'waven' | 'spotify';
  spotifyUri?: string;
  spotifyUrl?: string;
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  artwork: string;
  tracks: Track[];
  createdBy: string;
  isCustom?: boolean;
  accentColor?: string;
  source?: 'waven' | 'spotify';
  spotifyUri?: string;
  spotifyUrl?: string;
}

export type RepeatMode = 'off' | 'all' | 'one';

export interface PlaybackState {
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
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  isAnonymous?: boolean;
}
