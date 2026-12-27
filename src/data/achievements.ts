// ═══════════════════════════════════════════════════════════════════
//  achievements.ts
//  Premium achievement system for the Frontend RPG Learning Platform
//
//  Changelog:
//  v1.1 — Fixed 5 validation/design issues:
//    #1  AchievementTrigger now has `requireNoHints` + `hintsUsedOnQuest`
//        so hint-gated achievements are actually evaluable.
//    #2  `requiredCategories` added to trigger; "The Polymath" now
//        explicitly lists all 4 categories.
//    #3  All IDs zero-padded to 3 digits (ach-css-001 etc.) for
//        future insertion safety.
//    #4  AchievementReward gains `achievementPoints` for a separate
//        achievement leaderboard axis.
//    #5  Achievement gets `hiddenTitle` — secret achievements show
//        "???" in the UI until unlocked.
// ═══════════════════════════════════════════════════════════════════

import { learningPath, type Difficulty } from "./learningPath";

// ─────────────────────────────────────────────
// CORE TYPES
// ─────────────────────────────────────────────

export type AchievementRarity =
  | "Common"
  | "Uncommon"
  | "Rare"
  | "Epic"
  | "Legendary"
  | "Mythic";

export type AchievementCategory =
  | "Progression"  // completing quests, levelling up
  | "Mastery"      // category-specific skill milestones
  | "Streak"       // consistency and daily habit
  | "Speed"        // completing quests under estimated time
  | "Boss"         // boss quest victories
  | "Collection"   // unlocking sets of items
  | "Social"       // leaderboards, profile
  | "Secret";      // hidden — title + description revealed only on unlock

export type TriggerEvent =
  | "quest_completed"
  | "quest_completed_no_hints"       // FIX #1: explicit hint-free variant
  | "boss_quest_completed"
  | "category_completed"
  | "level_reached"
  | "xp_earned"
  | "streak_maintained"
  | "objective_completed"
  | "all_quests_completed"
  | "all_quests_completed_no_hints"  // FIX #1: full path, zero hints
  | "difficulty_quests_completed"
  | "leaderboard_ranked"
  | "first_login"
  | "profile_completed"
  | "hint_never_used"
  | "quest_completed_early"
  | "consecutive_boss_victories"
  | "all_bosses_defeated"
  | "all_bosses_defeated_under_level" // FIX: secret #3 needed its own event
  | "night_quests_completed";         // FIX: secret #5 needed its own event

export interface AchievementTrigger {
  event: TriggerEvent;

  // Quest IDs that must ALL be completed to satisfy this trigger
  questIds?: string[];

  // ── FIX #1 ──────────────────────────────────────────────────────
  // When true, every quest in `questIds` must have been completed
  // with zero hints used on that specific quest attempt.
  // Evaluated via UserProgressSnapshot.hintsUsedPerQuest.
  requireNoHints?: boolean;
  // ────────────────────────────────────────────────────────────────

  // ── FIX #2 ──────────────────────────────────────────────────────
  // For `category_completed` events: which categories must all be
  // fully cleared (all non-boss quests done). If omitted, any single
  // category completion satisfies the trigger.
  requiredCategories?: Array<"HTML" | "CSS" | "JavaScript" | "React">;
  // ────────────────────────────────────────────────────────────────

  // Category scoping (e.g. "only HTML quests count toward threshold")
  category?: "HTML" | "CSS" | "JavaScript" | "React";

  // Numeric threshold: level >= N, streak >= N, xp >= N, count >= N
  threshold?: number;

  // Difficulty scope for collection / speed achievements
  difficulty?: Difficulty;

  // For speed achievements: must finish within this % of estimated time
  // e.g. withinPercent: 50 means finish in ≤ half the estimated time
  withinPercent?: number;

  // For `all_bosses_defeated_under_level`: max allowed level at time
  // all bosses are cleared
  maxLevel?: number;

  // For `night_quests_completed`: quests completed between these hours (24h)
  nightHourStart?: number; // default 0  (midnight)
  nightHourEnd?: number;   // default 4  (4 AM)
}

// ── FIX #4 ──────────────────────────────────────────────────────────
export interface AchievementReward {
  // XP added to the user's XP total immediately on unlock
  xpBonus: number;

  // Achievement Points — a separate axis used for the Achievement
  // Leaderboard. Intentionally decoupled from XP so high-XP grinders
  // and completionist hunters can be ranked separately.
  // Scale: Common=10, Uncommon=20, Rare=40, Epic=80, Legendary=150, Mythic=300
  achievementPoints: number;

  // Cosmetic title shown on the user's profile card
  title?: string;

  // Badge icon key (Tabler outline icon name, e.g. "ti-crown")
  badgeIcon: string;

  // Optional cosmetic: profile border / card theme CSS class
  profileFlair?: string;
}
// ────────────────────────────────────────────────────────────────────

export interface Achievement {
  // ── FIX #3: zero-padded 3-digit IDs ─────────────────────────────
  id: string; // format: ach-{category}-{001} e.g. "ach-prog-001"
  // ─────────────────────────────────────────────────────────────────

  // Displayed title (always visible for non-secret achievements)
  title: string;

  // ── FIX #5 ──────────────────────────────────────────────────────
  // For secret achievements: what the UI shows BEFORE the user earns it.
  // If undefined on a secret achievement, UI should render "???" as title.
  hiddenTitle?: string;
  // ────────────────────────────────────────────────────────────────

  // Full description (shown after unlock; always shown for non-secrets)
  description: string;

  // Teaser shown INSTEAD of description while still locked (secret achivements)
  lockedDescription?: string;

  rarity: AchievementRarity;
  category: AchievementCategory;
  trigger: AchievementTrigger;
  reward: AchievementReward;

  // Hidden from the achievements gallery until earned
  isSecret?: boolean;

  // Can only be claimed by the first user to satisfy the condition
  isUnique?: boolean;

  // Ordering within category on the UI
  sortOrder: number;
}

export interface UserAchievement {
  achievementId: string;
  unlockedAt: Date;
  claimedBy?: string; // for isUnique achievements
}

// ─────────────────────────────────────────────
// RARITY CONFIG
// ─────────────────────────────────────────────

export const RARITY_CONFIG: Record<
  AchievementRarity,
  {
    color: string;
    glowClass: string;
    xpMultiplier: number;
    // FIX #4: canonical AP values per rarity
    achievementPoints: number;
    label: string;
  }
