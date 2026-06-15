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
  profileCompleted: boolean;
  displayName: string;
  playerTag: string;
  avatarId: string;
  chosenPath: string;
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
  profileCompleted: false,
  displayName: "",
  playerTag: "",
  avatarId: "the-architect",
  chosenPath: "Frontend Development",
  level: 1,
  xp: 0,
  activeQuest: "html-01",
  completedQuests: [],
  unlockedQuestlines: ["HTML"],
  completedBossQuests: [],
  unlockedAchievements: [],
  submissions: {},
  stats: {
    questsCompleted: 0,
    bossesCompleted: 0
  }
};
