'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function AuthPage() {
  const router = useRouter();
  const { signIn, signUp, signInWithGoogle, resetPassword, authState } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  // Redirect if already authenticated
  React.useEffect(() => {
    if (authState === 'authenticated') {
      router.push('/');
    }
  }, [authState, router]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      setLoading(true);

      try {
        if (mode === 'login') {
          await signIn(email, password);
        } else {
          if (!displayName.trim()) {
            setError('Por favor, insira seu nome.');
            setLoading(false);
            return;
          }
          await signUp(email, password, displayName);
        }
        router.push('/');
      } catch (err: unknown) {
        const error = err as { code?: string; message?: string };
        const code = error?.code || '';
        if (code === 'auth/user-not-found' || code === 'auth/invalid-credential') {
          setError('Email ou senha inválidos.');
        } else if (code === 'auth/email-already-in-use') {
          setError('Este email já está cadastrado.');
        } else if (code === 'auth/weak-password') {
          setError('A senha deve ter pelo menos 6 caracteres.');
        } else if (code === 'auth/invalid-email') {
          setError('Email inválido.');
        } else {
          setError('Erro ao autenticar. Verifique suas credenciais.');
        }
      } finally {
        setLoading(false);
      }
    },
    [mode, email, password, displayName, signIn, signUp, router]
  );

  const handlePasswordReset = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      setResetSent(false);
      setLoading(true);

      try {
        await resetPassword(email);
        setResetSent(true);
      } catch (err: unknown) {
        const error = err as { code?: string; message?: string };
        const code = error?.code || '';
        if (code === 'auth/user-not-found') {
          setError('Nenhuma conta encontrada com este email.');
        } else if (code === 'auth/invalid-email') {
          setError('Email inválido.');
        } else {
          setError('Erro ao enviar email. Tente novamente.');
        }
      } finally {
        setLoading(false);
      }
    },
    [email, resetPassword]
  );

  const handleGoogleSignIn = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
      router.push('/');
    } catch (err: unknown) {
      // Log full error to console for debugging
      console.error('Google sign-in error:', err);

      const error = err as { code?: string; message?: string };
      const code = error?.code || '';
      const message = error?.message || '';

      if (code === 'auth/popup-closed-by-user') return;
      if (code === 'auth/cancelled-popup-request') return;
      if (code === 'auth/popup-blocked') {
        setError('Popup bloqueado. Permita popups para este site.');
      } else if (code === 'auth/operation-not-allowed') {
        setError('Google não ativado. Ative o Google no Firebase Console > Authentication > Sign-in method.');
      } else if (code === 'auth/unauthorized-domain') {
        setError('Domínio não autorizado. Adicione este domínio no Firebase Console > Authentication > Settings.');
      } else if (code === 'auth/credential-already-in-use' || code === 'auth/account-exists-with-different-credential') {
        setError('Este email já está vinculado a outro método de login.');
      } else if (message.includes('Firebase Auth not available')) {
        setError('Firebase Auth não disponível. Verifique as variáveis de ambiente.');
      } else {
        setError(`Erro ao entrar com Google: ${message}`);
      }
    } finally {
      setLoading(false);
    }
  }, [signInWithGoogle, router]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-pink-50 pb-24 flex items-center justify-center">
      <div className="w-full max-w-md mx-auto px-4">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🎵</div>
          <h1 className="text-3xl font-bold text-gray-800 mb-1">Escalô Musical</h1>
          <p className="text-gray-500">
            {mode === 'login'
              ? 'Entre na sua conta para continuar'
              : mode === 'signup'
                ? 'Crie sua conta e salve seu progresso'
                : 'Redefina sua senha'}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          {/* Mode toggle */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
            {(['login', 'signup', 'reset'] as const).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  setError('');
                  setResetSent(false);
                }}
                className={`flex-1 py-2 rounded-lg font-medium text-sm transition-all ${
                  mode === m
                    ? 'bg-white text-purple-700 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {m === 'login' ? 'Entrar' : m === 'signup' ? 'Cadastrar' : 'Redefinir'}
              </button>
            ))}
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 text-center">
              {error}
            </div>
          )}

          {/* Reset password form */}
          {mode === 'reset' ? (
            <form onSubmit={handlePasswordReset} className="space-y-4">
              {resetSent ? (
                <div className="p-4 bg-green-50 border border-green-200 rounded-xl text-center">
                  <p className="text-green-700 font-semibold mb-1">📧 Email enviado!</p>
                  <p className="text-sm text-green-600">
                    Verifique sua caixa de entrada e siga as instruções para redefinir sua senha.
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-sm text-gray-500 mb-2">
                    Digite seu email e enviaremos um link para redefinir sua senha.
                  </p>
                  <div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seu@email.com"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all"
                      autoComplete="email"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading || !email.trim()}
                    className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Enviando...' : 'Enviar link de redefinição'}
                  </button>
                </>
              )}
            </form>
          ) : (
            /* Login / Signup form */
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label htmlFor="displayName" className="block text-sm font-medium text-gray-700 mb-1">
                    Nome
                  </label>
                  <input
                    id="displayName"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all"
                    autoComplete="name"
                  />
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all"
                  autoComplete="email"
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  Senha
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  minLength={6}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Aguarde...' : mode === 'login' ? 'Entrar' : 'Criar Conta'}
              </button>
            </form>
          )}

          {/* Divider + Google — only on login/signup */}
          {mode !== 'reset' && (
            <>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-3 bg-white text-gray-400">ou</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full py-3 flex items-center justify-center gap-3 bg-white border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Entrar com Google
              </button>
            </>
          )}

          <div className="mt-6 text-center">
            <Link href="/" className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
              ← Continuar sem conta
            </Link>
          </div>
        </div>

        {/* Cloud sync info */}
        <div className="mt-4 bg-blue-50 rounded-xl p-3 border border-blue-100">
          <p className="text-xs text-blue-600 text-center">
            ☁️ Com uma conta, seu progresso fica salvo na nuvem
            e pode ser acessado de qualquer dispositivo!
          </p>
        </div>
      </div>
    </div>
  );
}
