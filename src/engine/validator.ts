import { PEERS } from './bitmask';

export interface BoardConflict {
  index: number;
  row: number;
  col: number;
  value: number;
}

export function findBoardConflicts(board: ArrayLike<number>): Set<number> {
  const conflictingIndices = new Set<number>();

  for (let i = 0; i < 81; i++) {
    const val = board[i];
    if (val === 0) continue;

    for (const peerIdx of PEERS[i]) {
      if (board[peerIdx] === val) {
        conflictingIndices.add(i);
        conflictingIndices.add(peerIdx);
      }
    }
  }

  return conflictingIndices;
}

export function isBoardFilledAndValid(board: ArrayLike<number>, solution: ArrayLike<number>): boolean {
  for (let i = 0; i < 81; i++) {
    if (board[i] === 0 || board[i] !== solution[i]) {
      return false;
    }
  }
  return true;
}

export function getRemainingDigitCounts(board: ArrayLike<number>): Record<number, number> {
  const counts: Record<number, number> = { 1: 9, 2: 9, 3: 9, 4: 9, 5: 9, 6: 9, 7: 9, 8: 9, 9: 9 };
  for (let i = 0; i < 81; i++) {
    const val = board[i];
    if (val >= 1 && val <= 9) {
      counts[val] = Math.max(0, counts[val] - 1);
    }
  }
  return counts;
}
