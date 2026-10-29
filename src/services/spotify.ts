import { 
  SpotifyUser, 
  SpotifyTokenResponse, 
  SpotifyPlaylistItem, 
  SpotifyTrackItem, 
  SpotifyAlbumSimplified, 
  SpotifyArtist, 
  SpotifySyncData 
} from '../types/spotify';
import { Track, Album, Playlist } from '../types/music';

// Storage keys
const SPOTIFY_CLIENT_ID_KEY = 'waven_spotify_client_id';
const SPOTIFY_ACCESS_TOKEN_KEY = 'waven_spotify_access_token';
const SPOTIFY_REFRESH_TOKEN_KEY = 'waven_spotify_refresh_token';
const SPOTIFY_EXPIRES_AT_KEY = 'waven_spotify_expires_at';
const SPOTIFY_CODE_VERIFIER_KEY = 'waven_spotify_code_verifier';
const SPOTIFY_STATE_KEY = 'waven_spotify_auth_state';
const SPOTIFY_USER_PROFILE_KEY = 'waven_spotify_user_profile';
const SPOTIFY_SYNC_DATA_KEY = 'waven_spotify_sync_data';

// Necessary & minimal Spotify OAuth Scopes (February 2026 compliant)
export const SPOTIFY_SCOPES = [
  'user-read-private',
  'user-read-email',
  'user-library-read',
  'playlist-read-private',
  'playlist-read-collaborative',
  'user-read-recently-played',
  'user-top-read',
  'user-follow-read',
  'streaming',
  'user-read-playback-state',
  'user-modify-playback-state'
];

// PKCE Helper Functions
function generateRandomString(length: number): string {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const values = crypto.getRandomValues(new Uint8Array(length));
  return values.reduce((acc, x) => acc + possible[x % possible.length], '');
}

async function sha256(plain: string): Promise<ArrayBuffer> {
  const encoder = new TextEncoder();
  const data = encoder.encode(plain);
  return window.crypto.subtle.digest('SHA-256', data);
}

function base64UrlEncode(input: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(input)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

// Client ID resolution: checks env first, then localStorage
export function getSpotifyClientId(): string {
  const envId = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
  if (envId && envId.trim() !== '') return envId.trim();
  return localStorage.getItem(SPOTIFY_CLIENT_ID_KEY) || '';
}

export function setSpotifyClientId(id: string): void {
  localStorage.setItem(SPOTIFY_CLIENT_ID_KEY, id.trim());
}

// Redirect URI resolution
export function getSpotifyRedirectUri(): string {
  const envRedirect = import.meta.env.VITE_SPOTIFY_REDIRECT_URI;
  if (envRedirect && envRedirect.trim() !== '') return envRedirect.trim();
  // Standard redirect back to the current origin
  return `${window.location.origin}${window.location.pathname}`;
}

// Token storage helpers
export function getStoredSpotifyTokens(): {
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: number | null;
} {
  const accessToken = localStorage.getItem(SPOTIFY_ACCESS_TOKEN_KEY);
  const refreshToken = localStorage.getItem(SPOTIFY_REFRESH_TOKEN_KEY);
  const expiresAtStr = localStorage.getItem(SPOTIFY_EXPIRES_AT_KEY);
  const expiresAt = expiresAtStr ? parseInt(expiresAtStr, 10) : null;
  return { accessToken, refreshToken, expiresAt };
}

export function saveSpotifyTokens(tokenRes: SpotifyTokenResponse): void {
  const expiresAt = Date.now() + (tokenRes.expires_in - 60) * 1000; // 60s buffer
  localStorage.setItem(SPOTIFY_ACCESS_TOKEN_KEY, tokenRes.access_token);
  localStorage.setItem(SPOTIFY_EXPIRES_AT_KEY, expiresAt.toString());
  if (tokenRes.refresh_token) {
    localStorage.setItem(SPOTIFY_REFRESH_TOKEN_KEY, tokenRes.refresh_token);
  }
}

export function clearSpotifyTokens(): void {
  localStorage.removeItem(SPOTIFY_ACCESS_TOKEN_KEY);
  localStorage.removeItem(SPOTIFY_REFRESH_TOKEN_KEY);
  localStorage.removeItem(SPOTIFY_EXPIRES_AT_KEY);
  localStorage.removeItem(SPOTIFY_USER_PROFILE_KEY);
  localStorage.removeItem(SPOTIFY_SYNC_DATA_KEY);
  localStorage.removeItem(SPOTIFY_CODE_VERIFIER_KEY);
  localStorage.removeItem(SPOTIFY_STATE_KEY);
}

// Start Spotify PKCE Authorization
export async function initiateSpotifyLogin(): Promise<void> {
  const clientId = getSpotifyClientId();
  if (!clientId) {
    throw new Error('Spotify Client ID is required. Please provide a Client ID in settings or .env file.');
  }

  const codeVerifier = generateRandomString(64);
  const hashed = await sha256(codeVerifier);
  const codeChallenge = base64UrlEncode(hashed);
  const state = generateRandomString(16);

  sessionStorage.setItem(SPOTIFY_CODE_VERIFIER_KEY, codeVerifier);
  sessionStorage.setItem(SPOTIFY_STATE_KEY, state);

  const redirectUri = getSpotifyRedirectUri();
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    scope: SPOTIFY_SCOPES.join(' '),
    code_challenge_method: 'S256',
    code_challenge: codeChallenge,
    redirect_uri: redirectUri,
    state: state,
  });

  window.location.href = `https://accounts.spotify.com/authorize?${params.toString()}`;
}

