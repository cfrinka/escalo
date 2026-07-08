'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import MusicStaff from '@/components/MusicStaff';
import StreakDisplay from '@/components/StreakDisplay';
import ParticleEffect from '@/components/ParticleEffect';
import { Note, GameResult } from '@/types';
import { generateRandomNote, normalizeNoteInput, formatNotes } from '@/lib/music-theory';
import { getStorage } from '@/services/storage';
import { xpService } from '@/services/xp-service';
import { statsService } from '@/services/stats-service';
import { badgesService } from '@/services/badges-service';
import { audioService } from '@/services/audio-service';
import { useToast } from '@/contexts/ToastContext';

export default function TrainingPage() {
  const toast = useToast();
  const [currentNote, setCurrentNote] = useState<Note | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [correctAnswer, setCorrectAnswer] = useState<string>('');
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [totalWrong, setTotalWrong] = useState(0);
  const [showParticles, setShowParticles] = useState(false);
  const [xpGained, setXpGained] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize
  useEffect(() => {
    const storage = getStorage();
    if (storage) {
      const xp = storage.getXP();
      setStreak(xp.streak);
      setBestStreak(xp.bestStreak);
      const stats = storage.getStats();
      setTotalCorrect(stats.totalCorrect);
      setTotalWrong(stats.totalWrong);
    }
    audioService.init();
    generateNewNote();
    // Focus input
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  const playCurrentNote = useCallback(() => {
    if (!currentNote) return;
    audioService.playPianoNote(currentNote.name, currentNote.octave);
  }, [currentNote]);

  const generateNewNote = useCallback(() => {
    const note = generateRandomNote();
    setCurrentNote(note);
    setInputValue('');
    setFeedback(null);
    setCorrectAnswer('');
    setIsLocked(false);
    setTimeout(() => {
      inputRef.current?.focus();
      // Auto-play the note after a short delay
      setTimeout(() => audioService.playPianoNote(note.name, note.octave), 100);
    }, 50);
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!currentNote || isLocked) return;

    const userAnswer = inputValue.trim();
    if (!userAnswer) return;

    const normalized = normalizeNoteInput(userAnswer);
    const isCorrect = normalized === currentNote.name;

    const result: GameResult = {
      correct: isCorrect,
      expectedAnswer: formatNotes([currentNote]),
      userAnswer: userAnswer,
      responseTimeMs: 0,
      timestamp: Date.now(),
    };

    if (isCorrect) {
      setIsLocked(true);
      setFeedback('correct');
      setShowParticles(true);
      audioService.playCorrect();
      
      const { xpGained: xp, newStreak, newBadges } = xpService.processCorrectAnswer(streak);
      setXpGained(xp);
      setStreak(newStreak);
      setBestStreak(prev => Math.max(prev, newStreak));
      setTotalCorrect(prev => prev + 1);

      statsService.recordResult(result);

      // Unlock and notify for new badges
      if (newBadges.length > 0) {
        const unlocked = badgesService.checkAndUnlockBadges(newBadges);
        if (unlocked.length > 0) {
          audioService.playLevelUp();
          setTimeout(() => {
            const names = unlocked.map(b => `${b.icon} ${b.name}`).join(' e ');
            toast.showToast(`Nova medalha: ${names}!`, 'badge');
          }, 500);
        }
      }

      // Auto-advance after delay
      setTimeout(() => {
        setShowParticles(false);
        generateNewNote();
      }, 1200);
    } else {
      setIsLocked(true);
      setFeedback('wrong');
      setCorrectAnswer(formatNotes([currentNote]));
      audioService.playWrong();
      
      xpService.processWrongAnswer();
      setStreak(0);
      setTotalWrong(prev => prev + 1);

      statsService.recordResult(result);

      // Allow retry after delay
      setTimeout(() => {
        generateNewNote();
      }, 1500);
    }
  }, [currentNote, inputValue, isLocked, streak, generateNewNote]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  }, [handleSubmit]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-indigo-50 pb-24">
      <ParticleEffect active={showParticles} type="correct" />

      <div className="max-w-lg mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">🎯 Modo Treino</h1>
          <p className="text-gray-500">Treino livre sem limites. Digite o nome da nota.</p>
        </div>

        {/* Stats row */}
        <div className="flex items-center justify-between mb-6">
          <StreakDisplay streak={streak} bestStreak={bestStreak} />
          <div className="flex gap-4">
            <div className="text-center">
              <p className="text-lg font-bold text-green-600">{totalCorrect}</p>
              <p className="text-xs text-gray-400">acertos</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-red-500">{totalWrong}</p>
              <p className="text-xs text-gray-400">erros</p>
            </div>
          </div>
        </div>

        {/* XP gained notification */}
        {xpGained > 0 && (
          <div className="text-center mb-4 animate-bounce-subtle">
            <span className="inline-block px-4 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-bold">
              +{xpGained} XP
            </span>
          </div>
        )}

        {/* Music Staff */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-4 flex flex-col items-center gap-3">
          {currentNote && (
            <MusicStaff
              notes={[currentNote]}
              size="lg"
              showTrebleClef={true}
            />
          )}
          {currentNote && (
            <button
              onClick={playCurrentNote}
              className="flex items-center gap-2 px-4 py-2 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-xl font-medium transition-all hover:scale-105 active:scale-95"
              title="Ouvir nota"
              aria-label="Reproduzir nota"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
              <span className="text-sm">Tocar nota</span>
            </button>
          )}
        </div>

        {/* Feedback */}
        {feedback && (
          <div className={`text-center mb-6 animate-scale-in`}>
            <div
              className={`inline-flex items-center gap-3 px-6 py-3 rounded-2xl font-bold text-lg ${
                feedback === 'correct'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              {feedback === 'correct' ? '✅ Correto!' : '❌ Errado!'}
              {feedback === 'wrong' && correctAnswer && (
                <span className="text-sm font-normal">
                  Resposta: <strong>{correctAnswer}</strong>
                </span>
              )}
            </div>
          </div>
        )}

        {/* Input */}
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Digite a nota (C, D, E... ou Dó, Ré, Mi...)"
              className="w-full px-5 py-4 text-lg bg-white border-2 border-gray-200 rounded-2xl focus:border-purple-400 focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all"
              autoComplete="off"
              autoFocus
              disabled={isLocked}
            />
            <button
              type="submit"
              disabled={isLocked || !inputValue.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2.5 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95"
            >
              Verificar
            </button>
          </div>
        </form>

        {/* Tips */}
        <div className="bg-yellow-50 rounded-2xl p-4 border border-yellow-100">
          <p className="text-sm text-yellow-700 font-medium mb-2">💡 Dicas</p>
          <ul className="text-xs text-yellow-600 space-y-1">
            <li>Digite o nome da nota em português (Dó, Ré, Mi...) ou internacional (C, D, E...)</li>
            <li>Não precisa de acentos - o sistema aceita ambos os formatos</li>
            <li>Mantenha o foco: a resposta aparece na pauta!</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
