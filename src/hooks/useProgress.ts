import { useState, useEffect, useRef, useCallback } from 'react'
import type { PathId } from '../data/learningPath'
import { UserProgress } from '../data/userProgress'
import { progressService } from '../services/progressService'
import type { User } from '@supabase/supabase-js'

export function useProgress(authUser?: User | null) {
  const [userProgressState, setUserProgressState] = useState<UserProgress>(() => progressService.getProgress())
  const [questStarted, setQuestStarted] = useState(false)
  const [isCompleting, setIsCompleting] = useState(false)
  const [loadedAccount, setLoadedAccount] = useState<string>()
  const [syncing, setSyncing] = useState(false)
  const completionTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearCompletion = () => {
    if (completionTimer.current !== null) clearTimeout(completionTimer.current)
    completionTimer.current = null
    setIsCompleting(false)
  }

  useEffect(() => () => {
    if (completionTimer.current !== null) clearTimeout(completionTimer.current)
  }, [])

  // Hydrate from cloud when auth user changes
  useEffect(() => {
    let cancelled = false
    if (authUser?.id) {
      setSyncing(true)
      progressService.hydrateFromCloud(authUser.id)
        .then((hydrated) => {
          if (cancelled) return
          setUserProgressState(hydrated)
          progressService.setSyncEnabled(true, authUser.id)
        })
        .catch((err) => {
          console.warn('[useProgress] Cloud hydration failed:', err)
        })
        .finally(() => {
          if (cancelled) return
          setLoadedAccount(authUser.id)
          setSyncing(false)
        })
    } else {
      // User logged out — stop sync but keep local data
      setLoadedAccount(undefined)
      progressService.setSyncEnabled(false)
    }
    return () => { cancelled = true }
  }, [authUser?.id])

  // Get the active quest's submission state from persisted progress
  const activeQuestId = userProgressState.activeQuest
  const activeSubmission = userProgressState.submissions?.[activeQuestId] || null
  const questSubmitted = activeSubmission?.status === 'submitted' || activeSubmission?.status === 'completed'
  const questCompleted = activeSubmission?.status === 'completed'

  /**
   * Unified submission: accepts code, GitHub URL, or both.
   * Validation runs on whichever source is provided (code preferred if both).
   */
  const submitQuest = async (input: {
    sourceCode?: string;
    sourceLanguage?: string;
    githubUrl?: string;
    answers?: Record<string, string>;
  }) => {
    if (!activeQuestId) return
    const updated = await progressService.submitQuest(activeQuestId, input)
    setUserProgressState(updated)
  }

  /**
   * Step 2: Complete a submitted quest — grants XP, achievements, unlocks next quest.
   */
  const completeActiveQuest = () => {
    if (!activeQuestId || completionTimer.current !== null) return
    setIsCompleting(true)

    const updated = progressService.completeSubmittedQuest(activeQuestId)
    setUserProgressState(updated)
    setQuestStarted(false)

    // Reset completing flag after transition animation
    completionTimer.current = setTimeout(() => {
      completionTimer.current = null
      setIsCompleting(false)
    }, 1500)
  }

  const switchPath = (path: PathId) => {
    clearCompletion()
    setUserProgressState(progressService.switchPath(path))
    setQuestStarted(false)
  }

  const resetProgress = () => {
    clearCompletion()
    const reset = progressService.resetProgress()
    setUserProgressState(reset)
    setQuestStarted(false)
    setIsCompleting(false)
  }

  /**
   * Finalizes the onboarding flow and triggers cloud sync.
   */
  const completeOnboarding = (profileData: Partial<UserProgress>) => {
    const updated = {
      ...userProgressState,
      ...profileData,
      profileCompleted: true
    }
    progressService.saveProgress(updated)
    const saved = progressService.getProgress()
    setUserProgressState(saved)
    return saved.activeQuest
  }

  const updateProfile = useCallback((profileData: Partial<UserProgress>) => {
    if (!progressService.isActiveAccount(authUser?.id)) return
    const updated = {
      ...progressService.getProgress(),
      ...profileData
    }
    progressService.saveProgress(updated)
    setUserProgressState(progressService.getProgress())
  }, [authUser?.id])

  const level = userProgressState.level
  const xp = userProgressState.xp

  // Calculate level progression percentage dynamically using calculateLevel from service
  const currentLevelMinXp = (level - 1) * 250
  const xpProgressPercent = Math.min(100, Math.max(0, ((xp - currentLevelMinXp) / 250) * 100))

  return {
    userProgress: userProgressState,
    level,
    xp,
    streak: userProgressState.stats.currentStreak,
    xpProgressPercent,
    questStarted,
    setQuestStarted,
    questSubmitted,
    questCompleted,
    isCompleting,
    activeSubmission,
    submitQuest,
    switchPath,
    completeActiveQuest,
    resetProgress,
    completeOnboarding,
    updateProfile,
    syncing,
    focusSeries: userProgressState.stats.weeklyFocusSeries,
    ready: !!authUser && loadedAccount === authUser.id,
    weeklyTarget: userProgressState.dailyGoalMinutes ? 7 * userProgressState.dailyGoalMinutes : 360,
    focusMinutes: userProgressState.stats.weeklyStudyMinutes,
    questsCleared: userProgressState.stats.questsCompleted + userProgressState.stats.bossesCompleted,
  }
}
export default useProgress