// Complete Spotify PKCE Token Exchange after redirect
export async function exchangeSpotifyCode(code: string, state: string): Promise<SpotifyTokenResponse> {
  const savedState = sessionStorage.getItem(SPOTIFY_STATE_KEY);
  const codeVerifier = sessionStorage.getItem(SPOTIFY_CODE_VERIFIER_KEY);

  if (!codeVerifier) {
    throw new Error('Code verifier missing. Authentication session expired or invalid.');
  }
  if (savedState && savedState !== state) {
    throw new Error('State mismatch error. Possible CSRF attack detected.');
  }

  const clientId = getSpotifyClientId();
  const redirectUri = getSpotifyRedirectUri();

  // If a server-side token exchange endpoint is configured (Firebase Cloud Function), use it:
  const serverEndpoint = import.meta.env.VITE_SPOTIFY_TOKEN_ENDPOINT;
  let response: Response;

  if (serverEndpoint) {
    response = await fetch(serverEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        redirect_uri: redirectUri,
        code_verifier: codeVerifier,
        client_id: clientId
      }),
    });
  } else {
    // Official Spotify Authorization Code Flow with PKCE (client_id + code_verifier, NO client secret)
    const bodyParams = new URLSearchParams({
      client_id: clientId,
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: redirectUri,
      code_verifier: codeVerifier,
    });

    response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: bodyParams.toString(),
    });
  }

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error_description || errData.error || `Spotify token exchange failed (${response.status})`);
  }

  const data: SpotifyTokenResponse = await response.json();
  saveSpotifyTokens(data);

  // Clean up verifier
  sessionStorage.removeItem(SPOTIFY_CODE_VERIFIER_KEY);
  sessionStorage.removeItem(SPOTIFY_STATE_KEY);

  return data;
}

// Refresh token
export async function refreshSpotifyToken(): Promise<string> {
  const { refreshToken } = getStoredSpotifyTokens();
  if (!refreshToken) {
    throw new Error('No refresh token available. User must re-authenticate.');
  }

  const clientId = getSpotifyClientId();
  const serverRefreshEndpoint = import.meta.env.VITE_SPOTIFY_REFRESH_ENDPOINT;
  let response: Response;

  if (serverRefreshEndpoint) {
    response = await fetch(serverRefreshEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken, client_id: clientId }),
    });
  } else {
    const bodyParams = new URLSearchParams({
      client_id: clientId,
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    });

    response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: bodyParams.toString(),
    });
  }

  if (!response.ok) {
    clearSpotifyTokens();
    throw new Error(`Token refresh failed with status ${response.status}. Please reconnect Spotify.`);
  }

  const data: SpotifyTokenResponse = await response.json();
  saveSpotifyTokens(data);
  return data.access_token;
}

// Get valid access token (refreshes if expired)
export async function getValidSpotifyToken(): Promise<string | null> {
  const { accessToken, expiresAt } = getStoredSpotifyTokens();
  if (!accessToken) return null;

  if (expiresAt && Date.now() > expiresAt) {
    try {
      return await refreshSpotifyToken();
    } catch {
      return null;
    }
  }

  return accessToken;
}

