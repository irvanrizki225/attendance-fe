import { useState, useEffect } from 'react';
import moment from 'moment';

export const useHydrationSafeTime = () => {
  const [currentTime, setCurrentTime] = useState<moment.Moment | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // Marking as hydrated and setting initial time
    setIsHydrated(true);
    setCurrentTime(moment());

    const timer = setInterval(() => {
      setCurrentTime(moment());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return {
    currentTime,
    isHydrated
  };
};