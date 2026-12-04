/**
 * Firebase Auth service — Exercise 2.1
 *
 * Firebase v10+ modular SDK ONLY (tree-shakable imports). The legacy v8
 * namespace (firebase.auth(), firebase.initializeApp()) is strictly forbidden.
 * Config is read exclusively from import.meta.env.VITE_FIREBASE_* — zero
 * hardcoded keys.
 */

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

/**
 * Open the Google sign-in popup.
 * @returns {Promise<import('firebase/auth').UserCredential>}
 */
export function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

/**
 * Sign the current user out.
 * @returns {Promise<void>}
 */
export function signOutUser() {
  return signOut(auth);
}

/**
 * Subscribe to Firebase auth state changes.
 * @param {(user: import('firebase/auth').User | null) => void} callback
 * @returns {import('firebase/auth').Unsubscribe} cleanup function
 */
export function subscribeAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}
