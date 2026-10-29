/**
 * WAVEN — Firestore Music Catalog Service
 * Stores and manages track metadata in Firestore under the 'waven_tracks' collection.
 * 
 * Supports:
 * - Publication status ('published' | 'draft')
 * - Admin authorization checks
 * - Full metadata fields: Title, Artist, Album, Genre, Language, Artwork, Audio Key, Duration, etc.
 * - Dynamic Album generation from catalog tracks
 * - Local cache fallback when running in offline/local mode
 */

import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy 
} from 'firebase/firestore';
import { db, isRealFirebase } from './firebase';
import { Track, Album } from '../types/music';
import { getR2AudioStreamUrl, getR2ArtworkUrl } from './r2';

const TRACKS_COLLECTION = 'waven_tracks';
const LOCAL_TRACKS_CACHE_KEY = 'waven_firestore_tracks_cache';

export const FIRESTORE_WRITE_TIMEOUT_MS = 12000; // 12s finite timeout for metadata writes
export const FIRESTORE_FETCH_TIMEOUT_MS = 6000;  // 6s finite timeout for catalog queries

export class FirestoreWriteError extends Error {
  code?: string;
  isPermissionDenied?: boolean;
  isTimeout?: boolean;
  constructor(message: string, options?: { code?: string; isPermissionDenied?: boolean; isTimeout?: boolean }) {
    super(message);
    this.name = 'FirestoreWriteError';
    this.code = options?.code;
    this.isPermissionDenied = options?.isPermissionDenied;
    this.isTimeout = options?.isTimeout;
  }
}

/**
 * Execute a Firestore promise with a strict timeout to prevent indefinite hangs.
 */
async function withTimeout<T>(
  promise: Promise<T>, 
  timeoutMs: number, 
  operationDescription: string
): Promise<T> {
  let timer: any;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new FirestoreWriteError(
        `${operationDescription} timed out after ${Math.round(timeoutMs / 1000)}s. Please verify your Firestore network connection and permissions.`,
        { isTimeout: true, code: 'deadline-exceeded' }
      ));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Validates that a track is stored in Cloudflare R2 bucket 'waven'.
 * Completely rejects mock tracks, SoundHelix URLs, and tracks missing an R2 audioKey.
 */
export const isValidR2Track = (track: any): boolean => {
  if (!track || typeof track !== 'object') return false;
  // Must have source === 'r2'
  if (track.source !== 'r2') return false;
  // Must reference a valid non-empty R2 object key
  if (!track.audioKey || typeof track.audioKey !== 'string' || !track.audioKey.trim()) return false;
  // Must not be a demo track or external sample
  if (typeof track.id === 'string' && track.id.startsWith('t-')) return false;
  if (typeof track.audioUrl === 'string' && track.audioUrl.includes('soundhelix.com')) return false;
  return true;
};

/**
 * Normalizes an R2 track to guarantee proper Cloudflare Worker streaming and artwork URLs.
 */
export const formatR2Track = (track: Track): Track => {
  const audioKey = track.audioKey!.trim();
  const workerStreamUrl = getR2AudioStreamUrl(audioKey);
  const artworkUrl = track.artworkKey 
    ? (getR2ArtworkUrl(track.artworkKey) || track.artwork)
    : track.artwork;

  return {
    ...track,
    source: 'r2',
    audioKey,
    audioUrl: workerStreamUrl || track.audioUrl,
    artwork: artworkUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=85',
  };
};

export const getCachedTracks = (): Track[] => {
  try {
    const raw = localStorage.getItem(LOCAL_TRACKS_CACHE_KEY);
    if (!raw) return [];
    const parsed: any[] = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    // Strictly keep only valid Cloudflare R2 tracks
    const validTracks = parsed.filter(isValidR2Track).map(formatR2Track);

    // If cache had dirty/demo data, overwrite with clean R2 tracks
    if (validTracks.length !== parsed.length) {
      setCachedTracks(validTracks);
    }
    return validTracks;
  } catch {
    return [];
  }
};

