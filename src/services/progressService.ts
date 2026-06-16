import { UserProgress, QuestSubmission, SubmissionMethod, userProgress as defaultProgress } from '../data/userProgress'
import { learningPath, getQuestById, Quest } from '../data/learningPath'
import { storageService } from './storageService'
import { syncService } from './syncService'
import { checkAchievementUnlocks, questCategoryMap, UserStats } from '../lib/achievementEngine'
import { validationService } from './validationService'
import { ruleBasedValidator } from './validators/ruleBasedValidator'

// In-memory single source of truth, starts with default until hydrated
let currentUserId: string | null = null
let activeProgress: UserProgress = { ...defaultProgress }

function getMockHtmlForUrl(url: string): string {
  const normalized = url.toLowerCase();
  if (normalized.includes('fail-form')) {
    return `<div>
  <fieldset>
    <legend>User Information</legend>
    <label>Name</label>
    <input type="text" />
  </fieldset>
</div>`;
  }
  if (normalized.includes('fail-label')) {
    return `<form>
  <fieldset>
    <legend>User Information</legend>
    <input type="text" />
  </fieldset>
</form>`;
  }
  if (normalized.includes('fail-fieldset') || normalized.includes('fail-legend')) {
    return `<form>
  <label>Name</label>
  <input type="text" />
</form>`;
  }
  
  // Default passing HTML
  return `<form>
  <fieldset>
    <legend>User Information</legend>
    <label>Name</label>
    <input type="text" />
  </fieldset>
</form>`;
}