// Authenticated Spotify API caller with rate-limit and 401 handling
export async function spotifyApiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  let token = await getValidSpotifyToken();
  if (!token) {
    throw new Error('Spotify not connected or session expired. Please connect Spotify.');
  }

  const url = endpoint.startsWith('http') ? endpoint : `https://api.spotify.com/v1${endpoint}`;
  
  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${token}`);
  if (!headers.has('Content-Type') && options.method && options.method !== 'GET') {
    headers.set('Content-Type', 'application/json');
  }

  let res = await fetch(url, { ...options, headers });

  // Handle Token Expiration 401
  if (res.status === 401) {
    try {
      token = await refreshSpotifyToken();
      headers.set('Authorization', `Bearer ${token}`);
      res = await fetch(url, { ...options, headers });
    } catch {
      throw new Error('Spotify authentication expired. Please reconnect.');
    }
  }

  // Handle Rate Limiting (429)
  if (res.status === 429) {
    const retryAfter = res.headers.get('Retry-After') || '5';
    throw new Error(`Spotify rate limit reached. Please wait ${retryAfter} seconds before retrying.`);
  }

  // Handle 403 Forbidden (Spotify Development Mode restriction or missing scope)
  if (res.status === 403) {
    throw new Error(
      'Spotify API access restricted (403). Under Spotify Feb 2026 policy, Development Mode apps only permit allowlisted users (up to 5).'
    );
  }

  if (!res.ok) {
    const errText = await res.text();
    let message = `Spotify API error (${res.status})`;
    try {
      const parsed = JSON.parse(errText);
      message = parsed.error?.message || message;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return {} as T;
  }

  return res.json() as Promise<T>;
}

// Core API endpoints
export async function fetchSpotifyUserProfile(): Promise<SpotifyUser> {
  const user = await spotifyApiRequest<SpotifyUser>('/me');
  localStorage.setItem(SPOTIFY_USER_PROFILE_KEY, JSON.stringify(user));
  return user;
}

export function getStoredSpotifyUserProfile(): SpotifyUser | null {
  try {
    const raw = localStorage.getItem(SPOTIFY_USER_PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// February 2026 Search limit: Max 10 items
export async function searchSpotifyCatalog(query: string, limit: number = 10): Promise<{
  tracks: SpotifyTrackItem[];
  albums: SpotifyAlbumSimplified[];
  artists: SpotifyArtist[];
  playlists: SpotifyPlaylistItem[];
}> {
  if (!query.trim()) {
    return { tracks: [], albums: [], artists: [], playlists: [] };
  }

  const safeLimit = Math.min(Math.max(1, limit), 10);
  const params = new URLSearchParams({
    q: query,
    type: 'track,album,artist,playlist',
    limit: safeLimit.toString(),
  });

  const res = await spotifyApiRequest<any>(`/search?${params.toString()}`);
  return {
    tracks: res.tracks?.items || [],
    albums: res.albums?.items || [],
    artists: res.artists?.items || [],
    playlists: res.playlists?.items || [],
  };
}

// Library synchronization
export async function fetchSpotifySyncData(): Promise<SpotifySyncData> {
  // Sync playlists, saved tracks, saved albums, followed artists, recently played
  const [playlistsRes, tracksRes, albumsRes, artistsRes, recentRes] = await Promise.allSettled([
    spotifyApiRequest<{ items: SpotifyPlaylistItem[] }>('/me/playlists?limit=10'),
    spotifyApiRequest<{ items: { track: SpotifyTrackItem }[] }>('/me/tracks?limit=10'),
    spotifyApiRequest<{ items: { album: SpotifyAlbumSimplified }[] }>('/me/albums?limit=10'),
    spotifyApiRequest<{ artists: { items: SpotifyArtist[] } }>('/me/following?type=artist&limit=10'),
    spotifyApiRequest<{ items: { track: SpotifyTrackItem }[] }>('/me/player/recently-played?limit=10'),
  ]);

  const playlists = playlistsRes.status === 'fulfilled' ? playlistsRes.value.items || [] : [];
  const savedTracks = tracksRes.status === 'fulfilled' ? tracksRes.value.items.map((i) => i.track) : [];
  const savedAlbums = albumsRes.status === 'fulfilled' ? albumsRes.value.items.map((i) => i.album) : [];
  const followedArtists = artistsRes.status === 'fulfilled' ? artistsRes.value.artists?.items || [] : [];
  const recentlyPlayed = recentRes.status === 'fulfilled' ? recentRes.value.items.map((i) => i.track) : [];

  const syncData: SpotifySyncData = {
    playlists,
    savedTracks,
    savedAlbums,
    followedArtists,
    recentlyPlayed,
    lastSyncedAt: Date.now(),
  };

  localStorage.setItem(SPOTIFY_SYNC_DATA_KEY, JSON.stringify(syncData));
  return syncData;
}

export function getStoredSpotifySyncData(): SpotifySyncData | null {
  try {
    const raw = localStorage.getItem(SPOTIFY_SYNC_DATA_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Convert Spotify Track to WAVEN Track format
// Note: audioUrl is explicitly empty to prevent the HTML5 audio element from attempting to stream Spotify DRM audio!
export function convertSpotifyTrackToWaven(spotifyTrack: SpotifyTrackItem): Track {
  const artwork = spotifyTrack.album?.images?.[0]?.url || 
    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80';
  
  return {
    id: `spotify-${spotifyTrack.id}`,
    title: spotifyTrack.name,
    artist: spotifyTrack.artists?.map((a) => a.name).join(', ') || 'Spotify Artist',
    album: spotifyTrack.album?.name || 'Spotify Single',
    artwork: artwork,
    audioUrl: '', // NEVER set HTML5 audio source for Spotify
    duration: Math.round(spotifyTrack.duration_ms / 1000),
    genre: 'Spotify',
    accentColor: '#1DB954', // Official Spotify Green
    source: 'spotify',
    spotifyUri: spotifyTrack.uri,
    spotifyUrl: spotifyTrack.external_urls?.spotify || `https://open.spotify.com/track/${spotifyTrack.id}`,
    spotifyId: spotifyTrack.id,
    isPlayableOnWeb: true,
  };
}

