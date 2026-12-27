import {
  Achievement,
  AchievementTrigger,
  achievements,
  RARITY_CONFIG
} from "../data/achievements";
import { learningPath, allQuestSections, type QuestCategory } from "../data/learningPath";

// ─────────────────────────────────────────────────────────────────────
// CORE INTERFACES
// ─────────────────────────────────────────────────────────────────────

export interface UserStats {
  level: number;
  xp: number;
  completedQuests: string[];
  completedBossQuests: string[];
  currentStreak: number;
  longestStreak: number;
  unlockedAchievements: string[];
  usedHints: Record<string, boolean>;
  completedCategories: string[];
}

export interface AchievementProgress {
  current: number;
  target: number;
}

export interface AchievementUnlockResult {
  achievement: Achievement;
  xpReward: number;
  achievementPoints: number;
}

// ─────────────────────────────────────────────────────────────────────
// MAPS FOR SAFE CATEGORY AND DIFFICULTY LOOKUP
// ─────────────────────────────────────────────────────────────────────

export const questCategoryMap = new Map<string, QuestCategory>();
export const questDifficultyMap = new Map<string, string>();
export const allQuestsList: Array<{ id: string; difficulty: string; isBossQuest?: boolean }> = [];

for (const section of learningPath) {
  for (const quest of section.quests) {
    questCategoryMap.set(quest.id, section.category);
    questDifficultyMap.set(quest.id, quest.difficulty);
    allQuestsList.push({
      id: quest.id,
      difficulty: quest.difficulty,
      isBossQuest: quest.isBossQuest
    });
  }
}

// ─────────────────────────────────────────────────────────────────────
// HELPER FUNCTIONS
// ─────────────────────────────────────────────────────────────────────

const frontendQuestIds = allQuestsList.map(q => q.id);
const completedQuestIdSet = (stats: UserStats): Set<string> =>
  new Set([...stats.completedQuests, ...stats.completedBossQuests]);
const knownQuestIds = new Set(allQuestSections.flatMap(section => section.quests.map(quest => quest.id)));
const countDistinctCompleted = (stats: UserStats): number =>
  new Set(stats.completedQuests.filter(id => knownQuestIds.has(id))).size;
const frontendCompletionCount = (stats: UserStats): number =>
  frontendQuestIds.filter(id => completedQuestIdSet(stats).has(id)).length;
const knownHintFreeFrontendCount = (stats: UserStats): number =>
  frontendQuestIds.filter(id => completedQuestIdSet(stats).has(id) && stats.usedHints[id] === false).length;

/**
 * Checks if a specific achievement is already in the user's unlocked list.
 */
export function isAchievementUnlocked(
  achievementId: string,
  unlockedAchievements: string[]
): boolean {
  return unlockedAchievements.includes(achievementId);
}

/**
 * Pure function to calculate the XP and Achievement Points rewards for an achievement.
 */
export function calculateRewards(achievement: Achievement): {
  xpReward: number;
  achievementPoints: number;
} {
  const config = RARITY_CONFIG[achievement.rarity];
  const multiplier = config ? config.xpMultiplier : 1.0;
  
  // Calculate XP using the rarity multiplier
  const xpReward = Math.round(achievement.reward.xpBonus * multiplier);
  
  // Return achievementPoints from reward or fallback to rarity config
  const achievementPoints =
    achievement.reward.achievementPoints || (config ? config.achievementPoints : 0);

  return {
    xpReward,
    achievementPoints
  };
}

/**
 * Calculates current progress vs target for a given achievement.
 */
