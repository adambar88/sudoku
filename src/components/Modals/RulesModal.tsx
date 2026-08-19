import React from 'react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Rules & Controls</h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="rules-section">
            <h3>Sudoku Rules</h3>
            <p>
              Fill the 9×9 grid so that every <strong>row</strong>, every <strong>column</strong>,
              and every <strong>3×3 box</strong> contains all digits from <strong>1 to 9</strong> without
              repeating.
            </p>
          </div>

          <div className="rules-section">
            <h3>Keyboard Controls</h3>
            <ul className="shortcuts-list">
              <li>
                <kbd>1</kbd>–<kbd>9</kbd> <span>Enter digit or candidate note</span>
              </li>
              <li>
                <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> / <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> / <kbd>H</kbd> <kbd>J</kbd> <kbd>K</kbd> <kbd>L</kbd> <span>Navigate grid cells</span>
              </li>
              <li>
                <kbd>N</kbd> / <kbd>P</kbd> / <kbd>Space</kbd> <span>Toggle Pencil Notes mode</span>
              </li>
              <li>
                <kbd>Backspace</kbd> / <kbd>Delete</kbd> <span>Clear digit / notes in selected cell</span>
              </li>
              <li>
                <kbd>Ctrl+Z</kbd> / <kbd>U</kbd> <span>Undo previous move</span>
              </li>
              <li>
                <kbd>Ctrl+Y</kbd> / <kbd>Shift+Ctrl+Z</kbd> <span>Redo move</span>
              </li>
              <li>
                <kbd>H</kbd> <span>Request smart logical hint</span>
              </li>
              <li>
                <kbd>Esc</kbd> <span>Pause / resume game</span>
              </li>
            </ul>
          </div>

          <div className="rules-section">
            <h3>Dual Input Modes</h3>
            <p>
              <strong>Cell-First:</strong> Select a cell, then press 1–9.
            </p>
            <p>
              <strong>Digit-First (Stamp):</strong> Tap a number on the bottom pad first, then rapidly tap multiple cells to place that digit.
            </p>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="modal-primary-btn" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
