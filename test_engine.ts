import assert from 'node:assert';
import {
  PRNG,
  solveSudoku,
  countSolutions,
  hasUniqueSolution,
  generatePuzzle,
  generateDailyPuzzle,
  findNextHint,
  getSymmetricGroups,
  calculateAllCandidates,
  findBoardConflicts,
  getRemainingDigitCounts,
} from './src/engine/index.ts';

console.log('Running Sudoku Engine Tests...');

// 1. Test PRNG determinism
const prng1 = new PRNG('test-seed-123');
const prng2 = new PRNG('test-seed-123');
const seq1 = [prng1.next(), prng1.next(), prng1.nextInt(1, 9)];
const seq2 = [prng2.next(), prng2.next(), prng2.nextInt(1, 9)];
assert.deepStrictEqual(seq1, seq2, 'PRNG must be deterministic for same seed');
console.log('✓ PRNG determinism test passed');

// 2. Test Symmetry Groups
const sym180 = getSymmetricGroups('rotational180');
const totalCells = sym180.reduce((acc, g) => acc + g.length, 0);
assert.strictEqual(totalCells, 81, 'Symmetry must cover all 81 cells');
console.log('✓ Symmetry group partitioning test passed');

// 3. Test Generation for 4 difficulties
for (const diff of ['easy', 'medium', 'hard', 'expert'] as const) {
  const start = performance.now();
  const puz = generatePuzzle({ difficulty: diff, symmetry: 'rotational180', seed: `bench-${diff}` });
  const dur = performance.now() - start;
  assert.strictEqual(puz.initialBoard.length, 81, 'Board length must be 81');
  assert.strictEqual(puz.solutionBoard.length, 81, 'Solution length must be 81');
  assert(hasUniqueSolution(puz.initialBoard), `Generated ${diff} puzzle must have unique solution`);
  console.log(`✓ [${diff.toUpperCase()}] Generated in ${dur.toFixed(2)}ms with ${puz.initialBoard.filter(v => v > 0).length} clues`);
}

// 4. Test Daily Seed Puzzle
const daily1 = generateDailyPuzzle('2026-08-19', 'medium');
const daily2 = generateDailyPuzzle('2026-08-19', 'medium');
assert.deepStrictEqual(daily1.initialBoard, daily2.initialBoard, 'Daily puzzle must be identical for same date');
assert(hasUniqueSolution(daily1.initialBoard), 'Daily puzzle must be uniquely solvable');
console.log('✓ Daily puzzle determinism & uniqueness test passed');

// 5. Test Smart Hint Engine
// Create a board with exactly 1 empty cell
const almostComplete = [...daily1.solutionBoard];
const targetIdx = 40;
const expectedVal = almostComplete[targetIdx];
almostComplete[targetIdx] = 0;

const hint = findNextHint(almostComplete);
assert(hint !== null, 'Hint must be found for 1-empty-cell board');
assert.strictEqual(hint.type, 'NAKED_SINGLE', 'Hint type must be NAKED_SINGLE');
assert.strictEqual(hint.value, expectedVal, `Hint value must be ${expectedVal}`);
assert.strictEqual(hint.targetCell.index, targetIdx, `Hint target cell index must be ${targetIdx}`);
console.log(`✓ Smart Hint Engine (Naked Single: ${hint.value} at ${hint.targetCell.displayNotation}) passed`);

// 6. Test Conflicts & Remaining Counts
const testBoard = new Array(81).fill(0);
testBoard[0] = 5;
testBoard[1] = 5; // Conflict in row 0
const conflicts = findBoardConflicts(testBoard);
assert(conflicts.has(0) && conflicts.has(1), 'Conflicts must be detected in peer cells');
const remaining = getRemainingDigitCounts(testBoard);
assert.strictEqual(remaining[5], 7, 'Remaining count for 5 should be 7');
console.log('✓ Conflicts and remaining count tests passed');

console.log('\n========================================');
console.log('ALL 6 ENGINE TEST SUITES PASSED CLEANLY!');
console.log('========================================\n');
