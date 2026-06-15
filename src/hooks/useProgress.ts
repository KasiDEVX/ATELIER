import { useState, useEffect, useCallback } from 'react'
import { UserProgress } from '../data/userProgress'
import { progressService } from '../services/progressService'
import type { User } from '@supabase/supabase-js'

export function useProgress(authUser?: User | null) {
  const [userProgressState, setUserProgressState] = useState<UserProgress>(() => progressService.getProgress())
  const [questStarted, setQuestStarted] = useState(false)
  const [isCompleting, setIsCompleting] = useState(false)
  const [syncing, setSyncing] = useState(false)

  // Hydrate from cloud when auth user changes
  useEffect(() => {
    if (authUser?.id) {
      setSyncing(true)
      progressService.hydrateFromCloud(authUser.id)
        .then((hydrated) => {
          setUserProgressState(hydrated)
          progressService.setSyncEnabled(true, authUser.id)
        })
        .catch((err) => {
          console.warn('[useProgress] Cloud hydration failed:', err)
        })
        .finally(() => {
          setSyncing(false)
        })
    } else {
      // User logged out — stop sync but keep local data
      progressService.setSyncEnabled(false)
    }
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
  }) => {
    if (!activeQuestId) return
    const updated = await progressService.submitQuest(activeQuestId, input)
    setUserProgressState(updated)
  }

  /**
   * Step 2: Complete a submitted quest — grants XP, achievements, unlocks next quest.
   */
  const completeActiveQuest = () => {
    if (!activeQuestId || isCompleting) return
    setIsCompleting(true)

    const updated = progressService.completeSubmittedQuest(activeQuestId)
    setUserProgressState(updated)
    setQuestStarted(false)

    // Reset completing flag after transition animation
    setTimeout(() => {
      setIsCompleting(false)
    }, 1500)
  }

  const resetProgress = () => {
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
    setUserProgressState(updated)
  }

  const updateProfile = (profileData: Partial<UserProgress>) => {
    const updated = {
      ...userProgressState,
      ...profileData
    }
    progressService.saveProgress(updated)
    setUserProgressState(updated)
  }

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
    completeActiveQuest,
    resetProgress,
    completeOnboarding,
    updateProfile,
    syncing,
    focusSeries: userProgressState.stats.weeklyFocusSeries,
    weeklyTarget: 360,
    focusMinutes: userProgressState.stats.weeklyStudyMinutes,
    questsCleared: userProgressState.stats.questsCompleted + userProgressState.stats.bossesCompleted,
  }
}
export default useProgress
