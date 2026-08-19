import {
  ALL_CANDIDATES,
  BIT_COUNT,
  BIT_TO_DIGIT,
  BOX_CELLS,
  BOX_OF,
  COL_OF,
  getCandidatesList,
  PEERS,
  ROW_OF,
} from './bitmask';
import { HighlightCell, SudokuHint } from '../types/sudoku';

export function getBoxName(b: number): string {
  const boxNames = [
    'Box 1 (top-left)',
    'Box 2 (top-center)',
    'Box 3 (top-right)',
    'Box 4 (middle-left)',
    'Box 5 (center)',
    'Box 6 (middle-right)',
    'Box 7 (bottom-left)',
    'Box 8 (bottom-center)',
    'Box 9 (bottom-right)',
  ];
  return boxNames[b] || `Box ${b + 1}`;
}

export function calculateAllCandidates(board: ArrayLike<number>): number[][] {
  const rowMasks = new Uint16Array(9);
  const colMasks = new Uint16Array(9);
  const boxMasks = new Uint16Array(9);

  for (let i = 0; i < 81; i++) {
    const val = board[i];
    if (val > 0) {
      const bit = 1 << (val - 1);
      rowMasks[ROW_OF[i]] |= bit;
      colMasks[COL_OF[i]] |= bit;
      boxMasks[BOX_OF[i]] |= bit;
    }
  }

  const result: number[][] = new Array(81);
  for (let i = 0; i < 81; i++) {
    if (board[i] > 0) {
      result[i] = [];
    } else {
      const used = rowMasks[ROW_OF[i]] | colMasks[COL_OF[i]] | boxMasks[BOX_OF[i]];
      const candidatesMask = (~used) & ALL_CANDIDATES;
      result[i] = getCandidatesList(candidatesMask);
    }
  }

  return result;
}

