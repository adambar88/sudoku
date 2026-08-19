import React from 'react';

interface PencilGridProps {
  pencilMarks: number; // 9-bit mask
  highlightDigit: number | null;
}

export const PencilGrid: React.FC<PencilGridProps> = ({ pencilMarks, highlightDigit }) => {
  return (
    <div className="pencil-grid">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => {
        const isPresent = (pencilMarks & (1 << (digit - 1))) !== 0;
        const isMatching = isPresent && highlightDigit === digit;

        return (
          <span
            key={digit}
            className={`pencil-mark ${isPresent ? 'visible' : ''} ${isMatching ? 'highlight' : ''}`}
          >
            {isPresent ? digit : ''}
          </span>
        );
      })}
    </div>
  );
};
