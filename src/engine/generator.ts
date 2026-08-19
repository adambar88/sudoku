import { Difficulty, GameMode, PuzzleDefinition } from '../types/sudoku';
import { PRNG } from './prng';
import { hasUniqueSolution, solveSudoku } from './solver';

export type SymmetryType =
  | 'rotational180'
  | 'rotational90'
  | 'horizontal'
  | 'vertical'
  | 'diagonal'
  | 'antiDiagonal'
  | 'none';

export interface DifficultyConfig {
  targetGivens: { min: number; max: number; target: number };
  maxEmptyInUnit: number;
  description: string;
}

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: {
    targetGivens: { min: 36, max: 40, target: 38 },
    maxEmptyInUnit: 5,
    description: 'Solvable primarily using direct observation and Naked Singles.',
  },
  medium: {
    targetGivens: { min: 28, max: 32, target: 30 },
    maxEmptyInUnit: 6,
    description: 'Requires Naked and Hidden Singles across rows, columns, and 3×3 boxes.',
  },
  hard: {
    targetGivens: { min: 24, max: 28, target: 26 },
    maxEmptyInUnit: 7,
    description: 'Demands advanced elimination, intersections, and candidate subsets.',
  },
  expert: {
    targetGivens: { min: 22, max: 24, target: 23 },
    maxEmptyInUnit: 8,
    description: 'Minimal clue count; requires deep multi-step logical deductions.',
  },
};

export function getSymmetricGroups(symmetry: SymmetryType): number[][] {
  const visited = new Uint8Array(81);
  const groups: number[][] = [];

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const idx = r * 9 + c;
      if (visited[idx]) continue;

      const groupSet = new Set<number>([idx]);

      switch (symmetry) {
        case 'rotational180':
          groupSet.add((8 - r) * 9 + (8 - c));
          break;
        case 'rotational90':
          groupSet.add((8 - r) * 9 + (8 - c));
          groupSet.add(c * 9 + (8 - r));
          groupSet.add((8 - c) * 9 + r);
          break;
        case 'horizontal':
          groupSet.add((8 - r) * 9 + c);
          break;
        case 'vertical':
          groupSet.add(r * 9 + (8 - c));
          break;
        case 'diagonal':
          groupSet.add(c * 9 + r);
          break;
        case 'antiDiagonal':
          groupSet.add((8 - c) * 9 + (8 - r));
          break;
        case 'none':
        default:
          break;
      }

      const groupArr = Array.from(groupSet);
      for (const i of groupArr) {
        visited[i] = 1;
      }
      groups.push(groupArr);
    }
  }

  return groups;
}

export interface GeneratePuzzleOptions {
  difficulty: Difficulty;
  symmetry?: SymmetryType;
  seed?: string | number;
  mode?: GameMode;
  dateKey?: string;
}

export function generatePuzzle(options: GeneratePuzzleOptions): PuzzleDefinition {
  const {
    difficulty,
    symmetry = 'rotational180',
    seed = (Date.now() + Math.floor(Math.random() * 1000000)).toString(),
    mode = 'classic',
    dateKey,
  } = options;

  const prng = new PRNG(seed);
  const config = DIFFICULTY_CONFIGS[difficulty];

  const emptyBoard = new Uint8Array(81);
  const solutionArray = solveSudoku(emptyBoard, { randomize: true, prng });
  if (!solutionArray) {
    throw new Error('Failed to generate base solution grid.');
  }

  const solution = solutionArray;
  const puzzle = new Uint8Array(solution);
  let givensCount = 81;

  const groups = getSymmetricGroups(symmetry);
  prng.shuffle(groups);

  for (const group of groups) {
    if (givensCount - group.length < config.targetGivens.target) {
      continue;
    }

    const savedValues = group.map((idx) => puzzle[idx]);
    for (const idx of group) {
      puzzle[idx] = 0;
    }

    if (hasUniqueSolution(puzzle)) {
      givensCount -= group.length;
    } else {
      for (let k = 0; k < group.length; k++) {
        puzzle[group[k]] = savedValues[k];
      }
    }

    if (givensCount <= config.targetGivens.target) {
      break;
    }
  }

  if (givensCount > config.targetGivens.max) {
    const singleCells: number[] = [];
    for (let i = 0; i < 81; i++) {
      if (puzzle[i] !== 0) singleCells.push(i);
    }
    prng.shuffle(singleCells);

    for (const idx of singleCells) {
      if (givensCount <= config.targetGivens.target) break;
      const val = puzzle[idx];
      puzzle[idx] = 0;
      if (hasUniqueSolution(puzzle)) {
        givensCount--;
      } else {
        puzzle[idx] = val;
      }
    }
  }

  return {
    id: `sudoku-${difficulty}-${seed}`,
    seed: String(seed),
    difficulty,
    mode,
    dateKey,
    initialBoard: Array.from(puzzle),
    solutionBoard: solution,
  };
}

export function generateDailyPuzzle(
  dateStr: string,
  difficulty: Difficulty = 'medium',
  symmetry: SymmetryType = 'rotational180'
): PuzzleDefinition {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    throw new Error(`Invalid date format: "${dateStr}". Expected YYYY-MM-DD format.`);
  }

  const seed = `sudoku-daily-${dateStr}-${difficulty}-${symmetry}`;
  return generatePuzzle({
    difficulty,
    symmetry,
    seed,
    mode: 'daily',
    dateKey: dateStr,
  });
}
