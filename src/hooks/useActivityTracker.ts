import { useEffect, useRef } from 'react';
import { UserProgress } from '../data/userProgress';

const ACTIVITY_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes
const SAVE_INTERVAL_MS = 60 * 1000; // 1 minute

function getMonday(d: Date) {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  date.setDate(diff);
  date.setHours(0, 0, 0, 0);
  return date.toISOString().split('T')[0];
}

function getDayOfWeekIndex(d: Date) {
  // Monday = 0, Sunday = 6
  const day = d.getDay();
  return day === 0 ? 6 : day - 1;
}

export function useActivityTracker(
  userProgress: UserProgress,
  updateProfile: (data: Partial<UserProgress>) => void
) {
  const lastActivityRef = useRef<number>(Date.now());
  const latestStatsRef = useRef(userProgress.stats);

  useEffect(() => {
    latestStatsRef.current = userProgress.stats;
  }, [userProgress.stats]);

  // Handle passive activity
  useEffect(() => {
    const handleActivity = () => {
      lastActivityRef.current = Date.now();
    };
    
    // Use passive listeners to avoid layout thrashing
    window.addEventListener('mousemove', handleActivity, { passive: true });
    window.addEventListener('keydown', handleActivity, { passive: true });
    window.addEventListener('click', handleActivity, { passive: true });
    window.addEventListener('scroll', handleActivity, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('click', handleActivity);
      window.removeEventListener('scroll', handleActivity);
    };
  }, []);

  // Daily Rollover Logic (Runs once per day effectively, checks hourly)
  useEffect(() => {
    const checkRollovers = () => {
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const currentMondayStr = getMonday(now);
      
      const newStats = { ...latestStatsRef.current };
      let updated = false;

      // Weekly Rollover
      if (newStats.lastWeeklyReset !== currentMondayStr) {
        newStats.weeklyStudyMinutes = 0;
        newStats.weeklyXP = 0;
        newStats.weeklyQuestCount = 0;
        newStats.weeklyFocusSeries = [0, 0, 0, 0, 0, 0, 0];
        newStats.mentorQuestionsUsed = 0;
        newStats.lastWeeklyReset = currentMondayStr;
        updated = true;
      }

      // Daily Login
      if (newStats.lastLoginDate !== todayStr) {
        const todayMidnight = new Date(todayStr).getTime();
        const lastLoginMidnight = new Date(newStats.lastLoginDate).getTime();
        const dayDiff = Math.round((todayMidnight - lastLoginMidnight) / (1000 * 60 * 60 * 24));

        if (dayDiff === 1) {
          newStats.currentStreak += 1;
        } else if (dayDiff > 1) {
          newStats.currentStreak = 1;
        }
        
        if (newStats.currentStreak > newStats.longestStreak) {
          newStats.longestStreak = newStats.currentStreak;
        }
        
        newStats.totalLoginDays += 1;
        newStats.lastLoginDate = todayStr;
        updated = true;
      }

      if (updated) {
        updateProfile({ stats: newStats });
      }
    };

    checkRollovers(); // Check immediately on mount
    
    // Re-check periodically in case they leave the app open overnight
    const rolloverInterval = setInterval(checkRollovers, 60 * 60 * 1000); // every hour
    return () => clearInterval(rolloverInterval);
  }, [updateProfile]);

  // Active time interval (Accumulates study time)
  useEffect(() => {
    const interval = setInterval(() => {
      const currentTime = Date.now();
      const timeSinceLastActivity = currentTime - lastActivityRef.current;
      
      if (timeSinceLastActivity <= ACTIVITY_TIMEOUT_MS) {
        const newStats = { ...latestStatsRef.current };
        const dayIndex = getDayOfWeekIndex(new Date());

        newStats.totalStudyMinutes += 1;
        newStats.weeklyStudyMinutes += 1;
        
        // Deep copy the array to mutate it safely
        const newSeries = [...newStats.weeklyFocusSeries] as [number, number, number, number, number, number, number];
        newSeries[dayIndex] += 1;
        newStats.weeklyFocusSeries = newSeries;
        
        newStats.lastActivityDate = new Date().toISOString();

        updateProfile({ stats: newStats });
      }
    }, SAVE_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [updateProfile]);
}
