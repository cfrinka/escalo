'use client';

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  User,
  updateProfile,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';

export type AuthState = 'loading' | 'authenticated' | 'unauthenticated';

export type AuthCallback = (user: User | null) => void;

/**
 * Firebase Authentication service.
 * Wraps Firebase Auth methods for use in the app.
 */
class FirebaseAuthService {
  /**
   * Listen for auth state changes.
   * Returns an unsubscribe function.
   */
  onAuthStateChanged(callback: AuthCallback): () => void {
    if (!auth) {
      callback(null);
      return () => {};
    }
    return onAuthStateChanged(auth, callback);
  }

  /**
   * Sign up with email and password.
   */
  async signUp(email: string, password: string, displayName: string): Promise<User> {
    if (!auth) throw new Error('Firebase Auth not available');
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName });
    return cred.user;
  }

  /**
   * Sign in with email and password.
   */
  async signIn(email: string, password: string): Promise<User> {
    if (!auth) throw new Error('Firebase Auth not available');
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user;
  }

  /**
   * Sign in with Google (popup).
   */
  async signInWithGoogle(): Promise<User> {
    if (!auth) throw new Error('Firebase Auth not available');
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    return cred.user;
  }

  /**
   * Update the current user's display name.
   */
  async updateDisplayName(displayName: string): Promise<void> {
    if (!auth) throw new Error('Firebase Auth not available');
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user');
    await updateProfile(user, { displayName });
    // Reload to propagate changes
    await user.reload();
  }

  /**
   * Send a password reset email.
   */
  async sendPasswordReset(email: string): Promise<void> {
    if (!auth) throw new Error('Firebase Auth not available');
    await sendPasswordResetEmail(auth, email);
  }

  /**
   * Sign out the current user.
   */
  async signOut(): Promise<void> {
    if (!auth) return;
    await signOut(auth);
  }

  /**
   * Get the current user (synchronous).
   */
  getCurrentUser(): User | null {
    if (!auth) return null;
    return auth.currentUser;
  }
}

export const firebaseAuthService = new FirebaseAuthService();
