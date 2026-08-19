import { DEFAULT_SETTINGS, SudokuSettings } from '../types/settings';
import { Achievement, DifficultyStats, PlayerStats } from '../types/stats';
import { PuzzleDefinition, SudokuCellData } from '../types/sudoku';
import { HistoryEntry } from '../types/state';

const SETTINGS_KEY = 'barczynski-sudoku-settings';
const STATS_KEY = 'barczynski-sudoku-stats';
const ACTIVE_GAME_KEY = 'barczynski-sudoku-active';
export const THEME_KEY = 'barczynski-theme';

export interface SavedActiveGame {
  puzzle: PuzzleDefinition;
  board: SudokuCellData[];
  selectedCell: number | null;
  isPencilMode: boolean;
  elapsedTime: number;
  mistakesCount: number;
  hintsUsed: number;
  history: HistoryEntry[];
  historyIndex: number;
  savedAt: number;
}

const INITIAL_DIFFICULTY_STATS: DifficultyStats = {
  gamesPlayed: 0,
  gamesWon: 0,
  bestTime: null,
  totalTime: 0,
  currentStreak: 0,
  bestStreak: 0,
};

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_win',
    title: 'First Step',
    description: 'Solve your first Sudoku puzzle.',
    icon: '✨',
    unlockedAt: null,
  },
  {
    id: 'no_mistakes',
    title: 'Flawless Logic',
    description: 'Complete a puzzle without making a single mistake.',
    icon: '🎯',
    unlockedAt: null,
  },
  {
    id: 'no_hints',
    title: 'Pure Deduction',
    description: 'Solve a Hard or Expert puzzle without using any hints.',
    icon: '🧠',
    unlockedAt: null,
  },
  {
    id: 'speed_demon',
    title: 'Speed Specialist',
    description: 'Solve an Easy puzzle in under 3 minutes.',
    icon: '⚡',
    unlockedAt: null,
  },
  {
    id: 'expert_master',
    title: 'Grandmaster',
    description: 'Complete an Expert difficulty puzzle.',
    icon: '👑',
    unlockedAt: null,
  },
  {
    id: 'daily_champion',
    title: 'Daily Devotee',
    description: 'Complete a Daily Challenge.',
    icon: '📅',
    unlockedAt: null,
  },
  {
    id: 'streak_3',
    title: 'Triple Crown',
    description: 'Achieve a 3-day daily challenge streak.',
    icon: '🔥',
    unlockedAt: null,
  },
];

export const INITIAL_STATS: PlayerStats = {
  byDifficulty: {
    easy: { ...INITIAL_DIFFICULTY_STATS },
    medium: { ...INITIAL_DIFFICULTY_STATS },
    hard: { ...INITIAL_DIFFICULTY_STATS },
    expert: { ...INITIAL_DIFFICULTY_STATS },
  },
  dailyRecords: {},
  dailyStreak: {
    current: 0,
    best: 0,
    lastCompletedDate: null,
  },
  achievements: INITIAL_ACHIEVEMENTS,
};

export function loadSettings(): SudokuSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: SudokuSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return INITIAL_STATS;
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    return {
      byDifficulty: {
        easy: { ...INITIAL_DIFFICULTY_STATS, ...parsed.byDifficulty?.easy },
        medium: { ...INITIAL_DIFFICULTY_STATS, ...parsed.byDifficulty?.medium },
        hard: { ...INITIAL_DIFFICULTY_STATS, ...parsed.byDifficulty?.hard },
        expert: { ...INITIAL_DIFFICULTY_STATS, ...parsed.byDifficulty?.expert },
      },
      dailyRecords: parsed.dailyRecords || {},
      dailyStreak: {
        current: parsed.dailyStreak?.current || 0,
        best: parsed.dailyStreak?.best || 0,
        lastCompletedDate: parsed.dailyStreak?.lastCompletedDate || null,
      },
      achievements: INITIAL_ACHIEVEMENTS.map((initialAch) => {
        const found = parsed.achievements?.find((a) => a.id === initialAch.id);
        return found ? { ...initialAch, unlockedAt: found.unlockedAt } : initialAch;
      }),
    };
  } catch {
    return INITIAL_STATS;
  }
}

export function saveStats(stats: PlayerStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function loadActiveGame(): SavedActiveGame | null {
  try {
    const raw = localStorage.getItem(ACTIVE_GAME_KEY);
    return raw ? (JSON.parse(raw) as SavedActiveGame) : null;
  } catch {
    return null;
  }
}

export function saveActiveGame(game: SavedActiveGame | null): void {
  try {
    if (game) {
      localStorage.setItem(ACTIVE_GAME_KEY, JSON.stringify(game));
    } else {
      localStorage.removeItem(ACTIVE_GAME_KEY);
    }
  } catch {
    // ignore
  }
}
