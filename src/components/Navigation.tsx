'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import UserMenu from './UserMenu';

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Início', href: '/dashboard', icon: '🏠' },
  { label: 'Treino', href: '/training', icon: '🎯' },
  { label: 'Jogo', href: '/speed-game', icon: '⚡' },
  { label: 'Flashcards', href: '/flashcards', icon: '🃏' },
  { label: 'Medalhas', href: '/badges', icon: '🏅' },
  { label: 'Estatísticas', href: '/stats', icon: '📊' },
];

export default function Navigation() {
  const pathname = usePathname();
  const { authState } = useAuth();

  // Don't show navigation for unauthenticated users
  if (authState !== 'authenticated') return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] z-40">
      <div className="max-w-2xl mx-auto px-2">
        <div className="flex items-center justify-between py-1">
          <div className="flex items-center justify-around flex-1">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'text-purple-600 scale-105'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className={`text-[10px] font-semibold ${
                    isActive ? 'text-purple-600' : 'text-gray-400'
                  }`}>
                    {item.label}
                  </span>
                  {isActive && (
                    <div className="w-1 h-1 rounded-full bg-purple-600 mt-0.5" />
                  )}
                </Link>
              );
            })}
          </div>
          {/* User menu */}
          <div className="flex-shrink-0 pl-2">
            <UserMenu />
          </div>
        </div>
      </div>
    </nav>
  );
}
