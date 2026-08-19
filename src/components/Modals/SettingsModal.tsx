import React from 'react';
import { SudokuSettings } from '../../types/settings';
import { soundEngine } from '../../audio/soundEngine';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SudokuSettings;
  onUpdateSettings: (newSettings: Partial<SudokuSettings>) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isInstallable?: boolean;
  isInstalled?: boolean;
  onPromptInstall?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  isDark,
  onToggleTheme,
  isInstallable,
  isInstalled,
  onPromptInstall,
}) => {
  if (!isOpen) return null;

  const handleToggleMute = () => {
    const nextMuted = soundEngine.toggleMute();
    onUpdateSettings({ soundEnabled: !nextMuted });
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Settings</h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="setting-row">
            <div className="setting-info">
              <span className="setting-title">Theme</span>
              <span className="setting-desc">Switch between dark and light appearance</span>
            </div>
            <button
              type="button"
              className="toggle-pill"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
            >
              {isDark ? '🌙 Dark' : '☀️ Light'}
            </button>
          </div>

          {isInstallable && (
            <div className="setting-row">
              <div className="setting-info">
                <span className="setting-title">Install App (PWA)</span>
                <span className="setting-desc">Add icon to home screen and play offline</span>
              </div>
              <button
                type="button"
                className="toggle-pill on"
                onClick={onPromptInstall}
                aria-label="Install App"
              >
                📲 Install
              </button>
            </div>
          )}

          {isInstalled && (
            <div className="setting-row">
              <div className="setting-info">
                <span className="setting-title">PWA Mode</span>
                <span className="setting-desc">App is installed & offline ready</span>
              </div>
              <span className="toggle-pill on" style={{ cursor: 'default' }}>
                ✓ Offline Ready
              </span>
            </div>
          )}

          <div className="setting-row">
            <div className="setting-info">
              <span className="setting-title">Sound Effects</span>
              <span className="setting-desc">Melodic Web Audio feedback</span>
            </div>
            <button
              type="button"
              className={`toggle-pill ${settings.soundEnabled ? 'on' : 'off'}`}
              onClick={handleToggleMute}
              aria-label="Toggle sound"
            >
              {settings.soundEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="setting-row">
            <div className="setting-info">
              <span className="setting-title">Game Mode</span>
              <span className="setting-desc">Zen (unlimited errors) or 3-Strikes Challenge</span>
            </div>
            <button
              type="button"
              className="toggle-pill"
              onClick={() =>
                onUpdateSettings({
                  errorMode: settings.errorMode === 'zen' ? 'instant' : 'zen',
                })
              }
            >
              {settings.errorMode === 'zen' ? 'Zen' : '3-Strikes'}
            </button>
          </div>

          <div className="setting-row">
            <div className="setting-info">
              <span className="setting-title">Auto-Clear Notes</span>
              <span className="setting-desc">Remove candidate notes in same row/col/box</span>
            </div>
            <button
              type="button"
              className={`toggle-pill ${settings.autoClearNotes ? 'on' : 'off'}`}
              onClick={() => onUpdateSettings({ autoClearNotes: !settings.autoClearNotes })}
            >
              {settings.autoClearNotes ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="setting-row">
            <div className="setting-info">
              <span className="setting-title">Highlight Matching Digits</span>
              <span className="setting-desc">Highlight identical numbers across the board</span>
            </div>
            <button
              type="button"
              className={`toggle-pill ${settings.highlightMatchingNumbers ? 'on' : 'off'}`}
              onClick={() =>
                onUpdateSettings({
                  highlightMatchingNumbers: !settings.highlightMatchingNumbers,
                })
              }
            >
              {settings.highlightMatchingNumbers ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="setting-row">
            <div className="setting-info">
              <span className="setting-title">Highlight Peers</span>
              <span className="setting-desc">Subtly tint row, column, and 3×3 box of selection</span>
            </div>
            <button
              type="button"
              className={`toggle-pill ${settings.highlightPeers ? 'on' : 'off'}`}
              onClick={() => onUpdateSettings({ highlightPeers: !settings.highlightPeers })}
            >
              {settings.highlightPeers ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="setting-row">
            <div className="setting-info">
              <span className="setting-title">Highlight Conflicts</span>
              <span className="setting-desc">Show duplicate number warnings</span>
            </div>
            <button
              type="button"
              className={`toggle-pill ${settings.highlightDuplicates ? 'on' : 'off'}`}
              onClick={() =>
                onUpdateSettings({
                  highlightDuplicates: !settings.highlightDuplicates,
                })
              }
            >
              {settings.highlightDuplicates ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="setting-row">
            <div className="setting-info">
              <span className="setting-title">Remaining Digits Counter</span>
              <span className="setting-desc">Show count badge under number buttons</span>
            </div>
            <button
              type="button"
              className={`toggle-pill ${settings.showRemainingCounts ? 'on' : 'off'}`}
              onClick={() =>
                onUpdateSettings({
                  showRemainingCounts: !settings.showRemainingCounts,
                })
              }
            >
              {settings.showRemainingCounts ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="modal-primary-btn" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
