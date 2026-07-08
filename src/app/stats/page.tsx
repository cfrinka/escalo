'use client';

import React, { useState, useEffect } from 'react';
import { GameStats } from '@/types';
import { statsService } from '@/services/stats-service';
import { getStorage } from '@/services/storage';
import { percentage } from '@/lib/utils';

export default function StatsPage() {
  const [stats, setStats] = useState<GameStats | null>(null);
  const [showFullHistory, setShowFullHistory] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      const s = statsService.getStats();
      setStats(s);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  if (!stats) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 via-white to-teal-50 pb-24">
        <div className="max-w-lg mx-auto px-4 py-16 text-center">
          <p className="text-gray-400">Carregando estatísticas...</p>
        </div>
      </div>
    );
  }

  const accuracy = percentage(stats.totalCorrect, stats.totalExercises);
  const recentHistory = showFullHistory ? stats.history : stats.history.slice(-7);

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 via-white to-teal-50 pb-24">
      <div className="max-w-lg mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">📊 Estatísticas</h1>
          <p className="text-gray-500">Seu progresso musical</p>
        </div>

        {/* Main stats cards */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <StatCard
            label="XP Total"
            value={stats.totalXP.toLocaleString()}
            icon="✨"
            color="purple"
          />
          <StatCard
            label="Nível"
            value={stats.level.toString()}
            icon="📈"
            color="blue"
          />
          <StatCard
            label="Precisão"
            value={`${accuracy}%`}
            icon="🎯"
            color="green"
          />
          <StatCard
            label="Maior Sequência"
            value={stats.bestStreak.toString()}
            icon="🔥"
            color="orange"
          />
        </div>

        {/* Detailed stats */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 mb-6">
          <h3 className="font-bold text-gray-700 mb-4">📋 Detalhes</h3>
          <div className="space-y-3">
            <DetailRow label="Total de exercícios" value={stats.totalExercises.toString()} />
            <DetailRow label="Acertos" value={stats.totalCorrect.toString()} color="text-green-600" />
            <DetailRow label="Erros" value={stats.totalWrong.toString()} color="text-red-500" />
            <DetailRow label="Tempo médio" value={stats.averageResponseTime > 0 ? `${(stats.averageResponseTime / 1000).toFixed(1)}s` : '-'} />
            <DetailRow label="Dias de estudo" value={stats.history.length.toString()} />
          </div>
        </div>

        {/* Evolution chart */}
        {stats.history.length > 0 && (
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-700">📈 Evolução</h3>
              {stats.history.length > 7 && (
                <button
                  onClick={() => setShowFullHistory(!showFullHistory)}
                  className="text-xs text-purple-600 hover:text-purple-700 font-medium"
                >
                  {showFullHistory ? 'Mostrar menos' : 'Ver tudo'}
                </button>
              )}
            </div>

            {/* Chart bars */}
            <div className="flex items-end gap-1.5 h-32">
              {recentHistory.map((day, i) => {
                const maxExercises = Math.max(
                  ...recentHistory.map(d => d.exercises),
                  1
                );
                const height = (day.exercises / maxExercises) * 100;

                return (
                  <div
                    key={day.date}
                    className="flex-1 flex flex-col items-center gap-1"
                  >
                    <div className="relative w-full flex flex-col items-center justify-end" style={{ height: '100px' }}>
                      {/* Correct bar */}
                      <div
                        className="w-full bg-green-400 rounded-t-sm transition-all duration-300 hover:bg-green-500"
                        style={{
                          height: `${(day.correct / maxExercises) * 100}%`,
                          minHeight: day.correct > 0 ? '4px' : '0',
                        }}
                        title={`${day.date}: ${day.correct} acertos`}
                      />
                      {/* Wrong bar */}
                      {day.wrong > 0 && (
                        <div
                          className="w-full bg-red-300 rounded-t-sm transition-all duration-300 hover:bg-red-400"
                          style={{
                            height: `${(day.wrong / maxExercises) * 100}%`,
                            minHeight: '4px',
                          }}
                          title={`${day.date}: ${day.wrong} erros`}
                        />
                      )}
                    </div>
                    <span className="text-[9px] text-gray-400">
                      {new Date(day.date + 'T12:00:00').toLocaleDateString('pt-BR', {
                        weekday: 'short',
                      }).slice(0, 3)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-4 mt-3 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-green-400 rounded-sm" />
                <span>Acertos</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-red-300 rounded-sm" />
                <span>Erros</span>
              </div>
            </div>
          </div>
        )}

        {/* Empty state */}
        {stats.totalExercises === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl shadow-md border border-gray-100">
            <p className="text-4xl mb-3">🎯</p>
            <p className="text-gray-500">Nenhum exercício realizado ainda.</p>
            <p className="text-sm text-gray-400 mt-1">Comece a treinar para ver suas estatísticas!</p>
          </div>
        )}

        {/* Reset button */}
        <div className="text-center mt-8">
          <button
            onClick={() => {
              if (window.confirm('Tem certeza? Todo o progresso será perdido!')) {
                const storage = getStorage();
                if (storage) {
                  storage.resetAll();
                  setStats({
                    totalExercises: 0,
                    totalCorrect: 0,
                    totalWrong: 0,
                    bestStreak: 0,
                    totalXP: 0,
                    level: 1,
                    averageResponseTime: 0,
                    history: [],
                  });
                }
              }
            }}
            className="px-5 py-2.5 bg-red-50 text-red-500 rounded-xl font-medium hover:bg-red-100 transition-all border border-red-200 text-sm"
          >
            🗑️ Resetar Progresso
          </button>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string;
  icon: string;
  color: 'purple' | 'blue' | 'green' | 'orange';
}) {
  const colorClasses = {
    purple: 'from-purple-100 to-purple-50 border-purple-200 text-purple-700',
    blue: 'from-blue-100 to-blue-50 border-blue-200 text-blue-700',
    green: 'from-green-100 to-green-50 border-green-200 text-green-700',
    orange: 'from-orange-100 to-orange-50 border-orange-200 text-orange-700',
  };

  return (
    <div
      className={`bg-gradient-to-br ${colorClasses[color]} rounded-2xl p-4 border text-center`}
    >
      <p className="text-2xl mb-1">{icon}</p>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs mt-1 opacity-75">{label}</p>
    </div>
  );
}

function DetailRow({ label, value, color = 'text-gray-700' }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-gray-500">{label}</span>
      <span className={`text-sm font-semibold ${color}`}>{value}</span>
    </div>
  );
}