export const setCachedTracks = (tracks: Track[]) => {
  try {
    // Only cache verified R2 tracks
    const r2Only = tracks.filter(isValidR2Track).map(formatR2Track);
    localStorage.setItem(LOCAL_TRACKS_CACHE_KEY, JSON.stringify(r2Only));
  } catch (e) {
    console.error('Failed to cache tracks locally:', e);
  }
};

/**
 * Fetch catalog tracks from Firestore.
 * Strictly filters out any tracks not stored in Cloudflare R2 bucket 'waven'.
 * If isAdmin is false, only returns tracks with publicationStatus == 'published'.
 * If live Firestore is not active, returns cached local R2 tracks.
 */
export const getCatalogTracks = async (isAdmin: boolean = false): Promise<Track[]> => {
  if (isRealFirebase && db) {
    try {
      const colRef = collection(db, TRACKS_COLLECTION);
      let q;
      if (isAdmin) {
        q = query(colRef, orderBy('uploadedAt', 'desc'));
      } else {
        q = query(
          colRef,
          where('publicationStatus', '==', 'published'),
          orderBy('uploadedAt', 'desc')
        );
      }

      const snapshot = await withTimeout(
        getDocs(q),
        FIRESTORE_FETCH_TIMEOUT_MS,
        'Fetching tracks from Firestore'
      );
      const rawTracks: Track[] = [];
      snapshot.forEach((docSnap) => {
        rawTracks.push({ id: docSnap.id, ...(docSnap.data() as any) });
      });

      // Filter and format strictly R2 tracks
      const r2Tracks = rawTracks.filter(isValidR2Track).map(formatR2Track);

      setCachedTracks(r2Tracks);
      return r2Tracks;
    } catch (err: any) {
      if (import.meta.env.DEV) {
        console.warn('[WAVEN Catalog] Live Firestore fetch notice, using cached tracks:', err?.message || err);
      }
    }
  }

  // Fallback to local cache
  const cached = getCachedTracks();
  if (isAdmin) {
    return cached;
  }
  return cached.filter((t) => t.publicationStatus !== 'draft');
};

/**
 * Save new track metadata into Firestore with finite timeout and stable ID.
 */
export const saveTrackToFirestore = async (track: Track): Promise<Track> => {
  if (!isValidR2Track(track)) {
    throw new Error('Track validation failed: missing valid Cloudflare R2 audioKey.');
  }

  // Stable track ID: either caller provided or deterministically derived from R2 audioKey
  const stableId = track.id && track.id.trim()
    ? track.id.trim()
    : `r2-${track.audioKey.replace(/[^a-zA-Z0-9_-]/g, '_')}`;

  const trackToSave: Track = {
    ...track,
    id: stableId,
    source: 'r2',
    publicationStatus: track.publicationStatus || 'published',
    uploadedAt: track.uploadedAt || Date.now(),
  };

  if (isRealFirebase && db) {
    try {
      const docRef = doc(db, TRACKS_COLLECTION, stableId);
      await withTimeout(
        setDoc(docRef, trackToSave),
        FIRESTORE_WRITE_TIMEOUT_MS,
        'Saving track metadata to Firestore'
      );
    } catch (err: any) {
      const isPerm = err?.code === 'permission-denied';
      const isTimeout = err?.isTimeout || err?.code === 'deadline-exceeded';
      
      let message = 'Failed to save metadata to Firestore.';
      if (isPerm) {
        message = 'Firestore permission denied. Administrator authorization is required to write catalog tracks.';
      } else if (isTimeout) {
        message = `Firestore write timed out after ${Math.round(FIRESTORE_WRITE_TIMEOUT_MS / 1000)}s. Check network or Firestore status.`;
      } else if (err?.message) {
        message = `Firestore error: ${err.message}`;
      }

      if (import.meta.env.DEV) {
        console.error('[WAVEN Firestore Error]', {
          collection: TRACKS_COLLECTION,
          trackId: stableId,
          code: err?.code,
          message: err?.message,
        });
      }

      throw new FirestoreWriteError(message, {
        code: err?.code,
        isPermissionDenied: isPerm,
        isTimeout,
      });
    }
  }

  // Update local cache so the newly saved track is instantly available in catalog
  const existing = getCachedTracks();
  const filtered = existing.filter((t) => t.id !== stableId);
  setCachedTracks([trackToSave, ...filtered]);

  return trackToSave;
};

