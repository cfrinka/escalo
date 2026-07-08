'use client';

import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '@/lib/firebase';

export type UploadResult = {
  url: string;
  path: string;
};

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB
const MAX_DIMENSION = 512; // Max width/height for profile pictures
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

/**
 * Compress an image on the client side using Canvas API.
 * Scales down to fit within MAX_DIMENSION and adjusts quality to stay under 2MB.
 */
export async function compressImage(file: File): Promise<File> {
  return new Promise((resolve, reject) => {
    // If already small enough, return the original as-is
    if (file.size <= MAX_FILE_SIZE) {
      resolve(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
          const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        // Draw to canvas
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, width, height);

        // Determine output format — use JPEG for photos (smaller), keep PNG for transparency
        const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const quality = file.type === 'image/png' ? 0.9 : 0.85;

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Falha ao comprimir a imagem.'));
              return;
            }

            // If still too large, lower quality progressively
            if (blob.size > MAX_FILE_SIZE && outputType !== 'image/png') {
              // Try again with lower quality
              let attemptQuality = 0.7;
              const tryQuality = () => {
                canvas.toBlob(
                  (retryBlob) => {
                    if (!retryBlob) {
                      reject(new Error('Falha ao comprimir a imagem.'));
                      return;
                    }
                    if (retryBlob.size > MAX_FILE_SIZE && attemptQuality > 0.3) {
                      attemptQuality -= 0.15;
                      tryQuality();
                    } else {
                      const compressedFile = new File(
                        [retryBlob],
                        file.name.replace(/\.[^.]+$/, '.jpg'),
                        { type: 'image/jpeg' }
                      );
                      resolve(compressedFile);
                    }
                  },
                  'image/jpeg',
                  attemptQuality
                );
              };
              tryQuality();
            } else {
              const extension = outputType === 'image/png' ? '.png' : '.jpg';
              const compressedFile = new File(
                [blob],
                file.name.replace(/\.[^.]+$/, extension),
                { type: outputType }
              );
              resolve(compressedFile);
            }
          },
          outputType,
          quality
        );
      };
      img.onerror = () => reject(new Error('Falha ao carregar a imagem para compressão.'));

      const result = event.target?.result;
      if (typeof result !== 'string') {
        reject(new Error('Formato de imagem inválido.'));
        return;
      }
      img.src = result;
    };
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Upload a profile picture to Firebase Storage.
 * Automatically compresses images that are too large.
 */
export async function uploadProfilePicture(
  userId: string,
  file: File
): Promise<UploadResult> {
  if (!storage) throw new Error('Firebase Storage not available');

  // Validate file type
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Formato de imagem inválido. Use JPEG, PNG, WebP ou GIF.');
  }

  // Compress if needed
  const processedFile = await compressImage(file);

  // Generate a unique filename
  const timestamp = Date.now();
  const extension = processedFile.name.split('.').pop() || 'jpg';
  const filename = `profile_${timestamp}.${extension}`;
  const filePath = `profile-pictures/${userId}/${filename}`;

  // Upload to Firebase Storage
  const storageRef = ref(storage, filePath);
  const snapshot = await uploadBytes(storageRef, processedFile);

  // Get the download URL
  const downloadUrl = await getDownloadURL(snapshot.ref);

  return { url: downloadUrl, path: filePath };
}

/**
 * Delete a profile picture from Firebase Storage.
 */
export async function deleteProfilePicture(filePath: string): Promise<void> {
  if (!storage) throw new Error('Firebase Storage not available');
  if (!filePath) return;

  try {
    const storageRef = ref(storage, filePath);
    await deleteObject(storageRef);
  } catch (error: any) {
    if (error?.code !== 'storage/object-not-found') {
      console.warn('Failed to delete old profile picture:', error);
    }
  }
}
