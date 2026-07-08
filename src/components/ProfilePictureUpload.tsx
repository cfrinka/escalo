'use client';

import React, { useRef, useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface ProfilePictureUploadProps {
  currentPhotoURL: string | null;
}

export default function ProfilePictureUpload({ currentPhotoURL }: ProfilePictureUploadProps) {
  const { updatePhotoURL } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setError('Formato inválido. Use JPEG, PNG, WebP ou GIF.');
      setPreview(null);
      setSelectedFile(null);
      return;
    }

    setError(null);
    setSuccess(false);
    setCompressing(true);

    try {
      // Compress the image (if needed)
      const { compressImage } = await import('@/services/upload-service');
      const compressed = await compressImage(file);
      setSelectedFile(compressed);

      // Create a local preview from the compressed file
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result;
        if (typeof result !== 'string') {
          setError('Falha ao gerar preview da imagem.');
          setCompressing(false);
          return;
        }
        setPreview(result);
        setCompressing(false);
      };
      reader.onerror = () => {
        setError('Falha ao gerar preview da imagem.');
        setCompressing(false);
      };
      reader.readAsDataURL(compressed);
    } catch (err: any) {
      setError(err?.message || 'Falha ao comprimir a imagem.');
      setCompressing(false);
    }
  }, []);

  const handleUpload = useCallback(async () => {
    if (!selectedFile || !preview) return;

    setUploading(true);
    setError(null);
    setSuccess(false);

    try {
      await updatePhotoURL(selectedFile);
      setSuccess(true);
      setPreview(null);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setSelectedFile(null);
    } catch (err: any) {
      setError(err?.message || 'Erro ao enviar imagem. Tente novamente.');
    } finally {
      setUploading(false);
    }
  }, [preview, selectedFile, updatePhotoURL]);

  const handleCancelPreview = useCallback(() => {
    setPreview(null);
    setSelectedFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const displayUrl = preview || currentPhotoURL;

  return (
    <div className="flex flex-col items-center">
      {/* Avatar circle */}
      <div className="relative group mb-4">
        <div className="w-24 h-24 rounded-full overflow-hidden bg-purple-100 border-4 border-purple-200 shadow-md transition-all duration-300 group-hover:border-purple-400 group-hover:shadow-lg">
          {displayUrl ? (
            <img
              src={displayUrl}
              alt="Foto de perfil"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl select-none">
              👤
            </div>
          )}
        </div>

        {/* Hover overlay to trigger file picker */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="absolute inset-0 w-full h-full rounded-full bg-black/0 hover:bg-black/30 transition-colors flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
        >
          <span className="opacity-0 group-hover:opacity-100 text-white text-xs font-semibold bg-black/50 px-3 py-1.5 rounded-full transition-all duration-300 translate-y-2 group-hover:translate-y-0">
            {currentPhotoURL ? 'Trocar' : 'Adicionar'}
          </span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Status messages */}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3 max-w-xs text-center">
          {error}
        </p>
      )}

      {success && (
        <p className="text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg px-3 py-2 mb-3 max-w-xs text-center">
          Foto atualizada com sucesso!
        </p>
      )}

      {/* Action buttons when a new image is selected */}
      {preview && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleUpload}
            disabled={uploading}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Enviando...
              </span>
            ) : (
              'Salvar foto'
            )}
          </button>
          <button
            type="button"
            onClick={handleCancelPreview}
            disabled={uploading}
            className="px-4 py-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-xl hover:bg-gray-200 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancelar
          </button>
        </div>
      )}

      {compressing && (
        <p className="text-xs text-gray-500 mt-2 flex items-center gap-1.5">
          <svg className="animate-spin h-3 w-3 text-purple-500" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Comprimindo imagem...
        </p>
      )}

      {!preview && !compressing && currentPhotoURL && (
        <p className="text-xs text-gray-400 mt-2">Passe o mouse sobre a foto para trocar</p>
      )}
      {!preview && !compressing && !currentPhotoURL && (
        <p className="text-xs text-gray-400 mt-2">Clique para adicionar uma foto</p>
      )}
    </div>
  );
}
