/**
 * WAVEN — R2-Only Architecture
 * All mock data, hardcoded track arrays, and SoundHelix audio streams have been removed.
 * Cloudflare R2 bucket "waven" is the only source of music displayed and played in WAVEN.
 */

import { Album, Playlist, Track } from '../types/music';

export const TRACKS: Track[] = [];
export const ALBUMS: Album[] = [];
export const PLAYLISTS: Playlist[] = [];
export const RADIO_STATIONS: any[] = [];
export const FEATURED_HERO_ALBUM: Album = {
  id: '',
  title: '',
  artist: '',
  artwork: '',
  releaseYear: 2026,
  description: '',
  genre: '',
  tracks: [],
  accentColor: '#8ca9ff',
  source: 'r2',
};
