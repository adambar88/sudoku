import { useState, useEffect, useRef, useCallback } from 'react';

export function useTimer(isActive: boolean, isPaused: boolean, initialTime: number = 0) {
  const [seconds, setSeconds] = useState(initialTime);
  const startTimeRef = useRef<number | null>(null);
  const accumulatedRef = useRef<number>(initialTime);

  useEffect(() => {
    setSeconds(initialTime);
    accumulatedRef.current = initialTime;
    startTimeRef.current = isActive && !isPaused ? performance.now() : null;
  }, [initialTime]);

  useEffect(() => {
    if (!isActive || isPaused) {
      if (startTimeRef.current !== null) {
        accumulatedRef.current += (performance.now() - startTimeRef.current) / 1000;
        startTimeRef.current = null;
      }
      return;
    }

    startTimeRef.current = performance.now();
    const interval = setInterval(() => {
      if (startTimeRef.current !== null) {
        const elapsed = accumulatedRef.current + (performance.now() - startTimeRef.current) / 1000;
        setSeconds(Math.floor(elapsed));
      }
    }, 500);

    return () => {
      clearInterval(interval);
      if (startTimeRef.current !== null) {
        accumulatedRef.current += (performance.now() - startTimeRef.current) / 1000;
        startTimeRef.current = null;
      }
    };
  }, [isActive, isPaused]);

  const reset = useCallback((newInitial: number = 0) => {
    setSeconds(newInitial);
    accumulatedRef.current = newInitial;
    startTimeRef.current = isActive && !isPaused ? performance.now() : null;
  }, [isActive, isPaused]);

  return {
    seconds,
    reset,
  };
}

export function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
