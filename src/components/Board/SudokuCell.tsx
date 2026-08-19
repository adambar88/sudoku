import React from 'react';
import { SudokuCellData } from '../../types/sudoku';
import { PencilGrid } from './PencilGrid';

interface SudokuCellProps {
  cell: SudokuCellData;
  isSelected: boolean;
  isPeer: boolean;
  isSameDigit: boolean;
  isConflict: boolean;
  isHintTarget: boolean;
  isHintRelated: boolean;
  highlightDigit: number | null;
  onClick: () => void;
}

export const SudokuCell: React.FC<SudokuCellProps> = ({
  cell,
  isSelected,
  isPeer,
  isSameDigit,
  isConflict,
  isHintTarget,
  isHintRelated,
  highlightDigit,
  onClick,
}) => {
  const { value, isGiven, pencilMarks, row, col, isError } = cell;

  const classNames = [
    'sudoku-cell',
    isGiven ? 'given' : 'player-entry',
    isSelected ? 'selected' : '',
    isPeer && !isSelected ? 'peer-highlight' : '',
    isSameDigit && value > 0 && !isSelected ? 'same-digit-highlight' : '',
    isConflict || isError ? 'conflict' : '',
    isHintTarget ? 'hint-target' : '',
    isHintRelated ? 'hint-related' : '',
    col % 3 === 2 && col !== 8 ? 'border-right-thick' : '',
    row % 3 === 2 && row !== 8 ? 'border-bottom-thick' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const ariaLabel = `Row ${row + 1}, Column ${col + 1}${
    isGiven
      ? `, given ${value}`
      : value > 0
      ? `, value ${value}${isConflict || isError ? ', error' : ''}`
      : pencilMarks > 0
      ? ', empty with notes'
      : ', empty'
  }`;

  return (
    <button
      type="button"
      className={classNames}
      onClick={onClick}
      aria-label={ariaLabel}
      tabIndex={isSelected ? 0 : -1}
    >
      {value > 0 ? (
        <span className="cell-digit">{value}</span>
      ) : (
        <PencilGrid pencilMarks={pencilMarks} highlightDigit={highlightDigit} />
      )}
    </button>
  );
};