/**
 * Update track metadata in Firestore.
 */
export const updateTrackInFirestore = async (
  trackId: string,
  updates: Partial<Track>
): Promise<void> => {
  if (isRealFirebase && db) {
    try {
      const docRef = doc(db, TRACKS_COLLECTION, trackId);
      await withTimeout(
        updateDoc(docRef, updates as any),
        FIRESTORE_WRITE_TIMEOUT_MS,
        'Updating track in Firestore'
      );
    } catch (err: any) {
      if (import.meta.env.DEV) {
        console.warn('[WAVEN Firestore] Update notice, updated local cache only:', err?.message || err);
      }
    }
  }

  const existing = getCachedTracks();
  const updated = existing.map((t) => (t.id === trackId ? { ...t, ...updates } : t));
  setCachedTracks(updated);
};

/**
 * Delete a track from Firestore.
 */
export const deleteTrackFromFirestore = async (trackId: string): Promise<void> => {
  if (isRealFirebase && db) {
    try {
      const docRef = doc(db, TRACKS_COLLECTION, trackId);
      await withTimeout(
        deleteDoc(docRef),
        FIRESTORE_WRITE_TIMEOUT_MS,
        'Deleting track from Firestore'
      );
    } catch (err: any) {
      if (import.meta.env.DEV) {
        console.warn('[WAVEN Firestore] Delete notice, removed from local cache only:', err?.message || err);
      }
    }
  }

  const existing = getCachedTracks();
  const filtered = existing.filter((t) => t.id !== trackId);
  setCachedTracks(filtered);
};


/**
 * Toggle publication status between 'published' and 'draft'.
 */
export const toggleTrackPublication = async (
  trackId: string,
  currentStatus?: 'published' | 'draft'
): Promise<'published' | 'draft'> => {
  const newStatus: 'published' | 'draft' = currentStatus === 'draft' ? 'published' : 'draft';
  await updateTrackInFirestore(trackId, { publicationStatus: newStatus });
  return newStatus;
};

/**
 * Generate Albums from active tracks dynamically.
 */
export const generateAlbumsFromTracks = (tracks: Track[]): Album[] => {
  const validTracks = tracks.filter(isValidR2Track);
  const albumMap = new Map<string, Track[]>();

  validTracks.forEach((track) => {
    const albumName = track.album || 'WAVEN Masterpieces';
    if (!albumMap.has(albumName)) {
      albumMap.set(albumName, []);
    }
    albumMap.get(albumName)!.push(track);
  });

  const albums: Album[] = [];
  albumMap.forEach((albumTracks, albumName) => {
    const firstTrack = albumTracks[0];
    const albumId = `alb-${encodeURIComponent(albumName.toLowerCase().replace(/\s+/g, '-'))}`;

    albums.push({
      id: albumId,
      title: albumName,
      artist: firstTrack.artist || 'Various Artists',
      artwork: firstTrack.artwork,
      releaseYear: firstTrack.releaseYear || new Date().getFullYear(),
      description: `R2 Master Collection featuring ${albumTracks.length} high-fidelity track${albumTracks.length > 1 ? 's' : ''}.`,
      genre: firstTrack.genre || 'Master Audio',
      language: firstTrack.language,
      tracks: albumTracks,
      accentColor: firstTrack.accentColor || '#8ca9ff',
      spatialAudio: albumTracks.some((t) => t.spatialAudio),
      curatorNote: 'Stored in Cloudflare R2 bucket "waven". High-fidelity lossless streaming.',
      source: 'r2',
    });
  });

  return albums;
};
