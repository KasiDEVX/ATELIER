import { useState } from 'react'
import { motion } from 'framer-motion'
import { Trophy, ArrowLeft } from 'lucide-react'
import { UserProgress } from '../data/userProgress'
import type { VerifiedPath } from '../lib/verifiedProgressClient'
import { VerifiedCommunity } from './VerifiedCommunity'

interface LeaderboardProps {
  userProgress: UserProgress;
  performanceMode?: 'auto' | 'high-performance';
  onBack?: () => void;
  onOpenVerifiedQuest?: (path:VerifiedPath,id:string)=>void;
}

const lift = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } },
}

export function Leaderboard({ userProgress, onBack, onOpenVerifiedQuest }: LeaderboardProps) {
  
  const [personal, setPersonal] = useState(true)
  return (
    <motion.div initial="hidden" animate="show" className="space-y-6 relative">
      {/* Header */}
      <motion.div variants={lift} className="surface-2 gold-edge rounded-2xl p-6 sm:p-10 relative overflow-hidden">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            {onBack && (
              <button
                onClick={onBack}
                className="group flex items-center gap-2 text-[var(--color-ink-3)] hover:text-[var(--color-accent)] transition-colors mb-6 text-sm font-semibold"
              >
                <div className="bg-[var(--color-paper)] border border-[var(--color-rule-2)] group-hover:border-[var(--color-accent-20)] p-1.5 rounded-lg transition-colors">
                  <ArrowLeft size={16} />
                </div>
                Home
              </button>
            )}
            <span className="kicker">Weekly progress</span>
            <h1 className="type-hero display leading-[1.04] text-[var(--color-ink)] mt-2">
              {personal ? 'Personal bests' : 'Leaderboard'}
            </h1>
            <p className="mt-4 max-w-[56ch] text-[15px] leading-[1.7] text-[var(--color-ink-2)] font-light">
              Review your personal study progress or community rankings from historical and server-graded quest credit.
            </p>
          </div>
          <Trophy size={48} className="text-[var(--color-accent)] opacity-80 shrink-0 hidden md:block" />
        </div>
      </motion.div>

      <div className="flex gap-3 flex-wrap">
        {[true,false].map(mine => <button key={String(mine)} aria-pressed={personal === mine}
          className={personal === mine ? 'study-primary' : 'surface-2 px-4 py-3'}
          onClick={() => setPersonal(mine)}>{mine ? 'My week' : 'Community'}</button>)}
      </div>
      {personal ? <section className="surface-2 p-6 space-y-4">
        <h2 className="display text-2xl">{userProgress.stats.weeklyStudyMinutes} minutes this week</h2>
        <p>{userProgress.stats.weeklyQuestCount} quests completed · {userProgress.stats.weeklyXP} XP earned</p>
        {userProgress.stats.weeklyFocusSeries.map((minutes, i, week) =>
          <div key={i} className="flex items-center gap-3 text-sm">
            <span className="w-10">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]}</span>
            <div className="study-meter flex-1"><span style={{width:minutes / Math.max(1,...week)*100+'%'}}/></div>
            {minutes} min {minutes > 0 && minutes === Math.max(...week) && <Trophy size={16}/>}
          </div>)}
        <p>Best sign-in streak · {userProgress.stats.longestStreak} days</p>
      </section> : <VerifiedCommunity onOpenQuest={onOpenVerifiedQuest} />}
    </motion.div>
  )
}
