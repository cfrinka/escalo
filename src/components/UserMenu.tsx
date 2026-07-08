'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import SoundSettings from './SoundSettings';

/**
 * User menu component showing login button or user avatar.
 * Renders inline within the navigation bar.
 */
export default function UserMenu() {
  const { user, authState, signOut } = useAuth();

  if (authState === 'loading') {
    return (
      <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse flex items-center justify-center">
        <span className="text-xs text-gray-400">...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <Link
        href="/auth"
        className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-semibold shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all"
      >
        <span>🔑</span>
        <span>Entrar</span>
      </Link>
    );
  }

  return (
    <div className="relative group">
      <Link
        href="/profile"
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-100 text-purple-700 text-xs font-semibold hover:bg-purple-200 transition-all"
      >
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt="Foto"
            className="w-5 h-5 rounded-full object-cover"
          />
        ) : (
          <span className="text-sm">👤</span>
        )}
        <span className="max-w-[60px] truncate">
          {user.displayName || user.email?.split('@')[0] || 'User'}
        </span>
      </Link>

      {/* Dropdown menu */}
      <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
        <div className="p-3 border-b border-gray-100">
          <p className="text-sm font-medium text-gray-800 truncate">
            {user.displayName || 'Usuário'}
          </p>
          <p className="text-xs text-gray-400 truncate">{user.email}</p>
        </div>
        <div className="p-2">
          <div className="border-t border-gray-100 my-1" />
          <SoundSettings />
          <div className="border-t border-gray-100 my-1" />
          <button
            onClick={() => signOut()}
            className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            🚪 Sair
          </button>
        </div>
      </div>
    </div>
  );
}
