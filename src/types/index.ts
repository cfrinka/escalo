// === Note Types ===
export type NoteName = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';
export type NoteNamePT = 'Dó' | 'Ré' | 'Mi' | 'Fá' | 'Sol' | 'Lá' | 'Si';

export interface Note {
  name: NoteName;
  namePT: NoteNamePT;
  octave: number;
  /** Position index on the staff (0 = bottom line E4) */
  staffPosition: number;
  /** Whether this note needs a ledger line */
  ledgerLine?: 'below' | 'above' | null;
}

// === Rhythm Types ===
export type RhythmNoteType =
  | 'semibreve'
  | 'minima'
  | 'seminima'
  | 'colcheia'
  | 'semicolcheia'
  | 'fusa'
  | 'semifusa';

export interface RhythmNote {
  id: RhythmNoteType;
  namePT: string;
  nameEN: string;
  beats: number;
  description: string;
  /** SVG symbol identifier */
  symbol: RhythmNoteType;
}

// === Game Types ===
export type GameMode = 'training' | 'speed';

export interface GameQuestion {
  notes: Note[];
  level: number;
}

export interface GameResult {
  correct: boolean;
  expectedAnswer: string;
  userAnswer: string;
  responseTimeMs: number;
  timestamp: number;
}

export interface TrainingSession {
  totalAttempts: number;
  correct: number;
  wrong: number;
  streak: number;
  bestStreak: number;
  startTime: number;
}

// === XP & Level Types ===
export interface XPState {
  totalXP: number;
  level: number;
  currentLevelXP: number;
  xpToNextLevel: number;
  streak: number;
  bestStreak: number;
  lastAnswerCorrect: boolean;
}

// === Badge/Achievement Types ===
export type BadgeId =
  | 'first_note'
  | '10_acertos'
  | '50_acertos'
  | '100_acertos'
  | 'combo_10'
  | 'leitor_iniciante'
  | 'mestre_clave_sol'
  | 'colecionador_flashcards';

export interface Badge {
  id: BadgeId;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: number;
}

// === Flashcard Types ===
export type FlashcardDeckType = 'rhythm' | 'notes';

export interface FlashcardProgress {
  deckId: FlashcardDeckType;
  cardId: string;
  known: boolean;
  favorite: boolean;
  timesReviewed: number;
}

// === Stats Types ===
export interface GameStats {
  totalExercises: number;
  totalCorrect: number;
  totalWrong: number;
  bestStreak: number;
  totalXP: number;
  level: number;
  averageResponseTime: number;
  history: DailyStats[];
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  exercises: number;
  correct: number;
  wrong: number;
  xpGained: number;
}

// === Storage Types ===
export interface UserData {
  xp: XPState;
  badges: Badge[];
  stats: GameStats;
  flashcardProgress: FlashcardProgress[];
  favoriteCards: string[];
}
