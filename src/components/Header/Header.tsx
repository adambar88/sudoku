import React from 'react';
import { Difficulty, GameMode } from '../../types/sudoku';
import { formatTime } from '../../hooks/useTimer';

interface HeaderProps {
  difficulty: Difficulty;
  gameMode: GameMode;
  dateKey?: string;
  elapsedTime: number;
  isPaused: boolean;
  mistakesCount: number;
  errorMode: 'instant' | 'zen';
  timerVisible: boolean;
  onTogglePause: () => void;
  onOpenSettings: () => void;
  onOpenStats: () => void;
  onOpenCalendar: () => void;
  onOpenAchievements: () => void;
  onOpenRules: () => void;
  onStartNewGame: (diff: Difficulty) => void;
}

export const Header: React.FC<HeaderProps> = ({
  difficulty,
  gameMode,
  dateKey,
  elapsedTime,
  isPaused,
  mistakesCount,
  errorMode,
  timerVisible,
  onTogglePause,
  onOpenSettings,
  onOpenStats,
  onOpenCalendar,
  onOpenAchievements,
  onOpenRules,
  onStartNewGame,
}) => {
  return (
    <header className="header">
      <div className="header-top">
        <div className="title-section">
          <h1>SUDOKU</h1>
          <div className="difficulty-pill-wrapper">
            {gameMode === 'daily' ? (
              <button
                type="button"
                className="difficulty-badge daily"
                onClick={onOpenCalendar}
                title="Daily Challenge Calendar"
              >
                📅 Daily {dateKey ? dateKey.slice(5) : ''}
              </button>
            ) : (
              <select
                className="difficulty-select"
                value={difficulty}
                onChange={(e) => onStartNewGame(e.target.value as Difficulty)}
                aria-label="Select Difficulty"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
                <option value="expert">Expert</option>
              </select>
            )}
          </div>
        </div>

        <div className="scores-wrapper">
          {timerVisible && (
            <div className="score-container timer-container">
              <span className="score-label">Time</span>
              <button
                type="button"
                className="score-value timer-btn"
                onClick={onTogglePause}
                title={isPaused ? 'Resume game' : 'Pause game'}
              >
                {isPaused ? '⏸ PAUSED' : formatTime(elapsedTime)}
              </button>
            </div>
          )}

          {errorMode === 'instant' ? (
            <div className="score-container mistakes-container">
              <span className="score-label">Mistakes</span>
              <span className={`score-value ${mistakesCount > 0 ? 'mistake-alert' : ''}`}>
                {mistakesCount} / 3
              </span>
            </div>
          ) : (
            mistakesCount > 0 && (
              <div className="score-container mistakes-container">
                <span className="score-label">Mistakes</span>
                <span className="score-value">{mistakesCount}</span>
              </div>
            )
          )}
        </div>
      </div>

      <div className="header-nav-icons">
        <button
          type="button"
          className="icon-nav-btn"
          onClick={onOpenCalendar}
          title="Daily Calendar & Streaks"
          aria-label="Daily Calendar"
        >
          📅
        </button>
        <button
          type="button"
          className="icon-nav-btn"
          onClick={onOpenStats}
          title="Statistics & Records"
          aria-label="Statistics"
        >
          📊
        </button>
        <button
          type="button"
          className="icon-nav-btn"
          onClick={onOpenAchievements}
          title="Achievements"
          aria-label="Achievements"
        >
          🏆
        </button>
        <button
          type="button"
          className="icon-nav-btn"
          onClick={onOpenRules}
          title="Rules & Shortcuts"
          aria-label="Rules and Shortcuts"
        >
          ❓
        </button>
        <button
          type="button"
          className="icon-nav-btn"
          onClick={onOpenSettings}
          title="Settings"
          aria-label="Settings"
        >
          ⚙️
        </button>
      </div>
    </header>
  );
};
