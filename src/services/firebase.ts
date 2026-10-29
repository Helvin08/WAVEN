import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut as fbSignOut, 
  onAuthStateChanged,
  User as FirebaseUser,
  Auth
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  Firestore 
} from 'firebase/firestore';
import { UserProfile } from '../types/music';

// Firebase configuration from environment or fallback
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyMockKeyForWavenMusicGlass",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "waven-music.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "waven-music",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "waven-music.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1234567890:web:abcdef123456"
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let isRealFirebase = false;

try {
  if (import.meta.env.VITE_FIREBASE_API_KEY) {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(app);
    db = getFirestore(app);
    isRealFirebase = true;
    console.log("WAVEN: Connected to live Firebase");
  } else {
    console.log("WAVEN: Running with Local Glass Storage & Emulated Apple Account");
  }
} catch (err) {
  console.warn("WAVEN: Firebase initialization fallback active:", err);
}

// Local mock user persistence
const LOCAL_USER_KEY = 'waven_guest_user_profile';
const LOCAL_FAVORITES_KEY = 'waven_user_favorites';
const LOCAL_PLAYLISTS_KEY = 'waven_user_playlists';

export const getStoredFavorites = (): string[] => {
  try {
    const raw = localStorage.getItem(LOCAL_FAVORITES_KEY);
    return raw ? JSON.parse(raw) : ['t-1', 't-2', 't-4'];
  } catch {
    return ['t-1', 't-2', 't-4'];
  }
};

export const saveStoredFavorites = (ids: string[]) => {
  try {
    localStorage.setItem(LOCAL_FAVORITES_KEY, JSON.stringify(ids));
  } catch (e) {
    console.error(e);
  }
};

export const getStoredPlaylists = () => {
  try {
    const raw = localStorage.getItem(LOCAL_PLAYLISTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveStoredPlaylists = (playlists: any[]) => {
  try {
    localStorage.setItem(LOCAL_PLAYLISTS_KEY, JSON.stringify(playlists));
  } catch (e) {
    console.error(e);
  }
};

// Sign in as Guest / Apple Identity
export const signInWithGuestOrApple = async (name: string = "Helvetic Explorer"): Promise<UserProfile> => {
  if (isRealFirebase && auth) {
    try {
      const res = await signInAnonymously(auth);
      const user: UserProfile = {
        uid: res.user.uid,
        displayName: name,
        email: 'listener@waven.apple',
        photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        isAnonymous: true,
      };
      return user;
    } catch (e) {
      console.warn("Live Firebase anonymous sign in failed, using local profile", e);
    }
  }

  // Fallback Mock Profile
  const mockUser: UserProfile = {
    uid: 'apple-usr-' + Math.random().toString(36).substring(2, 9),
    displayName: name,
    email: 'listener@waven.internal',
    photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    isAnonymous: false,
  };
  localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(mockUser));
  return mockUser;
};

// Google sign in if Firebase enabled
export const signInWithGoogle = async (): Promise<UserProfile | null> => {
  if (isRealFirebase && auth) {
    try {
      const provider = new GoogleAuthProvider();
      const res = await signInWithPopup(auth, provider);
      return {
        uid: res.user.uid,
        displayName: res.user.displayName || "Waven Listener",
        email: res.user.email || "",
        photoURL: res.user.photoURL || undefined,
      };
    } catch (e) {
      console.error("Google sign in error", e);
      return null;
    }
  }
  return signInWithGuestOrApple("Google Listener");
};

export const logOutUser = async () => {
  if (isRealFirebase && auth) {
    await fbSignOut(auth);
  }
  localStorage.removeItem(LOCAL_USER_KEY);
};

export const getInitialUser = (): UserProfile => {
  try {
    const raw = localStorage.getItem(LOCAL_USER_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return {
    uid: 'usr-default',
    displayName: 'Acoustic Traveler',
    email: 'traveler@waven.space',
    photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    isAnonymous: false,
  };
};

export const saveSpotifyAccountToFirestore = async (uid: string, spotifyUser: any) => {
  if (isRealFirebase && db) {
    try {
      const userRef = doc(db, 'users', uid);
      await setDoc(userRef, { spotify: spotifyUser, updatedAt: Date.now() }, { merge: true });
    } catch (e) {
      console.warn("Could not save Spotify data to Firestore:", e);
    }
  }
};

export const getSpotifyAccountFromFirestore = async (uid: string) => {
  if (isRealFirebase && db) {
    try {
      const userRef = doc(db, 'users', uid);
      const snapshot = await getDoc(userRef);
      if (snapshot.exists()) {
        return snapshot.data()?.spotify || null;
      }
    } catch (e) {
      console.warn("Could not read Spotify data from Firestore:", e);
    }
  }
  return null;
};

export { auth, db };

