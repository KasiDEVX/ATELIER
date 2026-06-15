import { UserProgress, userProgress as defaultProgress } from '../data/userProgress'

export interface SavedProgressData extends UserProgress {
  version: number;
  updatedAt: string;
}

const LEGACY_STORAGE_KEY = 'atelier_user_progress';
const SCHEMA_VERSION = 4;

function getKey(userId: string) {
  return `atelier_progress_${userId}`;
}

/**
 * Migration functions mapping old versions to new versions.
 * Add future migration functions here.
 */
const migrations: Record<number, (oldData: any) => any> = {
  0: (oldData: any): any => {
    // Migrate legacy raw progress (version 0) to version 1 flat structure
    return {
      version: 1,
      updatedAt: new Date().toISOString(),
      level: typeof oldData.level === 'number' ? oldData.level : 1,
      xp: typeof oldData.xp === 'number' ? oldData.xp : 0,
      activeQuest: typeof oldData.activeQuest === 'string' ? oldData.activeQuest : "html-01",
      completedQuests: Array.isArray(oldData.completedQuests) ? oldData.completedQuests : [],
      unlockedQuestlines: Array.isArray(oldData.unlockedQuestlines) ? oldData.unlockedQuestlines : ["HTML"],
      completedBossQuests: Array.isArray(oldData.completedBossQuests) ? oldData.completedBossQuests : []
    };
  },
  1: (oldData: any): any => {
    // Migrate version 1 to version 2 flat structure (adding cached stats)
    const questsCompleted = Array.isArray(oldData.completedQuests) ? oldData.completedQuests.length : 0;
    const bossesCompleted = Array.isArray(oldData.completedBossQuests) ? oldData.completedBossQuests.length : 0;
    return {
      ...oldData,
      version: 2,
      updatedAt: new Date().toISOString(),
      stats: {
        questsCompleted,
        bossesCompleted
      }
    };
  },
  2: (oldData: any): SavedProgressData => {
    // Migrate version 2 to version 3 flat structure (adding unlockedAchievements)
    return {
      ...oldData,
      version: 3,
      updatedAt: new Date().toISOString(),
      unlockedAchievements: Array.isArray(oldData.unlockedAchievements) ? oldData.unlockedAchievements : []
    };
  },
  3: (oldData: any): SavedProgressData => {
    // Migrate version 3 to version 4 (adding submissions)
    return {
      ...oldData,
      version: 4,
      updatedAt: new Date().toISOString(),
      submissions: oldData.submissions && typeof oldData.submissions === 'object' ? oldData.submissions : {}
    };
  }
};

/**
 * Defensive parser that guarantees all standard UserProgress fields exist with proper fallback values.
 */
export function safelyInitializeProgressFields(data: any): UserProgress {
  if (!data || typeof data !== 'object') {
    return { ...defaultProgress };
  }

  const completedQuests = Array.isArray(data.completedQuests) ? data.completedQuests : [];
  const completedBossQuests = Array.isArray(data.completedBossQuests) ? data.completedBossQuests : [];

  return {
    profileCompleted: typeof data.profileCompleted === 'boolean' ? data.profileCompleted : false,
    displayName: typeof data.displayName === 'string' ? data.displayName : "",
    playerTag: typeof data.playerTag === 'string' ? data.playerTag : "",
    avatarId: typeof data.avatarId === 'string' ? data.avatarId : "the-architect",
    chosenPath: typeof data.chosenPath === 'string' ? data.chosenPath : "Frontend Development",
    level: typeof data.level === 'number' ? data.level : 1,
    xp: typeof data.xp === 'number' ? data.xp : 0,
    activeQuest: typeof data.activeQuest === 'string' ? data.activeQuest : "html-01",
    completedQuests,
    unlockedQuestlines: Array.isArray(data.unlockedQuestlines) ? data.unlockedQuestlines : ["HTML"],
    completedBossQuests,
    unlockedAchievements: Array.isArray(data.unlockedAchievements) ? data.unlockedAchievements : [],
    submissions: data.submissions && typeof data.submissions === 'object' ? data.submissions : {},
    stats: {
      questsCompleted: data.stats && typeof data.stats.questsCompleted === 'number' ? data.stats.questsCompleted : completedQuests.length,
      bossesCompleted: data.stats && typeof data.stats.bossesCompleted === 'number' ? data.stats.bossesCompleted : completedBossQuests.length,
      totalLoginDays: data.stats && typeof data.stats.totalLoginDays === 'number' ? data.stats.totalLoginDays : 1,
      currentStreak: data.stats && typeof data.stats.currentStreak === 'number' ? data.stats.currentStreak : 1,
      longestStreak: data.stats && typeof data.stats.longestStreak === 'number' ? data.stats.longestStreak : 1,
      totalStudyMinutes: data.stats && typeof data.stats.totalStudyMinutes === 'number' ? data.stats.totalStudyMinutes : 0,
      weeklyStudyMinutes: data.stats && typeof data.stats.weeklyStudyMinutes === 'number' ? data.stats.weeklyStudyMinutes : 0,
      weeklyXP: data.stats && typeof data.stats.weeklyXP === 'number' ? data.stats.weeklyXP : 0,
      weeklyQuestCount: data.stats && typeof data.stats.weeklyQuestCount === 'number' ? data.stats.weeklyQuestCount : 0,
      weeklyFocusSeries: data.stats && Array.isArray(data.stats.weeklyFocusSeries) ? data.stats.weeklyFocusSeries : [0, 0, 0, 0, 0, 0, 0],
      lastLoginDate: data.stats && typeof data.stats.lastLoginDate === 'string' ? data.stats.lastLoginDate : new Date().toISOString().split('T')[0],
      lastActivityDate: data.stats && typeof data.stats.lastActivityDate === 'string' ? data.stats.lastActivityDate : new Date().toISOString(),
      accountCreatedAt: data.stats && typeof data.stats.accountCreatedAt === 'string' ? data.stats.accountCreatedAt : new Date().toISOString(),
      lastWeeklyReset: data.stats && typeof data.stats.lastWeeklyReset === 'string' ? data.stats.lastWeeklyReset : (() => {
        const d = new Date();
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        d.setDate(diff);
        return d.toISOString().split('T')[0];
      })(),
      mentorQuestionsUsed: data.stats && typeof data.stats.mentorQuestionsUsed === 'number' ? data.stats.mentorQuestionsUsed : 0,
      mentorWeeklyLimit: data.stats && typeof data.stats.mentorWeeklyLimit === 'number' ? data.stats.mentorWeeklyLimit : 10,
      lastMentorQuestionDate: data.stats && typeof data.stats.lastMentorQuestionDate === 'string' ? data.stats.lastMentorQuestionDate : ""
    },
    recentActivity: Array.isArray(data.recentActivity) ? data.recentActivity : []
  };
}

