export type ErrorMode = 'instant' | 'zen'; // instant = 3 mistakes limit, zen = unlimited mistakes

export interface SudokuSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  errorMode: ErrorMode;
  autoClearNotes: boolean;
  highlightMatchingNumbers: boolean;
  highlightPeers: boolean; // row, column, box
  highlightDuplicates: boolean;
  showRemainingCounts: boolean;
  timerVisible: boolean;
}

export const DEFAULT_SETTINGS: SudokuSettings = {
  soundEnabled: true,
  hapticsEnabled: true,
  errorMode: 'zen',
  autoClearNotes: true,
  highlightMatchingNumbers: true,
  highlightPeers: true,
  highlightDuplicates: true,
  showRemainingCounts: true,
  timerVisible: true,
};