export function getAchievementProgress(
  achievement: Achievement,
  userStats: UserStats
): AchievementProgress {
  const { trigger } = achievement;
  
  switch (trigger.event as string) {
    case "level_reached": {
      const target = (trigger as any).level ?? trigger.threshold ?? 0;
      return {
        current: Math.min(userStats.level, target),
        target
      };
    }

    case "quest_completed": {
      if (trigger.questIds && trigger.questIds.length > 0) {
        const completedCount = trigger.questIds.filter((id) =>
          completedQuestIdSet(userStats).has(id)
        ).length;
        return {
          current: completedCount,
          target: trigger.questIds.length
        };
      }
      
      const target = trigger.threshold ?? 0;
      if (trigger.category) {
        const count = userStats.completedQuests.filter(
          (id) => questCategoryMap.get(id) === trigger.category
        ).length;
        return {
          current: Math.min(count, target),
          target
        };
      }
      return {
        current: Math.min(countDistinctCompleted(userStats), target),
        target
      };
    }

    case "quest_completed_no_hints": {
      if (trigger.questIds && trigger.questIds.length > 0) {
        const completedCount = trigger.questIds.filter(
          (id) =>
            completedQuestIdSet(userStats).has(id) &&
            userStats.usedHints[id] === false
        ).length;
        return {
          current: completedCount,
          target: trigger.questIds.length
        };
      }
      return { current: 0, target: 1 };
    }

    case "boss_completed":
    case "boss_quest_completed": {
      if (trigger.questIds && trigger.questIds.length > 0) {
        const completedCount = trigger.questIds.filter((id) =>
          userStats.completedBossQuests.includes(id)
        ).length;
        return {
          current: completedCount,
          target: trigger.questIds.length
        };
      }
      return { current: userStats.completedBossQuests.length, target: 1 };
    }

    case "streak_reached":
    case "streak_maintained": {
      const target = (trigger as any).streakDays ?? trigger.threshold ?? 0;
      return {
        current: Math.min(userStats.currentStreak, target),
        target
      };
    }

    case "category_completed": {
      if (trigger.requiredCategories && trigger.requiredCategories.length > 0) {
        const completedCount = trigger.requiredCategories.filter((cat) =>
          userStats.completedCategories.includes(cat)
        ).length;
        return {
          current: completedCount,
          target: trigger.requiredCategories.length
        };
      }
      return {
        current: userStats.completedCategories.length >= 1 ? 1 : 0,
        target: 1
      };
    }

    case "all_quests_completed":
      return { current: frontendCompletionCount(userStats), target: frontendQuestIds.length };

    case "all_quests_completed_no_hints": {
      return { current: knownHintFreeFrontendCount(userStats), target: frontendQuestIds.length };
    }

    case "all_bosses_defeated": {
      const bossIds = ["html-boss", "css-boss", "js-boss", "react-boss"];
      const completedCount = bossIds.filter((id) =>
        userStats.completedBossQuests.includes(id)
      ).length;
      return {
        current: completedCount,
        target: bossIds.length
      };
    }

    case "all_bosses_defeated_under_level": {
      const bossIds = trigger.questIds ?? ["html-boss", "css-boss", "js-boss", "react-boss"];
      const completedCount = bossIds.filter((id) =>
        userStats.completedBossQuests.includes(id)
      ).length;
      const underLevel = trigger.maxLevel !== undefined && userStats.level <= trigger.maxLevel;
      return {
        current: underLevel ? completedCount : 0,
        target: bossIds.length
      };
    }

    case "difficulty_quests_completed": {
      if (trigger.difficulty) {
        const requiredQuests = allQuestsList.filter((q) => q.difficulty === trigger.difficulty);
        const target = requiredQuests.length;
        const completedCount = requiredQuests.filter(
          (q) =>
            userStats.completedQuests.includes(q.id) ||
            userStats.completedBossQuests.includes(q.id)
        ).length;
        return {
          current: completedCount,
          target
        };
      }
      return { current: 0, target: 1 };
    }

    case "objective_completed": {
      const target = trigger.threshold === 999 ? 166 : (trigger.threshold ?? 0);
      // We don't have completed objectives list in UserStats, so return approximate or 0
      return { current: 0, target };
    }

    case "consecutive_boss_victories": {
      if (trigger.questIds && trigger.questIds.length > 0) {
        const completedCount = trigger.questIds.filter((id) =>
          userStats.completedBossQuests.includes(id)
        ).length;
        return {
          current: completedCount,
          target: trigger.questIds.length
        };
      }
      const target = trigger.threshold ?? 0;
      return {
        current: Math.min(userStats.completedBossQuests.length, target),
        target
      };
    }

    case "xp_earned": {
      const target = trigger.threshold ?? 0;
      return {
        current: Math.min(userStats.xp, target),
        target
      };
    }

    case "night_quests_completed": {
      const target = trigger.threshold ?? 0;
      return { current: 0, target };
    }

    case "first_login":
      return { current: 1, target: 1 };

    case "profile_completed":
      return { current: 0, target: 1 };

    default:
      return { current: 0, target: 1 };
  }
}

/**
 * Pure evaluation function checking if a trigger condition has been met by UserStats.
 */
