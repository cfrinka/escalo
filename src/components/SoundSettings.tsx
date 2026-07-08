'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { audioService } from '@/services/audio-service';

/**
 * Sound settings panel — volume slider and mute toggle.
 * Persists settings to localStorage via the audio service.
 */
export default function SoundSettings() {
  const [volume, setVolumeState] = useState(audioService.getVolume());
  const [muted, setMutedState] = useState(audioService.getMuted());

  // Sync state from storage on mount
  useEffect(() => {
    setVolumeState(audioService.getVolume());
    setMutedState(audioService.getMuted());
  }, []);

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolumeState(val);
    audioService.setVolume(val);
  }, []);

  // Play test note only on mouse/touch release
  const handleVolumeCommit = useCallback(() => {
    audioService.playPianoNote('A', 4, 0.3);
  }, []);

  const handleToggleMute = useCallback(() => {
    audioService.toggleMute();
    setMutedState(audioService.getMuted());
    setVolumeState(audioService.getVolume());
  }, []);

  return (
    <div className="px-3 py-2.5">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          🔊 Som
        </span>
        <button
          onClick={handleToggleMute}
          className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all ${
            muted
              ? 'bg-red-50 text-red-500 hover:bg-red-100'
              : 'bg-green-50 text-green-600 hover:bg-green-100'
          }`}
          aria-label={muted ? 'Ativar som' : 'Silenciar'}
          title={muted ? 'Ativar som' : 'Silenciar'}
        >
          {muted ? '🔇' : '🔊'}
        </button>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs text-gray-400 w-6 text-right font-medium">
          {muted ? '0' : Math.round(volume * 100)}
        </span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={muted ? 0 : volume}
          onChange={handleVolumeChange}
          onMouseUp={handleVolumeCommit}
          onTouchEnd={handleVolumeCommit}
          onKeyUp={(e) => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') handleVolumeCommit(); }}
          className="flex-1 h-1.5 bg-gray-200 rounded-full appearance-none cursor-pointer accent-purple-600
            [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
            [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-purple-600
            [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:hover:scale-110
            [&::-webkit-slider-thumb]:transition-transform
            [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4
            [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-purple-600
            [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:shadow-sm"
          aria-label="Volume"
        />
      </div>
    </div>
  );
}