// Convert Spotify Album to WAVEN Album format
export function convertSpotifyAlbumToWaven(spotifyAlbum: SpotifyAlbumSimplified, tracks: Track[] = []): Album {
  const artwork = spotifyAlbum.images?.[0]?.url || 
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80';
  
  return {
    id: `spotify-album-${spotifyAlbum.id}`,
    title: spotifyAlbum.name,
    artist: spotifyAlbum.artists?.map((a) => a.name).join(', ') || 'Spotify Artist',
    artwork: artwork,
    releaseYear: spotifyAlbum.release_date ? parseInt(spotifyAlbum.release_date.substring(0, 4), 10) : 2026,
    description: `Spotify Album • ${spotifyAlbum.total_tracks || tracks.length} tracks`,
    genre: 'Spotify Stream',
    tracks: tracks,
    accentColor: '#1DB954',
    source: 'spotify',
    spotifyUri: spotifyAlbum.uri,
    spotifyUrl: spotifyAlbum.external_urls?.spotify || `https://open.spotify.com/album/${spotifyAlbum.id}`,
  };
}

// Convert Spotify Playlist to WAVEN Playlist format
export function convertSpotifyPlaylistToWaven(spotifyPlaylist: SpotifyPlaylistItem, tracks: Track[] = []): Playlist {
  const artwork = spotifyPlaylist.images?.[0]?.url || 
    'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80';

  return {
    id: `spotify-playlist-${spotifyPlaylist.id}`,
    title: spotifyPlaylist.name,
    description: spotifyPlaylist.description || `Spotify Playlist by ${spotifyPlaylist.owner.display_name}`,
    artwork: artwork,
    tracks: tracks,
    createdBy: spotifyPlaylist.owner.display_name,
    accentColor: '#1DB954',
    source: 'spotify',
    spotifyUri: spotifyPlaylist.uri,
    spotifyUrl: spotifyPlaylist.external_urls?.spotify || `https://open.spotify.com/playlist/${spotifyPlaylist.id}`,
  };
}

// Playback Web API commands (for controlling active Spotify device or Web Playback SDK)
export async function playSpotifyUri(uri: string, deviceId?: string): Promise<void> {
  const endpoint = deviceId ? `/me/player/play?device_id=${deviceId}` : '/me/player/play';
  const body = uri.includes(':track:') ? { uris: [uri] } : { context_uri: uri };

  await spotifyApiRequest(endpoint, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export async function pauseSpotifyPlayback(deviceId?: string): Promise<void> {
  const endpoint = deviceId ? `/me/player/pause?device_id=${deviceId}` : '/me/player/pause';
  await spotifyApiRequest(endpoint, {
    method: 'PUT',
  });
}

export async function transferSpotifyPlayback(deviceId: string, play: boolean = false): Promise<void> {
  await spotifyApiRequest('/me/player', {
    method: 'PUT',
    body: JSON.stringify({
      device_ids: [deviceId],
      play: play,
    }),
  });
}
