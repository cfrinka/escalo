'use client';

import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { UserData } from '@/types';
import { getStorage } from './storage';

/**
 * Cloud sync service for Firestore.
 * Syncs user data (XP, badges, stats, flashcards) to Firestore
 * when the user is authenticated.
 */
class CloudSyncService {
  private userId: string | null = null;

  /**
   * Set the current authenticated user ID.
   * Pass null to disable cloud sync.
   */
  setCurrentUser(uid: string | null): void {
    this.userId = uid;
  }

  /**
   * Get the current user ID.
   */
  getCurrentUserId(): string | null {
    return this.userId;
  }

  /**
   * Check if cloud sync is available.
   */
  isAvailable(): boolean {
    return !!this.userId && !!db;
  }

  /**
   * Load user data from Firestore and merge into local storage.
   * Returns true if cloud data was found and loaded.
   */
  async loadFromCloud(uid: string): Promise<boolean> {
    if (!db) return false;

    try {
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const cloudData = docSnap.data() as UserData;
        const storage = getStorage();
        if (!storage) return false;

        // Merge cloud data into storage
        // Only overwrite if cloud has more XP (more advanced progress)
        const localXP = storage.getXP();
        if (cloudData.xp.totalXP > localXP.totalXP) {
          storage.updateXP(cloudData.xp);
          storage.updateStats(cloudData.stats);

          // Add any badges from cloud that local doesn't have
          for (const badge of cloudData.badges) {
            if (!storage.hasBadge(badge.id)) {
              storage.addBadge(badge);
            }
          }

          // Merge flashcard progress
          for (const fp of cloudData.flashcardProgress) {
            storage.updateFlashcardProgress(fp);
          }

          // Merge favorite cards
          for (const cardId of cloudData.favoriteCards) {
            storage.toggleFavoriteCard(cardId);
          }
        }

        return true;
      }
      return false;
    } catch (e) {
      console.error('Failed to load cloud data:', e);
      return false;
    }
  }

  /**
   * Save current local user data to Firestore.
   */
  async saveToCloud(): Promise<boolean> {
    if (!this.isAvailable() || !db) return false;

    const storage = getStorage();
    if (!storage) return false;

    try {
      const userData: UserData = {
        xp: storage.getXP(),
        badges: storage.getBadges(),
        stats: storage.getStats(),
        flashcardProgress: storage.getFlashcardProgress(),
        favoriteCards: storage.getFavoriteCards(),
      };

      const docRef = doc(db, 'users', this.userId!);
      await setDoc(docRef, userData, { merge: true });
      return true;
    } catch (e) {
      console.error('Failed to save to cloud:', e);
      return false;
    }
  }
}

export const cloudSync = new CloudSyncService();
