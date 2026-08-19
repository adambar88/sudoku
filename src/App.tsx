import { useState, useEffect } from 'react';
import './App.css';
import { useAccessibility } from './hooks/useAccessibility';
import { useKeyboardControls } from './hooks/useKeyboardControls';
import { useSudokuGame } from './hooks/useSudokuGame';
import { useTimer } from './hooks/useTimer';
import { usePWA } from './hooks/usePWA';
import { THEME_KEY } from './storage/storage';
import { Difficulty, Digit } from './types/sudoku';

import { LiveAnnouncer } from './components/Accessibility/LiveAnnouncer';
import { SudokuBoard } from './components/Board/SudokuBoard';
import { ActionToolbar } from './components/Controls/ActionToolbar';
import { Numpad } from './components/Controls/Numpad';
import { Header } from './components/Header/Header';
import { AchievementsModal } from './components/Modals/AchievementsModal';
import { DailyCalendarModal } from './components/Modals/DailyCalendarModal';
import { HintModal } from './components/Modals/HintModal';
import { RulesModal } from './components/Modals/RulesModal';
import { SettingsModal } from './components/Modals/SettingsModal';
import { StatsModal } from './components/Modals/StatsModal';
import { VictoryModal } from './components/Modals/VictoryModal';

function App() {
  const { announcement, announce } = useAccessibility();

  const {
    puzzle,
    board,
    selectedCell,
    selectedDigit,
    isPencilMode,
    status,
    mistakesCount,
    hintsUsed,
    activeHint,
    conflicts,
    remainingCounts,
    settings,
    stats,
    showVictory,
    completedSectorPulse,
    canUndo,
    canRedo,
    setSelectedDigit,
    setIsPencilMode,
    setStatus,
    updateSettings,
    startNewGame,
    handleCellClick,
    handleDigitPress,
    clearActiveCell,
    handleUndo,
    handleRedo,
    autoFillCandidates,
    handleRequestHint,
    applyHint,
    dismissHint,
    handleMoveSelection,
    closeVictoryModal,
  } = useSudokuGame(announce);

  // Timer hook
  const isPlaying = status === 'playing';
  const isPaused = status === 'paused';
  const { seconds: elapsedTime } = useTimer(isPlaying, isPaused, 0);

  // PWA install and offline status
  const { isInstallable, isInstalled, promptInstall } = usePWA();

  // Modals state
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);

  // Theme state (Dark/Light sync with barczynski-theme)
  const [isDark, setIsDark] = useState(() => {
    try {
      const urlTheme =
        typeof window !== 'undefined'
          ? (new URLSearchParams(window.location.search).get('theme') as 'dark' | 'light' | null)
          : null;
      if (urlTheme === 'dark' || urlTheme === 'light') {
        localStorage.setItem(THEME_KEY, urlTheme);
      }
      const dark = (localStorage.getItem(THEME_KEY) ?? 'dark') !== 'light';
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
      }
      return dark;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    }
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Keyboard controls
  useKeyboardControls({
    onMove: handleMoveSelection,
    onSelectNumber: (digit: Digit) => handleDigitPress(digit, elapsedTime),
    onClear: clearActiveCell,
    onTogglePencilMode: () => setIsPencilMode((prev) => !prev),
    onUndo: handleUndo,
    onRedo: handleRedo,
    onHint: handleRequestHint,
    onTogglePause: () => setStatus((s) => (s === 'playing' ? 'paused' : s === 'paused' ? 'playing' : s)),
    onToggleHelp: () => setRulesOpen((o) => !o),
    disabled:
      settingsOpen ||
      statsOpen ||
      calendarOpen ||
      achievementsOpen ||
      rulesOpen ||
      showVictory ||
      status === 'gameover',
  });

  const toggleTheme = () => setIsDark((d) => !d);

  return (
    <div className="sudoku-container">
      {/* Theme Toggle Button (Fixed Top-Right) */}
      <button
        type="button"
        className="theme-btn"
        onClick={toggleTheme}
        aria-label="Toggle theme"
        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {isDark ? (
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="4" />
            <line x1="12" y1="2" x2="12" y2="4" />
            <line x1="12" y1="20" x2="12" y2="22" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="2" y1="12" x2="4" y2="12" />
            <line x1="20" y1="12" x2="22" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
        ) : (
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        )}
      </button>

      {/* Header & Status */}
      <Header
        difficulty={puzzle ? puzzle.difficulty : 'medium'}
        gameMode={puzzle ? puzzle.mode : 'classic'}
        dateKey={puzzle?.dateKey}
        elapsedTime={elapsedTime}
        isPaused={isPaused}
        mistakesCount={mistakesCount}
        errorMode={settings.errorMode}
        timerVisible={settings.timerVisible}
        onTogglePause={() =>
          setStatus((s) => (s === 'playing' ? 'paused' : s === 'paused' ? 'playing' : s))
        }
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenStats={() => setStatsOpen(true)}
        onOpenCalendar={() => setCalendarOpen(true)}
        onOpenAchievements={() => setAchievementsOpen(true)}
        onOpenRules={() => setRulesOpen(true)}
        onStartNewGame={(diff: Difficulty) => startNewGame(diff, 'classic')}
      />

      {/* Game Board */}
      <div className="board-wrapper">
        {isPaused ? (
          <div className="pause-overlay">
            <span className="pause-title">Game Paused</span>
            <button
              type="button"
              className="resume-btn"
              onClick={() => setStatus('playing')}
            >
              Resume Game
            </button>
          </div>
        ) : status === 'gameover' ? (
          <div className="gameover-overlay">
            <span className="gameover-title">3 Mistakes Made</span>
            <p className="gameover-desc">You've reached the limit of mistakes for this challenge.</p>
            <button
              type="button"
              className="resume-btn"
              onClick={() => startNewGame(puzzle ? puzzle.difficulty : 'medium')}
            >
              Try Again
            </button>
          </div>
        ) : null}

        <SudokuBoard
          board={board}
          selectedCell={selectedCell}
          selectedDigit={selectedDigit}
          conflicts={conflicts}
          activeHint={activeHint}
          highlightPeers={settings.highlightPeers}
          highlightMatchingNumbers={settings.highlightMatchingNumbers}
          completedSectorPulse={completedSectorPulse}
          onCellClick={(idx: number) => handleCellClick(idx, elapsedTime)}
        />
      </div>

      {/* Digit-First Stamp Indicator (if active) */}
      {selectedDigit !== null && (
        <div className="stamp-mode-indicator">
          <span>
            Digit-First Mode: <strong>{selectedDigit}</strong>
          </span>
          <button
            type="button"
            className="dismiss-stamp-btn"
            onClick={() => setSelectedDigit(null)}
          >
            Exit
          </button>
        </div>
      )}

      {/* Action Toolbar */}
      <ActionToolbar
        isPencilMode={isPencilMode}
        canUndo={canUndo}
        canRedo={canRedo}
        hasSelectedCell={selectedCell !== null}
        onTogglePencil={() => setIsPencilMode((prev) => !prev)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onErase={clearActiveCell}
        onHint={handleRequestHint}
        onAutoNotes={autoFillCandidates}
      />

      {/* Bottom Number Input Pad */}
      <Numpad
        remainingCounts={remainingCounts}
        selectedDigit={selectedDigit}
        showRemainingCounts={settings.showRemainingCounts}
        onDigitPress={(digit: Digit) => handleDigitPress(digit, elapsedTime)}
      />

      {/* Modals */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={updateSettings}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        onPromptInstall={promptInstall}
      />

      <StatsModal
        isOpen={statsOpen}
        onClose={() => setStatsOpen(false)}
        stats={stats}
      />

      <DailyCalendarModal
        isOpen={calendarOpen}
        onClose={() => setCalendarOpen(false)}
        stats={stats}
        onSelectDate={(dateStr: string, diff: Difficulty) =>
          startNewGame(diff, 'daily', dateStr)
        }
      />

      <AchievementsModal
        isOpen={achievementsOpen}
        onClose={() => setAchievementsOpen(false)}
        achievements={stats.achievements}
      />

      <HintModal
        isOpen={activeHint !== null}
        hint={activeHint}
        onClose={dismissHint}
        onApply={() => applyHint(elapsedTime)}
      />

      <VictoryModal
        isOpen={showVictory}
        onClose={closeVictoryModal}
        difficulty={puzzle ? puzzle.difficulty : 'medium'}
        gameMode={puzzle ? puzzle.mode : 'classic'}
        dateKey={puzzle?.dateKey}
        timeSeconds={elapsedTime}
        mistakesCount={mistakesCount}
        hintsUsed={hintsUsed}
        onPlayAgain={() => startNewGame(puzzle ? puzzle.difficulty : 'medium')}
      />

      <RulesModal
        isOpen={rulesOpen}
        onClose={() => setRulesOpen(false)}
      />

      {/* Screen Reader Live Announcements */}
      <LiveAnnouncer announcement={announcement} />
    </div>
  );
}

export default App;
