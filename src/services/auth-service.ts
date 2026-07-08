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
import {
  uploadProfilePicture,
  deleteProfilePicture,
  type UploadResult,
} from './upload-service';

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
   * Update the current user's profile picture.
   * Uploads the file to Firebase Storage, then updates the Auth profile.
   * If the user already has a photoURL pointing to our storage, the old file
   * is deleted to keep things clean.
   */
  async updatePhotoURL(file: File): Promise<UploadResult> {
    if (!auth) throw new Error('Firebase Auth not available');
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user');

    // Delete old photo if it was stored in our bucket
    const oldPhotoURL = user.photoURL;
    if (oldPhotoURL && oldPhotoURL.includes('firebasestorage')) {
      // Extract the file path from the URL to delete it
      try {
        const decodedUrl = decodeURIComponent(oldPhotoURL);
        const match = decodedUrl.match(/\/o\/(.+?)\?/);
        if (match) {
          const oldPath = decodeURIComponent(match[1]);
          await deleteProfilePicture(oldPath);
        }
      } catch {
        // Non-critical: if we can't delete the old one, just continue
      }
    }

    // Upload new photo
    const result = await uploadProfilePicture(user.uid, file);

    // Update Auth profile
    await updateProfile(user, { photoURL: result.url });
    await user.reload();

    return result;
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
