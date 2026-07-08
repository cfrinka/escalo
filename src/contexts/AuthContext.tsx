'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User } from 'firebase/auth';
import { firebaseAuthService, AuthState } from '@/services/auth-service';
import { initStorage } from '@/services/storage';
import { cloudSync } from '@/services/cloud-sync';

interface AuthContextValue {
  user: User | null;
  authState: AuthState;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateDisplayName: (displayName: string) => Promise<void>;
  updatePhotoURL: (file: File) => Promise<{ url: string; path: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  authState: 'loading',
  signIn: async () => {},
  signUp: async () => {},
  signInWithGoogle: async () => {},
  resetPassword: async () => {},
  updateDisplayName: async () => {},
  updatePhotoURL: async () => ({ url: '', path: '' }),
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authState, setAuthState] = useState<AuthState>('loading');

  const handleAuthChange = useCallback(async (firebaseUser: User | null) => {
    setUser(firebaseUser);

    if (firebaseUser) {
      setAuthState('authenticated');
      // Initialize storage and sync from cloud
      const storage = initStorage();
      try {
        await cloudSync.loadFromCloud(firebaseUser.uid);
      } catch (e) {
        console.warn('Could not load cloud data, using local:', e);
      }
      // Set the current user for cloud sync
      cloudSync.setCurrentUser(firebaseUser.uid);
    } else {
      setAuthState('unauthenticated');
      cloudSync.setCurrentUser(null);
      // Still initialize local storage for anonymous use
      initStorage();
    }
  }, []);

  useEffect(() => {
    const unsub = firebaseAuthService.onAuthStateChanged(handleAuthChange);
    return () => unsub();
  }, [handleAuthChange]);

  const signIn = useCallback(async (email: string, password: string) => {
    await firebaseAuthService.signIn(email, password);
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    await firebaseAuthService.signUp(email, password, displayName);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await firebaseAuthService.signInWithGoogle();
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    await firebaseAuthService.sendPasswordReset(email);
  }, []);

  const updateDisplayName = useCallback(async (displayName: string) => {
    await firebaseAuthService.updateDisplayName(displayName);
    // Reload the current user from Firebase to refresh context state
    const currentUser = firebaseAuthService.getCurrentUser();
    setUser(currentUser);
  }, []);

  const updatePhotoURL = useCallback(async (file: File) => {
    const result = await firebaseAuthService.updatePhotoURL(file);
    // Reload the current user from Firebase to refresh context state
    const currentUser = firebaseAuthService.getCurrentUser();
    setUser(currentUser);
    return result;
  }, []);

  const signOut = useCallback(async () => {
    await firebaseAuthService.signOut();
    // Keep local data intact on sign out
  }, []);

  return (
    <AuthContext.Provider value={{ user, authState, signIn, signUp, signInWithGoogle, resetPassword, updateDisplayName, updatePhotoURL, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
