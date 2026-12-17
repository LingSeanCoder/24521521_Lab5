import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';

/**
 * Firebase v10+ Modular SDK Configuration
 * Config read strictly from import.meta.env.VITE_FIREBASE_*
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

/**
 * Check if Firebase is properly configured (all required keys present).
 * Used to show a clear setup notice instead of crashing.
 */
export const isFirebaseConfigured =
  Boolean(firebaseConfig.apiKey) &&
  Boolean(firebaseConfig.authDomain) &&
  Boolean(firebaseConfig.projectId) &&
  Boolean(firebaseConfig.appId);

let app = null;
let auth = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
} else {
  console.warn('[firebase] Not configured — set VITE_FIREBASE_* in .env (copy from .env.example)');
}

/**
 * Sign in with Google OAuth popup.
 * Returns the UserCredential on success.
 */
export async function signInWithGoogle() {
  if (!auth) throw new Error('Firebase not configured');
  const provider = new GoogleAuthProvider();
  return signInWithPopup(auth, provider);
}

/**
 * Sign out the current user.
 */
export async function signOutUser() {
  if (!auth) return;
  return signOut(auth);
}

/**
 * Subscribe to auth state changes.
 * Callback receives the User object (or null if signed out).
 * Returns unsubscribe function.
 */
export function subscribeAuthState(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

/**
 * Get the current ID token for the authenticated user.
 * Returns null if no user or token unavailable.
 */
export async function getCurrentIdToken() {
  if (!auth?.currentUser) return null;
  return auth.currentUser.getIdToken();
}

export { auth, app };
