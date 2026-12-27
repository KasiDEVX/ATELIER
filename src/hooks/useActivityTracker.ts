import { studyDate } from '../utils/studyDate'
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
  updateProfile: (data: Partial<UserProgress>) => void,
  enabled: boolean,
  studying: boolean
) {
  const lastActivityRef = useRef<number>(Date.now());
  const studyingRef = useRef(studying)
  const elapsed = useRef(0)
  useEffect(() => {
    studyingRef.current = studying
    if (!enabled) elapsed.current = 0
    if (studying) lastActivityRef.current = Date.now()
  }, [studying, enabled])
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
    if (!enabled) return
    const checkRollovers = () => {
      const now = new Date();
      const todayStr = studyDate(now);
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
        latestStatsRef.current = newStats
        updateProfile({ stats: newStats });
      }
    };

    checkRollovers(); // Check immediately on mount
    

    // Accumulate visible study time across navigation, including short sessions.
    let lastTick = Date.now()
    const interval = setInterval(() => {
      const now = Date.now()
      const delta = now - lastTick
      lastTick = now
      checkRollovers()
      if (!studyingRef.current || document.hidden || now - lastActivityRef.current > ACTIVITY_TIMEOUT_MS) return
      elapsed.current += Math.min(5000, Math.max(0, delta))
      if (elapsed.current < SAVE_INTERVAL_MS) return
      elapsed.current -= SAVE_INTERVAL_MS

      const stats = { ...latestStatsRef.current }
      stats.totalStudyMinutes++
      stats.weeklyStudyMinutes++
      stats.weeklyFocusSeries = [...stats.weeklyFocusSeries]
      stats.weeklyFocusSeries[getDayOfWeekIndex(new Date())]++
      stats.lastActivityDate = new Date().toISOString()
      latestStatsRef.current = stats
      updateProfile({ stats })
    }, 5000)
    return () => clearInterval(interval)
  }, [enabled, updateProfile])
}