> = {
  Common:    { color: "#9CA3AF", glowClass: "glow-gray",   xpMultiplier: 1.0, achievementPoints: 10,  label: "Common"    },
  Uncommon:  { color: "#34D399", glowClass: "glow-green",  xpMultiplier: 1.2, achievementPoints: 20,  label: "Uncommon"  },
  Rare:      { color: "#60A5FA", glowClass: "glow-blue",   xpMultiplier: 1.5, achievementPoints: 40,  label: "Rare"      },
  Epic:      { color: "#A78BFA", glowClass: "glow-purple", xpMultiplier: 2.0, achievementPoints: 80,  label: "Epic"      },
  Legendary: { color: "#FBBF24", glowClass: "glow-amber",  xpMultiplier: 3.0, achievementPoints: 150, label: "Legendary" },
  Mythic:    { color: "#F87171", glowClass: "glow-red",    xpMultiplier: 5.0, achievementPoints: 300, label: "Mythic"    },
};

// ─────────────────────────────────────────────
// PROGRESSION ACHIEVEMENTS
// ─────────────────────────────────────────────

const progressionAchievements: Achievement[] = [
  {
    id: "ach-prog-001",
    title: "First Steps",
    description: "Complete your very first quest and step onto the path.",
    rarity: "Common",
    category: "Progression",
    trigger: { event: "quest_completed", threshold: 1 },
    reward: { xpBonus: 50, achievementPoints: 10, title: "Initiate", badgeIcon: "ti-sword" },
    sortOrder: 1,
  },
  {
    id: "ach-prog-002",
    title: "Finding My Footing",
    description: "Complete 5 quests across any category.",
    rarity: "Common",
    category: "Progression",
    trigger: { event: "quest_completed", threshold: 5 },
    reward: { xpBonus: 100, achievementPoints: 10, badgeIcon: "ti-boot" },
    sortOrder: 2,
  },
  {
    id: "ach-prog-003",
    title: "Ten Deep",
    description: "Complete 10 quests. The journey is just beginning.",
    rarity: "Uncommon",
    category: "Progression",
    trigger: { event: "quest_completed", threshold: 10 },
    reward: { xpBonus: 200, achievementPoints: 20, title: "Apprentice Coder", badgeIcon: "ti-flame" },
    sortOrder: 3,
  },
  {
    id: "ach-prog-004",
    title: "A Quarter Century",
    description: "Complete 25 quests. You are no longer a beginner.",
    rarity: "Rare",
    category: "Progression",
    trigger: { event: "quest_completed", threshold: 25 },
    reward: { xpBonus: 500, achievementPoints: 40, title: "Journeyman", badgeIcon: "ti-trophy" },
    sortOrder: 4,
  },
  {
    id: "ach-prog-005",
    title: "The Devoted",
    description: "Complete every quest in the Frontend learning path.",
    rarity: "Legendary",
    category: "Progression",
    trigger: { event: "all_quests_completed" },
    reward: {
      xpBonus: 5000,
      achievementPoints: 150,
      title: "Frontend Grandmaster",
      badgeIcon: "ti-crown",
      profileFlair: "golden-border",
    },
    sortOrder: 5,
  },
  {
    id: "ach-prog-006",
    title: "Level 5: Awakened",
    description: "Reach level 5. The real game starts here.",
    rarity: "Common",
    category: "Progression",
    trigger: { event: "level_reached", threshold: 5 },
    reward: { xpBonus: 150, achievementPoints: 10, badgeIcon: "ti-bolt" },
    sortOrder: 6,
  },
  {
    id: "ach-prog-007",
    title: "Level 10: Rising",
    description: "Reach level 10. You've proven you're serious.",
    rarity: "Uncommon",
    category: "Progression",
    trigger: { event: "level_reached", threshold: 10 },
    reward: { xpBonus: 300, achievementPoints: 20, title: "Rising Dev", badgeIcon: "ti-star" },
    sortOrder: 7,
  },
  {
    id: "ach-prog-008",
    title: "Level 25: Veteran",
    description: "Reach level 25. Fewer than 10% of users make it here.",
    rarity: "Epic",
    category: "Progression",
    trigger: { event: "level_reached", threshold: 25 },
    reward: { xpBonus: 1000, achievementPoints: 80, title: "Veteran Dev", badgeIcon: "ti-medal", profileFlair: "purple-aura" },
    sortOrder: 8,
  },
  {
    id: "ach-prog-009",
    title: "Level 50: Ascended",
    description: "Reach level 50. You have ascended beyond most learners.",
    rarity: "Legendary",
    category: "Progression",
    trigger: { event: "level_reached", threshold: 50 },
    reward: {
      xpBonus: 3000,
      achievementPoints: 150,
      title: "Ascended",
      badgeIcon: "ti-sparkles",
      profileFlair: "ascended-aura",
    },
    sortOrder: 9,
  },
  {
    id: "ach-prog-010",
    title: "XP Millionaire",
    description: "Accumulate 10,000 total XP across all activities.",
    rarity: "Epic",
    category: "Progression",
    trigger: { event: "xp_earned", threshold: 10000 },
    reward: { xpBonus: 1000, achievementPoints: 80, title: "XP Baron", badgeIcon: "ti-coin" },
    sortOrder: 10,
  },
];

// ─────────────────────────────────────────────
// MASTERY ACHIEVEMENTS  (category-specific)
// ─────────────────────────────────────────────

