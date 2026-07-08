'use client';

import { XPState, BadgeId } from '@/types';
import { getStorage } from './storage';
import { xpForLevel } from '@/lib/utils';

export const XP_REWARDS = {
  CORRECT: 10,
  STREAK_5_BONUS: 20,
  STREAK_10_BONUS: 50,
} as const;

export class XPService {
  /**
   * Process a correct answer and return the XP gained.
   * Checks for streak bonuses and badge unlocks.
   */
  processCorrectAnswer(currentStreak: number): { xpGained: number; newStreak: number; newBadges: BadgeId[] } {
    const storage = getStorage();
    if (!storage) return { xpGained: 0, newStreak: currentStreak, newBadges: [] };

    const newStreak = currentStreak + 1;
    let xpGained = XP_REWARDS.CORRECT;
    const newBadges: BadgeId[] = [];

    // Streak bonuses
    if (newStreak === 5) {
      xpGained += XP_REWARDS.STREAK_5_BONUS;
    } else if (newStreak === 10) {
      xpGained += XP_REWARDS.STREAK_10_BONUS;
    }

    // Check for combo badges
    if (newStreak >= 10 && !storage.hasBadge('combo_10')) {
      newBadges.push('combo_10');
    }

    // Update XP
    const currentXP = storage.getXP();
    const newTotalXP = currentXP.totalXP + xpGained;
    const newLevel = this.calculateLevel(newTotalXP);
    
    storage.updateXP({
      totalXP: newTotalXP,
      level: newLevel,
      currentLevelXP: this.currentLevelXP(newTotalXP, newLevel),
      xpToNextLevel: xpForLevel(newLevel),
      streak: newStreak,
      bestStreak: Math.max(currentXP.bestStreak, newStreak),
      lastAnswerCorrect: true,
    });

    // Check badge milestones
    const stats = storage.getStats();
    const totalCorrect = stats.totalCorrect + 1;

    if (!storage.hasBadge('first_note')) newBadges.push('first_note');
    if (totalCorrect >= 10 && !storage.hasBadge('10_acertos')) newBadges.push('10_acertos');
    if (totalCorrect >= 50 && !storage.hasBadge('50_acertos')) newBadges.push('50_acertos');
    if (totalCorrect >= 100 && !storage.hasBadge('100_acertos')) newBadges.push('100_acertos');
    if (newLevel >= 5 && !storage.hasBadge('leitor_iniciante')) newBadges.push('leitor_iniciante');

    return { xpGained, newStreak, newBadges };
  }

  /**
   * Process a wrong answer.
   * Doesn't deduct XP but resets streak.
   */
  processWrongAnswer(): void {
    const storage = getStorage();
    if (!storage) return;

    const currentXP = storage.getXP();
    storage.updateXP({
      streak: 0,
      lastAnswerCorrect: false,
    });
  }

  private calculateLevel(totalXP: number): number {
    let level = 1;
    let accumulated = 0;
    while (true) {
      const needed = xpForLevel(level);
      if (totalXP < accumulated + needed) return level;
      accumulated += needed;
      level++;
    }
  }

  private currentLevelXP(totalXP: number, level: number): number {
    let accumulated = 0;
    for (let i = 1; i < level; i++) {
      accumulated += xpForLevel(i);
    }
    return totalXP - accumulated;
  }
}

export const xpService = new XPService();
