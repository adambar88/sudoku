import { useState, useEffect, useCallback, useMemo } from 'react';
import { soundEngine } from '../audio/soundEngine';
import {
  calculateAllCandidates,
  findBoardConflicts,
  findNextHint,
  generateDailyPuzzle,
  generatePuzzle,
  getRemainingDigitCounts,
  isBoardFilledAndValid,
  ROW_OF,
  COL_OF,
  BOX_OF,
} from '../engine';
import {
  loadActiveGame,
  loadSettings,
  loadStats,
  saveActiveGame,
  saveSettings,
  saveStats,
} from '../storage/storage';
import { SudokuSettings } from '../types/settings';
import { HistoryEntry, GameStatus } from '../types/state';
import { Achievement, PlayerStats } from '../types/stats';
import {
  CellIndex,
  Difficulty,
  Digit,
  GameMode,
  PuzzleDefinition,
  SudokuCellData,
  SudokuHint,
} from '../types/sudoku';

export function useSudokuGame(announce: (msg: string) => void) {
  // Settings & Stats
  const [settings, setSettings] = useState<SudokuSettings>(loadSettings);
  const [stats, setStats] = useState<PlayerStats>(loadStats);

  // Active game state
  const [puzzle, setPuzzle] = useState<PuzzleDefinition | null>(null);
  const [board, setBoard] = useState<SudokuCellData[]>([]);
  const [selectedCell, setSelectedCell] = useState<CellIndex | null>(null);
  const [selectedDigit, setSelectedDigit] = useState<Digit | null>(null); // For digit-first mode
  const [isPencilMode, setIsPencilMode] = useState<boolean>(false);
  const [status, setStatus] = useState<GameStatus>('idle');
  const [mistakesCount, setMistakesCount] = useState<number>(0);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [activeHint, setActiveHint] = useState<SudokuHint | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [gameStartTime, setGameStartTime] = useState<number>(0);

  // Confetti / Victory trigger
  const [showVictory, setShowVictory] = useState<boolean>(false);
  const [completedSectorPulse, setCompletedSectorPulse] = useState<number | null>(null);

  // Save settings when changed
  const updateSettings = useCallback((newSettings: Partial<SudokuSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      saveSettings(updated);
      return updated;
    });
  }, []);

  // Initialize board from a puzzle definition
  const initBoardFromPuzzle = useCallback(
    (
      puz: PuzzleDefinition,
      savedBoard?: SudokuCellData[],
      savedMistakes: number = 0,
      savedHints: number = 0,
      savedHistory: HistoryEntry[] = [],
      savedHistoryIndex: number = -1,
      savedTime: number = 0
    ) => {
      let initialCells: SudokuCellData[];
      if (savedBoard && savedBoard.length === 81) {
        initialCells = savedBoard;
      } else {
        initialCells = puz.initialBoard.map((val, idx) => ({
          index: idx,
          row: ROW_OF[idx],
          col: COL_OF[idx],
          box: BOX_OF[idx],
          value: val,
          solution: puz.solutionBoard[idx],
          isGiven: val > 0,
          pencilMarks: 0,
          isError: false,
        }));
      }

      setPuzzle(puz);
      setBoard(initialCells);
      setSelectedCell(null);
      setSelectedDigit(null);
      setIsPencilMode(false);
      setStatus('playing');
      setMistakesCount(savedMistakes);
      setHintsUsed(savedHints);
      setActiveHint(null);
      setHistory(savedHistory);
      setHistoryIndex(savedHistoryIndex);
      setGameStartTime(savedTime);
      setShowVictory(false);

      announce(
        `Started ${puz.mode === 'daily' ? 'Daily Challenge' : `${puz.difficulty} Sudoku`}.`
      );
    },
    [announce]
  );

  // Start new game
  const startNewGame = useCallback(
    (difficulty: Difficulty, mode: GameMode = 'classic', dateKey?: string) => {
      let puz: PuzzleDefinition;
      if (mode === 'daily') {
        const todayStr = dateKey || new Date().toISOString().split('T')[0];
        puz = generateDailyPuzzle(todayStr, difficulty);
      } else {
        puz = generatePuzzle({ difficulty, mode: 'classic' });
      }
      initBoardFromPuzzle(puz);
      saveActiveGame(null);
    },
    [initBoardFromPuzzle]
  );

  // Resume or start default game on mount
  useEffect(() => {
    const saved = loadActiveGame();
    if (saved && saved.puzzle && saved.board) {
      initBoardFromPuzzle(
        saved.puzzle,
        saved.board,
        saved.mistakesCount,
        saved.hintsUsed,
        saved.history,
        saved.historyIndex,
        saved.elapsedTime
      );
    } else {
      startNewGame('medium', 'classic');
    }
  }, []);

  // Save active game on board change
  useEffect(() => {
    if (status === 'playing' && puzzle && board.length === 81) {
      saveActiveGame({
        puzzle,
        board,
        selectedCell,
        isPencilMode,
        elapsedTime: gameStartTime,
        mistakesCount,
        hintsUsed,
        history,
        historyIndex,
        savedAt: Date.now(),
      });
    }
  }, [board, puzzle, status, mistakesCount, hintsUsed, history, historyIndex, selectedCell, isPencilMode, gameStartTime]);

  // Derived state: conflicts & remaining counts
  const boardValues = useMemo(() => board.map((c) => c.value), [board]);
  const conflicts = useMemo(() => {
    if (!settings.highlightDuplicates) return new Set<number>();
    return findBoardConflicts(boardValues);
  }, [boardValues, settings.highlightDuplicates]);

  const remainingCounts = useMemo(() => getRemainingDigitCounts(boardValues), [boardValues]);

  // Check row/col/box completion helper
  const checkNewlyCompletedUnit = useCallback(
    (newBoard: SudokuCellData[], targetIndex: number) => {
      const r = ROW_OF[targetIndex];
      const c = COL_OF[targetIndex];
      const b = BOX_OF[targetIndex];

      const isRowComplete = newBoard
        .filter((cell) => cell.row === r)
        .every((cell) => cell.value === cell.solution);
      const isColComplete = newBoard
        .filter((cell) => cell.col === c)
        .every((cell) => cell.value === cell.solution);
      const isBoxComplete = newBoard
        .filter((cell) => cell.box === b)
        .every((cell) => cell.value === cell.solution);

      if (isRowComplete || isColComplete || isBoxComplete) {
        soundEngine.playUnitComplete();
        setCompletedSectorPulse(targetIndex);
        setTimeout(() => setCompletedSectorPulse(null), 800);
      }
    },
    []
  );

  // Victory check & stats update
  const handleVictory = useCallback(
    (elapsedSeconds: number) => {
      if (!puzzle) return;
      setStatus('completed');
      setShowVictory(true);
      soundEngine.playVictory();
      announce('Congratulations! You solved the Sudoku puzzle!');
      saveActiveGame(null);

      // Update statistics
      setStats((prev) => {
        const diff = puzzle.difficulty;
        const currentDiffStats = prev.byDifficulty[diff];
        const newGamesWon = currentDiffStats.gamesWon + 1;
        const newBestTime =
          currentDiffStats.bestTime === null
            ? elapsedSeconds
            : Math.min(currentDiffStats.bestTime, elapsedSeconds);
        const newStreak = currentDiffStats.currentStreak + 1;
        const newBestStreak = Math.max(currentDiffStats.bestStreak, newStreak);

        const updatedStats: PlayerStats = {
          ...prev,
          byDifficulty: {
            ...prev.byDifficulty,
            [diff]: {
              ...currentDiffStats,
              gamesWon: newGamesWon,
              bestTime: newBestTime,
              totalTime: currentDiffStats.totalTime + elapsedSeconds,
              currentStreak: newStreak,
              bestStreak: newBestStreak,
            },
          },
        };

        // Daily Challenge records
        if (puzzle.mode === 'daily' && puzzle.dateKey) {
          updatedStats.dailyRecords[puzzle.dateKey] = {
            dateKey: puzzle.dateKey,
            completed: true,
            timeSeconds: elapsedSeconds,
            hintsUsed,
            mistakes: mistakesCount,
            difficulty: puzzle.difficulty,
            completedAt: new Date().toISOString(),
          };

          const todayStr = new Date().toISOString().split('T')[0];
          const lastDate = prev.dailyStreak.lastCompletedDate;
          let newDailyStreak = prev.dailyStreak.current;

          if (lastDate !== todayStr) {
            newDailyStreak += 1;
          }

          updatedStats.dailyStreak = {
            current: newDailyStreak,
            best: Math.max(prev.dailyStreak.best, newDailyStreak),
            lastCompletedDate: todayStr,
          };
        }

        // Achievements check
        const updatedAchievements: Achievement[] = prev.achievements.map((ach) => {
          if (ach.unlockedAt) return ach;
          let unlock = false;
          if (ach.id === 'first_win') unlock = true;
          if (ach.id === 'no_mistakes' && mistakesCount === 0) unlock = true;
          if (ach.id === 'no_hints' && hintsUsed === 0 && (diff === 'hard' || diff === 'expert')) unlock = true;
          if (ach.id === 'speed_demon' && diff === 'easy' && elapsedSeconds <= 180) unlock = true;
          if (ach.id === 'expert_master' && diff === 'expert') unlock = true;
          if (ach.id === 'daily_champion' && puzzle.mode === 'daily') unlock = true;
          if (ach.id === 'streak_3' && updatedStats.dailyStreak.current >= 3) unlock = true;

          return unlock ? { ...ach, unlockedAt: new Date().toISOString() } : ach;
        });

        updatedStats.achievements = updatedAchievements;
        saveStats(updatedStats);
        return updatedStats;
      });
    },
    [puzzle, hintsUsed, mistakesCount, announce]
  );

  // Set number in cell (with auto-clean pencil marks & history)
  const setCellValue = useCallback(
    (cellIndex: CellIndex, digit: Digit, currentElapsed: number) => {
      if (status !== 'playing' || !puzzle) return;
      const cell = board[cellIndex];
      if (cell.isGiven) return;

      if (cell.value === digit) {
        // Toggle off if same digit
        clearCell(cellIndex);
        return;
      }

      const isMistake = digit !== cell.solution;
      let newMistakes = mistakesCount;

      if (isMistake) {
        soundEngine.playError();
        newMistakes++;
        setMistakesCount(newMistakes);
        announce(`Mistake at Row ${cell.row + 1}, Column ${cell.col + 1}`);

        if (settings.errorMode === 'instant' && newMistakes >= 3) {
          setStatus('gameover');
          announce('Game over: 3 mistakes reached.');
          return;
        }
      } else {
        soundEngine.playDigit(digit);
      }

      // Auto-clear notes in peers if enabled
      const autoClearedNotes: { cellIndex: CellIndex; removedPencilMarks: number }[] = [];
      const bit = 1 << (digit - 1);

      const nextBoard = board.map((c) => {
        if (c.index === cellIndex) {
          return { ...c, value: digit, pencilMarks: 0, isError: isMistake };
        }
        if (!isMistake && settings.autoClearNotes && c.value === 0 && (c.pencilMarks & bit) !== 0) {
          const isPeer = c.row === cell.row || c.col === cell.col || c.box === cell.box;
          if (isPeer) {
            autoClearedNotes.push({ cellIndex: c.index, removedPencilMarks: bit });
            return { ...c, pencilMarks: c.pencilMarks & ~bit };
          }
        }
        return c;
      });

      // Record in history stack
      const historyEntry: HistoryEntry = {
        cellIndex,
        prevValue: cell.value,
        newValue: digit,
        prevPencilMarks: cell.pencilMarks,
        newPencilMarks: 0,
        autoClearedNotes,
      };

      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(historyEntry);

      setBoard(nextBoard);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      setActiveHint(null);

      // Check unit completion sound
      if (!isMistake) {
        checkNewlyCompletedUnit(nextBoard, cellIndex);
      }

      // Check board completion
      if (isBoardFilledAndValid(nextBoard.map((c) => c.value), puzzle.solutionBoard)) {
        handleVictory(currentElapsed);
      }
    },
    [
      status,
      puzzle,
      board,
      mistakesCount,
      settings,
      history,
      historyIndex,
      announce,
      checkNewlyCompletedUnit,
      handleVictory,
    ]
  );

  // Toggle candidate pencil note
  const togglePencilMark = useCallback(
    (cellIndex: CellIndex, digit: Digit) => {
      if (status !== 'playing') return;
      const cell = board[cellIndex];
      if (cell.isGiven || cell.value > 0) return;

      const bit = 1 << (digit - 1);
      const newMarks = cell.pencilMarks ^ bit;

      soundEngine.playPencilNote();

      const nextBoard = board.map((c) => (c.index === cellIndex ? { ...c, pencilMarks: newMarks } : c));

      const historyEntry: HistoryEntry = {
        cellIndex,
        prevValue: 0,
        newValue: 0,
        prevPencilMarks: cell.pencilMarks,
        newPencilMarks: newMarks,
      };

      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(historyEntry);

      setBoard(nextBoard);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      setActiveHint(null);
    },
    [status, board, history, historyIndex]
  );

  // Clear cell value / notes
  const clearCell = useCallback(
    (cellIndex: CellIndex) => {
      if (status !== 'playing') return;
      const cell = board[cellIndex];
      if (cell.isGiven || (cell.value === 0 && cell.pencilMarks === 0)) return;

      soundEngine.playErase();

      const nextBoard = board.map((c) =>
        c.index === cellIndex ? { ...c, value: 0, pencilMarks: 0, isError: false } : c
      );

      const historyEntry: HistoryEntry = {
        cellIndex,
        prevValue: cell.value,
        newValue: 0,
        prevPencilMarks: cell.pencilMarks,
        newPencilMarks: 0,
      };

      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(historyEntry);

      setBoard(nextBoard);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      setActiveHint(null);
    },
    [status, board, history, historyIndex]
  );

  // Handle cell click (supporting both Cell-First and Digit-First entry)
  const handleCellClick = useCallback(
    (index: CellIndex, currentElapsed: number) => {
      if (status !== 'playing') return;

      if (selectedDigit !== null) {
        // Digit-First mode active: stamp digit into cell
        if (isPencilMode) {
          togglePencilMark(index, selectedDigit);
        } else {
          setCellValue(index, selectedDigit, currentElapsed);
        }
        setSelectedCell(index);
        return;
      }

      // Cell-First mode
      setSelectedCell((prev) => (prev === index ? null : index));
      setActiveHint(null);
    },
    [status, selectedDigit, isPencilMode, togglePencilMark, setCellValue]
  );

  // Handle keypad digit press
  const handleDigitPress = useCallback(
    (digit: Digit, currentElapsed: number) => {
      if (status !== 'playing') return;

      if (selectedCell !== null) {
        // Cell is selected -> Apply digit or pencil mark to cell
        if (isPencilMode) {
          togglePencilMark(selectedCell, digit);
        } else {
          setCellValue(selectedCell, digit, currentElapsed);
        }
      } else {
        // No cell selected -> Toggle Digit-First stamping mode
        setSelectedDigit((prev) => (prev === digit ? null : digit));
      }
    },
    [status, selectedCell, isPencilMode, togglePencilMark, setCellValue]
  );

  // Undo
  const handleUndo = useCallback(() => {
    if (historyIndex < 0 || status !== 'playing') return;
    const entry = history[historyIndex];

    const nextBoard = board.map((c) => {
      if (c.index === entry.cellIndex) {
        return {
          ...c,
          value: entry.prevValue,
          pencilMarks: entry.prevPencilMarks,
          isError: false,
        };
      }
      return c;
    });

    // Restore auto-cleared notes
    if (entry.autoClearedNotes) {
      for (const delta of entry.autoClearedNotes) {
        const target = nextBoard[delta.cellIndex];
        if (target && target.value === 0) {
          target.pencilMarks |= delta.removedPencilMarks;
        }
      }
    }

    soundEngine.playErase();
    setBoard(nextBoard);
    setSelectedCell(entry.cellIndex);
    setHistoryIndex(historyIndex - 1);
    setActiveHint(null);
  }, [historyIndex, status, history, board]);

  // Redo
  const handleRedo = useCallback(() => {
    if (historyIndex >= history.length - 1 || status !== 'playing') return;
    const nextIdx = historyIndex + 1;
    const entry = history[nextIdx];

    const nextBoard = board.map((c) => {
      if (c.index === entry.cellIndex) {
        return {
          ...c,
          value: entry.newValue,
          pencilMarks: entry.newPencilMarks,
          isError: false,
        };
      }
      return c;
    });

    // Re-apply auto-cleared notes
    if (entry.autoClearedNotes) {
      for (const delta of entry.autoClearedNotes) {
        const target = nextBoard[delta.cellIndex];
        if (target) {
          target.pencilMarks &= ~delta.removedPencilMarks;
        }
      }
    }

    soundEngine.playDigit(entry.newValue > 0 ? entry.newValue : 1);
    setBoard(nextBoard);
    setSelectedCell(entry.cellIndex);
    setHistoryIndex(nextIdx);
    setActiveHint(null);
  }, [historyIndex, history, status, board]);

  // Auto-fill all candidates
  const autoFillCandidates = useCallback(() => {
    if (status !== 'playing') return;
    const allCands = calculateAllCandidates(board.map((c) => c.value));
    const nextBoard = board.map((c, i) => {
      if (c.value > 0 || c.isGiven) return c;
      let mask = 0;
      for (const d of allCands[i]) {
        mask |= 1 << (d - 1);
      }
      return { ...c, pencilMarks: mask };
    });

    soundEngine.playHint();
    setBoard(nextBoard);
    announce('Calculated all candidate notes for empty cells.');
  }, [status, board, announce]);

  // Request smart hint
  const handleRequestHint = useCallback(() => {
    if (status !== 'playing') return;
    const hint = findNextHint(board.map((c) => c.value));

    if (hint) {
      soundEngine.playHint();
      setActiveHint(hint);
      setSelectedCell(hint.targetCell.index);
      setHintsUsed((h) => h + 1);
      announce(`Hint: ${hint.title}`);
    } else {
      announce('No immediate single deduction found. Try placing candidates!');
    }
  }, [status, board, announce]);

  // Apply active hint
  const applyHint = useCallback(
    (currentElapsed: number) => {
      if (!activeHint) return;
      setCellValue(activeHint.targetCell.index, activeHint.value as Digit, currentElapsed);
      setActiveHint(null);
    },
    [activeHint, setCellValue]
  );

  // Restart current puzzle
  const handleRestartPuzzle = useCallback(() => {
    if (!puzzle) return;
    initBoardFromPuzzle(puzzle);
    saveActiveGame(null);
  }, [puzzle, initBoardFromPuzzle]);

  // Directional navigation
  const handleMoveSelection = useCallback(
    (dRow: number, dCol: number) => {
      if (selectedCell === null) {
        setSelectedCell(0);
        return;
      }
      const curRow = ROW_OF[selectedCell];
      const curCol = COL_OF[selectedCell];
      const nextRow = Math.max(0, Math.min(8, curRow + dRow));
      const nextCol = Math.max(0, Math.min(8, curCol + dCol));
      const nextIdx = nextRow * 9 + nextCol;
      setSelectedCell(nextIdx);
    },
    [selectedCell]
  );

  return {
    puzzle,
    board,
    selectedCell,
    selectedDigit,
    isPencilMode,
    status,
    mistakesCount,
    hintsUsed,
    activeHint,
    conflicts,
    remainingCounts,
    settings,
    stats,
    showVictory,
    completedSectorPulse,
    canUndo: historyIndex >= 0,
    canRedo: historyIndex < history.length - 1,
    setSelectedCell,
    setSelectedDigit,
    setIsPencilMode,
    setStatus,
    updateSettings,
    startNewGame,
    handleCellClick,
    handleDigitPress,
    clearActiveCell: () => selectedCell !== null && clearCell(selectedCell),
    handleUndo,
    handleRedo,
    autoFillCandidates,
    handleRequestHint,
    applyHint,
    dismissHint: () => setActiveHint(null),
    handleRestartPuzzle,
    handleMoveSelection,
    closeVictoryModal: () => setShowVictory(false),
  };
}
