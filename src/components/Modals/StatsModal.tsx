import React, { useState } from 'react';
import { PlayerStats } from '../../types/stats';
import { Difficulty } from '../../types/sudoku';
import { formatTime } from '../../hooks/useTimer';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: PlayerStats;
}

export const StatsModal: React.FC<StatsModalProps> = ({ isOpen, onClose, stats }) => {
  const [activeTab, setActiveTab] = useState<Difficulty>('medium');

  if (!isOpen) return null;

  const currentDiff = stats.byDifficulty[activeTab];
  const winRate =
    currentDiff.gamesPlayed > 0
      ? Math.round((currentDiff.gamesWon / currentDiff.gamesPlayed) * 100)
      : 0;

  const avgTime =
    currentDiff.gamesWon > 0
      ? Math.round(currentDiff.totalTime / currentDiff.gamesWon)
      : null;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Statistics</h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="diff-tabs">
          {(['easy', 'medium', 'hard', 'expert'] as Difficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              className={`diff-tab ${activeTab === d ? 'active' : ''}`}
              onClick={() => setActiveTab(d)}
            >
              {d.charAt(0).toUpperCase() + d.slice(1)}
            </button>
          ))}
        </div>

        <div className="modal-body">
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-value">{currentDiff.gamesWon}</span>
              <span className="stat-label">Puzzles Solved</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{winRate}%</span>
              <span className="stat-label">Win Rate</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">
                {currentDiff.bestTime !== null ? formatTime(currentDiff.bestTime) : '--:--'}
              </span>
              <span className="stat-label">Best Time</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">
                {avgTime !== null ? formatTime(avgTime) : '--:--'}
              </span>
              <span className="stat-label">Average Time</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{currentDiff.currentStreak}</span>
              <span className="stat-label">Current Streak</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{currentDiff.bestStreak}</span>
              <span className="stat-label">Best Streak</span>
            </div>
          </div>

          <div className="daily-streak-banner">
            <span className="streak-icon">🔥</span>
            <div className="streak-text">
              <span className="streak-title">Daily Challenge Streak</span>
              <span className="streak-count">
                {stats.dailyStreak.current} Days (Best: {stats.dailyStreak.best})
              </span>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="modal-primary-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
