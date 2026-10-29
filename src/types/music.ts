export type TrackSource = 'waven' | 'r2' | 'local' | 'direct' | 'firebase';

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  artwork: string;
  audioUrl: string;
  duration: number; // in seconds
  genre: string;
  language?: string; // e.g. 'tamil', 'english', 'instrumental'
  spatialAudio?: boolean;
  accentColor?: string;
  plays?: number;
  releaseYear?: number;
  source?: TrackSource;
  audioKey?: string; // R2 object key
  artworkKey?: string; // R2 artwork object key
  publicationStatus?: 'published' | 'draft';
  uploadedAt?: number;
  ownerUid?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  artwork: string;
  releaseYear: number;
  description: string;
  genre: string;
  language?: string;
  tracks: Track[];
  accentColor: string;
  spatialAudio?: boolean;
  curatorNote?: string;
  source?: TrackSource;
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
  source?: TrackSource;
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
  isAdmin?: boolean;
}

