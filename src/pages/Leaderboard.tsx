import { motion } from 'framer-motion'
import { Trophy, ArrowLeft } from 'lucide-react'
import { ProtectedLeaderboard } from './ProtectedLeaderboard'

interface LeaderboardProps {
  onBack?: () => void;
}

const lift = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } },
}

export function Leaderboard({ onBack }: LeaderboardProps) {
  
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
            <span className="kicker">Community rankings</span>
            <h1 className="type-hero display leading-[1.04] text-[var(--color-ink)] mt-2">
              Leaderboard
            </h1>
            <p className="mt-4 max-w-[56ch] text-[15px] leading-[1.7] text-[var(--color-ink-2)] font-light">
              Compare XP and levels with other learners.
            </p>
          </div>
          <Trophy size={48} className="text-[var(--color-accent)] opacity-80 shrink-0 hidden md:block" />
        </div>
      </motion.div>

      <ProtectedLeaderboard />
    </motion.div>
  )
}
