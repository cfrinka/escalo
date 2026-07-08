'use client';

import React from 'react';
import { RhythmNoteType } from '@/types';

interface RhythmSymbolProps {
  type: RhythmNoteType;
  size?: number;
  className?: string;
}

/**
 * Renders SVG rhythm symbols (figuras rítmicas).
 * Uses clean SVG paths drawn to resemble standard music notation.
 */
export default function RhythmSymbol({ type, size = 120, className = '' }: RhythmSymbolProps) {
  const scale = size / 120;

  const renderSymbol = () => {
    switch (type) {
      case 'semibreve':
        // Whole note: open oval with slight tilt
        return (
          <g>
            <ellipse
              cx={60}
              cy={65}
              rx={22}
              ry={16}
              fill="white"
              stroke="#2d3748"
              strokeWidth={2.5}
              transform={`rotate(-15, 60, 65)`}
            />
          </g>
        );

      case 'minima':
        // Half note: open oval with stem
        return (
          <g>
            <ellipse
              cx={60}
              cy={70}
              rx={22}
              ry={16}
              fill="white"
              stroke="#2d3748"
              strokeWidth={2.5}
              transform={`rotate(-15, 60, 70)`}
            />
            <line
              x1={78}
              y1={65}
              x2={78}
              y2={20}
              stroke="#2d3748"
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>
        );

      case 'seminima':
        // Quarter note: filled oval with stem
        return (
          <g>
            <ellipse
              cx={55}
              cy={70}
              rx={22}
              ry={16}
              fill="#2d3748"
              stroke="#2d3748"
              strokeWidth={2.5}
              transform={`rotate(-15, 55, 70)`}
            />
            <line
              x1={73}
              y1={65}
              x2={73}
              y2={20}
              stroke="#2d3748"
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>
        );

      case 'colcheia':
        // Eighth note: filled oval with stem and flag
        return (
          <g>
            <ellipse
              cx={50}
              cy={70}
              rx={22}
              ry={16}
              fill="#2d3748"
              stroke="#2d3748"
              strokeWidth={2.5}
              transform={`rotate(-15, 50, 70)`}
            />
            <line
              x1={68}
              y1={65}
              x2={68}
              y2={15}
              stroke="#2d3748"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <path
              d="M 68 15 Q 85 25 80 40 Q 75 30 68 35"
              fill="#2d3748"
              stroke="#2d3748"
              strokeWidth={2}
            />
          </g>
        );

      case 'semicolcheia':
        // Sixteenth note: filled oval with stem and double flag
        return (
          <g>
            <ellipse
              cx={45}
              cy={70}
              rx={22}
              ry={16}
              fill="#2d3748"
              stroke="#2d3748"
              strokeWidth={2.5}
              transform={`rotate(-15, 45, 70)`}
            />
            <line
              x1={63}
              y1={65}
              x2={63}
              y2={10}
              stroke="#2d3748"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <path
              d="M 63 10 Q 80 20 75 35 Q 70 25 63 30"
              fill="#2d3748"
            />
            <path
              d="M 63 25 Q 80 35 75 50 Q 70 40 63 45"
              fill="#2d3748"
            />
          </g>
        );

      case 'fusa':
        // Thirty-second note: filled oval with stem and triple flag
        return (
          <g>
            <ellipse
              cx={40}
              cy={70}
              rx={22}
              ry={16}
              fill="#2d3748"
              stroke="#2d3748"
              strokeWidth={2.5}
              transform={`rotate(-15, 40, 70)`}
            />
            <line
              x1={58}
              y1={65}
              x2={58}
              y2={5}
              stroke="#2d3748"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <path d="M 58 5 Q 75 15 70 30 Q 65 20 58 25" fill="#2d3748" />
            <path d="M 58 20 Q 75 30 70 45 Q 65 35 58 40" fill="#2d3748" />
            <path d="M 58 35 Q 75 45 70 60 Q 65 50 58 55" fill="#2d3748" />
          </g>
        );

      case 'semifusa':
        // Sixty-fourth note: filled oval with stem and quadruple flag
        return (
          <g>
            <ellipse
              cx={35}
              cy={70}
              rx={22}
              ry={16}
              fill="#2d3748"
              stroke="#2d3748"
              strokeWidth={2.5}
              transform={`rotate(-15, 35, 70)`}
            />
            <line
              x1={53}
              y1={65}
              x2={53}
              y2={0}
              stroke="#2d3748"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <path d="M 53 0 Q 70 10 65 25 Q 60 15 53 20" fill="#2d3748" />
            <path d="M 53 15 Q 70 25 65 40 Q 60 30 53 35" fill="#2d3748" />
            <path d="M 53 30 Q 70 40 65 55 Q 60 45 53 50" fill="#2d3748" />
            <path d="M 53 45 Q 70 55 65 70 Q 60 60 53 65" fill="#2d3748" />
          </g>
        );

      default:
        return null;
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label={`${type} symbol`}
    >
      {renderSymbol()}
    </svg>
  );
}