export const storageService = {
  /**
   * Retrieves the current SCHEMA_VERSION constant.
   */
  getSchemaVersion(): number {
    return SCHEMA_VERSION;
  },

  /**
   * Loads progress from storage, checking version numbers and running migrations if older.
   * If a migration is not available, safely initializes all missing fields.
   */
  loadProgress(userId: string): UserProgress | null {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }

    try {
      const userKey = getKey(userId);
      let stored = window.localStorage.getItem(userKey);

      // MIGRATION: If user-specific key does NOT exist, check legacy key
      if (!stored) {
        const legacyStored = window.localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacyStored) {
          stored = legacyStored;
          window.localStorage.setItem(userKey, stored);
          window.localStorage.removeItem(LEGACY_STORAGE_KEY);
          console.log(`[StorageService] Migrated legacy data for user ${userId}`);
        } else {
          return null;
        }
      }

      let parsed = JSON.parse(stored);
      let version = typeof parsed?.version === 'number' ? parsed.version : 0;

      // Run migrations sequentially up to SCHEMA_VERSION
      while (version < SCHEMA_VERSION) {
        const migrate = migrations[version];
        if (migrate) {
          parsed = migrate(parsed);
          version = parsed.version;
        } else {
          console.warn(`No migration path found for version ${version}. Safely initializing fields.`);
          return safelyInitializeProgressFields(parsed);
        }
      }

      return safelyInitializeProgressFields(parsed);
    } catch (e) {
      console.error('Error loading progress from storage:', e);
      return null;
    }
  },

  /**
   * Saves progress by wrapping it in a flat versioned structure with updated timestamp.
   */
  saveProgress(userId: string, progress: UserProgress): void {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }

    try {
      const envelope: SavedProgressData = {
        ...progress,
        version: SCHEMA_VERSION,
        updatedAt: new Date().toISOString()
      };
      window.localStorage.setItem(getKey(userId), JSON.stringify(envelope));
    } catch (e) {
      console.error('Error saving progress to storage:', e);
    }
  },

  /**
   * Returns the updatedAt timestamp from the stored envelope, for sync comparison.
   */
  getUpdatedAt(userId: string): string | null {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }

    try {
      const stored = window.localStorage.getItem(getKey(userId));
      if (!stored) return null;
      const parsed = JSON.parse(stored);
      return typeof parsed?.updatedAt === 'string' ? parsed.updatedAt : null;
    } catch {
      return null;
    }
  },

  /**
   * Clears all progress data from storage for a user.
   */
  clearProgress(userId: string): void {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }

    try {
      window.localStorage.removeItem(getKey(userId));
    } catch (e) {
      console.error('Error clearing progress from storage:', e);
    }
  }
};

export default storageService;
