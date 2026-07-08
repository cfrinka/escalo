'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import RevealOnScroll from '@/components/RevealOnScroll';
import ParallaxLayer from '@/components/ParallaxLayer';

const FEATURES = [
  {
    icon: '🎯',
    title: 'Modo Treino',
    description: 'Treine a leitura de notas musicais na pauta em Clave de Sol. Aprenda no seu ritmo, sem pressão.',
  },
  {
    icon: '⚡',
    title: 'Jogo de Velocidade',
    description: 'Teste seus reflexos! Identifique notas cada vez mais rápido e suba do nível 1 ao 10.',
  },
  {
    icon: '🃏',
    title: 'Flashcards Interativos',
    description: 'Domine figuras rítmicas e notas musicais com cartões que viram e revelam as respostas.',
  },
  {
    icon: '🏆',
    title: 'Gamificação Completa',
    description: 'Ganhe XP, suba de nível, colecione medalhas e acompanhe sua evolução com estatísticas.',
  },
];

const STEPS = [
  {
    icon: '📝',
    title: '1. Crie sua conta',
    description: 'Cadastre-se gratuitamente em segundos. Seu progresso fica salvo na nuvem.',
  },
  {
    icon: '🎵',
    title: '2. Aprenda as notas',
    description: 'Veja a nota desenhada na pauta e digite o nome. Aprenda Dó, Ré, Mi... de forma natural.',
  },
  {
    icon: '🔥',
    title: '3. Evolua com desafios',
    description: 'Ganhe XP, acumule sequências, suba de nível e desbloqueie todas as medalhas!',
  },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      {/* Top header bar */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎵</span>
            <span className="font-bold text-lg text-gray-800">Escalô Musical</span>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <Link
                href="/dashboard"
                className="px-5 py-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-full shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all text-sm"
              >
                Ir para o Dashboard →
              </Link>
            ) : (
              <>
                <Link
                  href="/auth"
                  className="px-4 py-2 text-gray-600 font-medium hover:text-purple-600 transition-colors text-sm"
                >
                  Entrar
                </Link>
                <Link
                  href="/auth"
                  className="px-5 py-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-full shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all text-sm"
                >
                  Criar Conta Grátis
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-purple-700 to-pink-600 text-white">
        {/* Animated background with parallax */}
        <div className="absolute inset-0 opacity-10">
          <ParallaxLayer speed={-0.15} className="absolute top-10 left-10 text-8xl animate-float-slow">♩</ParallaxLayer>
          <ParallaxLayer speed={0.4} className="absolute top-40 right-20 text-7xl animate-float-slower delay-500">♪</ParallaxLayer>
          <ParallaxLayer speed={-0.25} className="absolute bottom-20 left-1/3 text-9xl animate-float-slow delay-1000">♫</ParallaxLayer>
          <ParallaxLayer speed={0.5} className="absolute bottom-40 right-1/4 text-6xl animate-float-slower">♬</ParallaxLayer>
          <ParallaxLayer speed={-0.1} className="absolute top-60 left-[15%] text-5xl animate-float-slow delay-700">𝄞</ParallaxLayer>
        </div>

        <div className="relative max-w-5xl mx-auto px-4 py-24 sm:py-32">
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/15 backdrop-blur-sm rounded-full text-sm font-medium mb-6">
              <span>🎓</span>
              <span>Aprenda leitura musical de forma divertida</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight mb-6">
              A música começa
              <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-yellow-200 to-orange-300">
                com a leitura
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-white/80 max-w-xl mb-10 leading-relaxed">
              Treine sua habilidade de ler partituras musicais com um sistema
              gamificado inspirado no Duolingo. Ideal para iniciantes e músicos
              que querem aperfeiçoar a leitura na Clave de Sol.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              {user ? (
                <Link
                  href="/dashboard"
                  className="px-8 py-4 bg-white text-purple-700 font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all"
                >
                  🎮 Continuar Estudando
                </Link>
              ) : (
                <>
                  <Link
                    href="/auth"
                    className="px-8 py-4 bg-white text-purple-700 font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all"
                  >
                    🚀 Começar Agora
                  </Link>
                  <Link
                    href="/training"
                    className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white font-semibold text-lg rounded-2xl border border-white/20 hover:bg-white/20 hover:scale-105 active:scale-95 transition-all"
                  >
                    🎯 Experimentar Treino
                  </Link>
                </>
              )}
            </div>

            {/* Stats bar */}
            <div className="grid grid-cols-3 gap-8 mt-16 pt-12 border-t border-white/10 w-full max-w-lg">
              <div className="text-center">
                <p className="text-3xl font-bold">7</p>
                <p className="text-sm text-white/60">Figuras rítmicas</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">12</p>
                <p className="text-sm text-white/60">Notas musicais</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">10</p>
                <p className="text-sm text-white/60">Níveis de desafio</p>
              </div>
            </div>
          </div>
        </div>

        {/* Curved divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" className="w-full">
            <path d="M0 60V0C360 30 720 45 1080 30C1260 22.5 1350 11.25 1440 0V60H0Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <RevealOnScroll variant="fade-up" className="py-20 sm:py-28 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <RevealOnScroll variant="fade-down" delay={100}>
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4">
                Tudo que você precisa para aprender
              </h2>
              <p className="text-gray-500 max-w-md mx-auto">
                Ferramentas completas para dominar a leitura musical de forma progressiva e divertida.
              </p>
            </div>
          </RevealOnScroll>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feature, i) => (
              <RevealOnScroll key={feature.title} variant="fade-up" delay={100 + i * 100}>
                <div className="group p-6 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-purple-100 transition-all hover:scale-[1.02]">
                  <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{feature.icon}</div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{feature.description}</p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </RevealOnScroll>

      {/* How it works */}
      <RevealOnScroll variant="fade-up" className="py-20 sm:py-28 bg-gradient-to-b from-purple-50 to-white">
        <div className="max-w-4xl mx-auto px-4">
          <RevealOnScroll variant="fade-down" delay={100}>
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4">
                Como funciona
              </h2>
              <p className="text-gray-500 max-w-md mx-auto">
                Três passos simples para começar sua jornada musical.
              </p>
            </div>
          </RevealOnScroll>

          <div className="grid sm:grid-cols-3 gap-8">
            {STEPS.map((step, i) => (
              <RevealOnScroll key={step.title} variant="fade-up" delay={150 + i * 150}>
                <div className="text-center">
                  <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl">
                    {step.icon}
                  </div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{step.description}</p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </RevealOnScroll>

      {/* Music preview section */}
      <RevealOnScroll variant="scale-in" className="py-16 sm:py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <RevealOnScroll variant="fade-down" delay={50}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-purple-50 text-purple-600 rounded-full text-sm font-medium mb-6">
              <span>🎼</span>
              <span>Clave de Sol</span>
            </div>
          </RevealOnScroll>
          <RevealOnScroll variant="fade-up" delay={100}>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-6">
              Aprenda a ler partituras de verdade
            </h2>
          </RevealOnScroll>
          <RevealOnScroll variant="fade-up" delay={150}>
            <p className="text-gray-500 max-w-lg mx-auto mb-10 leading-relaxed">
              Não importa se você é iniciante absoluto ou já toca um instrumento.
              O Escalô Musical te ajuda a reconhecer notas na pauta com rapidez e precisão.
            </p>
          </RevealOnScroll>

          <RevealOnScroll variant="zoom-in" delay={250}>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-8 border border-purple-100">
              <div className="max-w-sm mx-auto">
                <svg viewBox="0 0 280 120" className="w-full">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <line key={i} x1={20} y1={20 + i * 14} x2={260} y2={20 + i * 14} stroke="#d1d5db" strokeWidth={1.5} />
                  ))}
                  <text x={28} y={48} fontSize={32} fontFamily="serif" fill="#4a5568" textAnchor="middle" dominantBaseline="middle">𝄞</text>
                  {[{ x: 90, y: 48 }, { x: 130, y: 62 }, { x: 170, y: 34 }, { x: 210, y: 76 }].map((note, i) => (
                    <g key={i}>
                      <ellipse cx={note.x} cy={note.y} rx={8} ry={6} fill="#2d3748" />
                      <line x1={note.x + 6} y1={note.y - 5} x2={note.x + 6} y2={note.y - 22} stroke="#2d3748" strokeWidth={1.5} />
                    </g>
                  ))}
                  {['Dó', 'Mi', 'Sol', 'Fá'].map((label, i) => (
                    <text key={i} x={[90, 130, 170, 210][i]} y={[48 + 20, 62 + 20, 34 + 20, 76 + 20][i]} textAnchor="middle" fontSize={10} fill="#6b7280" fontWeight={600}>{label}</text>
                  ))}
                </svg>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </RevealOnScroll>

      {/* CTA Section */}
      <RevealOnScroll variant="zoom-in" className="py-20 sm:py-28 bg-gradient-to-br from-purple-600 via-purple-700 to-pink-600 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 right-10 text-9xl">♪</div>
          <div className="absolute bottom-20 left-10 text-8xl">♫</div>
        </div>
        <div className="relative max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Pronto para começar?
          </h2>
          <p className="text-lg text-white/80 mb-8 max-w-md mx-auto">
            Junte-se a outros estudantes de música e transforme a leitura de partituras em um jogo divertido.
          </p>
          {user ? (
            <Link
              href="/dashboard"
              className="inline-block px-10 py-4 bg-white text-purple-700 font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all"
            >
              🎮 Ir para o Dashboard
            </Link>
          ) : (
            <Link
              href="/auth"
              className="inline-block px-10 py-4 bg-white text-purple-700 font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all"
            >
              🚀 Criar Conta Grátis
            </Link>
          )}
        </div>
      </RevealOnScroll>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xl">🎵</span>
              <span className="font-bold text-white">Escalô Musical</span>
            </div>
            <p className="text-sm">
              Aprenda leitura musical de forma divertida e gamificada.
            </p>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-xs">
            <p>© {new Date().getFullYear()} Escalô Musical. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
