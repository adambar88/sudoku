import { Difficulty } from './sudoku';

export interface DifficultyStats {
  gamesPlayed: number;
  gamesWon: number;
  bestTime: number | null; // seconds
  totalTime: number; // seconds
  currentStreak: number;
  bestStreak: number;
}

export interface DailyChallengeRecord {
  dateKey: string; // "YYYY-MM-DD"
  completed: boolean;
  timeSeconds: number;
  hintsUsed: number;
  mistakes: number;
  difficulty: Difficulty;
  completedAt: string; // ISO
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string | null;
  progress?: number;
}

export interface PlayerStats {
  byDifficulty: Record<Difficulty, DifficultyStats>;
  dailyRecords: Record<string, DailyChallengeRecord>;
  dailyStreak: {
    current: number;
    best: number;
    lastCompletedDate: string | null;
  };
  achievements: Achievement[];
}
