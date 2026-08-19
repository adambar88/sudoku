import React from 'react';
import { SudokuCellData, SudokuHint } from '../../types/sudoku';
import { SudokuCell } from './SudokuCell';

interface SudokuBoardProps {
  board: SudokuCellData[];
  selectedCell: number | null;
  selectedDigit: number | null;
  conflicts: Set<number>;
  activeHint: SudokuHint | null;
  highlightPeers: boolean;
  highlightMatchingNumbers: boolean;
  completedSectorPulse: number | null;
  onCellClick: (index: number) => void;
}

export const SudokuBoard: React.FC<SudokuBoardProps> = ({
  board,
  selectedCell,
  selectedDigit,
  conflicts,
  activeHint,
  highlightPeers,
  highlightMatchingNumbers,
  completedSectorPulse,
  onCellClick,
}) => {
  const selectedCellData = selectedCell !== null ? board[selectedCell] : null;
  const activeDigit = selectedDigit ?? (selectedCellData && selectedCellData.value > 0 ? selectedCellData.value : null);

  const selRow = selectedCellData ? selectedCellData.row : -1;
  const selCol = selectedCellData ? selectedCellData.col : -1;
  const selBox = selectedCellData ? selectedCellData.box : -1;

  const hintTargetIdx = activeHint ? activeHint.targetCell.index : -1;
  const hintRelatedSet = new Set<number>();

  if (activeHint) {
    activeHint.highlightCells.forEach((h) => {
      const idx = h.row * 9 + h.col;
      if (idx !== hintTargetIdx) {
        hintRelatedSet.add(idx);
      }
    });
  }

  return (
    <div
      className={`sudoku-board-container ${
        completedSectorPulse !== null ? 'sector-pulse' : ''
      }`}
      role="grid"
      aria-label="Sudoku Board, 9 by 9"
    >
      <div className="sudoku-grid">
        {board.map((cell) => {
          const isSelected = selectedCell === cell.index;
          const isPeer =
            highlightPeers &&
            selectedCell !== null &&
            !isSelected &&
            (cell.row === selRow || cell.col === selCol || cell.box === selBox);
          const isSameDigit =
            highlightMatchingNumbers &&
            activeDigit !== null &&
            cell.value === activeDigit;
          const isConflict = conflicts.has(cell.index) || !!cell.isError;
          const isHintTarget = cell.index === hintTargetIdx;
          const isHintRelated = hintRelatedSet.has(cell.index);

          return (
            <SudokuCell
              key={cell.index}
              cell={cell}
              isSelected={isSelected}
              isPeer={isPeer}
              isSameDigit={isSameDigit}
              isConflict={isConflict}
              isHintTarget={isHintTarget}
              isHintRelated={isHintRelated}
              highlightDigit={activeDigit}
              onClick={() => onCellClick(cell.index)}
            />
          );
        })}
      </div>
    </div>
  );
};
