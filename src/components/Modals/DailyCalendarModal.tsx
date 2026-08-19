import React, { useState } from 'react';
import { PlayerStats } from '../../types/stats';
import { Difficulty } from '../../types/sudoku';
import { formatTime } from '../../hooks/useTimer';

interface DailyCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: PlayerStats;
  onSelectDate: (dateStr: string, diff: Difficulty) => void;
}

export const DailyCalendarModal: React.FC<DailyCalendarModalProps> = ({
  isOpen,
  onClose,
  stats,
  onSelectDate,
}) => {
  const [currentMonthDate, setCurrentMonthDate] = useState(() => new Date());

  if (!isOpen) return null;

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const firstDay = new Date(year, month, 1).getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const todayStr = new Date().toISOString().split('T')[0];

  const prevMonth = () => {
    setCurrentMonthDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  const daysArray: (number | null)[] = [];
  // Adjust for Monday start (0 = Mon, 6 = Sun)
  const startOffset = (firstDay + 6) % 7;
  for (let i = 0; i < startOffset; i++) {
    daysArray.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    daysArray.push(d);
  }

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card calendar-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Daily Challenge</h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="calendar-nav">
          <button type="button" className="cal-nav-btn" onClick={prevMonth} aria-label="Previous Month">
            ◀
          </button>
          <span className="cal-month-title">
            {monthNames[month]} {year}
          </span>
          <button type="button" className="cal-nav-btn" onClick={nextMonth} aria-label="Next Month">
            ▶
          </button>
        </div>

        <div className="calendar-weekdays">
          <span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span>
        </div>

        <div className="calendar-grid">
          {daysArray.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} className="calendar-cell empty" />;
            }

            const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const record = stats.dailyRecords[dayStr];
            const isToday = dayStr === todayStr;
            const isCompleted = record && record.completed;
            const isFuture = dayStr > todayStr;

            return (
              <button
                key={dayStr}
                type="button"
                className={`calendar-cell day ${isToday ? 'today' : ''} ${
                  isCompleted ? 'completed' : ''
                } ${isFuture ? 'future' : ''}`}
                disabled={isFuture}
                onClick={() => {
                  onSelectDate(dayStr, 'medium');
                  onClose();
                }}
                title={
                  isCompleted
                    ? `Solved in ${formatTime(record.timeSeconds)}`
                    : isToday
                    ? "Today's Puzzle"
                    : `Play ${dayStr}`
                }
              >
                <span className="cal-day-num">{day}</span>
                {isCompleted && <span className="cal-star">★</span>}
              </button>
            );
          })}
        </div>

        <div className="calendar-footer-info">
          <span>🔥 Current Streak: <strong>{stats.dailyStreak.current}</strong></span>
          <span>👑 Best Streak: <strong>{stats.dailyStreak.best}</strong></span>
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