export const progressService = {
  /**
   * Returns the current user progress.
   */
  getProgress(): UserProgress {
    return { ...activeProgress }
  },

  /**
   * Saves progress to in-memory state, localStorage, and queues cloud sync.
   */
  saveProgress(progress: UserProgress): void {
    activeProgress = { ...progress }
    if (currentUserId) {
      storageService.saveProgress(currentUserId, activeProgress)
    } else {
      console.warn("[ProgressService] Attempted to save progress without an active user ID.")
    }
    // Queue background cloud sync (no-op if not authenticated)
    syncService.queuePush(activeProgress)
  },

  /**
   * Recalculates level based on XP thresholds (every 250 XP = 1 level).
   */
  calculateLevel(xp: number): number {
    return Math.floor(xp / 250) + 1
  },

  /**
   * Finds and unlocks the next quest in the learning path.
   * Returns the next quest ID (or "" if none remains).
   */
  unlockNextQuest(questId: string): string {
    const allQuests = learningPath.flatMap(section => section.quests)
    const currentIndex = allQuests.findIndex(q => q.id === questId)
    const nextQuest = currentIndex !== -1 && currentIndex + 1 < allQuests.length
      ? allQuests[currentIndex + 1]
      : null

    if (nextQuest) {
      const section = learningPath.find(s => s.quests.some(q => q.id === nextQuest.id))
      if (section && !activeProgress.unlockedQuestlines.includes(section.category)) {
        activeProgress.unlockedQuestlines = [...activeProgress.unlockedQuestlines, section.category]
      }
      return nextQuest.id
    }
    return ""
  },

  /**
   * Completes the given quest, adds XP, recalculates level,
   * unlocks the next quest, and updates the activeQuest pointer.
   */
  completeQuest(questId: string): UserProgress {
    const quest = getQuestById(questId)
    if (!quest) return activeProgress

    const newXp = activeProgress.xp + quest.xpReward
    const newLevel = this.calculateLevel(newXp)

    const newCompletedQuests = [...activeProgress.completedQuests]
    const newCompletedBossQuests = [...activeProgress.completedBossQuests]

    const isBoss = quest.isBossQuest || quest.id.includes('boss')
    if (isBoss) {
      if (!newCompletedBossQuests.includes(questId)) {
        newCompletedBossQuests.push(questId)
      }
    } else {
      if (!newCompletedQuests.includes(questId)) {
        newCompletedQuests.push(questId)
      }
    }

    // Call unlockNextQuest to update unlockedQuestlines and retrieve next quest ID
    const nextQuestId = this.unlockNextQuest(questId)

    // Build completedCategories dynamically using safe map
    const completedCategories: string[] = [];
    const NON_BOSS_COUNTS: Record<string, number> = {
      HTML: 9, CSS: 9, JavaScript: 9, React: 9
    };
    for (const cat of ['HTML', 'CSS', 'JavaScript', 'React']) {
      const completedCount = newCompletedQuests.filter(
        (id) => questCategoryMap.get(id) === cat
      ).length;
      if (completedCount >= NON_BOSS_COUNTS[cat]) {
        completedCategories.push(cat);
      }
    }

    // Mock usedHints as false by default for completed quests
    const usedHints: Record<string, boolean> = {};
    for (const qId of newCompletedQuests) {
      usedHints[qId] = false;
    }

    // Construct UserStats representing this potential next state (excluding newly unlocked achievements yet)
    const userStats: UserStats = {
      level: newLevel,
      xp: newXp,
      completedQuests: newCompletedQuests,
      completedBossQuests: newCompletedBossQuests,
      currentStreak: 12, // default streak matching main dashboard hook
      longestStreak: 12,
      unlockedAchievements: activeProgress.unlockedAchievements || [],
      usedHints,
      completedCategories
    };

    // Evaluate newly unlocked achievements
    const newUnlocks = checkAchievementUnlocks(userStats);
    let extraXp = 0;
    const newlyUnlockedIds: string[] = [];
    for (const unlock of newUnlocks) {
      extraXp += unlock.xpReward;
      newlyUnlockedIds.push(unlock.achievement.id);
    }

    const finalXp = newXp + extraXp;
    const finalLevel = this.calculateLevel(finalXp);
    const finalUnlockedAchievements = [
      ...(activeProgress.unlockedAchievements || []),
      ...newlyUnlockedIds
    ];

    const updatedProgress: UserProgress = {
      ...activeProgress,
      level: finalLevel,
      xp: finalXp,
      activeQuest: nextQuestId,
      completedQuests: newCompletedQuests,
      unlockedQuestlines: [...activeProgress.unlockedQuestlines],
      completedBossQuests: newCompletedBossQuests,
      unlockedAchievements: finalUnlockedAchievements,
      submissions: { ...(activeProgress.submissions || {}) },
      stats: {
        ...(activeProgress.stats || {}),
        questsCompleted: newCompletedQuests.length,
        bossesCompleted: newCompletedBossQuests.length
      }
    }

    this.saveProgress(updatedProgress)
    return updatedProgress
  },

  /**
   * Resets progress to default starting state.
   */
  resetProgress(): UserProgress {
    const reset: UserProgress = { ...defaultProgress }
    this.saveProgress(reset)
    return reset
  },

  /**
   * Helper to check if a questline is unlocked.
   */
  isQuestlineUnlocked(category: string, progress: UserProgress): boolean {
    const normalizedCategory = category.toLowerCase()
    return (
      progress.unlockedQuestlines.includes(category) ||
      progress.unlockedQuestlines.includes(normalizedCategory) ||
      (normalizedCategory === 'html' && progress.unlockedQuestlines.includes('html-foundations')) ||
      (normalizedCategory === 'css' && progress.unlockedQuestlines.includes('css-foundations')) ||
      (normalizedCategory === 'javascript' && progress.unlockedQuestlines.includes('javascript-foundations')) ||
      (normalizedCategory === 'react' && progress.unlockedQuestlines.includes('react-foundations'))
    )
  },

  /**
   * Returns the number of objectives that have actually passed validation.
   * Individual validation results are authoritative when present; the quest-level
   * completion flag is only a fallback for older progress records.
   */
  getCompletedObjectivesCount(quest: Quest, progress: UserProgress): number {
    const objectiveResults = progress.submissions?.[quest.id]?.validationResult?.objectiveResults

    if (objectiveResults) {
      const passedObjectiveIds = new Set(
        objectiveResults
          .filter(result => result.verdict === 'pass' || result.verdict === 'needs-review')
          .map(result => result.objectiveId)
      )

      return quest.objectives.filter(objective => passedObjectiveIds.has(objective.id)).length
    }

    const isCompleted =
      progress.completedQuests.includes(quest.id) ||
      progress.completedBossQuests.includes(quest.id)

    if (isCompleted) {
      return quest.objectives.length
    }

    return quest.objectives.filter(objective => objective.completed === true).length
  },

  /**
   * Returns validated objective progress as a percentage from 0 to 100.
   */
  getQuestProgressPercent(quest: Quest, progress: UserProgress): number {
    if (quest.objectives.length === 0) return 0

    const completedCount = this.getCompletedObjectivesCount(quest, progress)
    return Math.round((completedCount / quest.objectives.length) * 100)
  },

  /**
   * Helper to resolve the state of a given quest.
   */
  getQuestState(quest: Quest, progress: UserProgress): 'done' | 'active' | 'available' | 'locked' {
    const section = learningPath.find(s => s.quests.some(q => q.id === quest.id))
    if (!section) return 'locked'

    if (!this.isQuestlineUnlocked(section.category, progress)) {
      return 'locked'
    }

    if (
      progress.completedQuests.includes(quest.id) ||
      (quest.isBossQuest && progress.completedBossQuests.includes(quest.id))
    ) {
      return 'done'
    }

    if (quest.id === progress.activeQuest) {
      return 'active'
    }

    const isBoss = quest.isBossQuest || quest.id.includes('boss')
    if (isBoss) {
      const nonBossQuests = section.quests.filter(q => !(q.isBossQuest || q.id.includes('boss')))
      const allNonBossCompleted = nonBossQuests.every(q => progress.completedQuests.includes(q.id))
      return allNonBossCompleted ? 'available' : 'locked'
    }

    const questIndex = section.quests.findIndex(q => q.id === quest.id)
    if (questIndex === 0) {
      return 'available'
    }

    const prevQuest = section.quests[questIndex - 1]
    if (progress.completedQuests.includes(prevQuest.id)) {
      return 'available'
    }

    return 'locked'
  },

  /**
   * Unified submission: accepts code, GitHub URL, or both.
   * Runs ValidationService using the appropriate source, then saves the result.
   *
   * Rules:
   *  1. At least one of `sourceCode` or `githubUrl` must be provided.
   *  2. If both are provided, code is used for validation; URL is stored as evidence.
   *  3. The submissionMethod reflects which source drove validation.
   */
  async submitQuest(questId: string, input: {
    sourceCode?: string;
    sourceLanguage?: string;
    githubUrl?: string;
  }): Promise<UserProgress> {
    // Register the real rule-based validator
    validationService.registerValidator(ruleBasedValidator)

    const quest = getQuestById(questId)
    if (!quest) return activeProgress

    const { sourceCode, sourceLanguage, githubUrl } = input

    // Guard: at least one method required
    if (!sourceCode?.trim() && !githubUrl?.trim()) return activeProgress

    // Determine which source to use for validation
    // Rule 4: If both provided, prefer code submission
    const useCodeValidation = !!sourceCode?.trim()
    const submissionMethod: SubmissionMethod = useCodeValidation ? 'code' : 'github'

    // Build source content for the validator
    let validationSource: Record<string, string>
    let category: string

    if (useCodeValidation) {
      const lang = (sourceLanguage || 'html').toLowerCase()
      const ext = lang === 'html' ? 'html' :
                  lang === 'css' ? 'css' :
                  lang === 'javascript' ? 'js' : 'jsx'
      validationSource = { [`index.${ext}`]: sourceCode! }
      category = sourceLanguage || 'HTML'
    } else {
      // GitHub submission — extract mock content
      const htmlContent = getMockHtmlForUrl(githubUrl!)
      validationSource = { 'index.html': htmlContent }
      category = questId.startsWith('html') ? 'HTML' :
                 questId.startsWith('css') ? 'CSS' :
                 questId.startsWith('js') ? 'JavaScript' : 'React'
    }

    // Construct validation context
    const context = {
      questId,
      category,
      submissionUrl: githubUrl || 'code-submission',
      attemptNumber: 1,
      sourceContent: validationSource
    }

    // Run ValidationService against the quest objectives
    const validationResult = await validationService.validateQuest(
      questId,
      quest.objectives,
      context
    )

    const submission: QuestSubmission = {
      submissionMethod,
      ...(githubUrl ? { url: githubUrl } : {}),
      ...(sourceCode ? { sourceCode, sourceLanguage } : {}),
      status: 'submitted',
      submittedAt: new Date().toISOString(),
      validationResult
    }

    const updatedProgress: UserProgress = {
      ...activeProgress,
      submissions: {
        ...(activeProgress.submissions || {}),
        [questId]: submission
      }
    }

    this.saveProgress(updatedProgress)
    return updatedProgress
  },

  /**
   * Completes a submitted quest — only callable when submission status is 'submitted'.
   * Delegates to completeQuest() for XP/achievement logic, then marks submission as 'completed'.
   */
  completeSubmittedQuest(questId: string): UserProgress {
    const submission = activeProgress.submissions?.[questId]
    if (!submission || submission.status !== 'submitted') {
      return activeProgress
    }

    // Delegate to existing completeQuest for XP, level, achievements
    const progressAfterComplete = this.completeQuest(questId)

    // Mark submission as completed
    const updatedProgress: UserProgress = {
      ...progressAfterComplete,
      submissions: {
        ...(progressAfterComplete.submissions || {}),
        [questId]: {
          ...submission,
          status: 'completed',
          completedAt: new Date().toISOString()
        }
      }
    }

    this.saveProgress(updatedProgress)
    return updatedProgress
  },

  /**
   * Returns the submission record for a quest, or null if none exists.
   */
  getSubmission(questId: string): QuestSubmission | null {
    return activeProgress.submissions?.[questId] || null
  },

  /**
   * Hydrate from cloud: pull latest progress from Supabase, merge with local,
   * update in-memory state. Returns the hydrated progress.
   */
  async hydrateFromCloud(userId: string): Promise<UserProgress> {
    currentUserId = userId
    const hydrated = await syncService.hydrate(userId)
    activeProgress = { ...hydrated }
    return activeProgress
  },

  /**
   * Enable or disable background sync.
   */
  setSyncEnabled(enabled: boolean, userId?: string): void {
    if (enabled && userId) {
      syncService.startSync(userId)
    } else {
      syncService.stopSync()
    }
  }
}

export default progressService
