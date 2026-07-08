'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import ProfilePictureUpload from '@/components/ProfilePictureUpload';

export default function ProfilePage() {
  const router = useRouter();
  const { user, authState, updateDisplayName } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Redirect to auth if not logged in
  React.useEffect(() => {
    if (authState === 'unauthenticated') {
      router.push('/auth');
    }
  }, [authState, router]);

  const handleSave = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setMessage(null);

      const name = displayName.trim();
      if (!name) {
        setMessage({ type: 'error', text: 'O nome não pode ficar vazio.' });
        return;
      }

      setSaving(true);
      try {
        await updateDisplayName(name);
        setMessage({ type: 'success', text: 'Nome atualizado com sucesso!' });
      } catch (err: unknown) {
        const error = err as { message?: string };
        setMessage({ type: 'error', text: error?.message || 'Erro ao atualizar. Tente novamente.' });
      } finally {
        setSaving(false);
      }
    },
    [displayName, updateDisplayName]
  );

  // Show loading state
  if (authState === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-pink-50 pb-24 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-pink-50 pb-24">
      <div className="max-w-lg mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-1">Meu Perfil</h1>
          <p className="text-gray-500">Gerencie suas informações pessoais</p>
        </div>

        {/* Profile picture card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-6">
          <h3 className="font-bold text-gray-700 mb-4">📸 Foto do Perfil</h3>
          <ProfilePictureUpload currentPhotoURL={user.photoURL} />
        </div>

        {/* Account info card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-6">
          <h3 className="font-bold text-gray-700 mb-4">📋 Informações da Conta</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
              <p className="text-gray-800 font-medium bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
                {user.email}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Provedor de login
              </label>
              <p className="text-gray-800 font-medium bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
                {user.providerData[0]?.providerId === 'google.com' ? 'Google' : 'Email e senha'}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Conta criada em</label>
              <p className="text-gray-800 font-medium bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
                {user.metadata.creationTime
                  ? new Date(user.metadata.creationTime).toLocaleDateString('pt-BR')
                  : '-'}
              </p>
            </div>
          </div>
        </div>

        {/* Edit display name card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <h3 className="font-bold text-gray-700 mb-4">✏️ Editar Nome</h3>

          {message && (
            <div
              className={`mb-4 p-3 rounded-xl text-sm text-center ${
                message.type === 'success'
                  ? 'bg-green-50 border border-green-200 text-green-700'
                  : 'bg-red-50 border border-red-200 text-red-600'
              }`}
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label htmlFor="displayName" className="block text-sm font-medium text-gray-700 mb-1">
                Nome de exibição
              </label>
              <input
                id="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Seu nome"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all"
                autoComplete="name"
                required
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </form>
        </div>

        {/* Back link */}
        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
            ← Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}