export function findNextHint(board: ArrayLike<number>): SudokuHint | null {
  const rowMasks = new Uint16Array(9);
  const colMasks = new Uint16Array(9);
  const boxMasks = new Uint16Array(9);
  const cellCandidates = new Uint16Array(81);

  for (let i = 0; i < 81; i++) {
    const val = board[i];
    if (val > 0) {
      const bit = 1 << (val - 1);
      rowMasks[ROW_OF[i]] |= bit;
      colMasks[COL_OF[i]] |= bit;
      boxMasks[BOX_OF[i]] |= bit;
    }
  }

  for (let i = 0; i < 81; i++) {
    if (board[i] === 0) {
      const used = rowMasks[ROW_OF[i]] | colMasks[COL_OF[i]] | boxMasks[BOX_OF[i]];
      cellCandidates[i] = (~used) & ALL_CANDIDATES;
    }
  }

  // 1. Detect Naked Singles
  for (let i = 0; i < 81; i++) {
    if (board[i] === 0 && BIT_COUNT[cellCandidates[i]] === 1) {
      const val = BIT_TO_DIGIT[cellCandidates[i]];
      const r = ROW_OF[i];
      const c = COL_OF[i];

      const highlightCells: HighlightCell[] = [
        { row: r, col: c, reason: 'target' },
      ];

      const seenDigits = new Set<number>();
      for (const peerIdx of PEERS[i]) {
        const peerVal = board[peerIdx];
        if (peerVal > 0 && !seenDigits.has(peerVal)) {
          seenDigits.add(peerVal);
          highlightCells.push({
            row: ROW_OF[peerIdx],
            col: COL_OF[peerIdx],
            reason: 'peer',
          });
        }
      }

      const otherDigits = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== val).join(', ');

      return {
        type: 'NAKED_SINGLE',
        targetCell: {
          row: r,
          col: c,
          index: i,
          box: BOX_OF[i],
          displayNotation: `R${r + 1}C${c + 1}`,
        },
        value: val,
        unitType: 'cell',
        title: `Naked Single: ${val} at R${r + 1}C${c + 1}`,
        explanation: `Cell R${r + 1}C${c + 1} must be ${val}.`,
        secondaryExplanation: `All other digits (${otherDigits}) are already present in its row, column, or 3×3 box. Therefore, ${val} is the only possible candidate.`,
        highlightCells,
        candidatesAtCell: [val],
      };
    }
  }

  // 2. Detect Hidden Singles in Rows
  for (let r = 0; r < 9; r++) {
    for (let d = 1; d <= 9; d++) {
      const bit = 1 << (d - 1);
      if ((rowMasks[r] & bit) !== 0) continue;

      let candidateCellIdx = -1;
      let count = 0;

      for (let c = 0; c < 9; c++) {
        const idx = r * 9 + c;
        if (board[idx] === 0 && (cellCandidates[idx] & bit) !== 0) {
          count++;
          candidateCellIdx = idx;
        }
      }

      if (count === 1 && candidateCellIdx !== -1) {
        const c = COL_OF[candidateCellIdx];
        const highlightCells: HighlightCell[] = [];

        for (let col = 0; col < 9; col++) {
          const idx = r * 9 + col;
          highlightCells.push({
            row: r,
            col,
            reason: idx === candidateCellIdx ? 'target' : 'unit',
          });
        }

        return {
          type: 'HIDDEN_SINGLE',
          targetCell: {
            row: r,
            col: c,
            index: candidateCellIdx,
            box: BOX_OF[candidateCellIdx],
            displayNotation: `R${r + 1}C${c + 1}`,
          },
          value: d,
          unitType: 'row',
          unitIndex: r,
          unitName: `Row ${r + 1}`,
          title: `Hidden Single: ${d} in Row ${r + 1}`,
          explanation: `In Row ${r + 1}, digit ${d} can only be placed at Column ${c + 1} (Cell R${r + 1}C${c + 1}).`,
          secondaryExplanation: `Even though this cell might have other candidates, no other cell in Row ${r + 1} can contain ${d}.`,
          highlightCells,
          candidatesAtCell: getCandidatesList(cellCandidates[candidateCellIdx]),
        };
      }
    }
  }

  // 3. Detect Hidden Singles in Columns
  for (let c = 0; c < 9; c++) {
    for (let d = 1; d <= 9; d++) {
      const bit = 1 << (d - 1);
      if ((colMasks[c] & bit) !== 0) continue;

      let candidateCellIdx = -1;
      let count = 0;

      for (let r = 0; r < 9; r++) {
        const idx = r * 9 + c;
        if (board[idx] === 0 && (cellCandidates[idx] & bit) !== 0) {
          count++;
          candidateCellIdx = idx;
        }
      }

      if (count === 1 && candidateCellIdx !== -1) {
        const r = ROW_OF[candidateCellIdx];
        const highlightCells: HighlightCell[] = [];

        for (let row = 0; row < 9; row++) {
          const idx = row * 9 + c;
          highlightCells.push({
            row,
            col: c,
            reason: idx === candidateCellIdx ? 'target' : 'unit',
          });
        }

        return {
          type: 'HIDDEN_SINGLE',
          targetCell: {
            row: r,
            col: c,
            index: candidateCellIdx,
            box: BOX_OF[candidateCellIdx],
            displayNotation: `R${r + 1}C${c + 1}`,
          },
          value: d,
          unitType: 'column',
          unitIndex: c,
          unitName: `Column ${c + 1}`,
          title: `Hidden Single: ${d} in Column ${c + 1}`,
          explanation: `In Column ${c + 1}, digit ${d} can only be placed at Row ${r + 1} (Cell R${r + 1}C${c + 1}).`,
          secondaryExplanation: `No other cell in Column ${c + 1} can contain ${d}.`,
          highlightCells,
          candidatesAtCell: getCandidatesList(cellCandidates[candidateCellIdx]),
        };
      }
    }
  }

  // 4. Detect Hidden Singles in 3×3 Boxes
  for (let b = 0; b < 9; b++) {
    for (let d = 1; d <= 9; d++) {
      const bit = 1 << (d - 1);
      if ((boxMasks[b] & bit) !== 0) continue;

      let candidateCellIdx = -1;
      let count = 0;

      for (let k = 0; k < 9; k++) {
        const idx = BOX_CELLS[b][k];
        if (board[idx] === 0 && (cellCandidates[idx] & bit) !== 0) {
          count++;
          candidateCellIdx = idx;
        }
      }

      if (count === 1 && candidateCellIdx !== -1) {
        const r = ROW_OF[candidateCellIdx];
        const c = COL_OF[candidateCellIdx];
        const highlightCells: HighlightCell[] = [];

        for (let k = 0; k < 9; k++) {
          const idx = BOX_CELLS[b][k];
          highlightCells.push({
            row: ROW_OF[idx],
            col: COL_OF[idx],
            reason: idx === candidateCellIdx ? 'target' : 'unit',
          });
        }

        const boxName = getBoxName(b);
        return {
          type: 'HIDDEN_SINGLE',
          targetCell: {
            row: r,
            col: c,
            index: candidateCellIdx,
            box: b,
            displayNotation: `R${r + 1}C${c + 1}`,
          },
          value: d,
          unitType: 'box',
          unitIndex: b,
          unitName: boxName,
          title: `Hidden Single: ${d} in ${boxName}`,
          explanation: `In ${boxName}, digit ${d} can only be placed at Cell R${r + 1}C${c + 1}.`,
          secondaryExplanation: `All other cells in this 3×3 box are blocked from containing ${d}.`,
          highlightCells,
          candidatesAtCell: getCandidatesList(cellCandidates[candidateCellIdx]),
        };
      }
    }
  }

  return null;
}
