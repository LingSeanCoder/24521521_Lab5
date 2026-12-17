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
 * Check if Firebase is properly configured with REAL credentials (not placeholders).
 */
function isPlaceholder(value) {
  if (!value) return true;
  const lower = value.toLowerCase();
  return lower.includes('your_') || lower.includes('placeholder') || lower === 'undefined' || lower === 'null';
}

export const isFirebaseConfigured =
  Boolean(firebaseConfig.apiKey) && !isPlaceholder(firebaseConfig.apiKey) &&
  Boolean(firebaseConfig.authDomain) && !isPlaceholder(firebaseConfig.authDomain) &&
  Boolean(firebaseConfig.projectId) && !isPlaceholder(firebaseConfig.projectId) &&
  Boolean(firebaseConfig.appId) && !isPlaceholder(firebaseConfig.appId);

/**
 * DEMO MODE: When Firebase is not configured with real credentials.
 */
export const isDemoMode = !isFirebaseConfigured;

let app = null;
let auth = null;

// Demo mode mock user
const demoUser = {
  uid: 'demo-user',
  name: 'Demo Reviewer',
  displayName: 'Demo Reviewer',
  email: 'demo@local.dev',
  role: 'reviewer',
  getIdToken: async () => 'demo-token-' + Date.now(),
};

let demoAuthStateCallback = null;
let demoSignedIn = false;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
} else {
  console.warn('[firebase] DEMO MODE — running without real Firebase credentials. Sign-in will be simulated.');
}

/**
 * Sign in with Google OAuth popup (real) or simulate sign-in (demo).
 */
export async function signInWithGoogle() {
  if (isDemoMode) {
    demoSignedIn = true;
    if (demoAuthStateCallback) {
      demoAuthStateCallback(demoUser);
    }
    return { user: demoUser };
  }
  if (!auth) throw new Error('Firebase not configured');
  const provider = new GoogleAuthProvider();
  return signInWithPopup(auth, provider);
}

/**
 * Sign out the current user.
 */
export async function signOutUser() {
  if (isDemoMode) {
    demoSignedIn = false;
    if (demoAuthStateCallback) {
      demoAuthStateCallback(null);
    }
    return;
  }
  if (!auth) return;
  return signOut(auth);
}

/**
 * Subscribe to auth state changes.
 * Callback receives the User object (or null if signed out).
 * Returns unsubscribe function.
 */
export function subscribeAuthState(callback) {
  if (isDemoMode) {
    demoAuthStateCallback = callback;
    // Immediately callback with current demo state
    const userToPass = demoSignedIn ? demoUser : null;
    callback(userToPass);
    return () => {
      demoAuthStateCallback = null;
    };
  }
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

/**
 * Get the current ID token for the authenticated user.
 * Returns demo token in demo mode.
 */
export async function getCurrentIdToken() {
  if (isDemoMode) {
    return demoSignedIn ? demoUser.getIdToken() : null;
  }
  if (!auth?.currentUser) return null;
  return auth.currentUser.getIdToken();
}

export { auth, app };
