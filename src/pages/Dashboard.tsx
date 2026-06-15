import { motion, useReducedMotion } from 'framer-motion'
import { Flame, Trophy, Sparkles, Play, ArrowUpRight, Lock, MoreHorizontal } from 'lucide-react'
import { useMemo, useRef, useState, useEffect } from 'react'

import { StatCard } from '../components/StatCard'
import { ProgressRing } from '../components/ProgressRing'
import { QuestCard } from '../components/QuestCard'
import { AchievementCard } from '../components/AchievementCard'
import { Crystal3D } from '../components/Crystal3D'
import { Canvas } from '@react-three/fiber'
import { Stars } from '@react-three/drei'

import { learningPath, getQuestById } from '../data/learningPath'
import { UserProgress } from '../data/userProgress'
import { achievements } from '../data/achievements'
import { supabase } from '../lib/supabase'
import { LeaderboardEntry } from '../types/leaderboard'
import { avatars } from '../data/avatars'
import { progressService } from '../services/progressService'

interface DashboardProps {
  userProgress: UserProgress
  xp: number
  level: number
  streak: number
  focusMinutes: number
  questsCleared: number
  questStarted: boolean
  setQuestStarted: (val: boolean) => void
  focusSeries: number[]
  weeklyTarget: number
  xpProgressPercent: number
  setCurrentPage: (page: string) => void
  setSelectedQuestId: (id: string) => void
  performanceMode?: 'auto' | 'high-performance'
}

/* ── Focus chart (seven bars, Framer Motion grow from floor) ───── */
function FocusChart({ focusSeries }: { focusSeries: number[] }) {
  const reduced = useReducedMotion()
  const focusMax = Math.max(...focusSeries)

  return (
    <div className="flex h-32 items-end gap-2.5" aria-label="Seven-day focus minutes">
      {focusSeries.map((m, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-2">
          <div className="mono text-[10px] text-[var(--color-ink-3)]">{m}m</div>
          <motion.div
            className={i === focusSeries.length - 1 ? 'bar w-full' : 'bar-faint w-full'}
            style={{ height: `${(m / focusMax) * 100}%`, minHeight: 6, originY: 1 }}
            initial={reduced ? { scaleY: 1 } : { scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{
              duration: 0.6,
              ease: [0.16, 1, 0.3, 1], // --ease-out
              delay: reduced ? 0 : i * 0.05
            }}
          />
          <div className="mono text-[10px] text-[var(--color-ink-3)]">
            {['M','T','W','T','F','S','S'][i]}
          </div>
        </div>
      ))}
    </div>
  )
}

/* ── Animated gold hairline on view ───────────────────────────── */
function GoldRule() {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className="rule-fade h-px w-full"
      style={{ originX: 0 }}
      initial={reduced ? { scaleX: 1 } : { scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    />
  )
}

const stagger = (delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: delay } },
})

const lift = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
}

