import {
  ALL_CANDIDATES,
  BIT_COUNT,
  BIT_TO_DIGIT,
  BOX_OF,
  COL_OF,
  ROW_OF,
  PEERS,
} from './bitmask';
import { PRNG } from './prng';

export interface SolverState {
  board: Uint8Array;
  rowMasks: Uint16Array;
  colMasks: Uint16Array;
  boxMasks: Uint16Array;
  emptyIndices: number[];
}

export function createSolverState(initialBoard: ArrayLike<number>): SolverState {
  const board = new Uint8Array(81);
  const rowMasks = new Uint16Array(9);
  const colMasks = new Uint16Array(9);
  const boxMasks = new Uint16Array(9);
  const emptyIndices: number[] = [];

  for (let i = 0; i < 81; i++) {
    const val = initialBoard[i] || 0;
    board[i] = val;
    if (val > 0) {
      const bit = 1 << (val - 1);
      const r = ROW_OF[i];
      const c = COL_OF[i];
      const b = BOX_OF[i];

      if ((rowMasks[r] & bit) !== 0 || (colMasks[c] & bit) !== 0 || (boxMasks[b] & bit) !== 0) {
        return { board, rowMasks, colMasks, boxMasks, emptyIndices: [-1] };
      }

      rowMasks[r] |= bit;
      colMasks[c] |= bit;
      boxMasks[b] |= bit;
    } else {
      emptyIndices.push(i);
    }
  }

  return { board, rowMasks, colMasks, boxMasks, emptyIndices };
}

export function solveSudoku(
  initialBoard: ArrayLike<number>,
  options?: { randomize?: boolean; prng?: PRNG }
): number[] | null {
  const state = createSolverState(initialBoard);
  if (state.emptyIndices.length > 0 && state.emptyIndices[0] === -1) {
    return null;
  }

  const randomize = options?.randomize ?? false;
  const prng = options?.prng;

  function backtrack(): boolean {
    let minCandidates = 10;
    let bestCellIdx = -1;
    let bestCellMask = 0;
    let bestEmptyPos = -1;

    for (let p = 0; p < state.emptyIndices.length; p++) {
      const i = state.emptyIndices[p];
      const used = state.rowMasks[ROW_OF[i]] | state.colMasks[COL_OF[i]] | state.boxMasks[BOX_OF[i]];
      const candidates = (~used) & ALL_CANDIDATES;
      const count = BIT_COUNT[candidates];

      if (count === 0) {
        return false;
      }
      if (count < minCandidates) {
        minCandidates = count;
        bestCellIdx = i;
        bestCellMask = candidates;
        bestEmptyPos = p;
        if (count === 1) break;
      }
    }

    if (bestCellIdx === -1) {
      return true;
    }

    const lastEmptyPos = state.emptyIndices.length - 1;
    const cellIdx = bestCellIdx;
    state.emptyIndices[bestEmptyPos] = state.emptyIndices[lastEmptyPos];
    state.emptyIndices.pop();

    const r = ROW_OF[cellIdx];
    const c = COL_OF[cellIdx];
    const b = BOX_OF[cellIdx];

    const digits: number[] = [];
    let mask = bestCellMask;
    while (mask > 0) {
      const bit = mask & -mask;
      digits.push(BIT_TO_DIGIT[bit] || (Math.log2(bit) + 1));
      mask &= mask - 1;
    }

    if (randomize && digits.length > 1) {
      if (prng) {
        prng.shuffle(digits);
      } else {
        for (let k = digits.length - 1; k > 0; k--) {
          const j = Math.floor(Math.random() * (k + 1));
          const t = digits[k];
          digits[k] = digits[j];
          digits[j] = t;
        }
      }
    }

    for (let d = 0; d < digits.length; d++) {
      const digit = digits[d];
      const bit = 1 << (digit - 1);

      state.board[cellIdx] = digit;
      state.rowMasks[r] |= bit;
      state.colMasks[c] |= bit;
      state.boxMasks[b] |= bit;

      if (backtrack()) {
        return true;
      }

      state.board[cellIdx] = 0;
      state.rowMasks[r] &= ~bit;
      state.colMasks[c] &= ~bit;
      state.boxMasks[b] &= ~bit;
    }

    state.emptyIndices.push(state.emptyIndices[bestEmptyPos]);
    state.emptyIndices[bestEmptyPos] = cellIdx;
    return false;
  }

  const solved = backtrack();
  return solved ? Array.from(state.board) : null;
}

export function countSolutions(
  initialBoard: ArrayLike<number>,
  maxLimit: number = 2
): number {
  const state = createSolverState(initialBoard);
  if (state.emptyIndices.length > 0 && state.emptyIndices[0] === -1) {
    return 0;
  }

  let solutionsCount = 0;

  function backtrack(): boolean {
    let minCandidates = 10;
    let bestCellIdx = -1;
    let bestCellMask = 0;
    let bestEmptyPos = -1;

    for (let p = 0; p < state.emptyIndices.length; p++) {
      const i = state.emptyIndices[p];
      const used = state.rowMasks[ROW_OF[i]] | state.colMasks[COL_OF[i]] | state.boxMasks[BOX_OF[i]];
      const candidates = (~used) & ALL_CANDIDATES;
      const count = BIT_COUNT[candidates];

      if (count === 0) {
        return false;
      }
      if (count < minCandidates) {
        minCandidates = count;
        bestCellIdx = i;
        bestCellMask = candidates;
        bestEmptyPos = p;
        if (count === 1) break;
      }
    }

    if (bestCellIdx === -1) {
      solutionsCount++;
      return solutionsCount >= maxLimit;
    }

    const lastEmptyPos = state.emptyIndices.length - 1;
    const cellIdx = bestCellIdx;
    state.emptyIndices[bestEmptyPos] = state.emptyIndices[lastEmptyPos];
    state.emptyIndices.pop();

    const r = ROW_OF[cellIdx];
    const c = COL_OF[cellIdx];
    const b = BOX_OF[cellIdx];

    let mask = bestCellMask;
    while (mask > 0) {
      const bit = mask & -mask;
      const digit = BIT_TO_DIGIT[bit] || (Math.log2(bit) + 1);
      mask &= mask - 1;

      state.board[cellIdx] = digit;
      state.rowMasks[r] |= bit;
      state.colMasks[c] |= bit;
      state.boxMasks[b] |= bit;

      const stop = backtrack();

      state.board[cellIdx] = 0;
      state.rowMasks[r] &= ~bit;
      state.colMasks[c] &= ~bit;
      state.boxMasks[b] &= ~bit;

      if (stop) {
        state.emptyIndices.push(state.emptyIndices[bestEmptyPos]);
        state.emptyIndices[bestEmptyPos] = cellIdx;
        return true;
      }
    }

    state.emptyIndices.push(state.emptyIndices[bestEmptyPos]);
    state.emptyIndices[bestEmptyPos] = cellIdx;
    return false;
  }

  backtrack();
  return solutionsCount;
}

export function hasUniqueSolution(board: ArrayLike<number>): boolean {
  return countSolutions(board, 2) === 1;
}

export function checkValidBoard(board: ArrayLike<number>): boolean {
  for (let i = 0; i < 81; i++) {
    const val = board[i];
    if (val === 0) continue;
    for (const peerIdx of PEERS[i]) {
      if (board[peerIdx] === val) return false;
    }
  }
  return true;
}
