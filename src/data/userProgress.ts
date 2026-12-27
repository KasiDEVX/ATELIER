import { studyDate } from '../utils/studyDate'
import type { QuestValidationResult } from '../types/validation';

export type SubmissionMethod = 'code' | 'github' | 'answers';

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

export interface ActivityEvent {
  type: 'quest_completed' | 'achievement_unlocked' | 'level_up' | 'boss_defeated' | 'daily_streak';
  title: string;
  description: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface UserProgress {
  profileCompleted: boolean;
  dailyMissions?: import('../lib/dailyMissions').MissionDay;
  dailyGoalMinutes?: number;
  experienceLevel?: string;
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
    totalLoginDays: number;
    currentStreak: number;
    longestStreak: number;
    totalStudyMinutes: number;
    weeklyStudyMinutes: number;
    weeklyXP: number;
    weeklyQuestCount: number;
    weeklyFocusSeries: [number, number, number, number, number, number, number];
    lastLoginDate: string;
    lastActivityDate: string;
    accountCreatedAt: string;
    lastWeeklyReset: string;
    mentorQuestionsUsed: number;
    mentorWeeklyLimit: number;
    lastMentorQuestionDate: string;
  };
  recentActivity: ActivityEvent[];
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
    bossesCompleted: 0,
    totalLoginDays: 1,
    currentStreak: 1,
    longestStreak: 1,
    totalStudyMinutes: 0,
    weeklyStudyMinutes: 0,
    weeklyXP: 0,
    weeklyQuestCount: 0,
    weeklyFocusSeries: [0, 0, 0, 0, 0, 0, 0],
    lastLoginDate: studyDate(),
    lastActivityDate: new Date().toISOString(),
    accountCreatedAt: new Date().toISOString(),
    lastWeeklyReset: (() => {
      const d = new Date();
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      d.setDate(diff);
      return d.toISOString().split('T')[0];
    })(),
    mentorQuestionsUsed: 0,
    mentorWeeklyLimit: 15,
    lastMentorQuestionDate: ""
  },
  recentActivity: []
};
