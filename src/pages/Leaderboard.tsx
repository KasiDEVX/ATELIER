import { motion } from 'framer-motion'
import { Trophy, ShieldAlert, ArrowUp, Zap } from 'lucide-react'
import { leaderboard } from '../data/leaderboard'

const lift = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
}

export function Leaderboard() {
  return (
    <motion.div initial="hidden" animate="show" className="space-y-6">
      {/* Header */}
      <motion.div variants={lift} className="surface-2 gold-edge rounded-2xl p-6 sm:p-10 relative overflow-hidden">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <span className="kicker">Competitive Rank</span>
            <h1 className="type-hero display leading-[1.04] text-[var(--color-ink)] mt-2">
              Global <span className="display-accent">Leaderboard</span>
            </h1>
            <p className="mt-4 max-w-[56ch] text-[15px] leading-[1.7] text-[var(--color-ink-2)] font-light">
              Compete with students globally. Gain XP by completing lessons, verifying accessible structures, and optimizing responsive pages.
            </p>
          </div>
          <Trophy size={48} className="text-[var(--color-accent)] opacity-80 shrink-0 hidden md:block" />
        </div>
      </motion.div>

      {/* Standings Grid */}
      <motion.div variants={lift} className="grid gap-6 md:grid-cols-[2fr_1fr]">
        <div className="surface-2 gold-edge rounded-2xl p-6 sm:p-8 space-y-4">
          <h3 className="type-xl display">Top Standings</h3>
          <div className="space-y-2">
            {leaderboard.map((row) => (
              <div
                key={row.name}
                className={`row-hover flex items-center gap-4 rounded-xl surface-3 p-4 border border-[var(--color-rule)] ${
                  row.you ? 'leaderboard-you' : ''
                }`}
              >
                <span className="mono w-7 text-xs text-[var(--color-ink-3)] font-bold">{row.rank}</span>
                <span className={`grid size-10 place-items-center rounded-lg mono text-xs font-semibold ${
                  row.you ? 'gold-fill' : 'surface-2 border border-[var(--color-rule)] text-[var(--color-ink-2)]'
                }`}>{row.avatar}</span>
                <span className="flex-1 text-sm font-medium text-[var(--color-ink)]">{row.name}</span>
                
                <div className="flex items-center gap-2">
                  <Zap size={12} className="text-[var(--color-accent)]" />
                  <span className="mono text-sm text-[var(--color-ink-2)]">{row.xp.toLocaleString()} XP</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Highlight details panel */}
        <div className="surface-2 rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div>
            <span className="kicker">Weekly Summary</span>
            <h4 className="display text-base font-medium text-[var(--color-ink)] mt-1.5">Weekly Rank Delta</h4>
            <div className="mt-4 flex items-center gap-3">
              <div className="rank-up flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold">
                <ArrowUp size={12} /> 14 places
              </div>
              <span className="text-xs text-[var(--color-ink-3)]">since Monday update</span>
            </div>
          </div>

          <div className="border-t border-[var(--color-rule)] pt-5 text-xs text-[var(--color-ink-3)] leading-relaxed flex gap-2">
            <ShieldAlert size={14} className="shrink-0 mt-0.5" />
            <span>Leaderboard rankings recalculate hourly based on verified quest submissions. Keep submiting lessons to secure rank.</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
