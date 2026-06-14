import { motion } from 'framer-motion'
import { Lock, Check } from 'lucide-react'
import { Quest } from '../data/learningPath'

interface QuestCardProps {
  quest: Quest
  state: 'done' | 'active' | 'available' | 'locked'
  index: number
  isSelected?: boolean
  completedObjectivesCount?: number
  onClick?: () => void
}

export function QuestCard({ quest, state, index, isSelected = false, completedObjectivesCount = 0, onClick }: QuestCardProps) {
  const metaText = state === 'done'
    ? `Completed · +${quest.xpReward} XP`
    : state === 'active'
      ? `In progress · ${quest.xpReward} XP`
      : state === 'available'
        ? `Available · ${quest.xpReward} XP`
        : `Locked · ${quest.xpReward} XP`

  const isLocked = state === 'locked'
  const isCompleted = state === 'done'

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={isLocked}
      whileHover={!isLocked ? { y: -2, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } } : undefined}
      whileTap={!isLocked ? { scale: 0.98 } : undefined}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: index * 0.05 }}
      className={`surface-3 relative flex flex-col gap-3.5 rounded-xl p-5 text-left transition-all duration-300 w-full ${
        state === 'active' || isSelected ? 'quest-active ring-1 ring-[var(--color-accent-soft)]' : ''
      } ${
        isCompleted ? 'border-[var(--color-rule)] bg-[var(--color-paper-2)]' : ''
      } ${
        !isLocked && onClick ? 'cursor-pointer hover:border-[var(--color-accent-soft)] hover:bg-[var(--color-paper-4)]' : ''
      } ${
        isLocked ? 'bg-[var(--color-paper-3)] border-[var(--color-rule)] opacity-40 grayscale-[100%] pointer-events-none' : ''
      }`}
    >
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-2">
          {isLocked ? (
            <Lock size={12} className="text-[var(--color-ink-3)]" />
          ) : isCompleted ? (
            <div className="grid place-items-center size-4 rounded-full bg-emerald-500/10 text-emerald-500">
              <Check size={10} strokeWidth={3} />
            </div>
          ) : (
            <span className={`state-dot state-${state}`} />
          )}
          <span className="mono text-[9px] uppercase tracking-wider text-[var(--color-ink-3)]">
            {state === 'done' ? 'Cleared' : state === 'active' ? 'Active' : state === 'available' ? 'Open' : 'Locked'}
          </span>
        </div>
        <span className="mono text-[10px] text-[var(--color-ink-3)]">0{index + 1}</span>
      </div>

      <div className="w-full">
        <h4 className={`text-sm font-semibold leading-snug ${isLocked ? 'text-[var(--color-ink-3)]/60' : 'text-[var(--color-ink)]'}`}>
          {quest.title}
        </h4>
        <p className={`mt-1.5 text-xs leading-relaxed font-light line-clamp-3 ${isLocked ? 'text-[var(--color-ink-3)]/40' : 'text-[var(--color-ink-3)]'}`}>
          {quest.description}
        </p>
        <div className={`mt-3 mono text-[9px] uppercase tracking-[0.18em] ${isLocked ? 'text-[var(--color-ink-3)]/30' : 'text-[var(--color-ink-3)]'}`}>
          {metaText}
        </div>
      </div>

      {state === 'active' && quest.objectives && quest.objectives.length > 0 && (
        <div className="mt-1 space-y-1.5 w-full border-t border-[var(--color-rule)] pt-3">
          <div className="flex justify-between items-center text-[9px] mono text-[var(--color-ink-3)]">
            <span>Progress</span>
            <span>{completedObjectivesCount} / {quest.objectives.length}</span>
          </div>
          <div className="progress-track h-1.5 w-full bg-[var(--color-paper-3)] rounded-full overflow-hidden">
            <div
              className="progress-fill h-full rounded-full bg-gradient-to-r from-[var(--color-accent-2)] to-[var(--color-accent)]"
              style={{ width: `${(Math.min(quest.objectives.length, completedObjectivesCount) / quest.objectives.length) * 100}%` }}
            />
          </div>
        </div>
      )}
    </motion.button>
  )
}
export default QuestCard
