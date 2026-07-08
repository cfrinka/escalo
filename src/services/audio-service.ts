'use client';

/**
 * Simple audio service using Web Audio API for sound effects.
 * No external audio files needed.
 */
class AudioService {
  private ctx: AudioContext | null = null;
  private initialized = false;
  private _volume: number = 0.7;
  private _muted: boolean = false;

  constructor() {
    // Load persisted settings
    if (typeof window !== 'undefined') {
      try {
        const savedVolume = localStorage.getItem('audio-volume');
        if (savedVolume !== null) {
          this._volume = Math.max(0, Math.min(1, parseFloat(savedVolume)));
        }
        this._muted = localStorage.getItem('audio-muted') === 'true';
      } catch {}
    }
  }

  get volume(): number {
    return this._muted ? 0 : this._volume;
  }

  setVolume(v: number): void {
    this._volume = Math.max(0, Math.min(1, v));
    try { localStorage.setItem('audio-volume', String(this._volume)); } catch {}
  }

  getVolume(): number {
    return this._volume;
  }

  getMuted(): boolean {
    return this._muted;
  }

  setMuted(muted: boolean): void {
    this._muted = muted;
    try { localStorage.setItem('audio-muted', String(muted)); } catch {}
  }

  toggleMute(): void {
    this.setMuted(!this._muted);
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      } catch {
        return null;
      }
    }
    return this.ctx;
  }

  private ensureResumed(): void {
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }
  }

  init(): void {
    this.initialized = true;
    // Initialize context on first user interaction
    if (typeof document !== 'undefined') {
      const handler = () => {
        this.getContext();
        document.removeEventListener('click', handler);
        document.removeEventListener('touchstart', handler);
        document.removeEventListener('keydown', handler);
      };
      document.addEventListener('click', handler);
      document.addEventListener('touchstart', handler);
      document.addEventListener('keydown', handler);
    }
  }

  isEnabled(): boolean {
    return !this._muted && this._volume > 0;
  }

  /**
   * Apply volume multiplier to a gain value.
   */
  private applyVolume(gain: number): number {
    return gain * this.volume;
  }

  /**
   * Play a correct-answer sound (ascending pleasant tone).
   */
  playCorrect(): void {
    if (this._muted) return;
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureResumed();

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const vol = this.applyVolume(0.3);
      gain.gain.setValueAtTime(vol, now + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.3);
    });
  }

  /**
   * Play a wrong-answer sound (descending tone).
   */
  playWrong(): void {
    if (this._muted) return;
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureResumed();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.3);
    const vol = this.applyVolume(0.2);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  /**
   * Play a level-up celebration sound.
   */
  playLevelUp(): void {
    if (this._muted) return;
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureResumed();

    const now = ctx.currentTime;
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5]; // C5, D5, E5, G5, C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const vol = this.applyVolume(0.3);
      gain.gain.setValueAtTime(vol, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.4);
    });
  }

  /**
   * Frequency map for natural notes in octave 4 (middle octave).
   */
  private NOTE_FREQUENCIES: Record<string, number> = {
    'C': 261.63,
    'D': 293.66,
    'E': 329.63,
    'F': 349.23,
    'G': 392.00,
    'A': 440.00,
    'B': 493.88,
  };

  /**
   * Get the frequency for a note name and octave.
   * Octave 4 = middle octave (C4 = middle C).
   */
  getNoteFrequency(noteName: string, octave: number = 4): number {
    const baseFreq = this.NOTE_FREQUENCIES[noteName] || 440;
    // Each octave doubles/halves the frequency
    return baseFreq * Math.pow(2, octave - 4);
  }

  /**
   * Play a piano-like tone for a specific note.
   * Uses multiple oscillators (fundamental + harmonics) with an ADSR envelope
   * to create a richer, more natural piano sound.
   */
  playPianoNote(noteName: string, octave: number = 4, duration: number = 1.0): void {
    if (this._muted) return;
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureResumed();

    const freq = this.getNoteFrequency(noteName, octave);
    const now = ctx.currentTime;

    // Create a richer piano-like tone with harmonics
    // Fundamental + 3 harmonics with decreasing amplitude
    const harmonics = [
      { freq: 1, gain: 0.4, type: 'triangle' as OscillatorType },
      { freq: 2, gain: 0.15, type: 'sine' as OscillatorType },
      { freq: 3, gain: 0.06, type: 'sine' as OscillatorType },
      { freq: 4, gain: 0.03, type: 'sine' as OscillatorType },
    ];

    harmonics.forEach(({ freq: harmonicRatio, gain: harmonicGain, type }) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq * harmonicRatio;

      // ADSR envelope for piano-like decay
      const attackTime = 0.01;
      const decayTime = 0.1;
      const sustainLevel = 0.6;
      const releaseTime = duration * 0.7;
      const vol = this.applyVolume(harmonicGain);

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(vol, now + attackTime);
      gainNode.gain.exponentialRampToValueAtTime(vol * sustainLevel, now + attackTime + decayTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + attackTime + decayTime + releaseTime);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + attackTime + decayTime + releaseTime + 0.1);
    });
  }

  /**
   * Play a single note from a Note object.
   */
  playNoteFromName(noteName: string): void {
    // Parse the note name and octave (e.g., "C4", "G5")
    const match = noteName.match(/^([A-G])(\d+)$/);
    if (match) {
      this.playPianoNote(match[1], parseInt(match[2]));
    } else {
      this.playPianoNote(noteName, 4);
    }
  }

  /**
   * Play multiple notes sequentially (chord when simultaneous, arpeggio when spread).
   */
  playNoteSequence(noteNames: string[], intervalMs: number = 300): void {
    noteNames.forEach((name, i) => {
      setTimeout(() => {
        this.playNoteFromName(name);
      }, i * intervalMs);
    });
  }

  /**
   * Play a simple metronome click.
   */
  playClick(): void {
    if (this._muted) return;
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureResumed();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = 1000;
    const vol = this.applyVolume(0.1);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }
}

export const audioService = new AudioService();
