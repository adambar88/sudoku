import React from 'react';

interface ActionToolbarProps {
  isPencilMode: boolean;
  canUndo: boolean;
  canRedo: boolean;
  hasSelectedCell: boolean;
  onTogglePencil: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onErase: () => void;
  onHint: () => void;
  onAutoNotes: () => void;
}

export const ActionToolbar: React.FC<ActionToolbarProps> = ({
  isPencilMode,
  canUndo,
  canRedo,
  hasSelectedCell,
  onTogglePencil,
  onUndo,
  onRedo,
  onErase,
  onHint,
  onAutoNotes,
}) => {
  return (
    <div className="action-toolbar" role="toolbar" aria-label="Game actions">
      <button
        type="button"
        className="action-btn"
        onClick={onUndo}
        disabled={!canUndo}
        title="Undo (Ctrl+Z or U)"
        aria-label="Undo move"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 10h10a5 5 0 0 1 5 5v2" strokeLinecap="round" />
          <path d="M7 6L3 10l4 4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="action-label">Undo</span>
      </button>

      <button
        type="button"
        className="action-btn"
        onClick={onRedo}
        disabled={!canRedo}
        title="Redo (Ctrl+Y or Shift+Ctrl+Z)"
        aria-label="Redo move"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 10H11a5 5 0 0 0-5 5v2" strokeLinecap="round" />
          <path d="M17 6l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="action-label">Redo</span>
      </button>

      <button
        type="button"
        className="action-btn"
        onClick={onErase}
        disabled={!hasSelectedCell}
        title="Erase (Backspace or Delete)"
        aria-label="Erase selected cell"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M19 6L6 19M6 6l13 13" strokeLinecap="round" />
        </svg>
        <span className="action-label">Erase</span>
      </button>

      <button
        type="button"
        className={`action-btn pencil-btn ${isPencilMode ? 'active' : ''}`}
        onClick={onTogglePencil}
        title="Toggle Pencil Notes (N or Space)"
        aria-label="Toggle pencil mode"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="action-label">{isPencilMode ? 'Notes ON' : 'Notes'}</span>
      </button>

      <button
        type="button"
        className="action-btn"
        onClick={onHint}
        title="Get Smart Hint (H)"
        aria-label="Get hint"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 18h6M10 22h4" strokeLinecap="round" />
          <path d="M12 2a7 7 0 0 0-7 7c0 2.5 1.5 4.5 3 5.5v1.5h8V14.5c1.5-1 3-3 3-5.5a7 7 0 0 0-7-7z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="action-label">Hint</span>
      </button>

      <button
        type="button"
        className="action-btn"
        onClick={onAutoNotes}
        title="Auto-fill all candidate notes"
        aria-label="Auto-fill notes"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" strokeLinecap="round" />
        </svg>
        <span className="action-label">Auto</span>
      </button>
    </div>
  );
};
