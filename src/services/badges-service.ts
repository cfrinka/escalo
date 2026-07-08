'use client';

import { Badge, BadgeId } from '@/types';
import { getStorage } from './storage';

const BADGE_DEFINITIONS: Record<BadgeId, Omit<Badge, 'unlockedAt'>> = {
  first_note: {
    id: 'first_note',
    name: 'Primeira Nota',
    description: 'Acertou sua primeira nota!',
    icon: '🎵',
  },
  '10_acertos': {
    id: '10_acertos',
    name: '10 Acertos',
    description: 'Acertou 10 notas no total.',
    icon: '⭐',
  },
  '50_acertos': {
    id: '50_acertos',
    name: '50 Acertos',
    description: 'Acertou 50 notas! Continue assim!',
    icon: '🌟',
  },
  '100_acertos': {
    id: '100_acertos',
    name: '100 Acertos',
    description: 'Acertou 100 notas! Você é demais!',
    icon: '💫',
  },
  combo_10: {
    id: 'combo_10',
    name: 'Combo de 10',
    description: 'Conseguiu uma sequência de 10 acertos!',
    icon: '🔥',
  },
  leitor_iniciante: {
    id: 'leitor_iniciante',
    name: 'Leitor Iniciante',
    description: 'Alcançou o nível 5!',
    icon: '📖',
  },
  mestre_clave_sol: {
    id: 'mestre_clave_sol',
    name: 'Mestre da Clave de Sol',
    description: 'Alcançou o nível 10! Domina a Clave de Sol.',
    icon: '🎼',
  },
  colecionador_flashcards: {
    id: 'colecionador_flashcards',
    name: 'Colecionador de Flashcards',
    description: 'Marcou 10 flashcards como "Já sei"!',
    icon: '🃏',
  },
};

export class BadgesService {
  getAllBadges(): Badge[] {
    return Object.values(BADGE_DEFINITIONS).map(b => ({ ...b }));
  }

  getUnlockedBadges(): Badge[] {
    const storage = getStorage();
    if (!storage) return [];
    return storage.getBadges();
  }

  getLockedBadges(): Badge[] {
    const unlocked = this.getUnlockedBadges();
    return this.getAllBadges().filter(
      b => !unlocked.find(u => u.id === b.id)
    );
  }

  unlockBadge(badgeId: BadgeId): Badge | null {
    const storage = getStorage();
    if (!storage) return null;
    if (storage.hasBadge(badgeId)) return null;

    const def = BADGE_DEFINITIONS[badgeId];
    if (!def) return null;

    const badge: Badge = { ...def, unlockedAt: Date.now() };
    storage.addBadge(badge);
    return badge;
  }

  checkAndUnlockBadges(newBadgeIds: BadgeId[]): Badge[] {
    return newBadgeIds
      .map(id => this.unlockBadge(id))
      .filter((b): b is Badge => b !== null);
  }

  getProgress(): { unlocked: number; total: number } {
    const unlocked = this.getUnlockedBadges().length;
    const total = Object.keys(BADGE_DEFINITIONS).length;
    return { unlocked, total };
  }
}

export const badgesService = new BadgesService();
