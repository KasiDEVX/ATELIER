import { motion } from 'framer-motion'
import { UserProgress } from '../data/userProgress'
import { achievements, getDisplayData } from '../data/achievements'
import { AchievementCard } from '../components/AchievementCard'
import { Crystal3D } from '../components/Crystal3D'
import {
  checkAchievementUnlocks,
  getAchievementProgress,
  questCategoryMap,
  UserStats
} from '../lib/achievementEngine'

const lift = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
}

function getIconName(category: string): 'ShieldCheck' | 'Diamond' | 'Flame' | 'Lock' {
  if (category === 'Boss') return 'ShieldCheck';
  if (category === 'Streak') return 'Flame';
  return 'Diamond';
}

interface AchievementsProps {
  userProgress?: UserProgress
}

export function Achievements({ userProgress }: AchievementsProps) {
  // Safe fallback to default if userProgress is undefined (e.g. initial render or preview)
  const activeProgress: UserProgress = userProgress || {
    profileCompleted: false,
    displayName: "",
    playerTag: "",
    avatarId: "the-architect",
    chosenPath: "Frontend Development",
    level: 1,
    xp: 0,
    activeQuest: "",
    completedQuests: [],
    unlockedQuestlines: [],
    completedBossQuests: [],
    unlockedAchievements: [],
    submissions: {},
    stats: { questsCompleted: 0, bossesCompleted: 0 }
  };

  // Build completedCategories dynamically using safe map
  const completedCategories: string[] = [];
  const NON_BOSS_COUNTS: Record<string, number> = {
    HTML: 9, CSS: 9, JavaScript: 9, React: 9
  };
  for (const cat of ['HTML', 'CSS', 'JavaScript', 'React']) {
    const completedCount = activeProgress.completedQuests.filter(
      (id) => questCategoryMap.get(id) === cat
    ).length;
    if (completedCount >= NON_BOSS_COUNTS[cat]) {
      completedCategories.push(cat);
    }
  }

  // Populate usedHints as false by default for completed quests
  const usedHints: Record<string, boolean> = {};
  for (const qId of activeProgress.completedQuests) {
    usedHints[qId] = false;
  }

  // Build user stats
  const userStats: UserStats = {
    level: activeProgress.level,
    xp: activeProgress.xp,
    completedQuests: activeProgress.completedQuests,
    completedBossQuests: activeProgress.completedBossQuests,
    currentStreak: 12, // default streak matching main dashboard hook
    longestStreak: 12,
    unlockedAchievements: activeProgress.unlockedAchievements || [],
    usedHints,
    completedCategories,
  };

  // Calculate unlocked achievements
  const unlockedResults = checkAchievementUnlocks(userStats);
  const unlockedIds = new Set([
    ...(activeProgress.unlockedAchievements || []),
    ...unlockedResults.map((r) => r.achievement.id)
  ]);

  // Map achievements with unlock states and progress bounds
  const mappedAchievements = achievements.map((ach) => {
    const isUnlocked = unlockedIds.has(ach.id);
    const display = getDisplayData(ach, unlockedIds);
    const progress = getAchievementProgress(ach, userStats);
    return {
      id: ach.id,
      title: display.displayTitle,
      detail: display.displayDescription,
      rarity: ach.rarity,
      category: ach.category,
      isLocked: !isUnlocked,
      progress
    };
  });

  const unlockedList = mappedAchievements.filter((a) => !a.isLocked);
  const lockedList = mappedAchievements.filter((a) => a.isLocked);

  return (
    <motion.div initial="hidden" animate="show" className="space-y-8 pb-12">
      {/* Header */}
      <motion.div variants={lift} className="surface-2 gold-edge rounded-2xl p-6 sm:p-10 relative overflow-hidden">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <span className="kicker">Accomplishments</span>
            <h1 className="type-hero display leading-[1.04] text-[var(--color-ink)] mt-2">
              Recent <span className="display-accent">Achievements</span>
            </h1>
            <p className="mt-4 max-w-[56ch] text-[15px] leading-[1.7] text-[var(--color-ink-2)] font-light">
              Your earned achievements represent concrete evidence of interface and accessibility mastery.
            </p>
          </div>
          <div className="shrink-0 hidden md:block">
            <Crystal3D size={110} />
          </div>
        </div>
      </motion.div>

      {/* Unlocked Achievements Section */}
      <div className="space-y-4">
        <h2 className="mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink-3)] font-semibold flex items-center gap-2">
          <span>Unlocked</span>
          <span className="px-2 py-0.5 rounded-full bg-[var(--color-accent-08)] text-[var(--color-accent)] font-medium">
            {unlockedList.length} / {achievements.length}
          </span>
        </h2>
        {unlockedList.length === 0 ? (
          <p className="text-xs text-[var(--color-ink-3)] font-light italic">No achievements unlocked yet. Time to start questing!</p>
        ) : (
          <motion.div variants={lift} className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
            {unlockedList.map((ach) => (
              <AchievementCard
                key={ach.id}
                title={ach.title}
                detail={ach.detail}
                iconName={getIconName(ach.category)}
                isLocked={false}
                rarity={ach.rarity}
              />
            ))}
          </motion.div>
        )}
      </div>

      {/* Locked Achievements Section */}
      <div className="space-y-4">
        <h2 className="mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink-3)] font-semibold flex items-center gap-2">
          <span>Locked</span>
          <span className="px-2 py-0.5 rounded-full bg-[var(--color-paper-3)] border border-[var(--color-rule)] font-medium">
            {lockedList.length} Remaining
          </span>
        </h2>
        {lockedList.length === 0 ? (
          <p className="text-xs text-[var(--color-ink-3)] font-light italic">All achievements unlocked! You are a true Grandmaster.</p>
        ) : (
          <motion.div variants={lift} className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
            {lockedList.map((ach) => (
              <AchievementCard
                key={ach.id}
                title={ach.title}
                detail={ach.detail}
                iconName={getIconName(ach.category)}
                isLocked={true}
                progress={ach.progress}
              />
            ))}
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
export default Achievements

