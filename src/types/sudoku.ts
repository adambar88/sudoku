export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type GameMode = 'classic' | 'daily';

export type Digit = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type CellIndex = number; // 0..80

export interface CellCoordinate {
  row: number; // 0..8
  col: number; // 0..8
  index: number; // 0..80
  box: number; // 0..8
  displayNotation: string; // e.g. "R1C4"
}

export interface SudokuCellData {
  index: CellIndex;
  row: number;
  col: number;
  box: number;
  value: number; // 0 for empty, 1..9
  solution: number; // 1..9
  isGiven: boolean; // Initial clue
  pencilMarks: number; // 9-bit mask (bit 0 = 1 ... bit 8 = 9)
  isError?: boolean;
}

export type BoardArray = SudokuCellData[];

export interface PuzzleDefinition {
  id: string;
  seed: string;
  difficulty: Difficulty;
  mode: GameMode;
  dateKey?: string; // "YYYY-MM-DD"
  initialBoard: number[]; // 81 elements (0..9)
  solutionBoard: number[]; // 81 elements (1..9)
}

export type HintType = 'NAKED_SINGLE' | 'HIDDEN_SINGLE';
export type UnitType = 'cell' | 'row' | 'column' | 'box';

export interface HighlightCell {
  row: number;
  col: number;
  reason: 'target' | 'peer' | 'unit';
}

export interface SudokuHint {
  type: HintType;
  targetCell: CellCoordinate;
  value: number;
  unitType: UnitType;
  unitIndex?: number;
  unitName?: string;
  title: string;
  explanation: string;
  secondaryExplanation: string;
  highlightCells: HighlightCell[];
  candidatesAtCell: number[];
}
