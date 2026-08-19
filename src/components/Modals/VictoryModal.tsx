import React from 'react';
import { Difficulty, GameMode } from '../../types/sudoku';
import { formatTime } from '../../hooks/useTimer';

interface VictoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  difficulty: Difficulty;
  gameMode: GameMode;
  dateKey?: string;
  timeSeconds: number;
  mistakesCount: number;
  hintsUsed: number;
  onPlayAgain: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen,
  onClose,
  difficulty,
  gameMode,
  dateKey,
  timeSeconds,
  mistakesCount,
  hintsUsed,
  onPlayAgain,
}) => {
  if (!isOpen) return null;

  const handleShare = () => {
    const title =
      gameMode === 'daily'
        ? `Sudoku Daily (${dateKey})`
        : `Sudoku (${difficulty.toUpperCase()})`;
    const text = `I solved ${title} in ${formatTime(
      timeSeconds
    )} with ${mistakesCount} mistakes!\n\nPlay at: https://games.barczynski.dev/sudoku`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      alert('Result copied to clipboard!');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card victory-card" onClick={(e) => e.stopPropagation()}>
        <div className="victory-icon">🏆</div>
        <h2>Puzzle Solved!</h2>
        <p className="victory-subtitle">
          {gameMode === 'daily'
            ? `Daily Challenge (${dateKey}) completed!`
            : `${difficulty.toUpperCase()} puzzle solved with pure logic.`}
        </p>

        <div className="victory-stats-grid">
          <div className="v-stat">
            <span className="v-label">Time</span>
            <span className="v-val">{formatTime(timeSeconds)}</span>
          </div>
          <div className="v-stat">
            <span className="v-label">Mistakes</span>
            <span className="v-val">{mistakesCount}</span>
          </div>
          <div className="v-stat">
            <span className="v-label">Hints Used</span>
            <span className="v-val">{hintsUsed}</span>
          </div>
        </div>

        <div className="modal-footer flex-gap">
          <button type="button" className="modal-secondary-btn" onClick={handleShare}>
            Share Result 📋
          </button>
          <button
            type="button"
            className="modal-primary-btn"
            onClick={() => {
              onPlayAgain();
              onClose();
            }}
          >
            New Game
          </button>
        </div>
      </div>
    </div>
  );
};