const masteryAchievements: Achievement[] = [
  // ── HTML ──────────────────────────────────────────────────────────
  {
    id: "ach-html-001",
    title: "Tag Apprentice",
    description: "Complete your first HTML quest: The First Page.",
    rarity: "Common",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["html-01"], category: "HTML" },
    reward: { xpBonus: 50, achievementPoints: 10, badgeIcon: "ti-code" },
    sortOrder: 1,
  },
  {
    // FIX #1: trigger changed to quest_completed_no_hints + requireNoHints: true
    id: "ach-html-002",
    title: "Form Forged",
    description: "Complete The Form Wizard quest without using a single AI hint.",
    rarity: "Uncommon",
    category: "Mastery",
    trigger: {
      event: "quest_completed_no_hints",
      questIds: ["html-04"],
      category: "HTML",
      requireNoHints: true,
    },
    reward: { xpBonus: 150, achievementPoints: 20, badgeIcon: "ti-forms" },
    sortOrder: 2,
  },
  {
    id: "ach-html-003",
    title: "Voice of the Web",
    description: "Complete the Accessibility Champion quest.",
    rarity: "Rare",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["html-07"], category: "HTML" },
    reward: { xpBonus: 300, achievementPoints: 40, title: "A11y Advocate", badgeIcon: "ti-accessible" },
    sortOrder: 3,
  },
  {
    id: "ach-html-004",
    title: "HTML Conqueror",
    description: "Complete all 9 HTML quests (excluding the boss).",
    rarity: "Rare",
    category: "Mastery",
    trigger: {
      event: "quest_completed",
      questIds: ["html-01","html-02","html-03","html-04","html-05","html-06","html-07","html-08","html-09"],
      category: "HTML",
    },
    reward: { xpBonus: 600, achievementPoints: 40, title: "HTML Sovereign", badgeIcon: "ti-brand-html5" },
    sortOrder: 4,
  },

  // ── CSS ───────────────────────────────────────────────────────────
  {
    id: "ach-css-001",
    title: "Painted Canvas",
    description: "Complete The Colorsmith quest.",
    rarity: "Common",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["css-01"], category: "CSS" },
    reward: { xpBonus: 75, achievementPoints: 10, badgeIcon: "ti-palette" },
    sortOrder: 5,
  },
  {
    id: "ach-css-002",
    title: "Grid Commander",
    description: "Complete the Grid Warlord quest.",
    rarity: "Uncommon",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["css-04"], category: "CSS" },
    reward: { xpBonus: 200, achievementPoints: 20, title: "Grid Commander", badgeIcon: "ti-layout-grid" },
    sortOrder: 6,
  },
  {
    id: "ach-css-003",
    title: "Motion Alchemist",
    description: "Complete The Animation Alchemist quest.",
    rarity: "Rare",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["css-06"], category: "CSS" },
    reward: { xpBonus: 350, achievementPoints: 40, title: "Animator", badgeIcon: "ti-wave-sine" },
    sortOrder: 7,
  },
  {
    id: "ach-css-004",
    title: "Scroll Sorcerer",
    description: "Complete The Scroll Enchanter quest using only CSS scroll-timeline.",
    rarity: "Epic",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["css-09"], category: "CSS" },
    reward: { xpBonus: 500, achievementPoints: 80, title: "Scroll Sorcerer", badgeIcon: "ti-arrow-autofit-down" },
    sortOrder: 8,
  },
  {
    id: "ach-css-005",
    title: "CSS Conqueror",
    description: "Complete all 9 CSS quests (excluding the boss).",
    rarity: "Rare",
    category: "Mastery",
    trigger: {
      event: "quest_completed",
      questIds: ["css-01","css-02","css-03","css-04","css-05","css-06","css-07","css-08","css-09"],
      category: "CSS",
    },
    reward: { xpBonus: 700, achievementPoints: 40, title: "CSS Sovereign", badgeIcon: "ti-brand-css3" },
    sortOrder: 9,
  },

  // ── JavaScript ────────────────────────────────────────────────────
  {
    id: "ach-js-001",
    title: "DOM Touched",
    description: "Complete The DOM Whisperer quest.",
    rarity: "Common",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["js-02"], category: "JavaScript" },
    reward: { xpBonus: 100, achievementPoints: 10, badgeIcon: "ti-cursor-text" },
    sortOrder: 10,
  },
  {
    id: "ach-js-002",
    title: "Async Awakened",
    description: "Complete the Async Awakening quest.",
    rarity: "Uncommon",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["js-04"], category: "JavaScript" },
    reward: { xpBonus: 250, achievementPoints: 20, title: "Async Mage", badgeIcon: "ti-clock-bolt" },
    sortOrder: 11,
  },
  {
    id: "ach-js-003",
    title: "Closure Keeper",
    description: "Complete the Closure Keep quest.",
    rarity: "Rare",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["js-05"], category: "JavaScript" },
    reward: { xpBonus: 300, achievementPoints: 40, badgeIcon: "ti-lock-code" },
    sortOrder: 12,
  },
  {
    id: "ach-js-004",
    title: "Speed Demon",
    description: "Complete The Performance Paladin quest.",
    rarity: "Epic",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["js-08"], category: "JavaScript" },
    reward: { xpBonus: 500, achievementPoints: 80, title: "Performance Paladin", badgeIcon: "ti-gauge" },
    sortOrder: 13,
  },
  {
    id: "ach-js-005",
    title: "JavaScript Conqueror",
    description: "Complete all 9 JavaScript quests (excluding the boss).",
    rarity: "Epic",
    category: "Mastery",
    trigger: {
      event: "quest_completed",
      questIds: ["js-01","js-02","js-03","js-04","js-05","js-06","js-07","js-08","js-09"],
      category: "JavaScript",
    },
    reward: { xpBonus: 800, achievementPoints: 80, title: "JS Sovereign", badgeIcon: "ti-brand-javascript" },
    sortOrder: 14,
  },

  // ── React ─────────────────────────────────────────────────────────
  {
    id: "ach-react-001",
    title: "Component Born",
    description: "Complete The First Component quest.",
    rarity: "Common",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["react-01"], category: "React" },
    reward: { xpBonus: 100, achievementPoints: 10, badgeIcon: "ti-brand-react" },
    sortOrder: 15,
  },
  {
    id: "ach-react-002",
    title: "Hook Whisperer",
    description: "Complete The Custom Hook Forge quest.",
    rarity: "Rare",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["react-04"], category: "React" },
    reward: { xpBonus: 350, achievementPoints: 40, title: "Hook Artisan", badgeIcon: "ti-hook" },
    sortOrder: 16,
  },
  {
    id: "ach-react-003",
    title: "Query Master",
    description: "Complete The Server Whisperer quest.",
    rarity: "Epic",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["react-08"], category: "React" },
    reward: { xpBonus: 600, achievementPoints: 80, title: "Query Lord", badgeIcon: "ti-database" },
    sortOrder: 17,
  },
  {
    id: "ach-react-004",
    title: "Test-Driven Warrior",
    description: "Complete The Testing Templar quest.",
    rarity: "Epic",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["react-09"], category: "React" },
    reward: { xpBonus: 600, achievementPoints: 80, title: "Testing Templar", badgeIcon: "ti-test-pipe" },
    sortOrder: 18,
  },
  {
    id: "ach-react-005",
    title: "React Conqueror",
    description: "Complete all 9 React quests (excluding the boss).",
    rarity: "Epic",
    category: "Mastery",
    trigger: {
      event: "quest_completed",
      questIds: ["react-01","react-02","react-03","react-04","react-05","react-06","react-07","react-08","react-09"],
      category: "React",
    },
    reward: { xpBonus: 1000, achievementPoints: 80, title: "React Sovereign", badgeIcon: "ti-atom" },
    sortOrder: 19,
  },

  // ── Cross-category ────────────────────────────────────────────────
  {
    // FIX #2: requiredCategories now explicitly lists all 4 — the evaluator
    // can verify each independently via completedQuestsByCategory.
    id: "ach-mastery-001",
    title: "The Polymath",
    description:
      "Complete all non-boss quests in every category: HTML, CSS, JavaScript, and React.",
    rarity: "Legendary",
    category: "Mastery",
    trigger: {
      event: "category_completed",
      requiredCategories: ["HTML", "CSS", "JavaScript", "React"],
    },
    reward: {
      xpBonus: 4000,
      achievementPoints: 150,
      title: "The Polymath",
      badgeIcon: "ti-infinity",
      profileFlair: "rainbow-border",
    },
    sortOrder: 20,
  },
];

