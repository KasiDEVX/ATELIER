import { applyMissions } from '../lib/dailyMissions'
import { createRewardReceipt, publishRewardReceipt } from '../lib/rewardEvents'
import { UserProgress, QuestSubmission, SubmissionMethod, userProgress as defaultProgress } from '../data/userProgress'
import { getPathId, getQuestPathId, getPathSections, getQuestById, Quest, type PathId } from '../data/learningPath'
import { storageService } from './storageService'
import { syncService } from './syncService'
import { checkAchievementUnlocks, questCategoryMap, UserStats } from '../lib/achievementEngine'
import { validationService } from './validationService'
import { ruleBasedValidator } from './validators/ruleBasedValidator'
import { validateAnswers } from './validators/answerValidator'
import { safeGitHubRepoUrl, MAX_SOURCE_CHARS } from '../lib/submissionSecurity'

// In-memory single source of truth, starts with default until hydrated
let currentUserId: string | null = null
let accountEpoch = 0
let protectedScore: {xp:number;level:number} | null = null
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

function isCompleted(progress: UserProgress, questId: string): boolean {
  return progress.completedQuests.includes(questId) || progress.completedBossQuests.includes(questId)
}

function getActiveQuestForPath(path: PathId, progress: UserProgress): string {
  return getPathSections(path).flatMap(section => section.quests)
    .find(quest => !isCompleted(progress, quest.id))?.id ?? ''
}

function normalizePath(progress: UserProgress): UserProgress {
  const path = getPathId(progress.chosenPath)
  const activeQuest = getActiveQuestForPath(path, progress)
  const section = getPathSections(path).find(s => s.quests.some(q => q.id === activeQuest))
  return {
    ...progress,
    activeQuest,
    unlockedQuestlines: section && !progress.unlockedQuestlines.includes(section.category)
      ? [...progress.unlockedQuestlines, section.category] : progress.unlockedQuestlines
  }
}

function exactPass(quest: Quest, submission?: QuestSubmission): boolean {
  const results = submission?.validationResult?.objectiveResults
  return submission?.status === 'submitted' && submission.submissionMethod !== 'github' &&
    submission.validationResult?.questId === quest.id && submission.validationResult.overallVerdict === 'pass' &&
    quest.objectives.length > 0 && !!results && results.length === quest.objectives.length &&
    new Set(results.map(result => result.objectiveId)).size === results.length &&
    quest.objectives.every(objective => results.some(result => result.objectiveId === objective.id && result.verdict === 'pass'))
}