export function evaluateTrigger(
  trigger: AchievementTrigger,
  userStats: UserStats
): boolean {
  switch (trigger.event as string) {
    case "level_reached": {
      const targetLevel = (trigger as any).level ?? trigger.threshold ?? 0;
      return userStats.level >= targetLevel;
    }

    case "quest_completed": {
      if (trigger.questIds && trigger.questIds.length > 0) {
        return trigger.questIds.every((id) => completedQuestIdSet(userStats).has(id));
      }
      const threshold = trigger.threshold ?? 0;
      if (trigger.category) {
        const count = userStats.completedQuests.filter(
          (id) => questCategoryMap.get(id) === trigger.category
        ).length;
        return count >= threshold;
      }
      return countDistinctCompleted(userStats) >= threshold;
    }

    case "quest_completed_no_hints": {
      if (trigger.questIds && trigger.questIds.length > 0) {
        return trigger.questIds.every(
          (id) =>
            completedQuestIdSet(userStats).has(id) &&
            userStats.usedHints[id] === false
        );
      }
      return false;
    }

    case "boss_completed":
    case "boss_quest_completed": {
      if (trigger.questIds && trigger.questIds.length > 0) {
        return trigger.questIds.every((id) => userStats.completedBossQuests.includes(id));
      }
      return false;
    }

    case "streak_reached":
    case "streak_maintained": {
      const targetStreak = (trigger as any).streakDays ?? trigger.threshold ?? 0;
      return userStats.currentStreak >= targetStreak;
    }

    case "category_completed": {
      if (trigger.requiredCategories && trigger.requiredCategories.length > 0) {
        return trigger.requiredCategories.every((cat) =>
          userStats.completedCategories.includes(cat)
        );
      }
      return userStats.completedCategories.length >= 1;
    }

    case "all_quests_completed": {
      return frontendQuestIds.length > 0 && frontendCompletionCount(userStats) === frontendQuestIds.length;
    }

    case "all_quests_completed_no_hints": {
      return frontendQuestIds.length > 0 && knownHintFreeFrontendCount(userStats) === frontendQuestIds.length;
    }

    case "all_bosses_defeated": {
      const bossIds = ["html-boss", "css-boss", "js-boss", "react-boss"];
      return bossIds.every((id) => userStats.completedBossQuests.includes(id));
    }

    case "all_bosses_defeated_under_level": {
      const bossIds = trigger.questIds ?? ["html-boss", "css-boss", "js-boss", "react-boss"];
      const allBossesDefeated = bossIds.every((id) => userStats.completedBossQuests.includes(id));
      const underLevel = trigger.maxLevel !== undefined && userStats.level <= trigger.maxLevel;
      return allBossesDefeated && underLevel;
    }

    case "difficulty_quests_completed": {
      if (trigger.difficulty) {
        const requiredQuests = allQuestsList.filter((q) => q.difficulty === trigger.difficulty);
        if (requiredQuests.length === 0) return false;
        return requiredQuests.every(
          (q) =>
            userStats.completedQuests.includes(q.id) ||
            userStats.completedBossQuests.includes(q.id)
        );
      }
      return false;
    }

    case "xp_earned": {
      const targetXp = trigger.threshold ?? 0;
      return userStats.xp >= targetXp;
    }

    case "consecutive_boss_victories": {
      if (trigger.questIds && trigger.questIds.length > 0) {
        // e.g. "Ghost in the Machine": two specific bosses completed
        return trigger.questIds.every((id) => userStats.completedBossQuests.includes(id));
      }
      const threshold = trigger.threshold ?? 0;
      return userStats.completedBossQuests.length >= threshold;
    }

    case "first_login":
      return true;

    // These events require telemetry data not stored in UserStats, return false/default.
    case "profile_completed":
    case "objective_completed":
    case "night_quests_completed":
    case "quest_completed_early":
    case "leaderboard_ranked":
    case "hint_never_used":
    default:
      return false;
  }
}

// ─────────────────────────────────────────────────────────────────────
// MAIN ENGINE FUNCTION
// ─────────────────────────────────────────────────────────────────────

/**
 * Loops through all achievements in the registry, skips already unlocked ones,
 * evaluates trigger conditions, and returns a list of newly unlocked achievements.
 */
export function checkAchievementUnlocks(
  userStats: UserStats
): AchievementUnlockResult[] {
  const newUnlocks: AchievementUnlockResult[] = [];

  for (const achievement of achievements) {
    // Skip if already unlocked
    if (achievement.isUnique || isAchievementUnlocked(achievement.id, userStats.unlockedAchievements)) {
      continue;
    }

    // Evaluate trigger condition
    const triggerMet = evaluateTrigger(achievement.trigger, userStats);
    if (triggerMet) {
      // Calculate rewards
      const rewards = calculateRewards(achievement);
      newUnlocks.push({
        achievement,
        xpReward: rewards.xpReward,
        achievementPoints: rewards.achievementPoints
      });
    }
  }

  return newUnlocks;
}
