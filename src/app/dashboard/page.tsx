'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import XPBar from '@/components/XPBar';
import LevelProgress from '@/components/LevelProgress';
import { XPState } from '@/types';
import { initStorage } from '@/services/storage';
import { badgesService } from '@/services/badges-service';
import { useAuth } from '@/contexts/AuthContext';

export default function DashboardPage() {
  const router = useRouter();
  const { user, authState } = useAuth();
  const [xp, setXp] = useState<XPState>({
    totalXP: 0,
    level: 1,
    currentLevelXP: 0,
    xpToNextLevel: 100,
    streak: 0,
    bestStreak: 0,
    lastAnswerCorrect: false,
  });
  const [totalExercises, setTotalExercises] = useState(0);
  const [badgeCount, setBadgeCount] = useState(0);
  const [totalBadges, setTotalBadges] = useState(0);

  useEffect(() => {
    // Redirect unauthenticated users to landing page
    if (authState === 'unauthenticated') {
      router.push('/');
      return;
    }

    const storage = initStorage();
    const userXP = storage.getXP();
    const stats = storage.getStats();
    const badgeProgress = badgesService.getProgress();

    // Defer state updates to avoid react-hooks/set-state-in-effect
    const timer = setTimeout(() => {
      setXp(userXP);
      setTotalExercises(stats.totalExercises);
      setBadgeCount(badgeProgress.unlocked);
      setTotalBadges(badgeProgress.total);
    }, 0);

    return () => clearTimeout(timer);
  }, [authState, router]);

  const quickActions = [
    {
      title: '🎯 Modo Treino',
      description: 'Treino livre sem limites',
      href: '/training',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      title: '⚡ Jogo de Velocidade',
      description: 'Teste sua velocidade!',
      href: '/speed-game',
      color: 'from-orange-500 to-red-500',
    },
    {
      title: '🃏 Flashcards',
      description: 'Estude com cartões',
      href: '/flashcards',
      color: 'from-purple-500 to-pink-500',
    },
    {
      title: '🏅 Medalhas',
      description: 'Veja suas conquistas',
      href: '/badges',
      color: 'from-yellow-500 to-amber-600',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-pink-50 pb-24">
      <div className="max-w-lg mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          {/* Profile picture or greeting emoji */}
          <div className="mb-3">
            {user?.photoURL ? (
              <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-purple-200 shadow-md mx-auto">
                <Image
                  src={user.photoURL}
                  alt="Foto de perfil"
                  width={64}
                  height={64}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="text-5xl">👤</div>
            )}
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-1">
            {user?.displayName ? `Olá, ${user.displayName.split(' ')[0]}!` : 'Dashboard'}
          </h1>
          <p className="text-gray-500">Continue seus estudos!</p>
        </div>

        {/* XP Bar */}
        <div className="mb-6">
          <XPBar xp={xp} />
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-gray-100 shadow-sm text-center">
            <p className="text-2xl mb-1">📝</p>
            <p className="text-xl font-bold text-gray-800">{totalExercises}</p>
            <p className="text-xs text-gray-500">exercícios</p>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-gray-100 shadow-sm text-center">
            <p className="text-2xl mb-1">🏅</p>
            <p className="text-xl font-bold text-gray-800">{badgeCount}/{totalBadges}</p>
            <p className="text-xs text-gray-500">medalhas</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-3">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className={`group relative overflow-hidden bg-gradient-to-r ${action.color} rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98]`}
            >
              <div className="relative z-10">
                <h3 className="text-xl font-bold mb-1">{action.title}</h3>
                <p className="text-sm opacity-90">{action.description}</p>
              </div>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-3xl opacity-20 group-hover:translate-x-1 transition-transform">
                →
              </div>
            </Link>
          ))}
        </div>

        {/* Level info */}
        {xp.totalXP > 0 && (
          <div className="mt-8 bg-white rounded-2xl shadow-md border border-gray-100 p-5">
            <h3 className="font-bold text-gray-700 mb-3">📈 Progressão</h3>
            <LevelProgress
              level={xp.level}
              currentXP={xp.currentLevelXP}
              xpToNext={xp.xpToNextLevel}
              showLabel={true}
            />
            <div className="mt-3 space-y-2 text-sm text-gray-500">
              <p>🔥 Sequência atual: <strong>{xp.streak}</strong></p>
              <p>🏆 Melhor sequência: <strong>{xp.bestStreak}</strong></p>
              <p>✨ Total de XP: <strong>{xp.totalXP.toLocaleString()}</strong></p>
            </div>
          </div>
        )}

        {/* Welcome for new users */}
        {totalExercises === 0 && (
          <div className="mt-8 bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-6 text-center">
            <p className="text-3xl mb-3">👋</p>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Bem-vindo ao Escalô Musical!</h3>
            <p className="text-sm text-gray-600 mb-4">
              Comece pelo Modo Treino para aprender as notas na pauta,
              ou vá direto para os Flashcards para estudar as figuras rítmicas!
            </p>
            <Link
              href="/training"
              className="inline-block px-6 py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-all"
            >
              🎯 Começar Treino
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
