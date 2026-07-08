import { Note, NoteName, NoteNamePT } from '@/types';

// Natural notes only (no accidentals in MVP)
export const NATURAL_NOTES: NoteName[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

export const NOTE_NAMES_PT: Record<NoteName, NoteNamePT> = {
  C: 'Dó',
  D: 'Ré',
  E: 'Mi',
  F: 'Fá',
  G: 'Sol',
  A: 'Lá',
  B: 'Si',
};

export const NOTE_NAMES_EN: Record<NoteNamePT, NoteName> = {
  'Dó': 'C',
  'Ré': 'D',
  'Mi': 'E',
  'Fá': 'F',
  'Sol': 'G',
  'Lá': 'A',
  'Si': 'B',
};

/**
 * Staff positions for treble clef (G clef).
 * Staff has 5 lines. Bottom line (E4) = position 0.
 * Each interval (line or space) = 1 unit.
 * 
 * Positions (bottom to top):
 * C4 = -3 (middle C, ledger line below)
 * D4 = -2
 * E4 = 0  (line 1, bottom)
 * F4 = 1  (space 1)
 * G4 = 2  (line 2)
 * A4 = 3  (space 2)
 * B4 = 4  (line 3)
 * C5 = 5  (space 3)
 * D5 = 6  (line 4)
 * E5 = 7  (space 4)
 * F5 = 8  (line 5, top)
 * G5 = 9  (space above staff)
 */

interface NoteDefinition {
  name: NoteName;
  octave: number;
  staffPosition: number;
  ledgerLine: 'below' | 'above' | null;
}

export const NOTE_DEFINITIONS: Record<string, NoteDefinition> = {
  'C4': { name: 'C', octave: 4, staffPosition: -3, ledgerLine: 'below' },
  'D4': { name: 'D', octave: 4, staffPosition: -2, ledgerLine: 'below' },
  'E4': { name: 'E', octave: 4, staffPosition: 0, ledgerLine: null },
  'F4': { name: 'F', octave: 4, staffPosition: 1, ledgerLine: null },
  'G4': { name: 'G', octave: 4, staffPosition: 2, ledgerLine: null },
  'A4': { name: 'A', octave: 4, staffPosition: 3, ledgerLine: null },
  'B4': { name: 'B', octave: 4, staffPosition: 4, ledgerLine: null },
  'C5': { name: 'C', octave: 5, staffPosition: 5, ledgerLine: null },
  'D5': { name: 'D', octave: 5, staffPosition: 6, ledgerLine: null },
  'E5': { name: 'E', octave: 5, staffPosition: 7, ledgerLine: null },
  'F5': { name: 'F', octave: 5, staffPosition: 8, ledgerLine: null },
  'G5': { name: 'G', octave: 5, staffPosition: 9, ledgerLine: 'above' },
};

export const NOTE_IDS = Object.keys(NOTE_DEFINITIONS);

export function getNoteFromId(id: string): Note {
  const def = NOTE_DEFINITIONS[id];
  if (!def) throw new Error(`Unknown note id: ${id}`);
  return {
    name: def.name,
    namePT: NOTE_NAMES_PT[def.name],
    octave: def.octave,
    staffPosition: def.staffPosition,
    ledgerLine: def.ledgerLine,
  };
}

export function getNoteId(note: Note): string {
  return `${note.name}${note.octave}`;
}

/**
 * Normalize user input to a NoteName.
 * Accepts: "dó", "do", "c", "DÓ", "DO", "C", etc.
 */
export function normalizeNoteInput(input: string): NoteName | null {
  const cleaned = input.trim().toLowerCase();
  
  // Try direct letter match
  const letterMap: Record<string, NoteName> = {
    'c': 'C', 'd': 'D', 'e': 'E', 'f': 'F', 'g': 'G', 'a': 'A', 'b': 'B',
  };
  if (letterMap[cleaned]) return letterMap[cleaned];

  // Try Portuguese names
  const ptMap: Record<string, NoteName> = {
    'dó': 'C', 'do': 'C',
    'ré': 'D', 're': 'D',
    'mi': 'E',
    'fá': 'F', 'fa': 'F',
    'sol': 'G',
    'lá': 'A', 'la': 'A',
    'si': 'B',
  };
  if (ptMap[cleaned]) return ptMap[cleaned];

  return null;
}

/**
 * Parse notes from a space-separated or concatenated string.
 * "C E G" or "CEG" -> ['C', 'E', 'G']
 * Accepts both letter and Portuguese names.
 */
export function parseNotesInput(input: string): NoteName[] {
  const cleaned = input.trim();
  if (!cleaned) return [];

  // Try splitting by spaces first
  const parts = cleaned.split(/\s+/);
  if (parts.length > 1) {
    return parts
      .map(normalizeNoteInput)
      .filter((n): n is NoteName => n !== null);
  }

  // Try parsing as concatenated letters
  const letters: NoteName[] = [];
  for (const char of cleaned) {
    const note = normalizeNoteInput(char);
    if (note) letters.push(note);
  }
  return letters;
}

/**
 * Format notes as a display string.
 */
export function formatNotes(notes: Note[], format: 'letter' | 'portuguese' = 'letter'): string {
  return notes
    .map(n => format === 'portuguese' ? n.namePT : n.name)
    .join(' ');
}

/**
 * Generate a random note, avoiding repeating the same note if possible.
 */
export function generateRandomNote(avoidNote?: NoteName): Note {
  const noteIds = NOTE_IDS;
  let attempts = 0;
  let selectedId: string;

  do {
    selectedId = noteIds[Math.floor(Math.random() * noteIds.length)];
    attempts++;
  } while (
    avoidNote &&
    NOTE_DEFINITIONS[selectedId]?.name === avoidNote &&
    attempts < 20
  );

  return getNoteFromId(selectedId);
}

/**
 * Generate a sequence of random notes for a given level.
 * Level 1: 1 note, Level 2: 2 notes, ... Level 10: 10 notes
 * Avoids repeating the same note consecutively.
 */
export function generateNoteSequence(level: number): Note[] {
  const count = Math.min(level, 10);
  const notes: Note[] = [];
  let lastNoteName: NoteName | undefined;

  for (let i = 0; i < count; i++) {
    const notesToChoose = NATURAL_NOTES.filter(n => n !== lastNoteName);
    const randomName = notesToChoose[Math.floor(Math.random() * notesToChoose.length)];
    
    // Find a note definition with this name
    const validIds = NOTE_IDS.filter(id => id.startsWith(randomName));
    const selectedId = validIds[Math.floor(Math.random() * validIds.length)];
    const note = getNoteFromId(selectedId);
    
    notes.push(note);
    lastNoteName = randomName;
  }

  return notes;
}