// ─────────────────────────────────────────────
// BOSS ACHIEVEMENTS
// ─────────────────────────────────────────────

const bossAchievements: Achievement[] = [
  {
    id: "ach-boss-001",
    title: "Dungeon Cleared",
    description: "Defeat the HTML Boss Quest: The Full-Page Dungeon.",
    rarity: "Epic",
    category: "Boss",
    trigger: { event: "boss_quest_completed", questIds: ["html-boss"] },
    reward: { xpBonus: 750, achievementPoints: 80, title: "HTML Dungeon Lord", badgeIcon: "ti-shield-bolt" },
    sortOrder: 1,
  },
  {
    id: "ach-boss-002",
    title: "Grand Design Slayer",
    description: "Defeat the CSS Boss Quest: The Grand Design System.",
    rarity: "Epic",
    category: "Boss",
    trigger: { event: "boss_quest_completed", questIds: ["css-boss"] },
    reward: { xpBonus: 900, achievementPoints: 80, title: "Design System Architect", badgeIcon: "ti-layout-dashboard" },
    sortOrder: 2,
  },
  {
    id: "ach-boss-003",
    title: "Colossus Fallen",
    description: "Defeat the JavaScript Boss Quest: The Vanilla SPA Colossus.",
    rarity: "Epic",
    category: "Boss",
    trigger: { event: "boss_quest_completed", questIds: ["js-boss"] },
    reward: { xpBonus: 1200, achievementPoints: 80, title: "Vanilla Architect", badgeIcon: "ti-building-fortress" },
    sortOrder: 3,
  },
  {
    id: "ach-boss-004",
    title: "Citadel Stormed",
    description: "Defeat the React Boss Quest: The Full-Stack React Citadel.",
    rarity: "Legendary",
    category: "Boss",
    trigger: { event: "boss_quest_completed", questIds: ["react-boss"] },
    reward: {
      xpBonus: 1500,
      achievementPoints: 150,
      title: "Citadel Commander",
      badgeIcon: "ti-castle",
      profileFlair: "legendary-aura",
    },
    sortOrder: 4,
  },
  {
    id: "ach-boss-005",
    title: "Four Kingdoms Fallen",
    description: "Defeat all 4 boss quests across every category. A feat only legends achieve.",
    rarity: "Mythic",
    category: "Boss",
    trigger: {
      event: "all_bosses_defeated",
      questIds: ["html-boss", "css-boss", "js-boss", "react-boss"],
    },
    reward: {
      xpBonus: 10000,
      achievementPoints: 300,
      title: "Realm Conqueror",
      badgeIcon: "ti-crown",
      profileFlair: "mythic-crown",
    },
    sortOrder: 5,
  },
  {
    id: "ach-boss-006",
    title: "Unbroken Blade",
    description: "Defeat 3 boss quests consecutively without abandoning any active quest in between.",
    rarity: "Legendary",
    category: "Boss",
    trigger: { event: "consecutive_boss_victories", threshold: 3 },
    reward: {
      xpBonus: 3000,
      achievementPoints: 150,
      title: "Unbroken",
      badgeIcon: "ti-sword",
      profileFlair: "blade-aura",
    },
    sortOrder: 6,
  },
];

// ─────────────────────────────────────────────
// STREAK ACHIEVEMENTS
// ─────────────────────────────────────────────

const streakAchievements: Achievement[] = [
  {
    id: "ach-streak-001",
    title: "Three's a Habit",
    description: "Maintain a 3-day learning streak.",
    rarity: "Common",
    category: "Streak",
    trigger: { event: "streak_maintained", threshold: 3 },
    reward: { xpBonus: 75, achievementPoints: 10, badgeIcon: "ti-flame" },
    sortOrder: 1,
  },
  {
    id: "ach-streak-002",
    title: "Week Warrior",
    description: "Maintain a 7-day learning streak.",
    rarity: "Uncommon",
    category: "Streak",
    trigger: { event: "streak_maintained", threshold: 7 },
    reward: { xpBonus: 200, achievementPoints: 20, title: "Week Warrior", badgeIcon: "ti-calendar-week" },
    sortOrder: 2,
  },
  {
    id: "ach-streak-003",
    title: "Fortnight Forged",
    description: "Maintain a 14-day learning streak. Two straight weeks of discipline.",
    rarity: "Rare",
    category: "Streak",
    trigger: { event: "streak_maintained", threshold: 14 },
    reward: { xpBonus: 500, achievementPoints: 40, title: "Fortnight Dev", badgeIcon: "ti-calendar-stats" },
    sortOrder: 3,
  },
  {
    id: "ach-streak-004",
    title: "Iron Month",
    description: "30 days in a row. You've built a real habit.",
    rarity: "Epic",
    category: "Streak",
    trigger: { event: "streak_maintained", threshold: 30 },
    reward: { xpBonus: 1500, achievementPoints: 80, title: "Iron Dev", badgeIcon: "ti-shield", profileFlair: "iron-frame" },
    sortOrder: 4,
  },
  {
    id: "ach-streak-005",
    title: "The Centurion",
    description: "100 consecutive days of learning. A true centurion.",
    rarity: "Legendary",
    category: "Streak",
    trigger: { event: "streak_maintained", threshold: 100 },
    reward: {
      xpBonus: 5000,
      achievementPoints: 150,
      title: "The Centurion",
      badgeIcon: "ti-military-rank",
      profileFlair: "gold-frame",
    },
    sortOrder: 5,
  },
  {
    id: "ach-streak-006",
    title: "The Immortal",
    description: "365 consecutive days. One full year of never giving up.",
    rarity: "Mythic",
    category: "Streak",
    trigger: { event: "streak_maintained", threshold: 365 },
    reward: {
      xpBonus: 20000,
      achievementPoints: 300,
      title: "The Immortal",
      badgeIcon: "ti-infinity",
      profileFlair: "immortal-aura",
    },
    sortOrder: 6,
  },
];

// ─────────────────────────────────────────────
// SPEED ACHIEVEMENTS
// ─────────────────────────────────────────────

