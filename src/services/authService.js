import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/firebase';

/**
 * Convert Firebase Auth error codes into beginner-friendly messages.
 */
export function getAuthErrorMessage(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please try again.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    default:
      return error?.message || 'Authentication failed. Please try again.';
  }
}

/**
 * Register a new user in Firebase Auth and create their profile in Firestore `users/{uid}`.
 */
export async function registerUser({ fullName, email, password }) {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const { user } = credential;

  await updateProfile(user, { displayName: fullName.trim() });

  const userProfile = {
    uid: user.uid,
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    role: 'staff',
    createdAt: serverTimestamp(),
  };

  await setDoc(doc(db, 'users', user.uid), userProfile);
  return { user, profile: userProfile };
}

/**
 * Sign in an existing user with email and password.
 */
export async function loginUser({ email, password }) {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
}

/**
 * Sign out the currently authenticated user.
 */
export async function logoutUser() {
  await signOut(auth);
}

/**
 * Send a password reset email via Firebase Auth.
 */
export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email.trim());
}

/**
 * Fetch the user's Firestore profile document (`users/{uid}`).
 */
export async function getUserProfile(uid) {
  if (!uid) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}
