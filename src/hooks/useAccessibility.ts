import { useState, useCallback } from 'react';

export function useAccessibility() {
  const [announcement, setAnnouncement] = useState<string>('');

  const announce = useCallback((message: string) => {
    setAnnouncement(message);
  }, []);

  return {
    announcement,
    announce,
  };
}