const speedAchievements: Achievement[] = [
  {
    id: "ach-speed-001",
    title: "Quick Draw",
    description: "Complete any quest in under 50% of its estimated time.",
    rarity: "Uncommon",
    category: "Speed",
    trigger: { event: "quest_completed_early", withinPercent: 50 },
    reward: { xpBonus: 150, achievementPoints: 20, badgeIcon: "ti-bolt" },
    sortOrder: 1,
  },
  {
    id: "ach-speed-002",
    title: "Blazing Keys",
    description: "Complete 5 different quests each in under 50% of their estimated time.",
    rarity: "Rare",
    category: "Speed",
    trigger: { event: "quest_completed_early", threshold: 5, withinPercent: 50 },
    reward: { xpBonus: 400, achievementPoints: 40, title: "Speed Runner", badgeIcon: "ti-run" },
    sortOrder: 2,
  },
  {
    id: "ach-speed-003",
    title: "The Flash Coder",
    description: "Complete any Boss quest in under 60% of its estimated time.",
    rarity: "Epic",
    category: "Speed",
    trigger: { event: "quest_completed_early", withinPercent: 60, difficulty: "Boss" },
    reward: {
      xpBonus: 1000,
      achievementPoints: 80,
      title: "Flash Coder",
      badgeIcon: "ti-bolt",
      profileFlair: "electric-aura",
    },
    sortOrder: 3,
  },
];

// ─────────────────────────────────────────────
// COLLECTION ACHIEVEMENTS
// ─────────────────────────────────────────────

const collectionAchievements: Achievement[] = [
  {
    id: "ach-col-001",
    title: "Novice No More",
    description: "Complete every Novice-difficulty quest across all categories.",
    rarity: "Uncommon",
    category: "Collection",
    trigger: { event: "difficulty_quests_completed", difficulty: "Novice" },
    reward: { xpBonus: 300, achievementPoints: 20, badgeIcon: "ti-star" },
    sortOrder: 1,
  },
  {
    id: "ach-col-002",
    title: "Apprentice Graduate",
    description: "Complete every Apprentice-difficulty quest.",
    rarity: "Rare",
    category: "Collection",
    trigger: { event: "difficulty_quests_completed", difficulty: "Apprentice" },
    reward: { xpBonus: 600, achievementPoints: 40, title: "Graduate", badgeIcon: "ti-school" },
    sortOrder: 2,
  },
  {
    id: "ach-col-003",
    title: "The Journeyman",
    description: "Complete every Journeyman-difficulty quest.",
    rarity: "Epic",
    category: "Collection",
    trigger: { event: "difficulty_quests_completed", difficulty: "Journeyman" },
    reward: { xpBonus: 1200, achievementPoints: 80, title: "Journeyman Dev", badgeIcon: "ti-road" },
    sortOrder: 3,
  },
  {
    id: "ach-col-004",
    title: "Expert Unlocked",
    description: "Complete every Expert-difficulty quest.",
    rarity: "Legendary",
    category: "Collection",
    trigger: { event: "difficulty_quests_completed", difficulty: "Expert" },
    reward: {
      xpBonus: 2500,
      achievementPoints: 150,
      title: "Expert Dev",
      badgeIcon: "ti-diamond",
      profileFlair: "diamond-frame",
    },
    sortOrder: 4,
  },
  {
    id: "ach-col-005",
    title: "Objective Obsessed",
    description: "Complete 100 individual quest objectives.",
    rarity: "Rare",
    category: "Collection",
    trigger: { event: "objective_completed", threshold: 100 },
    reward: { xpBonus: 500, achievementPoints: 40, badgeIcon: "ti-checkbox" },
    sortOrder: 5,
  },
  {
    id: "ach-col-006",
    title: "Zero Left Behind",
    description: "Complete every single objective across all 50 quests.",
    rarity: "Legendary",
    category: "Collection",
    trigger: { event: "objective_completed", threshold: 999 },
    reward: {
      xpBonus: 3000,
      achievementPoints: 150,
      title: "Completionist",
      badgeIcon: "ti-circle-check",
      profileFlair: "completionist-badge",
    },
    sortOrder: 6,
  },
];

// ─────────────────────────────────────────────
// SOCIAL ACHIEVEMENTS
// ─────────────────────────────────────────────

const socialAchievements: Achievement[] = [
  {
    id: "ach-social-001",
    title: "On the Board",
    description: "Appear on the weekly XP leaderboard for the first time.",
    rarity: "Common",
    category: "Social",
    trigger: { event: "leaderboard_ranked" },
    reward: { xpBonus: 100, achievementPoints: 10, badgeIcon: "ti-podium" },
    sortOrder: 1,
  },
  {
    id: "ach-social-002",
    title: "Top Ten",
    description: "Finish in the top 10 on the weekly XP leaderboard.",
    rarity: "Rare",
    category: "Social",
    trigger: { event: "leaderboard_ranked", threshold: 10 },
    reward: { xpBonus: 500, achievementPoints: 40, title: "Top 10", badgeIcon: "ti-podium-2" },
    sortOrder: 2,
  },
  {
    id: "ach-social-003",
    title: "The Champion",
    description: "Finish #1 on the weekly XP leaderboard.",
    rarity: "Legendary",
    category: "Social",
    trigger: { event: "leaderboard_ranked", threshold: 1 },
    reward: {
      xpBonus: 2000,
      achievementPoints: 150,
      title: "Weekly Champion",
      badgeIcon: "ti-trophy",
      profileFlair: "champion-crown",
    },
    sortOrder: 3,
  },
  {
    id: "ach-social-004",
    title: "Profile Forged",
    description: "Complete your learner profile: avatar, bio, and learning goal.",
    rarity: "Common",
    category: "Social",
    trigger: { event: "profile_completed" },
    reward: { xpBonus: 75, achievementPoints: 10, badgeIcon: "ti-user-check" },
    sortOrder: 4,
  },
];

// ─────────────────────────────────────────────
// SECRET ACHIEVEMENTS
// FIX #5: all secrets now have `hiddenTitle` — UI renders this
// (or "???" if absent) instead of `title` until the achievement
// is present in the user's earned list.
// ─────────────────────────────────────────────

