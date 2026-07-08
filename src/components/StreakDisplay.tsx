'use client';

import React from 'react';

interface StreakDisplayProps {
  streak: number;
  bestStreak: number;
}

/**
 * Displays current streak with animated fire effect.
 */
export default function StreakDisplay({ streak, bestStreak }: StreakDisplayProps) {
  const getStreakLevel = () => {
    if (streak >= 10) return '🔥🔥🔥';
    if (streak >= 5) return '🔥🔥';
    if (streak >= 3) return '🔥';
    return '';
  };

  const getStreakColor = () => {
    if (streak >= 10) return 'text-orange-500';
    if (streak >= 5) return 'text-amber-500';
    if (streak >= 3) return 'text-yellow-500';
    return 'text-gray-400';
  };

  if (streak === 0 && bestStreak === 0) return null;

  return (
    <div className="flex items-center gap-4">
      <div className={`text-center ${streak > 0 ? 'animate-bounce-subtle' : ''}`}>
        <div className={`text-2xl font-bold ${getStreakColor()} transition-colors duration-300`}>
          {getStreakLevel()} <span className="text-2xl">{streak}</span>
        </div>
        <p className="text-xs text-gray-400">sequência</p>
      </div>
      <div className="text-center">
        <p className="text-lg font-semibold text-gray-500">🏆 {bestStreak}</p>
        <p className="text-xs text-gray-400">melhor</p>
      </div>
    </div>
  );
}
