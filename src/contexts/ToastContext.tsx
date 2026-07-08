'use client';

import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

export type ToastType = 'success' | 'error' | 'info' | 'badge';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  icon?: string;
}

interface ToastContextValue {
  toasts: Toast[];
  showToast: (message: string, type?: ToastType, icon?: string) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    // Fallback for when toast is used outside provider
    return {
      toasts: [],
      showToast: () => {},
      removeToast: () => {},
    };
  }
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counterRef = useRef(0);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'info', icon?: string) => {
    const id = `toast-${++counterRef.current}`;
    const toast: Toast = { id, message, type, icon };
    setToasts(prev => [...prev, toast]);

    // Auto-remove after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast }}>
      {children}

      {/* Toast container */}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-3 pointer-events-none max-w-sm w-full">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`
              pointer-events-auto animate-slide-in-right
              px-5 py-4 rounded-2xl shadow-xl border
              backdrop-blur-sm
              flex items-start gap-3
              transition-all duration-300
              ${
                toast.type === 'success'
                  ? 'bg-green-50 border-green-200 text-green-800'
                  : toast.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : toast.type === 'badge'
                  ? 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200 text-yellow-800'
                  : 'bg-white border-gray-200 text-gray-800'
              }
            `}
            role="alert"
          >
            {/* Icon */}
            <div className="flex-shrink-0 text-xl mt-0.5">
              {toast.icon || (toast.type === 'success' ? '✅' : toast.type === 'error' ? '❌' : toast.type === 'badge' ? '🏅' : 'ℹ️')}
            </div>

            {/* Message */}
            <div className="flex-1 text-sm font-medium leading-relaxed">
              {toast.message}
            </div>

            {/* Close button */}
            <button
              onClick={() => removeToast(toast.id)}
              className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors p-0.5"
              aria-label="Fechar"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