const secretAchievements: Achievement[] = [
  {
    // FIX #1: was "quest_completed" — now "all_quests_completed_no_hints"
    // which the evaluator checks against snapshot.totalHintsUsed === 0
    id: "ach-secret-001",
    title: "The Purist",
    hiddenTitle: "???",
    description: "Complete every Frontend quest without ever using a single AI Mentor hint.",
    lockedDescription: "Something stirs in the shadows... complete your journey a certain way to reveal this.",
    rarity: "Mythic",
    category: "Secret",
    isSecret: true,
    trigger: {
      event: "all_quests_completed_no_hints",
      requireNoHints: true,
    },
    reward: {
      xpBonus: 15000,
      achievementPoints: 300,
      title: "The Purist",
      badgeIcon: "ti-eye-off",
      profileFlair: "shadow-aura",
    },
    sortOrder: 1,
  },
  {
    id: "ach-secret-002",
    title: "Ghost in the Machine",
    hiddenTitle: "???",
    description:
      "Complete the Vanilla SPA Colossus (JS boss) and the React Citadel (React boss) within the same 7-day window.",
    lockedDescription: "Two titans. One week. Will you dare?",
    rarity: "Mythic",
    category: "Secret",
    isSecret: true,
    trigger: {
      event: "consecutive_boss_victories",
      questIds: ["js-boss", "react-boss"],
      threshold: 7, // days window
    },
    reward: {
      xpBonus: 12000,
      achievementPoints: 300,
      title: "Ghost in the Machine",
      badgeIcon: "ti-ghost",
      profileFlair: "ghost-aura",
    },
    sortOrder: 2,
  },
  {
    // FIX: now uses its own event "all_bosses_defeated_under_level"
    // with maxLevel: 20 so the evaluator can check snapshot.level <= 20
    // at the moment the last boss is cleared.
    id: "ach-secret-003",
    title: "The Architect",
    hiddenTitle: "???",
    description: "Defeat all 4 boss quests while still below level 20.",
    lockedDescription: "Some paths are carved before others even see them.",
    rarity: "Mythic",
    category: "Secret",
    isSecret: true,
    trigger: {
      event: "all_bosses_defeated_under_level",
      questIds: ["html-boss", "css-boss", "js-boss", "react-boss"],
      maxLevel: 20,
    },
    reward: {
      xpBonus: 8000,
      achievementPoints: 300,
      title: "The Architect",
      badgeIcon: "ti-building",
      profileFlair: "architect-frame",
    },
    sortOrder: 3,
  },
  {
    id: "ach-secret-004",
    title: "The First",
    hiddenTitle: "???",
    description: "Be the very first person on the platform to complete the Frontend learning path.",
    lockedDescription: "History remembers the first. Will it remember you?",
    rarity: "Mythic",
    category: "Secret",
    isSecret: true,
    isUnique: true,
    trigger: { event: "all_quests_completed" },
    reward: {
      xpBonus: 25000,
      achievementPoints: 300,
      title: "The First",
      badgeIcon: "ti-number-1",
      profileFlair: "hall-of-fame",
    },
    sortOrder: 4,
  },
  {
    // FIX: now uses "night_quests_completed" with explicit hour window
    // so the evaluator checks quest completedAt hour in snapshot.
    id: "ach-secret-005",
    title: "Night Owl",
    hiddenTitle: "???",
    description: "Complete 10 quests between midnight and 4 AM local time.",
    lockedDescription: "The night hides many secrets.",
    rarity: "Rare",
    category: "Secret",
    isSecret: true,
    trigger: {
      event: "night_quests_completed",
      threshold: 10,
      nightHourStart: 0,
      nightHourEnd: 4,
    },
    reward: {
      xpBonus: 500,
      achievementPoints: 40,
      title: "Night Owl",
      badgeIcon: "ti-moon",
      profileFlair: "night-glow",
    },
    sortOrder: 5,
  },
];

// ─────────────────────────────────────────────
// MASTER ACHIEVEMENT REGISTRY
// ─────────────────────────────────────────────

// Fixed first-slice milestones: new quests can be added later without revoking earned badges.
const trackAchievements: Achievement[] = [
  {
    id: "ach-c-001",
    title: "C Forge Apprentice",
    description: "Complete all five C programming code-tracing quests.",
    rarity: "Rare",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["c-01", "c-02", "c-03", "c-04", "c-05"] },
    reward: { xpBonus: 100, achievementPoints: 40, badgeIcon: "ti-code" },
    sortOrder: 21,
  },
  {
    id: "ach-cpp-001",
    title: "C++ Forge Apprentice",
    description: "Complete all five C++ programming code-tracing quests.",
    rarity: "Rare",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["cpp-01", "cpp-02", "cpp-03", "cpp-04", "cpp-05"] },
    reward: { xpBonus: 100, achievementPoints: 40, badgeIcon: "ti-code" },
    sortOrder: 22,
  },
  {
    id: "ach-apt-001",
    title: "Interview Strategist",
    description: "Complete the five aptitude foundation quests, including the Interview Trial.",
    rarity: "Rare",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["apt-01", "apt-02", "apt-03", "apt-04", "apt-05"] },
    reward: { xpBonus: 75, achievementPoints: 40, badgeIcon: "ti-trophy" },
    sortOrder: 23,
  },
  {
    id: "ach-apt-002",
    title: "Placement Champion",
    description: "Complete all eight aptitude quests, including the Placement Gauntlet.",
    rarity: "Epic",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["apt-01", "apt-02", "apt-03", "apt-04", "apt-05", "apt-06", "apt-07", "apt-08"] },
    reward: { xpBonus: 125, achievementPoints: 80, badgeIcon: "ti-trophy" },
    sortOrder: 24,
  },
  {
    id: "ach-apt-003",
    title: "Numbercraft Adept",
    description: "Complete the five novice numerical foundations.",
    rarity: "Rare",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["apt-01", "apt-09", "apt-10", "apt-11", "apt-12"] },
    reward: { xpBonus: 70, achievementPoints: 40, badgeIcon: "ti-trophy" },
    sortOrder: 25,
  },
  {
    id: "ach-apt-004",
    title: "Placement Specialist",
    description: "Clear all foundational and apprentice divisions.",
    rarity: "Epic",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["apt-01", "apt-09", "apt-10", "apt-11", "apt-12", "apt-02", "apt-13", "apt-14", "apt-15", "apt-03", "apt-04", "apt-22"] },
    reward: { xpBonus: 120, achievementPoints: 70, badgeIcon: "ti-trophy" },
    sortOrder: 26,
  },
  {
    id: "ach-apt-005",
    title: "Applied Reasoning Master",
    description: "Complete every Journeyman aptitude division.",
    rarity: "Epic",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["apt-06", "apt-16", "apt-17", "apt-18", "apt-19", "apt-20", "apt-21", "apt-07", "apt-23", "apt-24"] },
    reward: { xpBonus: 125, achievementPoints: 80, badgeIcon: "ti-trophy" },
    sortOrder: 27,
  },
  {
    id: "ach-apt-006",
    title: "Aptitude Grandmaster",
    description: "Complete every aptitude division in the expanded 24-quest curriculum, including both trials.",
    rarity: "Legendary",
    category: "Mastery",
    trigger: { event: "quest_completed", questIds: ["apt-01", "apt-02", "apt-03", "apt-04", "apt-05", "apt-06", "apt-07", "apt-08", "apt-09", "apt-10", "apt-11", "apt-12", "apt-13", "apt-14", "apt-15", "apt-16", "apt-17", "apt-18", "apt-19", "apt-20", "apt-21", "apt-22", "apt-23", "apt-24"] },
    reward: { xpBonus: 250, achievementPoints: 150, badgeIcon: "ti-trophy" },
    sortOrder: 28,
  },

];

export const achievements: Achievement[] = [
  ...progressionAchievements,
  ...masteryAchievements,
  ...trackAchievements,
  ...bossAchievements,
  ...streakAchievements,
  ...speedAchievements,
  ...collectionAchievements,
  ...socialAchievements,
  ...secretAchievements,
];