export const progressService = {
  getActiveQuestForPath,
  setProtectedScore(userId:string, score:{xp:number;level:number;bonusAchievementIds?:string[]}):UserProgress {
    if (currentUserId!==userId) return this.getProgress()
    protectedScore={xp:score.xp,level:score.level}
    activeProgress={...activeProgress,...protectedScore,unlockedAchievements:[...new Set([...activeProgress.unlockedAchievements,...(score.bonusAchievementIds??[])])]}
    storageService.saveProgress(userId,activeProgress)
    return this.getProgress()
  },
  isActiveAccount(userId: string | undefined): boolean { return !!userId && currentUserId === userId },
  switchPath(path: PathId): UserProgress {
    const updated = normalizePath({ ...activeProgress, chosenPath: path })
    this.saveProgress(updated)
    return this.getProgress()
  },
  /**
   * Returns the current user progress.
   */
  getProgress(): UserProgress {
    return { ...activeProgress }
  },

  /**
   * Saves progress to in-memory state, localStorage, and queues cloud sync.
   */
  saveProgress(progress: UserProgress, completedQuestId?: string,serverAchievementIds?:string[]): void {
    const before = activeProgress
    activeProgress = applyMissions(activeProgress, normalizePath(protectedScore?{...progress,...protectedScore}:progress), undefined, !protectedScore)
    if (currentUserId) {
      storageService.saveProgress(currentUserId, activeProgress)
    } else {
      console.warn("[ProgressService] Attempted to save progress without an active user ID.")
    }
    // Queue background cloud sync (no-op if not authenticated)
    syncService.queuePush(activeProgress)
    if (currentUserId) publishRewardReceipt(currentUserId, createRewardReceipt(before, activeProgress, completedQuestId, !!protectedScore, serverAchievementIds))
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
    const path = getQuestPathId(questId)
    if (!path) return ''
    const sections = getPathSections(path)
    const allQuests = sections.flatMap(section => section.quests)
    const currentIndex = allQuests.findIndex(q => q.id === questId)
    const nextQuest = currentIndex !== -1 && currentIndex + 1 < allQuests.length
      ? allQuests[currentIndex + 1]
      : null

    if (nextQuest) {
      const section = sections.find(s => s.quests.some(q => q.id === nextQuest.id))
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
  completeQuest(questId: string, score?:{xp:number;level:number;bonusAchievementIds?:string[];earnedAchievementIds?:string[]}): UserProgress {
    const quest = getQuestById(questId)
    if (!quest || isCompleted(activeProgress, questId)) return activeProgress
    const path = getQuestPathId(questId)
    if (!path || getPathId(activeProgress.chosenPath) !== path || getActiveQuestForPath(path, activeProgress) !== questId) return activeProgress
    if (!exactPass(quest, activeProgress.submissions?.[questId])) return activeProgress

    if(protectedScore&&score)protectedScore={xp:score.xp,level:score.level}
    const newXp = protectedScore?.xp ?? activeProgress.xp + quest.xpReward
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

    // No hint telemetry is available: unknown is not a hint-free completion.
    const usedHints: Record<string, boolean> = {};

    // Construct UserStats representing this potential next state (excluding newly unlocked achievements yet)
    const userStats: UserStats = {
      level: newLevel,
      xp: newXp,
      completedQuests: newCompletedQuests,
      completedBossQuests: newCompletedBossQuests,
      currentStreak: activeProgress.stats.currentStreak,
      longestStreak: activeProgress.stats.longestStreak,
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

    const finalXp = protectedScore?.xp ?? newXp + extraXp;
    const finalLevel = this.calculateLevel(finalXp);
    const finalUnlockedAchievements = [
      ...(activeProgress.unlockedAchievements || []),
      ...newlyUnlockedIds,
      ...(score?.bonusAchievementIds??[])
    ];

    const updatedProgress: UserProgress = {
      ...activeProgress,
      level: finalLevel,
      xp: finalXp,
      activeQuest: path === getPathId(activeProgress.chosenPath) ? nextQuestId : activeProgress.activeQuest,
      completedQuests: newCompletedQuests,
      unlockedQuestlines: [...activeProgress.unlockedQuestlines],
      completedBossQuests: newCompletedBossQuests,
      unlockedAchievements: [...new Set(finalUnlockedAchievements)],
      submissions: {
        ...activeProgress.submissions,
        ...(activeProgress.submissions?.[questId] ? { [questId]: {
          ...activeProgress.submissions[questId],
          status: 'completed' as const,
          completedAt: new Date().toISOString()
        }} : {})
      },
      stats: {
        ...(activeProgress.stats || {}),
        questsCompleted: newCompletedQuests.length,
        bossesCompleted: newCompletedBossQuests.length
      }
    }

    this.saveProgress(updatedProgress, questId,score?.earnedAchievementIds)
    return this.getProgress()
  },

  /**
   * Resets progress to default starting state.
   */
  resetProgress(): UserProgress {
    const reset: UserProgress = { ...defaultProgress }
    this.saveProgress(reset)
    return this.getProgress()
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
    const path = getQuestPathId(quest.id)
    if (!path) return 'locked'
    if (isCompleted(progress, quest.id)) return 'done'
    const next = getActiveQuestForPath(path, progress)
    if (quest.id !== next) return 'locked'
    return getPathId(progress.chosenPath) === path ? 'active' : 'available'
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
    answers?: Record<string, string>;
  }): Promise<UserProgress> {
    const ownerId = currentUserId
    const epoch = accountEpoch
    // Register the real rule-based validator
    validationService.registerValidator(ruleBasedValidator)

    const quest = getQuestById(questId)
    if (!quest) return activeProgress

    const path = getQuestPathId(questId)
    if (!path || isCompleted(activeProgress, questId) || getPathId(activeProgress.chosenPath) !== path || getActiveQuestForPath(path, activeProgress) !== questId) return activeProgress
    if (path !== 'frontend') {
      if (!input.answers || input.sourceCode || input.githubUrl) return activeProgress
      const attemptNumber = (activeProgress.submissions?.[questId]?.validationResult?.attemptNumber ?? 0) + 1
      const validationResult = validateAnswers(quest, input.answers, attemptNumber)
      const submission: QuestSubmission = {
        submissionMethod: 'answers', status: 'submitted',
        submittedAt: new Date().toISOString(), validationResult
      }
      this.saveProgress({ ...activeProgress, submissions: { ...activeProgress.submissions, [questId]: submission } })
      return this.getProgress()
    }
    const { sourceCode, sourceLanguage } = input
    if ((sourceCode !== undefined && (typeof sourceCode !== 'string' || sourceCode.length > MAX_SOURCE_CHARS)) ||
        (sourceLanguage !== undefined && (typeof sourceLanguage !== 'string' || !['html','css','javascript','react','jsx'].includes(sourceLanguage.toLowerCase())))) return activeProgress
    const githubUrl = input.githubUrl ? safeGitHubRepoUrl(input.githubUrl) ?? undefined : undefined
    if (input.githubUrl && !githubUrl) return activeProgress

    // Guard: at least one method required
    if (!sourceCode?.trim() && !githubUrl) return activeProgress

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
      attemptNumber: (activeProgress.submissions[questId]?.validationResult?.attemptNumber ?? 0) + 1,
      sourceContent: validationSource
    }

    // Run ValidationService against the quest objectives
    const validationResult = await validationService.validateQuest(
      questId,
      quest.objectives,
      context
    )

    if (ownerId !== currentUserId || epoch !== accountEpoch ||
        getActiveQuestForPath(path, activeProgress) !== questId || getPathId(activeProgress.chosenPath) !== path ||
        isCompleted(activeProgress, questId)) return this.getProgress()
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
    return this.getProgress()
  },

  /**
   * Completes a submitted quest — only callable when submission status is 'submitted'.
   * Delegates to completeQuest() for XP/achievement logic, then marks submission as 'completed'.
   */
  completeSubmittedQuest(questId: string, score?:{xp:number;level:number;bonusAchievementIds?:string[];earnedAchievementIds?:string[]}): UserProgress {
    const submission = activeProgress.submissions?.[questId]
    const quest = getQuestById(questId)
    const path = getQuestPathId(questId)
    if (!quest || !path || !submission || submission.status !== 'submitted' ||
        submission.submissionMethod === 'github' || !submission.validationResult || !validationService.canComplete(submission.validationResult) ||
        isCompleted(activeProgress, questId) || getPathId(activeProgress.chosenPath) !== path || getActiveQuestForPath(path, activeProgress) !== questId ||
        !exactPass(quest, submission)) {
      return activeProgress
    }

    // One atomic local save awards XP and marks the validated submission complete.
    return this.completeQuest(questId,score)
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
    const epoch = ++accountEpoch
    syncService.stopSync()
    if (currentUserId !== userId) { activeProgress = structuredClone(defaultProgress); protectedScore=null }
    currentUserId = userId
    const hydrated = await syncService.hydrate(userId)
    if (currentUserId !== userId || accountEpoch !== epoch) return this.getProgress()
    activeProgress = normalizePath(hydrated)
    return this.getProgress()
  },

  /**
   * Enable or disable background sync.
   */
  setSyncEnabled(enabled: boolean, userId?: string): void {
    if (enabled && userId) {
      syncService.startSync(userId)
    } else {
      syncService.stopSync()
      accountEpoch++
      currentUserId = null
      protectedScore=null
      activeProgress = structuredClone(defaultProgress)
    }
  }
}

export default progressService
