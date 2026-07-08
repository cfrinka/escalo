'use client';

import { UserData, GameStats, XPState, Badge, FlashcardProgress } from '@/types';
import { cloudSync } from './cloud-sync';

const STORAGE_KEY = 'music-gamification-user-data';

const DEFAULT_XP: XPState = {
  totalXP: 0,
  level: 1,
  currentLevelXP: 0,
  xpToNextLevel: 100,
  streak: 0,
  bestStreak: 0,
  lastAnswerCorrect: false,
};

const DEFAULT_STATS: GameStats = {
  totalExercises: 0,
  totalCorrect: 0,
  totalWrong: 0,
  bestStreak: 0,
  totalXP: 0,
  level: 1,
  averageResponseTime: 0,
  history: [],
};

const DEFAULT_USER_DATA: UserData = {
  xp: { ...DEFAULT_XP },
  badges: [],
  stats: { ...DEFAULT_STATS },
  flashcardProgress: [],
  favoriteCards: [],
};

export class StorageService {
  private data: UserData;

  constructor() {
    this.data = this.load();
  }

  private load(): UserData {
    if (typeof window === 'undefined') return { ...DEFAULT_USER_DATA, xp: { ...DEFAULT_XP }, stats: { ...DEFAULT_STATS } };
    
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_USER_DATA, xp: { ...DEFAULT_XP }, stats: { ...DEFAULT_STATS } };
      
      const parsed = JSON.parse(raw) as UserData;
      return {
        ...parsed,
        xp: { ...DEFAULT_XP, ...parsed.xp },
        stats: { ...DEFAULT_STATS, ...parsed.stats },
        badges: parsed.badges || [],
        flashcardProgress: parsed.flashcardProgress || [],
        favoriteCards: parsed.favoriteCards || [],
      };
    } catch {
      return { ...DEFAULT_USER_DATA, xp: { ...DEFAULT_XP }, stats: { ...DEFAULT_STATS } };
    }
  }

  private save(): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      // Sync to Firestore if user is logged in (fire-and-forget)
      cloudSync.saveToCloud();
    } catch (e) {
      console.error('Failed to save data:', e);
    }
  }

  getXP(): XPState {
    return { ...this.data.xp };
  }

  updateXP(xp: Partial<XPState>): XPState {
    this.data.xp = { ...this.data.xp, ...xp };
    this.save();
    return this.getXP();
  }

  getStats(): GameStats {
    return { ...this.data.stats, history: [...this.data.stats.history] };
  }

  updateStats(stats: Partial<GameStats>): GameStats {
    this.data.stats = { ...this.data.stats, ...stats, history: stats.history || this.data.stats.history };
    this.save();
    return this.getStats();
  }

  getBadges(): Badge[] {
    return [...this.data.badges];
  }

  addBadge(badge: Badge): Badge[] {
    if (!this.data.badges.find(b => b.id === badge.id)) {
      this.data.badges.push({ ...badge, unlockedAt: Date.now() });
      this.save();
    }
    return this.getBadges();
  }

  hasBadge(badgeId: string): boolean {
    return this.data.badges.some(b => b.id === badgeId);
  }

  getFlashcardProgress(): FlashcardProgress[] {
    return [...this.data.flashcardProgress];
  }

  updateFlashcardProgress(progress: FlashcardProgress): FlashcardProgress[] {
    const idx = this.data.flashcardProgress.findIndex(
      p => p.deckId === progress.deckId && p.cardId === progress.cardId
    );
    if (idx >= 0) {
      this.data.flashcardProgress[idx] = progress;
    } else {
      this.data.flashcardProgress.push(progress);
    }
    this.save();
    return this.getFlashcardProgress();
  }

  getFavoriteCards(): string[] {
    return [...this.data.favoriteCards];
  }

  toggleFavoriteCard(cardId: string): string[] {
    const idx = this.data.favoriteCards.indexOf(cardId);
    if (idx >= 0) {
      this.data.favoriteCards.splice(idx, 1);
    } else {
      this.data.favoriteCards.push(cardId);
    }
    this.save();
    return this.getFavoriteCards();
  }

  resetAll(): void {
    this.data = { ...DEFAULT_USER_DATA, xp: { ...DEFAULT_XP }, stats: { ...DEFAULT_STATS } };
    this.save();
  }
}

// Singleton instance
let storageInstance: StorageService | null = null;

export function getStorage(): StorageService {
  if (!storageInstance && typeof window !== 'undefined') {
    storageInstance = new StorageService();
  }
  return storageInstance!;
}

export function initStorage(): StorageService {
  if (!storageInstance) {
    storageInstance = new StorageService();
  }
  return storageInstance;
}