// ─────────────────────────────────────────────
// SNAPSHOT TYPE
// ─────────────────────────────────────────────

export interface QuestCompletionRecord {
  questId: string;
  completedAt: Date;
  // Minutes actually taken (tracked from quest start to submit)
  minutesTaken: number;
  // How many hints the user requested during this specific quest attempt
  hintsUsed: number;
}

export interface UserProgressSnapshot {
  completedQuests: QuestCompletionRecord[];
  completedObjectiveIds: string[];
  level: number;
  totalXp: number;
  streakDays: number;
  leaderboardRank?: number;
  profileCompleted: boolean;
  // Total hints ever used across all quests (for The Purist check)
  totalHintsUsed: number;
}

// ─────────────────────────────────────────────
// EVALUATOR
// ─────────────────────────────────────────────

/**
 * Returns every achievement the user has newly earned but not yet been
 * awarded, based on a full UserProgressSnapshot.
 *
 * Call this server-side after any state-changing event (quest complete,
 * level up, streak tick, leaderboard snapshot, etc.).
 */
export const evaluateAchievements = (
  earnedAchievementIds: string[],
  snap: UserProgressSnapshot
): Achievement[] => {
  const earned = new Set(earnedAchievementIds);
  const newly: Achievement[] = [];

  // ── derived helpers ───────────────────────────────────────────────

  const completedQuestIds = snap.completedQuests.map((r) => r.questId);
  const frontendIds = learningPath.flatMap(section => section.quests.map(quest => quest.id));
  const allFrontendComplete = frontendIds.length > 0 && frontendIds.every(id => completedQuestIds.includes(id));
  const allFrontendNoHints = allFrontendComplete && frontendIds.every(id => {
    const record = snap.completedQuests.find((r) => r.questId === id);
    return record?.hintsUsed === 0;
  });

  /** All quests cleared in a category (excludes boss) */
  const completedInCategory = (cat: string, excludeBoss = true) =>
    snap.completedQuests.filter((r) => {
      const prefix = cat === "JavaScript" ? "js" : cat.toLowerCase();
      return (
        r.questId.startsWith(prefix + "-") &&
        (!excludeBoss || !r.questId.endsWith("-boss"))
      );
    });

  const NON_BOSS_COUNTS: Record<string, number> = {
    HTML: 9, CSS: 9, JavaScript: 9, React: 9,
  };

  const isCategoryComplete = (cat: string) =>
    completedInCategory(cat).length >= NON_BOSS_COUNTS[cat];

  const bossIds = ["html-boss", "css-boss", "js-boss", "react-boss"];

  /** Quest records completed between midnight–4 AM (local) */
  const nightQuestRecords = snap.completedQuests.filter((r) => {
    const h = r.completedAt.getHours();
    return h >= 0 && h < 4;
  });

  /** Check speed: quest finished within withinPercent of estimated minutes */
  // Estimated minutes by quest ID — derived from learningPath estimatedTime strings.
  // In production, join against the quests table instead of hard-coding.
  const ESTIMATED_MINUTES: Record<string, number> = {
    "html-01": 30,  "html-02": 45,  "html-03": 60,  "html-04": 90,
    "html-05": 120, "html-06": 120, "html-07": 180, "html-08": 150,
    "html-09": 180, "html-boss": 360,
    "css-01": 60,   "css-02": 45,   "css-03": 90,   "css-04": 150,
    "css-05": 120,  "css-06": 180,  "css-07": 180,  "css-08": 240,
    "css-09": 240,  "css-boss": 480,
    "js-01": 30,    "js-02": 90,    "js-03": 120,   "js-04": 150,
    "js-05": 180,   "js-06": 150,   "js-07": 180,   "js-08": 240,
    "js-09": 270,   "js-boss": 600,
    "react-01": 60, "react-02": 90, "react-03": 120, "react-04": 180,
    "react-05": 150,"react-06": 180,"react-07": 180, "react-08": 270,
    "react-09": 300,"react-boss": 960,
  };

  const speedRecords = (pct: number, diff?: string) =>
    snap.completedQuests.filter((r) => {
      const est = ESTIMATED_MINUTES[r.questId];
      if (!est) return false;
      if (diff === "Boss" && !r.questId.endsWith("-boss")) return false;
      return r.minutesTaken <= est * (pct / 100);
    });

  // ── evaluation loop ───────────────────────────────────────────────

  for (const ach of achievements) {
    if (earned.has(ach.id) || ach.isUnique) continue; // Unique awards require global verification.

    const { trigger } = ach;
    let unlocked = false;

    switch (trigger.event) {

      case "first_login":
        unlocked = true;
        break;

      case "profile_completed":
        unlocked = snap.profileCompleted;
        break;

      // ── quest_completed (count or specific IDs) ──────────────────
      case "quest_completed": {
        if (trigger.questIds?.length) {
          unlocked = trigger.questIds.every((id) => completedQuestIds.includes(id));
        } else if (trigger.threshold) {
          const count = trigger.category
            ? completedInCategory(trigger.category).length
            : snap.completedQuests.length;
          unlocked = count >= trigger.threshold;
        }
        break;
      }

      // ── FIX #1: hint-free quest completion ──────────────────────
      case "quest_completed_no_hints": {
        if (trigger.questIds?.length && trigger.requireNoHints) {
          unlocked = trigger.questIds.every((id) => {
            const record = snap.completedQuests.find((r) => r.questId === id);
            return record !== undefined && record.hintsUsed === 0;
          });
        }
        break;
      }

      case "boss_quest_completed": {
        if (trigger.questIds) {
          unlocked = trigger.questIds.every((id) => completedQuestIds.includes(id));
        }
        break;
      }

      // ── FIX #2: category_completed with requiredCategories ───────
      case "category_completed": {
        if (trigger.requiredCategories?.length) {
          unlocked = trigger.requiredCategories.every(isCategoryComplete);
        } else {
          // No list specified → any single category being complete counts
          unlocked = ["HTML", "CSS", "JavaScript", "React"].some(isCategoryComplete);
        }
        break;
      }

      case "all_quests_completed":
        unlocked = allFrontendComplete;
        break;

      // ── FIX #1: full-path no-hints ───────────────────────────────
      case "all_quests_completed_no_hints":
        unlocked =
          allFrontendNoHints && snap.totalHintsUsed === 0;
        break;

      case "all_bosses_defeated":
        unlocked = bossIds.every((id) => completedQuestIds.includes(id));
        break;

      // ── FIX secret-003: level-gated boss clear ───────────────────
      case "all_bosses_defeated_under_level": {
        const allBossesCleared = (trigger.questIds ?? bossIds).every((id) =>
          completedQuestIds.includes(id)
        );
        const underLevel =
          trigger.maxLevel !== undefined && snap.level <= trigger.maxLevel;
        unlocked = allBossesCleared && underLevel;
        break;
      }

      case "difficulty_quests_completed": {
        if (trigger.difficulty) {
          // In production, look up which quest IDs have this difficulty
          // from the quests table. Here we rely on the known counts.
          const DIFFICULTY_COUNTS: Record<string, number> = {
            Novice: 8, Apprentice: 10, Journeyman: 12, Expert: 6, Boss: 4,
          };
          const required = DIFFICULTY_COUNTS[trigger.difficulty] ?? 0;
          // We can't filter by difficulty from the snapshot alone —
          // this evaluator should receive pre-filtered IDs in production.
          // For now, flag as needing a server-side join (always false client-side).
          unlocked = required > 0 && false; // TODO: inject difficultyQuestIds into snapshot
        }
        break;
      }

      case "level_reached":
        unlocked = trigger.threshold !== undefined && snap.level >= trigger.threshold;
        break;

      case "xp_earned":
        unlocked = trigger.threshold !== undefined && snap.totalXp >= trigger.threshold;
        break;

      case "streak_maintained":
        unlocked = trigger.threshold !== undefined && snap.streakDays >= trigger.threshold;
        break;

      case "objective_completed": {
        const count = snap.completedObjectiveIds.length;
        // threshold 999 = "all objectives" sentinel
        if (trigger.threshold === 999) {
          unlocked = count >= 166; // 50 quests × avg ~3.3 objectives
        } else {
          unlocked = trigger.threshold !== undefined && count >= trigger.threshold;
        }
        break;
      }

      case "leaderboard_ranked":
        if (snap.leaderboardRank !== undefined) {
          unlocked = trigger.threshold
            ? snap.leaderboardRank <= trigger.threshold
            : snap.leaderboardRank > 0;
        }
        break;

      case "hint_never_used":
        unlocked = allFrontendNoHints && snap.totalHintsUsed === 0;
        break;

      // ── Speed ────────────────────────────────────────────────────
      case "quest_completed_early": {
        const pct = trigger.withinPercent ?? 50;
        const fast = speedRecords(pct, trigger.difficulty);
        unlocked = trigger.threshold
          ? fast.length >= trigger.threshold
          : fast.length >= 1;
        break;
      }

      case "consecutive_boss_victories": {
        // "Ghost in the Machine": two specific bosses within threshold days
        if (trigger.questIds?.length === 2 && trigger.threshold) {
          const [a, b] = trigger.questIds.map((id) =>
            snap.completedQuests.find((r) => r.questId === id)
          );
          if (a && b) {
            const diffDays =
              Math.abs(a.completedAt.getTime() - b.completedAt.getTime()) /
              (1000 * 60 * 60 * 24);
            unlocked = diffDays <= trigger.threshold;
          }
        } else if (trigger.threshold) {
          // Generic: N boss quests cleared without abandonment — requires
          // a server-side "consecutive boss victories" counter.
          // Approximation: check if N+ bosses are cleared.
          const clearedBosses = bossIds.filter((id) =>
            completedQuestIds.includes(id)
          ).length;
          unlocked = clearedBosses >= trigger.threshold;
        }
        break;
      }

      // ── FIX secret-005: night quests ────────────────────────────
      case "night_quests_completed": {
        const start = trigger.nightHourStart ?? 0;
        const end   = trigger.nightHourEnd   ?? 4;
        const count = snap.completedQuests.filter((r) => {
          const h = r.completedAt.getHours();
          return h >= start && h < end;
        }).length;
        unlocked = trigger.threshold !== undefined && count >= trigger.threshold;
        break;
      }

      default:
        break;
    }

    if (unlocked) newly.push(ach);
  }

  return newly;
};

