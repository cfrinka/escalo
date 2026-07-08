'use client';

import React, { useState, useEffect, useCallback } from 'react';
import FlashCard, { FlashCardFace } from '@/components/FlashCard';
import MusicStaff from '@/components/MusicStaff';
import RhythmSymbol from '@/components/RhythmSymbol';
import { RHYTHM_NOTES } from '@/lib/rhythm-data';
import { NOTE_IDS, getNoteFromId } from '@/lib/music-theory';
import { getStorage } from '@/services/storage';
import { badgesService } from '@/services/badges-service';
import { shuffle } from '@/lib/utils';
import { useToast } from '@/contexts/ToastContext';

type DeckType = 'rhythm' | 'notes' | null;

export default function FlashcardsPage() {
  const toast = useToast();
  const [selectedDeck, setSelectedDeck] = useState<DeckType>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [knownCards, setKnownCards] = useState<Set<string>>(new Set());
  const [favoriteCards, setFavoriteCards] = useState<Set<string>>(new Set());
  const [shuffledCards, setShuffledCards] = useState<string[]>([]);  // Initialize data
  useEffect(() => {
    const timer = setTimeout(() => {
      const storage = getStorage();
      if (!storage) return;

      const favorites = storage.getFavoriteCards();
      setFavoriteCards(new Set(favorites));

      const progress = storage.getFlashcardProgress();
      const known = new Set(
        progress.filter(p => p.known).map(p => `${p.deckId}-${p.cardId}`)
      );
      setKnownCards(known);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Get cards for current deck
  const getRhythmCards = useCallback((): string[] => {
    return RHYTHM_NOTES.map(n => n.id);
  }, []);

  const getNoteCards = useCallback((): string[] => {
    return NOTE_IDS;
  }, []);

  // Initialize shuffled cards when deck is selected
  useEffect(() => {
    const timer = setTimeout(() => {
      if (selectedDeck === 'rhythm') {
        setShuffledCards(shuffle(getRhythmCards()));
        setCurrentIndex(0);
      } else if (selectedDeck === 'notes') {
        setShuffledCards(shuffle(getNoteCards()));
        setCurrentIndex(0);
      } else {
        setShuffledCards([]);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [selectedDeck, getRhythmCards, getNoteCards]);

  const currentCardId = shuffledCards[currentIndex];

  const getRhythmCardFace = (noteId: string): FlashCardFace | null => {
    const note = RHYTHM_NOTES.find(n => n.id === noteId);
    if (!note) return null;

    return {
      front: (
        <div className="flex flex-col items-center gap-4">
          <RhythmSymbol type={note.symbol} size={140} />
        </div>
      ),
      back: (
        <div className="flex flex-col items-center gap-3 text-center">
          <h3 className="text-2xl font-bold text-gray-800">{note.namePT}</h3>
          <p className="text-sm text-gray-500 italic">{note.nameEN}</p>
          <div className="w-16 h-px bg-gray-300" />
          <p className="text-gray-600">{note.description}</p>
          <div className="mt-2 px-4 py-2 bg-purple-100 rounded-lg">
            <span className="text-purple-700 font-bold">
              {note.beats >= 1
                ? `Vale ${note.beats} ${note.beats === 1 ? 'tempo' : 'tempos'}`
                : `Vale ${note.beats * 2}/2 tempo`
              }
            </span>
          </div>
        </div>
      ),
    };
  };

  const getNoteCardFace = (noteId: string): FlashCardFace | null => {
    let note;
    try {
      note = getNoteFromId(noteId);
    } catch {
      return null;
    }

    return {
      front: (
        <div className="flex flex-col items-center gap-3">
          <MusicStaff notes={[note]} size="md" showTrebleClef={true} />
        </div>
      ),
      back: (
        <div className="flex flex-col items-center gap-3 text-center">
          <h3 className="text-3xl font-bold text-purple-700">{note.namePT}</h3>
          <p className="text-xl text-gray-500">{note.name}</p>
          <div className="w-16 h-px bg-gray-300" />
          <p className="text-sm text-gray-400">
            Oitava {note.octave}
          </p>
        </div>
      ),
    };
  };

  const getCurrentCard = (): FlashCardFace | null => {
    if (currentCardId === undefined) return null;

    if (selectedDeck === 'rhythm') {
      return getRhythmCardFace(currentCardId);
    } else if (selectedDeck === 'notes') {
      return getNoteCardFace(currentCardId);
    }
    return null;
  };

  const handleNext = () => {
    if (currentIndex < shuffledCards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleShuffle = () => {
    setShuffledCards(shuffle(shuffledCards));
    setCurrentIndex(0);
  };

  const handleKnown = () => {
    if (currentCardId === undefined) return;
    const storage = getStorage();
    if (!storage) return;

    const deckKey = `${selectedDeck}-${currentCardId}`;
    const newKnown = new Set(knownCards);

    if (newKnown.has(deckKey)) {
      newKnown.delete(deckKey);
    } else {
      newKnown.add(deckKey);
      storage.updateFlashcardProgress({
        deckId: selectedDeck!,
        cardId: currentCardId,
        known: true,
        favorite: favoriteCards.has(deckKey),
        timesReviewed: 1,
      });

      // Check collector badge
      if (newKnown.size >= 10) {
        const badge = badgesService.unlockBadge('colecionador_flashcards');
        if (badge) {
          toast.showToast(`Nova medalha: ${badge.icon} ${badge.name}!`, 'badge');
        }
      }
    }

    setKnownCards(newKnown);
  };

  const handleFavorite = () => {
    if (currentCardId === undefined) return;
    const storage = getStorage();
    if (!storage) return;

    const deckKey = `${selectedDeck}-${currentCardId}`;
    const newFavorites = new Set(favoriteCards);

    if (newFavorites.has(deckKey)) {
      newFavorites.delete(deckKey);
    } else {
      newFavorites.add(deckKey);
    }

    setFavoriteCards(newFavorites);
    storage.toggleFavoriteCard(deckKey);
  };

  // Deck selection screen
  if (!selectedDeck) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-pink-50 pb-24">
        <div className="max-w-lg mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">🎴 Flashcards</h1>
            <p className="text-gray-500">Escolha um baralho para estudar</p>
          </div>

          <div className="grid gap-4">
            <button
              onClick={() => setSelectedDeck('rhythm')}
              className="p-6 bg-white rounded-2xl shadow-lg border-2 border-transparent hover:border-purple-300 transition-all hover:scale-[1.02] active:scale-[0.98] text-left group"
            >
              <div className="flex items-center gap-4">
                <div className="text-4xl">🎵</div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800 group-hover:text-purple-600 transition-colors">
                    Figuras Rítmicas
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Aprenda os nomes e valores das figuras musicais
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {getRhythmCards().length} cartões
                  </p>
                </div>
              </div>
            </button>

            <button
              onClick={() => setSelectedDeck('notes')}
              className="p-6 bg-white rounded-2xl shadow-lg border-2 border-transparent hover:border-pink-300 transition-all hover:scale-[1.02] active:scale-[0.98] text-left group"
            >
              <div className="flex items-center gap-4">
                <div className="text-4xl">🎼</div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800 group-hover:text-pink-600 transition-colors">
                    Notas Musicais
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Identifique notas na pauta em Clave de Sol
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {getNoteCards().length} cartões
                  </p>
                </div>
              </div>
            </button>
          </div>

          {/* Known cards summary */}
          {knownCards.size > 0 && (
            <div className="mt-6 p-4 bg-green-50 rounded-2xl text-center">
              <p className="text-green-700 font-semibold">
                ⭐ {knownCards.size} cartões dominados!
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  const card = getCurrentCard();

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-pink-50 pb-24">
      <div className="max-w-lg mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setSelectedDeck(null)}
            className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-600 rounded-xl shadow-sm border border-gray-200 transition-all hover:scale-105 active:scale-95 font-medium"
          >
            ← Voltar
          </button>
          <h2 className="text-xl font-bold text-gray-800">
            {selectedDeck === 'rhythm' ? '🎵 Figuras Rítmicas' : '🎼 Notas Musicais'}
          </h2>
          <div className="w-20" /> {/* spacer */}
        </div>

        {/* Flashcard */}
        {card ? (
          <div className="flex justify-center">
            <FlashCard
              card={card}
              onNext={handleNext}
              onPrev={handlePrev}
              onShuffle={handleShuffle}
              onKnown={handleKnown}
              onFavorite={handleFavorite}
              isFavorite={favoriteCards.has(`${selectedDeck}-${currentCardId}`)}
              isKnown={knownCards.has(`${selectedDeck}-${currentCardId}`)}
              cardIndex={currentIndex}
              totalCards={shuffledCards.length}
              showActions={true}
            />
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">Nenhum cartão disponível.</p>
            <button
              onClick={() => setSelectedDeck(null)}
              className="mt-4 px-6 py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-all"
            >
              Escolher outro baralho
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
