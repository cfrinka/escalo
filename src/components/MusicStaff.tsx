'use client';

import React from 'react';
import { Note } from '@/types';

interface MusicStaffProps {
  notes: Note[];
  highlightCorrect?: boolean;
  showAnswer?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showTrebleClef?: boolean;
}

const STAFF_CONFIG = {
  sm: { width: 120, height: 60, lineSpacing: 8, noteRadius: 5 },
  md: { width: 200, height: 90, lineSpacing: 12, noteRadius: 7 },
  lg: { width: 320, height: 130, lineSpacing: 18, noteRadius: 10 },
};

/**
 * Renders a musical staff (5 lines) with notes positioned correctly
 * for the Treble Clef (Clave de Sol).
 */
export default function MusicStaff({
  notes,
  highlightCorrect,
  showAnswer,
  size = 'md',
  showTrebleClef = true,
}: MusicStaffProps) {
  const config = STAFF_CONFIG[size];
  const { width, height, lineSpacing, noteRadius } = config;

  // Staff positioning
  const staffTop = height / 2 - lineSpacing * 2;
  const centerX = width / 2;
  const noteSpacing = width / (notes.length + 1);

  // Y position offset: staffPosition 0 = bottom line (E4)
  const getNoteY = (staffPosition: number) => {
    // Bottom line (E4, pos 0) is at staffTop + 4 * lineSpacing
    const bottomLineY = staffTop + 4 * lineSpacing;
    return bottomLineY - staffPosition * (lineSpacing / 2);
  };

  // Check if position is a line position (even = line, odd = space)
  const isLinePosition = (pos: number) => {
    const adjusted = pos + 4; // E4 (pos 0) is line 4 (0-indexed)
    return adjusted % 2 === 0;
  };

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="select-none"
      role="img"
      aria-label="Music staff with notes"
    >
      {/* Staff lines */}
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={`line-${i}`}
          x1={8}
          y1={staffTop + i * lineSpacing}
          x2={width - 8}
          y2={staffTop + i * lineSpacing}
          stroke="#4a5568"
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      ))}

      {/* Treble Clef (simplified) */}
      {showTrebleClef && (
        <text
          x={12}
          y={staffTop + lineSpacing * 2.5}
          fontSize={lineSpacing * 3}
          fontFamily="serif"
          fill="#4a5568"
          textAnchor="middle"
          dominantBaseline="middle"
        >
          𝄞
        </text>
      )}

      {/* Notes */}
      {notes.map((note, index) => {
        const x = centerX + (index - (notes.length - 1) / 2) * noteSpacing;
        const y = getNoteY(note.staffPosition);
        const isFilled = note.name !== 'C' || note.octave >= 4; // All notes in our range are filled
        const isLedgerBelow = note.ledgerLine === 'below';
        const isLedgerAbove = note.ledgerLine === 'above';
        const isNoteOnLine = isLinePosition(note.staffPosition);

        return (
          <g key={`note-${index}`}>
            {/* Ledger lines */}
            {(isLedgerBelow || isLedgerAbove) && (
              <line
                x1={x - noteRadius * 2}
                y1={y}
                x2={x + noteRadius * 2}
                y2={y}
                stroke="#4a5568"
                strokeWidth={1.5}
              />
            )}

            {/* Note head (oval) */}
            <ellipse
              cx={x}
              cy={y}
              rx={noteRadius}
              ry={noteRadius * 0.7}
              fill={isFilled ? '#2d3748' : 'white'}
              stroke="#2d3748"
              strokeWidth={1.5}
              style={{
                transform: 'rotate(0deg)',
                transition: 'fill 0.3s ease',
              }}
            />

          {/* Stem - goes down for midline and above (pos >= 4 = B4, C5...), up otherwise */}
          {note.staffPosition >= 4 ? (
            <line
              x1={x - noteRadius * 0.8}
              y1={y}
              x2={x - noteRadius * 0.8}
              y2={y + lineSpacing * 1.8}
              stroke="#2d3748"
              strokeWidth={1.5}
            />
          ) : (
            <line
              x1={x + noteRadius * 0.8}
              y1={y}
              x2={x + noteRadius * 0.8}
              y2={y - lineSpacing * 1.8}
              stroke="#2d3748"
              strokeWidth={1.5}
            />
          )}
          </g>
        );
      })}
    </svg>
  );
}
