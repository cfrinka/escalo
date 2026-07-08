'use client';

import { GameStats, GameResult, DailyStats } from '@/types';
import { getStorage } from './storage';
import { getToday, percentage } from '@/lib/utils';

export class StatsService {
  recordResult(result: GameResult): void {
    const storage = getStorage();
    if (!storage) return;

    const stats = storage.getStats();
    const today = getToday();

    // Update daily history
    let todayStats = stats.history.find(h => h.date === today);
    if (todayStats) {
      todayStats.exercises += 1;
      todayStats.correct += result.correct ? 1 : 0;
      todayStats.wrong += result.correct ? 0 : 1;
      todayStats.xpGained += result.correct ? 10 : 0;
    } else {
      todayStats = {
        date: today,
        exercises: 1,
        correct: result.correct ? 1 : 0,
        wrong: result.correct ? 0 : 1,
        xpGained: result.correct ? 10 : 0,
      };
      stats.history.push(todayStats);
    }

    // Update totals
    stats.totalExercises += 1;
    stats.totalCorrect += result.correct ? 1 : 0;
    stats.totalWrong += result.correct ? 0 : 1;

    // Update average response time
    if (stats.totalExercises > 0 && result.responseTimeMs > 0) {
      stats.averageResponseTime = Math.round(
        (stats.averageResponseTime * (stats.totalExercises - 1) + result.responseTimeMs) / stats.totalExercises
      );
    }

    // Update best streak
    const xp = storage.getXP();
    stats.bestStreak = Math.max(stats.bestStreak, xp.streak);
    stats.totalXP = xp.totalXP;
    stats.level = xp.level;

    // Keep only last 90 days
    if (stats.history.length > 90) {
      stats.history = stats.history.slice(-90);
    }

    storage.updateStats(stats);
  }

  getStats(): GameStats {
    const storage = getStorage();
    if (!storage) {
      return {
        totalExercises: 0,
        totalCorrect: 0,
        totalWrong: 0,
        bestStreak: 0,
        totalXP: 0,
        level: 1,
        averageResponseTime: 0,
        history: [],
      };
    }
    return storage.getStats();
  }

  getAccuracy(): number {
    const stats = this.getStats();
    return percentage(stats.totalCorrect, stats.totalExercises);
  }
}

export const statsService = new StatsService();