// ─────────────────────────────────────────────
// UI DISPLAY HELPER
// FIX #5: returns the correct title/description to show based on
// whether the achievement is earned yet.
// ─────────────────────────────────────────────

export interface AchievementDisplayData {
  id: string;
  displayTitle: string;
  displayDescription: string;
  rarity: AchievementRarity;
  category: AchievementCategory;
  badgeIcon: string;
  isSecret: boolean;
  isEarned: boolean;
  reward: AchievementReward;
}

export const getDisplayData = (
  ach: Achievement,
  earnedIds: Set<string>
): AchievementDisplayData => {
  const isEarned = earnedIds.has(ach.id);

  return {
    id: ach.id,
    // FIX #5: show hiddenTitle (or "???") for unearned secrets
    displayTitle:
      ach.isSecret && !isEarned
        ? (ach.hiddenTitle ?? "???")
        : ach.title,
    displayDescription:
      ach.isSecret && !isEarned && ach.lockedDescription
        ? ach.lockedDescription
        : ach.description,
    rarity: ach.rarity,
    category: ach.category,
    badgeIcon: ach.isSecret && !isEarned ? "ti-help" : ach.reward.badgeIcon,
    isSecret: ach.isSecret ?? false,
    isEarned,
    reward: ach.reward,
  };
};

// ─────────────────────────────────────────────
// UTILITY HELPERS
// ─────────────────────────────────────────────

export const achievementsByCategory = achievements.reduce<
  Record<AchievementCategory, Achievement[]>
>((acc, ach) => {
  if (!acc[ach.category]) acc[ach.category] = [];
  acc[ach.category].push(ach);
  return acc;
}, {} as Record<AchievementCategory, Achievement[]>);

export const achievementsByRarity = achievements.reduce<
  Record<AchievementRarity, Achievement[]>
>((acc, ach) => {
  if (!acc[ach.rarity]) acc[ach.rarity] = [];
  acc[ach.rarity].push(ach);
  return acc;
}, {} as Record<AchievementRarity, Achievement[]>);

export const getAchievementById = (id: string): Achievement | undefined =>
  achievements.find((a) => a.id === id);

export const getAchievementsForQuest = (questId: string): Achievement[] =>
  achievements.filter(
    (a) =>
      a.trigger.questIds?.includes(questId) &&
      ["quest_completed", "quest_completed_no_hints", "boss_quest_completed"].includes(
        a.trigger.event
      )
  );

export const publicAchievements  = achievements.filter((a) => !a.isSecret);
export const secretAchievementsList = achievements.filter((a) => a.isSecret);
export const flairAchievements   = achievements.filter((a) => !!a.reward.profileFlair);
export const titleAchievements   = achievements.filter((a) => !!a.reward.title);

export const totalAchievements   = achievements.length;
export const totalAchievementXP  = achievements.reduce((s, a) => s + a.reward.xpBonus, 0);
export const totalAchievementAP  = achievements.reduce((s, a) => s + a.reward.achievementPoints, 0);

export default achievements;
