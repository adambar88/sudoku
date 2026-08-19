import React from 'react';
import { SudokuHint } from '../../types/sudoku';

interface HintModalProps {
  isOpen: boolean;
  hint: SudokuHint | null;
  onClose: () => void;
  onApply: () => void;
}

export const HintModal: React.FC<HintModalProps> = ({
  isOpen,
  hint,
  onClose,
  onApply,
}) => {
  if (!isOpen || !hint) return null;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card hint-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>💡 {hint.title}</h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="modal-body">
          <p className="hint-main-text">{hint.explanation}</p>
          <p className="hint-secondary-text">{hint.secondaryExplanation}</p>
          <div className="hint-highlight-legend">
            <span className="legend-item target">Target Cell ({hint.targetCell.displayNotation})</span>
            <span className="legend-item peer">Constraining Peer Cells</span>
          </div>
        </div>

        <div className="modal-footer flex-gap">
          <button type="button" className="modal-secondary-btn" onClick={onClose}>
            I'll solve it myself
          </button>
          <button
            type="button"
            className="modal-primary-btn"
            onClick={() => {
              onApply();
              onClose();
            }}
          >
            Fill Digit {hint.value}
          </button>
        </div>
      </div>
    </div>
  );
};
