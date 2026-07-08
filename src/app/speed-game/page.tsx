'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import MusicStaff from '@/components/MusicStaff';
import LevelProgress from '@/components/LevelProgress';
import StreakDisplay from '@/components/StreakDisplay';
import ParticleEffect from '@/components/ParticleEffect';
import { Note, GameResult } from '@/types';
import {
  generateNoteSequence,
  formatNotes,
  parseNotesInput,
} from '@/lib/music-theory';
import { getStorage } from '@/services/storage';
import { xpService } from '@/services/xp-service';
import { statsService } from '@/services/stats-service';
import { badgesService } from '@/services/badges-service';
import { audioService } from '@/services/audio-service';
import { timeLimitForLevel } from '@/lib/utils';
import { useToast } from '@/contexts/ToastContext';

export default function SpeedGamePage() {
  const toast = useToast();
  const [notes, setNotes] = useState<Note[]>([]);
  const [level, setLevel] = useState(1);
  const [inputValue, setInputValue] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [levelStreak, setLevelStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [showParticles, setShowParticles] = useState(false);
  const [xpGained, setXpGained] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [averageTime, setAverageTime] = useState(0);
  const [timeLimit, setTimeLimit] = useState(30000);
  const [timeLeft, setTimeLeft] = useState(30000);
  const [userXP, setUserXP] = useState({ totalXP: 0, level: 1, currentLevelXP: 0, xpToNextLevel: 100, streak: 0, bestStreak: 0, lastAnswerCorrect: false });
  const [xpNotification, setXpNotification] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const answerStartTime = useRef(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Use refs to avoid stale closure issues in timeout/timer callbacks
  const stateRef = useRef({
    notes,
    level,
    streak,
    levelStreak,
    totalCorrect,
    totalAttempts,
    timeLimit,
  });

  // Keep refs in sync
  useEffect(() => {
    stateRef.current = {
      notes,
      level,
      streak,
      levelStreak,
      totalCorrect,
      totalAttempts,
      timeLimit,
    };
  });

  // Load user data
  useEffect(() => {
    const timer = setTimeout(() => {
      const storage = getStorage();
      if (storage) {
        const xp = storage.getXP();
        setUserXP(xp);
        setStreak(xp.streak);
        setBestStreak(xp.bestStreak);
      }
    }, 0);
    audioService.init();
    return () => clearTimeout(timer);
  }, []);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleTimeout = useCallback(() => {
    const { notes: currentNotes, level: currentLevel, totalCorrect: currentCorrect, totalAttempts: currentAttempts, timeLimit: currentLimit } = stateRef.current;

    if (timerRef.current) clearInterval(timerRef.current);
    setIsLocked(true);
    setFeedback('wrong');
    const answerStr = formatNotes(currentNotes);
    setCorrectAnswer(answerStr);
    audioService.playWrong();
    xpService.processWrongAnswer();
    setStreak(0);
    setLevelStreak(0);

    const result: GameResult = {
      correct: false,
      expectedAnswer: answerStr,
      userAnswer: '(tempo esgotado)',
      responseTimeMs: currentLimit,
      timestamp: Date.now(),
    };
    statsService.recordResult(result);
    setTotalAttempts(prev => prev + 1);
    setAccuracy(Math.round((currentCorrect / (currentAttempts + 1)) * 100));

    setTimeout(() => {
      generateLevel(currentLevel);
    }, 1500);
  }, []);

  const generateLevel = useCallback((lvl: number) => {
    const newNotes = generateNoteSequence(lvl);
    setNotes(newNotes);
    setInputValue('');
    setFeedback(null);
    setCorrectAnswer('');
    setIsLocked(false);
    setShowParticles(false);
    setXpGained(0);

    const limit = timeLimitForLevel(lvl);
    setTimeLimit(limit);
    setTimeLeft(limit);
    answerStartTime.current = Date.now();

    // Start countdown timer
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 100) {
          clearInterval(timerRef.current!);
          handleTimeout();
          return 0;
        }
        return prev - 100;
      });
    }, 100);

    setTimeout(() => {
      inputRef.current?.focus();
      // Auto-play the notes in sequence after a short delay
      newNotes.forEach((note, i) => {
        setTimeout(() => audioService.playPianoNote(note.name, note.octave), 200 + i * 250);
      });
    }, 50);
  }, [handleTimeout]);

  const playCurrentNotes = useCallback(() => {
    const { notes: currentNotes } = stateRef.current;
    if (currentNotes.length === 0) return;
    // Play each note sequentially with a short arpeggio interval
    currentNotes.forEach((note, i) => {
      setTimeout(() => {
        audioService.playPianoNote(note.name, note.octave);
      }, i * 250);
    });
  }, []);

  const startGame = useCallback(() => {
    setGameStarted(true);
    setLevel(1);
    setLevelStreak(0);
    setScore(0);
    setTotalAttempts(0);
    setTotalCorrect(0);
    setAverageTime(0);
    generateLevel(1);
  }, [generateLevel]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!stateRef.current.notes.length || isLocked) return;

    const userAnswer = inputValue.trim();
    if (!userAnswer) return;

    const responseTime = Date.now() - answerStartTime.current;
    if (timerRef.current) clearInterval(timerRef.current);

    const { notes: currentNotes, level: currentLevel, streak: currentStreak, levelStreak: currentLevelStreak } = stateRef.current;

    // Parse user's answer
    const userNotes = parseNotesInput(userAnswer);
    const expectedNames = currentNotes.map(n => n.name);
    const isCorrect =
      userNotes.length === expectedNames.length &&
      userNotes.every((n, i) => n === expectedNames[i]);

    const result: GameResult = {
      correct: isCorrect,
      expectedAnswer: formatNotes(currentNotes),
      userAnswer: userAnswer,
      responseTimeMs: responseTime,
      timestamp: Date.now(),
    };

    setTotalAttempts(prev => prev + 1);

    if (isCorrect) {
      setIsLocked(true);
      setFeedback('correct');
      setShowParticles(true);
      audioService.playCorrect();

      const { xpGained: xp, newStreak, newBadges } = xpService.processCorrectAnswer(currentStreak);
      setXpGained(xp);
      setXpNotification(xp);
      setStreak(newStreak);
      setBestStreak(prev => Math.max(prev, newStreak));
      setTotalCorrect(prev => prev + 1);
      setScore(prev => prev + 10 + Math.max(0, Math.floor((stateRef.current.timeLimit - responseTime) / 1000)));
      setAverageTime(prev => prev === 0 ? responseTime : Math.round((prev * currentStreak + responseTime) / (currentStreak + 1)));
      setAccuracy(Math.round(((currentStreak + 1) / (stateRef.current.totalAttempts + 1)) * 100));

      // Update level streak
      const newLevelStreak = currentLevelStreak + 1;
      setLevelStreak(newLevelStreak);

      statsService.recordResult(result);

      // Update XP bar
      const storage = getStorage();
      if (storage) {
        setUserXP(storage.getXP());
      }

      // Unlock and notify for new badges
      if (newBadges.length > 0) {
        const unlocked = badgesService.checkAndUnlockBadges(newBadges);
        if (unlocked.length > 0) {
          const names = unlocked.map(b => `${b.icon} ${b.name}`).join(' e ');
          setTimeout(() => toast.showToast(`Nova medalha: ${names}!`, 'badge'), 600);
        }
      }

      // Check for level up (10 consecutive correct)
      if (newLevelStreak >= 10 && currentLevel < 10) {
        const newLevel = currentLevel + 1;
        setLevel(newLevel);
        setLevelStreak(0);
        audioService.playLevelUp();
        setShowParticles(true);

        // Check for master badge via badgesService
        const masterBadge = badgesService.unlockBadge('mestre_clave_sol');
        if (masterBadge) {
          setTimeout(() => toast.showToast(`Nova medalha: ${masterBadge.icon} ${masterBadge.name}!`, 'badge'), 800);
        }

        setTimeout(() => {
          generateLevel(newLevel);
        }, 1500);
      } else {
        setTimeout(() => {
          setShowParticles(false);
          generateLevel(currentLevel);
        }, 1000);
      }
    } else {
      setIsLocked(true);
      setFeedback('wrong');
      setCorrectAnswer(formatNotes(currentNotes));
      audioService.playWrong();

      xpService.processWrongAnswer();
      setStreak(0);
      setLevelStreak(0);
      setAccuracy(Math.round((currentStreak / (stateRef.current.totalAttempts + 1)) * 100));

      statsService.recordResult(result);

      setTimeout(() => {
        generateLevel(currentLevel);
      }, 1500);
    }
  }, [inputValue, isLocked, generateLevel]);

  // Start screen
  if (!gameStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-yellow-50 pb-24">
        <div className="max-w-lg mx-auto px-4 py-16 text-center">
          <div className="text-6xl mb-6">⚡</div>
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Jogo de Velocidade</h1>
          <p className="text-gray-500 mb-8 leading-relaxed">
            Identifique as notas na pauta o mais rápido possível!<br />
            A cada 10 acertos consecutivos, você sobe de nível.<br />
            <span className="font-semibold text-orange-500">Nível 1</span>: 1 nota ·{' '}
            <span className="font-semibold text-orange-500">Nível 10</span>: 10 notas!
          </p>

          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 text-left">
            <h3 className="font-bold text-gray-700 mb-3">📖 Como funciona</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✅</span>
                <span>Digite o nome das notas (ex: C E G ou Dó Ré Mi)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-500 mt-0.5">⏱️</span>
                <span>Tempo limite diminui a cada nível</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-purple-500 mt-0.5">📈</span>
                <span>10 acertos consecutivos = sobe de nível</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">❌</span>
                <span>Erro encerra a sequência, mas não desce de nível</span>
              </li>
            </ul>
          </div>

          <button
            onClick={startGame}
            className="px-10 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xl font-bold rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all"
          >
            🎮 Começar Jogo!
          </button>
        </div>
      </div>
    );
  }

  const timerPercent = (timeLeft / timeLimit) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-yellow-50 pb-24">
      <ParticleEffect active={showParticles} type="celebration" />

      <div className="max-w-lg mx-auto px-4 py-8">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-4">
          <LevelProgress
            level={level}
            currentXP={userXP.currentLevelXP}
            xpToNext={userXP.xpToNextLevel}
            showLabel={true}
          />
          <div className="text-right">
            <p className="text-sm font-bold text-gray-700">Nível {level}/10</p>
            <p className="text-xs text-gray-400">{score} pts</p>
          </div>
        </div>

        {/* Timer bar */}
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-4">
          <div
            className={`h-full rounded-full transition-all duration-100 ${
              timerPercent > 50 ? 'bg-green-500' : timerPercent > 25 ? 'bg-orange-500' : 'bg-red-500'
            }`}
            style={{ width: `${timerPercent}%` }}
          />
        </div>

        {/* Stats row */}
        <div className="flex items-center justify-between mb-6">
          <StreakDisplay streak={streak} bestStreak={bestStreak} />
          <div className="flex gap-3 text-center">
            <div>
              <p className="text-lg font-bold text-purple-600">{levelStreak}/10</p>
              <p className="text-xs text-gray-400">p/ subir</p>
            </div>
            <div>
              <p className="text-lg font-bold text-green-600">{accuracy}%</p>
              <p className="text-xs text-gray-400">precisão</p>
            </div>
            {averageTime > 0 && (
              <div>
                <p className="text-lg font-bold text-gray-700">{(averageTime / 1000).toFixed(1)}s</p>
                <p className="text-xs text-gray-400">médio</p>
              </div>
            )}
          </div>
        </div>

        {/* XP notification */}
        {xpNotification > 0 && (
          <div className="text-center mb-3 animate-bounce-subtle">
            <span className="inline-block px-4 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-bold">
              +{xpNotification} XP
            </span>
          </div>
        )}

        {/* Level indicator */}
        <div className="text-center mb-3">
          <span className="inline-block px-4 py-1.5 bg-gradient-to-r from-orange-100 to-yellow-100 text-orange-700 rounded-full text-sm font-bold">
            {notes.length === 1 ? '🎵 Uma nota' : `🎵 ${notes.length} notas`}
          </span>
        </div>

        {/* Music Staff */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-4 flex flex-col items-center gap-3">
          {notes.length > 0 && (
            <MusicStaff
              notes={notes}
              size="lg"
              showTrebleClef={true}
            />
          )}
          {notes.length > 0 && (
            <button
              onClick={playCurrentNotes}
              className="flex items-center gap-2 px-4 py-2 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded-xl font-medium transition-all hover:scale-105 active:scale-95"
              title="Ouvir notas"
              aria-label="Reproduzir notas"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
              <span className="text-sm">Tocar notas</span>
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
              {feedback === 'correct' && xpNotification > 0 && (
                <span className="text-sm font-normal text-purple-600">
                  +{xpGained} XP
                </span>
              )}
            </div>
          </div>
        )}

        {/* Input */}
        <form onSubmit={handleSubmit}>
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                notes.length === 1
                  ? 'Digite a nota (C, D, E... ou Dó, Ré, Mi...)'
                  : `Digite ${notes.length} notas (ex: C E G ou Dó Ré Mi)`
              }
              className="w-full px-5 py-4 text-lg bg-white border-2 border-gray-200 rounded-2xl focus:border-orange-400 focus:outline-none focus:ring-4 focus:ring-orange-100 transition-all"
              autoComplete="off"
              autoFocus
              disabled={isLocked}
            />
            <button
              type="submit"
              disabled={isLocked || !inputValue.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95"
            >
              ⚡ Ir!
            </button>
          </div>
        </form>

        {/* Tips */}
        <div className="mt-4 bg-yellow-50 rounded-2xl p-4 border border-yellow-100">
          <p className="text-xs text-yellow-700">
            💡 Separe as notas com espaço (ex: &quot;C E G&quot;) ou digite juntas (ex: &quot;CEG&quot;).
            Aceito tanto formato internacional (C, D, E) quanto português (Dó, Ré, Mi).
          </p>
        </div>
      </div>
    </div>
  );
}
