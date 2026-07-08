'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Badge } from '@/types';
import { badgesService } from '@/services/badges-service';

export default function BadgesPage() {
  const [unlockedBadges, setUnlockedBadges] = useState<Badge[]>([]);
  const [lockedBadges, setLockedBadges] = useState<Badge[]>([]);
  const [progress, setProgress] = useState({ unlocked: 0, total: 0 });

  const loadBadges = useCallback(() => {
    const unlocked = badgesService.getUnlockedBadges();
    const locked = badgesService.getLockedBadges();
    setUnlockedBadges(unlocked);
    setLockedBadges(locked);
    setProgress(badgesService.getProgress());
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBadges();
    }, 0);

    // Reload when page gains focus (badges may have been unlocked)
    const handleFocus = () => loadBadges();
    window.addEventListener('focus', handleFocus);

    // Reload on storage changes from other tabs
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'music-gamification-user-data') {
        loadBadges();
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', handleStorage);
    };
  }, [loadBadges]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-50 via-white to-amber-50 pb-24">
      <div className="max-w-lg mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">🏅 Medalhas</h1>
          <p className="text-gray-500 mb-3">Colecione todas as medalhas!</p>
          <div className="flex items-center justify-center gap-2">
            <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full transition-all"
                style={{ width: `${(progress.unlocked / progress.total) * 100}%` }}
              />
            </div>
            <span className="text-sm font-bold text-gray-600">
              {progress.unlocked}/{progress.total}
            </span>
          </div>
        </div>

        {/* Unlocked badges */}
        {unlockedBadges.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
              <span>🔓</span> Desbloqueadas
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {unlockedBadges.map((badge) => (
                <div
                  key={badge.id}
                  className="bg-white rounded-2xl shadow-md border-2 border-yellow-200 p-4 text-center hover:scale-[1.02] transition-transform"
                >
                  <div className="text-4xl mb-2">{badge.icon}</div>
                  <h3 className="font-bold text-gray-800 text-sm">{badge.name}</h3>
                  <p className="text-xs text-gray-500 mt-1">{badge.description}</p>
                  {badge.unlockedAt && (
                    <p className="text-[10px] text-gray-400 mt-2">
                      {new Date(badge.unlockedAt).toLocaleDateString('pt-BR')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Locked badges */}
        {lockedBadges.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
              <span>🔒</span> Bloqueadas
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {lockedBadges.map((badge) => (
                <div
                  key={badge.id}
                  className="bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 p-4 text-center opacity-60 hover:opacity-80 transition-opacity"
                >
                  <div className="text-4xl mb-2 grayscale">{badge.icon}</div>
                  <h3 className="font-bold text-gray-500 text-sm">{badge.name}</h3>
                  <p className="text-xs text-gray-400 mt-1">{badge.description}</p>
                  <p className="text-[10px] text-gray-300 mt-2">🔒 Ainda bloqueada</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {unlockedBadges.length === 0 && lockedBadges.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400">Carregando medalhas...</p>
          </div>
        )}
      </div>
    </div>
  );
}
