import {
  checkAchievementUnlocks,
  getAchievementProgress,
  UserStats
} from "./achievementEngine";
import { achievements } from "../data/achievements";

declare let process: any;


// ─────────────────────────────────────────────────────────────────────
// ASSERTION UTILITIES
// ─────────────────────────────────────────────────────────────────────

let testsFailed = 0;
let testsPassed = 0;

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`\x1b[31m[FAIL]\x1b[0m ${message}`);
    testsFailed++;
  } else {
    console.log(`\x1b[32m[PASS]\x1b[0m ${message}`);
    testsPassed++;
  }
}

// Helper to get a blank mock UserStats
function createMockUserStats(overrides: Partial<UserStats> = {}): UserStats {
  return {
    level: 1,
    xp: 0,
    completedQuests: [],
    completedBossQuests: [],
    currentStreak: 0,
    longestStreak: 0,
    unlockedAchievements: [],
    usedHints: {},
    completedCategories: [],
    ...overrides
  };
}

// ─────────────────────────────────────────────────────────────────────
// TEST SUITE
// ─────────────────────────────────────────────────────────────────────

function runTests() {
  console.log("\n\x1b[36m=== STARTING ACHIEVEMENT ENGINE UNIT TESTS ===\x1b[0m\n");

  // ───────────────────────────────────────────────────────────────────
  // TEST CASE 1: Level Reached
  // ───────────────────────────────────────────────────────────────────
  console.log("--- Test Case 1: Level Reached ---");
  const statsLevel10 = createMockUserStats({ level: 10 });
  const unlocksLevel10 = checkAchievementUnlocks(statsLevel10);
  
  const unlockedIds10 = unlocksLevel10.map(r => r.achievement.id);
  assert(unlockedIds10.includes("ach-prog-006"), "Should unlock Level 5: Awakened (ach-prog-006)");
  assert(unlockedIds10.includes("ach-prog-007"), "Should unlock Level 10: Rising (ach-prog-007)");
  assert(!unlockedIds10.includes("ach-prog-008"), "Should NOT unlock Level 25: Veteran (ach-prog-008)");
  assert(!unlockedIds10.includes("ach-prog-009"), "Should NOT unlock Level 50: Ascended (ach-prog-009)");

  // ───────────────────────────────────────────────────────────────────
  // TEST CASE 2: Quest Completed Threshold
  // ───────────────────────────────────────────────────────────────────
  console.log("\n--- Test Case 2: Quest Completed Threshold ---");
  const stats5Quests = createMockUserStats({
    completedQuests: ["quest-1", "quest-2", "quest-3", "quest-4", "quest-5"]
  });
  const unlocks5Quests = checkAchievementUnlocks(stats5Quests);
  
  const unlockedIds5Quests = unlocks5Quests.map(r => r.achievement.id);
  assert(unlockedIds5Quests.includes("ach-prog-001"), "Should unlock First Steps (ach-prog-001)");
  assert(unlockedIds5Quests.includes("ach-prog-002"), "Should unlock Finding My Footing (ach-prog-002)");
  assert(!unlockedIds5Quests.includes("ach-prog-003"), "Should NOT unlock Ten Deep (ach-prog-003)");

  // ───────────────────────────────────────────────────────────────────
  // TEST CASE 3: Boss Completed
  // ───────────────────────────────────────────────────────────────────
  console.log("\n--- Test Case 3: Boss Completed ---");
  const statsBossHtml = createMockUserStats({
    completedBossQuests: ["html-boss"]
  });
  const unlocksBossHtml = checkAchievementUnlocks(statsBossHtml);
  
  const unlockedIdsBossHtml = unlocksBossHtml.map(r => r.achievement.id);
  assert(unlockedIdsBossHtml.includes("ach-boss-001"), "Should unlock Dungeon Cleared (ach-boss-001)");
  assert(!unlockedIdsBossHtml.includes("ach-boss-002"), "Should NOT unlock Grand Design Slayer (ach-boss-002)");

  // ───────────────────────────────────────────────────────────────────
  // TEST CASE 4: Hint Gate (Quest completed without hints)
  // ───────────────────────────────────────────────────────────────────
  console.log("\n--- Test Case 4: Hint Gate ---");
  
  // Case A: Form Wizard completed but hints were used
  const statsFormWizardWithHints = createMockUserStats({
    completedQuests: ["html-04"],
    usedHints: { "html-04": true }
  });
  const unlocksFormWizardWithHints = checkAchievementUnlocks(statsFormWizardWithHints);
  const unlockedIdsFormWizardWithHints = unlocksFormWizardWithHints.map(r => r.achievement.id);
  assert(!unlockedIdsFormWizardWithHints.includes("ach-html-002"), "Should NOT unlock Form Forged (ach-html-002) if hints were used");

  // Case B: Form Wizard completed and NO hints were used
  const statsFormWizardNoHints = createMockUserStats({
    completedQuests: ["html-04"],
    usedHints: { "html-04": false }
  });
  const unlocksFormWizardNoHints = checkAchievementUnlocks(statsFormWizardNoHints);
  const unlockedIdsFormWizardNoHints = unlocksFormWizardNoHints.map(r => r.achievement.id);
  assert(unlockedIdsFormWizardNoHints.includes("ach-html-002"), "Should unlock Form Forged (ach-html-002) if no hints were used");

  // ───────────────────────────────────────────────────────────────────
  // TEST CASE 5: Skipping Already Unlocked Achievements
  // ───────────────────────────────────────────────────────────────────
  console.log("\n--- Test Case 5: Skipping Already Unlocked ---");
  const statsAlreadyUnlocked = createMockUserStats({
    completedBossQuests: ["html-boss"],
    unlockedAchievements: ["ach-boss-001"]
  });
  const unlocksAlreadyUnlocked = checkAchievementUnlocks(statsAlreadyUnlocked);
  assert(unlocksAlreadyUnlocked.length === 0, "Should return 0 new unlocks for already unlocked achievements");

  // ───────────────────────────────────────────────────────────────────
  // TEST CASE 6: Achievement Progress Calculations
  // ───────────────────────────────────────────────────────────────────
  console.log("\n--- Test Case 6: Achievement Progress ---");
  
  // Test level progress
  const levelAch = achievements.find(a => a.id === "ach-prog-007")!; // Level 10
  const progressLevel = getAchievementProgress(levelAch, createMockUserStats({ level: 4 }));
  assert(progressLevel.current === 4 && progressLevel.target === 10, "Level 4 user should show 4/10 progress on Level 10 achievement");

  // Test quest complete count progress
  const questsAch = achievements.find(a => a.id === "ach-prog-003")!; // 10 Quests
  const progressQuests = getAchievementProgress(questsAch, createMockUserStats({
    completedQuests: ["q1", "q2", "q3"]
  }));
  assert(progressQuests.current === 3 && progressQuests.target === 10, "3 completed quests should show 3/10 progress on 10 quests achievement");

  // Test specific quest completion progress
  const formForgedAch = achievements.find(a => a.id === "ach-html-002")!; // Form Forged (html-04, no hints)
  const progressFormNoCompleted = getAchievementProgress(formForgedAch, createMockUserStats());
  assert(progressFormNoCompleted.current === 0 && progressFormNoCompleted.target === 1, "Uncompleted quest should show 0/1 progress");

  const progressFormCompletedWithHints = getAchievementProgress(formForgedAch, createMockUserStats({
    completedQuests: ["html-04"],
    usedHints: { "html-04": true }
  }));
  assert(progressFormCompletedWithHints.current === 0 && progressFormCompletedWithHints.target === 1, "Completed with hints should show 0/1 progress");

  const progressFormCompletedNoHints = getAchievementProgress(formForgedAch, createMockUserStats({
    completedQuests: ["html-04"],
    usedHints: { "html-04": false }
  }));
  assert(progressFormCompletedNoHints.current === 1 && progressFormCompletedNoHints.target === 1, "Completed without hints should show 1/1 progress");

  // ───────────────────────────────────────────────────────────────────
  // SUMMARY
  // ───────────────────────────────────────────────────────────────────
  console.log("\n\x1b[36m=== UNIT TEST SUMMARY ===\x1b[0m");
  console.log(`Passed: ${testsPassed}`);
  console.log(`Failed: ${testsFailed}`);

  if (testsFailed > 0) {
    process.exit(1);
  } else {
    console.log("\x1b[32;1mAll achievement engine tests passed successfully!\x1b[0m\n");
    process.exit(0);
  }
}

runTests();
