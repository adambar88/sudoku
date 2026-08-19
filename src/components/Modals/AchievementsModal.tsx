import React from 'react';
import { Achievement } from '../../types/stats';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  achievements: Achievement[];
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  isOpen,
  onClose,
  achievements,
}) => {
  if (!isOpen) return null;

  const unlockedCount = achievements.filter((a) => a.unlockedAt !== null).length;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Achievements</h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="achievements-progress-bar">
          <span>
            Unlocked: {unlockedCount} / {achievements.length}
          </span>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{ width: `${(unlockedCount / achievements.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="modal-body">
          <div className="achievements-list">
            {achievements.map((ach) => {
              const isUnlocked = ach.unlockedAt !== null;
              return (
                <div key={ach.id} className={`achievement-item ${isUnlocked ? 'unlocked' : 'locked'}`}>
                  <div className="ach-icon">{ach.icon}</div>
                  <div className="ach-details">
                    <span className="ach-title">{ach.title}</span>
                    <span className="ach-desc">{ach.description}</span>
                    {isUnlocked && (
                      <span className="ach-date">
                        Unlocked {new Date(ach.unlockedAt!).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  {isUnlocked && <span className="ach-check">✓</span>}
                </div>
              );
            })}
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
