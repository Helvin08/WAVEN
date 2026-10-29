export interface SpotifyImage {
  url: string;
  height?: number | null;
  width?: number | null;
}

export interface SpotifyUser {
  id: string;
  display_name: string;
  email?: string;
  images: SpotifyImage[];
  product?: 'premium' | 'free' | 'open';
  followers?: {
    total: number;
  };
  uri?: string;
  country?: string;
}

export interface SpotifyTokenResponse {
  access_token: string;
  token_type: string;
  scope: string;
  expires_in: number;
  refresh_token?: string;
}

export interface SpotifyArtist {
  id: string;
  name: string;
  uri: string;
  images?: SpotifyImage[];
  genres?: string[];
  followers?: {
    total: number;
  };
  external_urls: {
    spotify: string;
  };
}

export interface SpotifyAlbumSimplified {
  id: string;
  name: string;
  uri: string;
  images: SpotifyImage[];
  release_date?: string;
  total_tracks?: number;
  artists: { id: string; name: string; uri: string }[];
  external_urls: {
    spotify: string;
  };
}

export interface SpotifyTrackItem {
  id: string;
  name: string;
  uri: string;
  duration_ms: number;
  explicit: boolean;
  preview_url: string | null;
  external_urls: {
    spotify: string;
  };
  artists: { id: string; name: string; uri: string }[];
  album: SpotifyAlbumSimplified;
  is_playable?: boolean;
}

export interface SpotifyPlaylistItem {
  id: string;
  name: string;
  description: string | null;
  images: SpotifyImage[];
  uri: string;
  owner: {
    display_name: string;
    id: string;
  };
  tracks: {
    total: number;
    href: string;
  };
  external_urls: {
    spotify: string;
  };
}

export interface SpotifySyncData {
  playlists: SpotifyPlaylistItem[];
  savedTracks: SpotifyTrackItem[];
  savedAlbums: SpotifyAlbumSimplified[];
  followedArtists: SpotifyArtist[];
  recentlyPlayed: SpotifyTrackItem[];
  lastSyncedAt: number | null;
}

export interface SpotifyPlayerDevice {
  id: string;
  is_active: boolean;
  is_private_session: boolean;
  is_restricted: boolean;
  name: string;
  type: string;
  volume_percent: number;
}
