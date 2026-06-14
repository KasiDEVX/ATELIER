import type { QuestValidationResult } from '../types/validation';

export type SubmissionMethod = 'code' | 'github';

export interface QuestSubmission {
  /** Which submission method was used for validation */
  submissionMethod: SubmissionMethod;
  /** GitHub repository URL (required for 'github', optional evidence for 'code') */
  url?: string;
  /** Raw source code submitted via the code editor */
  sourceCode?: string;
  /** Language of the submitted source code */
  sourceLanguage?: string;
  status: 'not_started' | 'in_progress' | 'submitted' | 'completed';
  submittedAt?: string;
  completedAt?: string;
  validationResult?: QuestValidationResult;
}

export interface UserProgress {
  level: number;
  xp: number;
  activeQuest: string;
  completedQuests: string[];
  unlockedQuestlines: string[];
  completedBossQuests: string[];
  unlockedAchievements: string[];
  submissions: Record<string, QuestSubmission>;
  stats: {
    questsCompleted: number;
    bossesCompleted: number;
  };
}

export const userProgress: UserProgress = {
  level: 1,
  xp: 120,
  activeQuest: "html-04", // Form Wizard (Accessible Forms)
  completedQuests: ["html-01", "html-02", "html-03"], // Completed preceding HTML quests
  unlockedQuestlines: ["HTML"],
  completedBossQuests: [],
  unlockedAchievements: [],
  submissions: {},
  stats: {
    questsCompleted: 3,
    bossesCompleted: 0
  }
};
