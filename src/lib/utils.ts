/**
 * Clamp a number between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Format milliseconds as a readable time string.
 */
export function formatTime(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

/**
 * Calculate percentage.
 */
export function percentage(value: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
}

/**
 * Shuffle an array (Fisher-Yates).
 */
export function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Get today's date as YYYY-MM-DD.
 */
export function getToday(): string {
  const d = new Date();
  return d.toISOString().split('T')[0];
}

/**
 * Generate a unique ID.
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

/**
 * XP required to reach a given level.
 * Each level requires more XP: level * 100
 */
export function xpForLevel(level: number): number {
  return level * 100;
}

/**
 * Time limit for a given level (in milliseconds).
 * Level 1: 30s, Level 2: 28s, ..., Level 10: 12s
 */
export function timeLimitForLevel(level: number): number {
  return Math.max(12000, 30000 - (level - 1) * 2000);
}
