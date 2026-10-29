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
import { db } from './firebase';
import { Track, Album } from '../types/music';

const TRACKS_COLLECTION = 'waven_tracks';
const LOCAL_TRACKS_CACHE_KEY = 'waven_firestore_tracks_cache';

export const getCachedTracks = (): Track[] => {
  try {
    const raw = localStorage.getItem(LOCAL_TRACKS_CACHE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const setCachedTracks = (tracks: Track[]) => {
  try {
    localStorage.setItem(LOCAL_TRACKS_CACHE_KEY, JSON.stringify(tracks));
  } catch (e) {
    console.error('Failed to cache tracks locally:', e);
  }
};

/**
 * Fetch catalog tracks from Firestore.
 * If isAdmin is false, only returns tracks with publicationStatus == 'published'.
 * If live Firestore is not active, returns cached local tracks.
 */
export const getCatalogTracks = async (isAdmin: boolean = false): Promise<Track[]> => {
  if (db) {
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

      const snapshot = await getDocs(q);
      const tracks: Track[] = [];
      snapshot.forEach((docSnap) => {
        tracks.push({ id: docSnap.id, ...(docSnap.data() as any) });
      });

      setCachedTracks(tracks);
      return tracks;
    } catch (err) {
      console.warn('Live Firestore catalog fetch failed, falling back to local cache:', err);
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
 * Save new track metadata into Firestore.
 */
export const saveTrackToFirestore = async (track: Track): Promise<Track> => {
  const trackId = track.id || `trk-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const trackToSave: Track = {
    ...track,
    id: trackId,
    source: 'r2',
    publicationStatus: track.publicationStatus || 'published',
    uploadedAt: track.uploadedAt || Date.now(),
  };

  if (db) {
    try {
      const docRef = doc(db, TRACKS_COLLECTION, trackId);
      await setDoc(docRef, trackToSave);
    } catch (err) {
      console.warn('Firestore setDoc failed, persisting to local cache only:', err);
    }
  }

  // Update local cache
  const existing = getCachedTracks();
  const filtered = existing.filter((t) => t.id !== trackId);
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
  if (db) {
    try {
      const docRef = doc(db, TRACKS_COLLECTION, trackId);
      await updateDoc(docRef, updates as any);
    } catch (err) {
      console.warn('Firestore updateDoc failed, updating local cache only:', err);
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
  if (db) {
    try {
      const docRef = doc(db, TRACKS_COLLECTION, trackId);
      await deleteDoc(docRef);
    } catch (err) {
      console.warn('Firestore deleteDoc failed, removing from local cache only:', err);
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
  const albumMap = new Map<string, Track[]>();

  tracks.forEach((track) => {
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
