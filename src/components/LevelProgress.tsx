'use client';

import React from 'react';

interface LevelProgressProps {
  level: number;
  currentXP: number;
  xpToNext: number;
  showLabel?: boolean;
}

/**
 * Visual level progress indicator with animated bar.
 */
export default function LevelProgress({
  level,
  currentXP,
  xpToNext,
  showLabel = true,
}: LevelProgressProps) {
  const progress = xpToNext > 0 ? Math.min(100, (currentXP / xpToNext) * 100) : 0;

  return (
    <div className="flex items-center gap-3">
      {/* Level badge */}
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0">
        {level}
      </div>

      <div className="flex-1 min-w-0">
        {showLabel && (
          <div className="flex justify-between mb-0.5">
            <span className="text-xs font-medium text-gray-600">Nível {level}</span>
            <span className="text-xs text-gray-400">{currentXP}/{xpToNext} XP</span>
          </div>
        )}
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