export function Dashboard({
  userProgress,
  xp,
  level,
  streak,
  focusMinutes,
  questsCleared,
  questStarted,
  setQuestStarted,
  focusSeries,
  weeklyTarget,
  xpProgressPercent,
  setCurrentPage,
  setSelectedQuestId,
  performanceMode = 'auto',
}: DashboardProps) {
  const [leaderboardTab, setLeaderboardTab] = useState<'weekly' | 'momentum' | 'allTime'>('weekly')
  const [topLeaderboard, setTopLeaderboard] = useState<LeaderboardEntry[]>([])

  useEffect(() => {
    async function fetchTop() {
      let sortCol = 'weekly_xp'
      if (leaderboardTab === 'momentum') sortCol = 'momentum'
      if (leaderboardTab === 'allTime') sortCol = 'total_xp'

      const { data } = await supabase
        .from('leaderboard_view')
        .select('*')
        .order(sortCol, { ascending: false })
        .limit(3)
      
      if (data) setTopLeaderboard(data as LeaderboardEntry[])
    }
    fetchTop()
  }, [leaderboardTab])

  const reduced = useReducedMotion()
  const today = useMemo(() => {
    const d = new Date()
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  }, [])

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return m > 0 ? `${h}h ${m}m` : `${h}h`
  }

  // Find active quest and section dynamically based on userProgress prop
  const activeQuest = useMemo(() => {
    return getQuestById(userProgress.activeQuest) || learningPath[0].quests[0]
  }, [userProgress.activeQuest])

  // Calculate active quest progress dynamically using actual validation results
  const activeQuestProgressPct = useMemo(() => {
    return progressService.getQuestProgressPercent(activeQuest, userProgress)
  }, [userProgress, activeQuest])

  const activeSection = useMemo(() => {
    return learningPath.find(s => s.quests.some(q => q.id === activeQuest.id)) || learningPath[0]
  }, [activeQuest])

  const activeIndex = useMemo(() => {
    return activeSection.quests.findIndex(q => q.id === activeQuest.id)
  }, [activeSection, activeQuest])

  const activeQuestChapter = useMemo(() => {
    return `${activeSection.category} · Challenge ${activeIndex + 1} of ${activeSection.quests.length}`
  }, [activeSection, activeIndex])

  // Get the 3 neighbor quests to render on the dashboard
  const dashboardQuests = useMemo(() => {
    const total = activeSection.quests.length
    if (total <= 3) return activeSection.quests
    if (activeIndex === 0) return activeSection.quests.slice(0, 3)
    if (activeIndex === total - 1) return activeSection.quests.slice(total - 3, total)
    return activeSection.quests.slice(activeIndex - 1, activeIndex + 2)
  }, [activeSection, activeIndex])

  return (
    <motion.div initial="hidden" animate="show" variants={stagger(0.05)} className="relative z-10">
      {/* Ambient drifting background stars with performance safeguard */}
      {!reduced && performanceMode !== 'high-performance' && (
        <div className="fixed inset-0 pointer-events-none z-0 opacity-40">
          <Canvas camera={{ position: [0, 0, 50], fov: 60 }}>
            <Stars radius={100} depth={40} count={1200} speed={0.4} fade />
          </Canvas>
        </div>
      )}

      {/* HERO BAND */}
      <motion.section variants={lift} className="relative z-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1 flex flex-col md:flex-row items-start md:items-center gap-8">
            {/* Interactive 3D Monolith */}
            <div className="shrink-0 size-32 rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-3)] flex items-center justify-center overflow-hidden relative shadow-[0_0_35px_var(--color-accent-08)] hover:border-[var(--color-accent-30)] transition-colors duration-500">
              <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-accent-10)] to-transparent pointer-events-none" />
              <Crystal3D size={120} interactive={true} />
            </div>

            <div>
              <div className="kicker mb-3">{today} · Issue 14</div>
              <h1 className="type-hero display max-w-[18ch] leading-[1.04] text-[var(--color-ink)]">
                Continue your <span className="display-accent">momentum</span>.
              </h1>
              <p className="mt-4 max-w-[52ch] text-[15px] leading-[1.65] text-[var(--color-ink-2)]">
                You are one focused session away from your next unlock.
                Today's quest refines the foundations of accessible markup.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="grid size-14 place-items-center rounded-lg surface-2 gold-edge">
              <Flame size={22} strokeWidth={1.6} className="text-[var(--color-accent)]" />
            </div>
            <div>
              <div className="mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-ink-3)]">Streak</div>
              <div className="display mt-1 text-[28px] leading-none">
                <span className="mono">{streak} days</span>
              </div>
              <div className="mt-1 text-[11px] text-[var(--color-ink-3)]">Personal best · {userProgress.stats.longestStreak} days</div>
            </div>
          </div>
        </div>
        <div className="mt-10"><GoldRule /></div>
      </motion.section>
 
      {/* HERO STATS ROW */}
      <motion.section variants={lift} className="mt-10 grid grid-cols-2 gap-x-10 gap-y-10 lg:grid-cols-4 relative z-10">
        <StatCard label="Total XP" value={xp} sub="Across all questlines" />
        <StatCard label="Current level" value={level} sub="Interface Architect" />
        <StatCard label="Focus this week" value={focusMinutes} suffix=" min" sub={`focus target ${weeklyTarget} min`} />
        <StatCard label="Quests cleared" value={questsCleared} sub="Lifetime" />
      </motion.section>
 
      {/* CURRENT QUEST (feature spread) */}
      <motion.section variants={lift} className="surface-2 gold-edge mt-10 rounded-2xl p-6 sm:p-10">
        <div className="flex flex-col gap-10 xl:flex-row xl:items-stretch">
          <div className="flex-1">
            <div className="mb-8 flex items-start justify-between gap-4">
              <div>
                <div className="kicker mb-3">Current quest</div>
                <h2 className="type-section display max-w-[20ch] leading-[1.06] text-[var(--color-ink)]">
                  {activeQuest.title}
                </h2>
                <p className="mt-4 max-w-[52ch] text-sm leading-[1.7] text-[var(--color-ink-2)]">
                  {activeQuest.description}
                </p>
              </div>
              <button aria-label="Quest options" className="btn-icon shrink-0">
                <MoreHorizontal size={15} strokeWidth={1.6} />
              </button>
            </div>
 
            <div className="kicker mb-4">Chapters</div>
            <div className="mb-8 grid gap-3 sm:grid-cols-3">
              {dashboardQuests.map((q, i) => {
                const state = progressService.getQuestState(q, userProgress)
                const originalIdx = activeSection.quests.findIndex(quest => quest.id === q.id)
                return (
                  <QuestCard
                    key={q.id}
                    quest={q}
                    state={state}
                    index={originalIdx}
                    completedObjectivesCount={progressService.getCompletedObjectivesCount(q, userProgress)}
                    onClick={() => {
                      if (state !== 'locked') {
                        setSelectedQuestId(q.id)
                        setCurrentPage('QuestDetail')
                      }
                    }}
                  />
                )
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  setQuestStarted(true)
                  setSelectedQuestId(activeQuest.id)
                  setCurrentPage('QuestDetail')
                }}
                className="btn btn-primary h-12 px-6 cursor-pointer"
                disabled={questStarted || activeQuest.id === ""}
              >
                {questStarted ? (
                  <><Sparkles size={15} strokeWidth={1.8}/> Session active</>
                ) : (
                  <><Play size={14} strokeWidth={1.8} fill="currentColor"/> Begin session</>
                )}
              </button>
              <button
                onClick={() => {
                  setSelectedQuestId(activeQuest.id)
                  setCurrentPage('QuestDetail')
                }}
                className="btn btn-ghost h-12 px-5 cursor-pointer"
                disabled={activeQuest.id === ""}
              >
                Read brief <ArrowUpRight size={14} strokeWidth={1.8} />
              </button>
            </div>
          </div>

          {/* Right column — ring + meta */}
          <div className="flex min-w-0 flex-col gap-6 rounded-xl surface-3 p-6 xl:w-[340px]">
            <div>
              <div className="kicker mb-1">Quest progress</div>
              <div className="mono mt-1 text-xs text-[var(--color-ink-3)]">{activeQuestChapter}</div>
            </div>
            <div className="flex justify-center">
              <ProgressRing pct={activeQuestProgressPct} />
            </div>
            <div className="space-y-3 border-t border-[var(--color-rule)] pt-5">
              <div className="flex items-center justify-between text-sm">
                <span className="mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-ink-3)]">Reward</span>
                <span className="gold-text mono">+{activeQuest.xpReward} XP</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-ink-3)]">Estimated</span>
                <span className="mono text-[var(--color-ink)]">{activeQuest.estimatedTime}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-ink-3)]">Discipline</span>
                <span className="text-[var(--color-ink)]">{activeQuest.difficulty}</span>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* LEVEL + LEADERBOARD */}
      <motion.section 
        initial="hidden" 
        whileInView="show" 
        viewport={{ once: true, margin: "-8%" }} 
        variants={lift} 
        className="mt-8 grid gap-6 xl:grid-cols-[1.4fr_1fr] relative z-10"
      >
        <div className="surface-2 rounded-2xl p-6 sm:p-8">
          <div className="flex items-start justify-between">
            <div>
              <div className="kicker mb-2">Level progress</div>
              <h3 className="type-xl display">
                Interface Architect <span className="gold-text">· {
                  // Roman numerals for level
                  (() => {
                    const lookup: Record<string, number> = { M: 1000, CM: 900, D: 500, CD: 400, C: 100, XC: 90, L: 50, XL: 40, X: 10, IX: 9, V: 5, IV: 4, I: 1 }
                    let num = level
                    let roman = ''
                    for (const i in lookup) {
                      while (num >= lookup[i]) {
                        roman += i
                        num -= lookup[i]
                      }
                    }
                    return roman || 'I'
                  })()
                }</span>
              </h3>
            </div>
            <div className="grid size-11 place-items-center rounded-lg gold-fill">
              <Trophy size={17} strokeWidth={1.7} />
            </div>
          </div>
          <div className="mt-7">
            <div className="flex items-baseline justify-between">
              <div className="mono text-xs text-[var(--color-ink-2)]">{xp} XP</div>
              <div className="mono text-xs text-[var(--color-ink-3)]">{level * 250 - xp} to level {
                (() => {
                  const lookup: Record<string, number> = { M: 1000, CM: 900, D: 500, CD: 400, C: 100, XC: 90, L: 50, XL: 40, X: 10, IX: 9, V: 5, IV: 4, I: 1 }
                  let num = level + 1
                  let roman = ''
                  for (const i in lookup) {
                    while (num >= lookup[i]) {
                      roman += i
                      num -= lookup[i]
                    }
                  }
                  return roman || 'II'
                })()
              }</div>
            </div>
            <div className="progress-track mt-3 h-1.5">
              <motion.div
                className="progress-fill h-full"
                initial={{ width: 0 }}
                animate={{ width: `${xpProgressPercent}%` }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
          <div className="mt-7 flex items-center gap-4 rounded-lg surface-3 p-4">
            <div className="grid size-10 shrink-0 place-items-center rounded-md border border-[var(--color-rule)] text-[var(--color-ink-3)]">
              <Lock size={15} strokeWidth={1.6} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm text-[var(--color-ink)]">Next unlock</div>
              <div className="mt-0.5 text-xs text-[var(--color-ink-3)]">Advanced CSS questline · reach level XV</div>
            </div>
            <ArrowUpRight size={16} className="text-[var(--color-ink-3)]" />
          </div>
        </div>

        <div className="surface-2 rounded-2xl p-6 sm:p-8 flex flex-col">
          <div className="flex items-start justify-between">
            <div>
              <div className="kicker mb-2">Global rank</div>
              <div className="type-2xl display leading-none">Top <span className="gold-text">8%</span></div>
            </div>
            <div className="rank-up flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px]">
              ↑ 14 places
            </div>
          </div>
          
          <div className="mt-6 flex bg-[var(--color-paper-2)] p-1 rounded-lg border border-[var(--color-rule-2)] shadow-inner">
            <button
              onClick={() => setLeaderboardTab('weekly')}
              className={`flex-1 py-1.5 rounded-md text-[10px] font-semibold uppercase tracking-wider transition-all ${
                leaderboardTab === 'weekly' 
                  ? 'bg-[var(--color-accent)] text-white shadow-sm' 
                  : 'text-[var(--color-ink-3)] hover:text-[var(--color-ink)]'
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => setLeaderboardTab('momentum')}
              className={`flex-1 py-1.5 rounded-md text-[10px] font-semibold uppercase tracking-wider transition-all ${
                leaderboardTab === 'momentum' 
                  ? 'bg-[var(--color-accent)] text-white shadow-sm' 
                  : 'text-[var(--color-ink-3)] hover:text-[var(--color-ink)]'
              }`}
            >
              Momentum
            </button>
            <button
              onClick={() => setLeaderboardTab('allTime')}
              className={`flex-1 py-1.5 rounded-md text-[10px] font-semibold uppercase tracking-wider transition-all ${
                leaderboardTab === 'allTime' 
                  ? 'bg-[var(--color-accent)] text-white shadow-sm' 
                  : 'text-[var(--color-ink-3)] hover:text-[var(--color-ink)]'
              }`}
            >
              All Time
            </button>
          </div>

          <div className="mt-5 space-y-1">
            {topLeaderboard.map((row) => {
              let rank = row.rank_weekly_xp;
              let score = row.weekly_xp;
              if (leaderboardTab === 'momentum') { rank = row.rank_momentum; score = row.momentum; }
              if (leaderboardTab === 'allTime') { rank = row.rank_total_xp; score = row.total_xp; }

              return (
                <div
                  key={row.user_id}
                  className={`row-hover flex items-center gap-3 rounded-md px-2 py-2 ${
                    row.player_tag === userProgress.playerTag ? 'leaderboard-you' : ''
                  }`}
                >
                  <span className="mono w-7 text-[10px] text-[var(--color-ink-3)]">#{rank}</span>
                  <span className={`grid size-8 place-items-center rounded mono text-[10px] ${
                    row.player_tag === userProgress.playerTag ? 'gold-fill' : 'surface-3 text-[var(--color-ink-2)]'
                  }`}>
                    {row.display_name ? row.display_name.substring(0, 2).toUpperCase() : '?'}
                  </span>
                  <span className="flex-1 text-sm text-[var(--color-ink)]">{row.display_name}</span>
                  <span className="mono text-xs text-[var(--color-ink-2)]">{score.toLocaleString()} XP</span>
                </div>
              )
            })}
          </div>
          
          <div className="mt-auto pt-5">
             <button 
                onClick={() => setCurrentPage('Leaderboard')} 
                className="w-full text-center text-xs font-semibold text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] uppercase tracking-wider py-2"
              >
               View Full Leaderboard →
             </button>
          </div>
        </div>
      </motion.section>

      {/* FOCUS CHART + ACHIEVEMENTS */}
      <motion.section 
        initial="hidden" 
        whileInView="show" 
        viewport={{ once: true, margin: "-8%" }} 
        variants={lift} 
        className="mt-8 grid gap-6 xl:grid-cols-[1.4fr_1fr] relative z-10"
      >
        <div className="surface-2 rounded-2xl p-6 sm:p-8">
          <div className="flex items-end justify-between">
            <div>
              <div className="kicker mb-2">Focus rhythm</div>
              <h3 className="type-xl display">Last seven days</h3>
            </div>
            <div className="text-right">
              <div className="mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-ink-3)]">Total</div>
              <div className="display mt-1 text-[28px] leading-none">
                <span className="mono">{focusMinutes}m</span>
              </div>
            </div>
          </div>
          <div className="mt-8">
            <FocusChart focusSeries={focusSeries} />
          </div>
        </div>

        <div className="surface-2 rounded-2xl p-6 sm:p-8">
          <div className="kicker mb-2">Recent achievements</div>
          <h3 className="type-xl display">Evidence of mastery</h3>
          <div className="mt-6 space-y-3">
            {achievements.slice(0, 3).map((ach) => {
              const iconName = ach.category === 'Boss' ? 'ShieldCheck' : ach.category === 'Streak' ? 'Flame' : 'Diamond';
              return (
                <AchievementCard key={ach.id} title={ach.title} detail={ach.description} iconName={iconName} />
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* SYSTEM NOTE */}
      <motion.div variants={lift} className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-[var(--color-rule)] pt-6 sm:flex-row sm:items-center">
        <div className="mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-ink-3)]">
          Atelier · v2.4 · Mastery system
        </div>
        <div className="mono text-[10px] text-[var(--color-ink-3)]">
          {reduced 
            ? 'Reduced motion (System)' 
            : performanceMode === 'high-performance' 
              ? 'Performance Mode (Manual)' 
              : 'All systems nominal'}
        </div>
      </motion.div>
    </motion.div>
  )
}
