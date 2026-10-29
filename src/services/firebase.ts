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

// Helper to determine if an API key is a live, valid Google API key rather than a placeholder
export const isConfiguredFirebaseApiKey = (key?: string | null): boolean => {
  if (!key) return false;
  const trimmed = key.trim();
  if (
    !trimmed ||
    trimmed === 'YOUR_FIREBASE_API_KEY' ||
    trimmed.includes('YOUR_FIREBASE') ||
    trimmed.includes('CHANGE_ME') ||
    trimmed.startsWith('AIzaSyMockKey') ||
    trimmed.length < 20
  ) {
    return false;
  }
  return true;
};

const rawApiKey = import.meta.env.VITE_FIREBASE_API_KEY;
const isLiveKey = isConfiguredFirebaseApiKey(rawApiKey);

// Firebase configuration aligned with project "waven-5be30"
const firebaseConfig = {
  apiKey: isLiveKey ? rawApiKey!.trim() : "AIzaSyMockKeyForWavenMusicGlass",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "waven-5be30.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "waven-5be30",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "waven-5be30.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "701495742182",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:701495742182:web:31fca69e24c684c16f7527"
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let isRealFirebase = false;

if (isLiveKey) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(app);
    db = getFirestore(app);
    isRealFirebase = true;
    if (import.meta.env.DEV) {
      console.log(`[WAVEN Firebase] Connected to live project: ${firebaseConfig.projectId}`);
    }
  } catch (err: any) {
    console.warn("[WAVEN Firebase] Initialization failed, using local catalog mode:", err?.message || err);
    isRealFirebase = false;
    db = null;
    auth = null;
  }
} else {
  isRealFirebase = false;
  db = null;
  auth = null;
  if (import.meta.env.DEV) {
    console.log("[WAVEN Firebase] Local Glass Storage mode active (no live Firebase API key configured).");
  }
}

// Local mock user persistence
const LOCAL_USER_KEY = 'waven_guest_user_profile';
const LOCAL_FAVORITES_KEY = 'waven_user_favorites';
const LOCAL_PLAYLISTS_KEY = 'waven_user_playlists';

export const getStoredFavorites = (): string[] => {
  try {
    const raw = localStorage.getItem(LOCAL_FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      // Filter out any obsolete demo IDs (like t-1, t-2)
      return parsed.filter((id) => !id.startsWith('t-'));
    }
    return [];
  } catch {
    return [];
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

export { auth, db, isRealFirebase };

