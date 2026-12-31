import { achievements } from '../data/achievements'
import { allQuestSections, getQuestById } from '../data/learningPath'
import type { UserProgress } from '../data/userProgress'
import { calculateRewards } from './achievementEngine'
import { missionAwards } from './dailyMissions'
import { getRank } from './rank'

const finished = (p: UserProgress, id: string) =>
  p.completedQuests.includes(id) || p.completedBossQuests.includes(id)

/**
 * A reward receipt is a presentation-only record of a local, awarded mutation.
 * Hydration and merely inspecting an earned badge never create a receipt.
 */
export function createRewardReceipt(before: UserProgress, after: UserProgress, completedQuestId?: string, protectedXp=false,serverAchievementIds:string[] = []) {
  if (!before.profileCompleted || !after.profileCompleted || (!protectedXp && after.xp <= before.xp)) return null
  const quest = completedQuestId && !finished(before, completedQuestId) && finished(after, completedQuestId)
    ? getQuestById(completedQuestId) : undefined
  const missions = protectedXp ? [] : missionAwards(before, after)
  // A developer/profile edit and stale XP snapshots are not quest/achievement awards.
  if (!quest && !missions.length) return null
  const newlyEarned = quest ? new Set([...after.unlockedAchievements.filter(id => !before.unlockedAchievements.includes(id)),...serverAchievementIds]) : new Set<string>()
  const awards = achievements.filter(a => newlyEarned.has(a.id)).map(a => ({
    achievement: a, ...calculateRewards(a), ...(protectedXp&&!serverAchievementIds.includes(a.id)?{xpReward:0}:{})
  }))
  const chapter = quest ? allQuestSections.find(section => section.quests.length > 0
    && section.quests.some(q => q.id === quest.id)
    && section.quests.every(q => finished(after, q.id))
    && section.quests.some(q => !finished(before, q.id)))?.category : undefined
  const levelUp = after.level > before.level ? { from: before.level, to: after.level } : null
  const oldRank = getRank(before.level)
  const newRank = getRank(after.level)
  const rankUp = levelUp && oldRank !== newRank ? { from: oldRank, to: newRank } : null
  return {
    quest, chapter, missions, awards, levelUp, rankUp,
    xp: Math.max(0,after.xp - before.xp),
    protectedXp,
    questXp: protectedXp ? Math.max(0,after.xp-before.xp-awards.reduce((sum,a)=>sum+a.xpReward,0)) : quest?.xpReward??0,
    hasNextQuest: !!after.activeQuest,
  }
}

export type RewardReceipt = NonNullable<ReturnType<typeof createRewardReceipt>>
type RewardListener = (receipt: RewardReceipt) => void
const listeners = new Map<string, Set<RewardListener>>()

export function subscribeToRewards(accountId: string, listener: RewardListener): () => void {
  const accountListeners = listeners.get(accountId) ?? new Set<RewardListener>()
  accountListeners.add(listener)
  listeners.set(accountId, accountListeners)
  return () => {
    accountListeners.delete(listener)
    if (accountListeners.size === 0 && listeners.get(accountId) === accountListeners) listeners.delete(accountId)
  }
}

export function publishRewardReceipt(accountId: string, receipt: RewardReceipt | null): void {
  if (!receipt) return
  // Presentation failure must never break quest completion or saved rewards.
  for (const listener of [...(listeners.get(accountId) ?? [])]) {
    try { listener(receipt) }
    catch (error) { console.warn('[Rewards] Could not present receipt:', error) }
  }
}
