'use client';

import React from 'react';
import { XPState } from '@/types';

interface XPBarProps {
  xp: XPState;
}

/**
 * Displays XP progress, level, and streak information.
 */
export default function XPBar({ xp }: XPBarProps) {
  const progress = xp.xpToNextLevel > 0
    ? Math.min(100, (xp.currentLevelXP / xp.xpToNextLevel) * 100)
    : 0;

  return (
    <div className="w-full bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-purple-100 p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg shadow-md">
              {xp.level}
            </div>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">NÍVEL</p>
            <p className="text-sm font-bold text-gray-800">
              {xp.totalXP.toLocaleString()} XP total
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Streak */}
          <div className="text-center">
            <p className="text-xs text-gray-500 font-medium">SEQUÊNCIA</p>
            <div className="flex items-center gap-1">
              <span className="text-lg">🔥</span>
              <span className="font-bold text-gray-800">{xp.streak}</span>
            </div>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 font-medium">MELHOR</p>
            <div className="flex items-center gap-1">
              <span className="text-lg">🏆</span>
              <span className="font-bold text-gray-800">{xp.bestStreak}</span>
            </div>
          </div>
        </div>
      </div>

      {/* XP Progress Bar */}
      <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
        {/* Shimmer effect */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"
          style={{ backgroundSize: '200% 100%' }}
        />
      </div>

      <div className="flex justify-between mt-1">
        <span className="text-xs text-gray-500">
          {xp.currentLevelXP} / {xp.xpToNextLevel} XP
        </span>
        <span className="text-xs text-gray-500">
          +{xp.xpToNextLevel - xp.currentLevelXP} XP para nível {xp.level + 1}
        </span>
      </div>
    </div>
  );
}
