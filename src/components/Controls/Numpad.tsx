import React from 'react';
import { Digit } from '../../types/sudoku';

interface NumpadProps {
  remainingCounts: Record<number, number>;
  selectedDigit: Digit | null;
  showRemainingCounts: boolean;
  onDigitPress: (digit: Digit) => void;
}

export const Numpad: React.FC<NumpadProps> = ({
  remainingCounts,
  selectedDigit,
  showRemainingCounts,
  onDigitPress,
}) => {
  const digits: Digit[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <div className="numpad" role="group" aria-label="Number input pad">
      {digits.map((digit) => {
        const remaining = remainingCounts[digit] ?? 0;
        const isCompleted = remaining === 0;
        const isSelected = selectedDigit === digit;

        return (
          <button
            key={digit}
            type="button"
            className={`numpad-btn ${isCompleted ? 'completed' : ''} ${isSelected ? 'active-stamp' : ''}`}
            onClick={() => onDigitPress(digit)}
            aria-label={`Digit ${digit}, ${remaining} remaining`}
          >
            <span className="numpad-digit">{digit}</span>
            {showRemainingCounts && (
              <span className="numpad-badge">{isCompleted ? '✓' : remaining}</span>
            )}
          </button>
        );
      })}
    </div>
  );
};
