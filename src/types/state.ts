import { CellIndex, Digit, PuzzleDefinition, SudokuCellData, SudokuHint } from './sudoku';

export type GameStatus = 'idle' | 'playing' | 'paused' | 'completed' | 'gameover';

export interface AutoClearedNote {
  cellIndex: CellIndex;
  removedPencilMarks: number;
}

export interface HistoryEntry {
  cellIndex: CellIndex;
  prevValue: number;
  newValue: number;
  prevPencilMarks: number;
  newPencilMarks: number;
  autoClearedNotes?: AutoClearedNote[];
}

export interface SudokuGameState {
  puzzle: PuzzleDefinition | null;
  board: SudokuCellData[];
  selectedCell: CellIndex | null;
  selectedDigit: Digit | null; // For digit-first mode
  isPencilMode: boolean;
  status: GameStatus;
  elapsedTime: number; // in seconds
  mistakesCount: number;
  hintsUsed: number;
  activeHint: SudokuHint | null;
  history: HistoryEntry[];
  historyIndex: number;
}
