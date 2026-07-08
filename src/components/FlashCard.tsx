'use client';

import React, { useState, useCallback } from 'react';

export interface FlashCardFace {
  front: React.ReactNode;
  back: React.ReactNode;
}

interface FlashCardProps {
  card: FlashCardFace;
  flipped?: boolean;
  onFlip?: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  onShuffle?: () => void;
  onKnown?: () => void;
  onFavorite?: () => void;
  isFavorite?: boolean;
  isKnown?: boolean;
  showActions?: boolean;
  cardIndex?: number;
  totalCards?: number;
}

/**
 * Animated flashcard with flip effect.
 */
export default function FlashCard({
  card,
  flipped: externalFlipped,
  onFlip,
  onNext,
  onPrev,
  onShuffle,
  onKnown,
  onFavorite,
  isFavorite,
  isKnown,
  showActions = true,
  cardIndex,
  totalCards,
}: FlashCardProps) {
  const [internalFlipped, setInternalFlipped] = useState(false);
  const isFlipped = externalFlipped ?? internalFlipped;

  const handleFlip = useCallback(() => {
    if (onFlip) {
      onFlip();
    } else {
      setInternalFlipped(!internalFlipped);
    }
  }, [internalFlipped, onFlip]);

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Card counter */}
      {totalCards && cardIndex !== undefined && (
        <p className="text-sm text-gray-500 font-medium">
          {cardIndex + 1} de {totalCards}
        </p>
      )}

      {/* Card container */}
      <div
        className="relative w-72 h-96 sm:w-80 sm:h-[420px] cursor-pointer perspective-1000"
        onClick={handleFlip}
      >
        <div
          className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Front */}
          <div className="absolute inset-0 bg-white rounded-2xl shadow-xl border-2 border-purple-100 overflow-hidden backface-hidden">
            <div className="flex items-center justify-center h-full p-6">
              {card.front}
            </div>
            <div className="absolute bottom-4 left-0 right-0 text-center">
              <p className="text-xs text-gray-400">Clique para ver resposta</p>
            </div>
          </div>

          {/* Back */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl shadow-xl border-2 border-pink-200 overflow-hidden backface-hidden rotate-y-180">
            <div className="flex items-center justify-center h-full p-6">
              {card.back}
            </div>
            <div className="absolute bottom-4 left-0 right-0 text-center">
              <p className="text-xs text-gray-400">Clique para ver símbolo</p>
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      {showActions && (
        <div className="flex flex-col items-center gap-3 w-full max-w-sm">
          <div className="flex gap-3">
            {/* Navigation */}
            {onPrev && (
              <button
                onClick={onPrev}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-all hover:scale-105 active:scale-95"
                aria-label="Anterior"
              >
                ◀ Anterior
              </button>
            )}
            {onShuffle && (
              <button
                onClick={onShuffle}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-all hover:scale-105 active:scale-95"
                aria-label="Embaralhar"
              >
                🔀
              </button>
            )}
            {onNext && (
              <button
                onClick={onNext}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-all hover:scale-105 active:scale-95"
                aria-label="Próximo"
              >
                Próximo ▶
              </button>
            )}
          </div>

          {/* Status buttons */}
          <div className="flex gap-3">
            {onKnown && (
              <button
                onClick={onKnown}
                className={`px-5 py-2.5 rounded-xl font-medium transition-all hover:scale-105 active:scale-95 ${
                  isKnown
                    ? 'bg-yellow-100 text-yellow-700 border-2 border-yellow-300'
                    : 'bg-gray-100 text-gray-600 hover:bg-yellow-50 hover:border-yellow-200 border-2 border-transparent'
                }`}
                aria-label="Marcar como conhecido"
              >
                ⭐ Já sei
              </button>
            )}
            {onFavorite && (
              <button
                onClick={onFavorite}
                className={`px-5 py-2.5 rounded-xl font-medium transition-all hover:scale-105 active:scale-95 ${
                  isFavorite
                    ? 'bg-red-50 text-red-600 border-2 border-red-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:border-red-200 border-2 border-transparent'
                }`}
                aria-label="Favoritar"
              >
                {isFavorite ? '❤️' : '🤍'} Favorito
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
