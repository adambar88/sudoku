import { useEffect } from 'react';
import { Digit } from '../types/sudoku';

export interface KeyboardControlsOptions {
  onMove: (dRow: number, dCol: number) => void;
  onSelectNumber: (digit: Digit) => void;
  onClear: () => void;
  onTogglePencilMode: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onHint: () => void;
  onTogglePause: () => void;
  onToggleHelp: () => void;
  disabled?: boolean;
}

export function useKeyboardControls(options: KeyboardControlsOptions) {
  const {
    onMove,
    onSelectNumber,
    onClear,
    onTogglePencilMode,
    onUndo,
    onRedo,
    onHint,
    onTogglePause,
    onToggleHelp,
    disabled = false,
  } = options;

  useEffect(() => {
    if (disabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept when focused on an input/textarea
      if (
        document.activeElement &&
        (document.activeElement.tagName === 'INPUT' ||
          document.activeElement.tagName === 'TEXTAREA')
      ) {
        return;
      }

      // Undo / Redo
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          onRedo();
        } else {
          onUndo();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        onRedo();
        return;
      }

      // Arrows & Vim navigation
      switch (e.key) {
        case 'ArrowUp':
        case 'k':
        case 'w':
          e.preventDefault();
          onMove(-1, 0);
          return;
        case 'ArrowDown':
        case 'j':
        case 's':
          e.preventDefault();
          onMove(1, 0);
          return;
        case 'ArrowLeft':
        case 'h':
        case 'a':
          e.preventDefault();
          onMove(0, -1);
          return;
        case 'ArrowRight':
        case 'l':
        case 'd':
          e.preventDefault();
          onMove(0, 1);
          return;
      }

      // Digits 1..9
      if (/^[1-9]$/.test(e.key)) {
        e.preventDefault();
        onSelectNumber(parseInt(e.key, 10) as Digit);
        return;
      }

      // Clear / Erase
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        onClear();
        return;
      }

      // Pencil toggle
      if (e.key.toLowerCase() === 'n' || e.key.toLowerCase() === 'p' || e.key === ' ') {
        e.preventDefault();
        onTogglePencilMode();
        return;
      }

      // Hint
      if (e.key.toLowerCase() === 'h') {
        e.preventDefault();
        onHint();
        return;
      }

      // Undo shortcut 'u'
      if (e.key.toLowerCase() === 'u') {
        e.preventDefault();
        onUndo();
        return;
      }

      // Pause 'Escape'
      if (e.key === 'Escape') {
        e.preventDefault();
        onTogglePause();
        return;
      }

      // Help '?'
      if (e.key === '?') {
        e.preventDefault();
        onToggleHelp();
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    disabled,
    onMove,
    onSelectNumber,
    onClear,
    onTogglePencilMode,
    onUndo,
    onRedo,
    onHint,
    onTogglePause,
    onToggleHelp,
  ]);
}
