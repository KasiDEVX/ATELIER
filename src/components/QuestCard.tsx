import { ArrowRight, Check, Lock, Play, Trophy } from 'lucide-react'
import type { Quest } from '../data/learningPath'

interface QuestCardProps {
  quest: Quest
  state: 'done' | 'active' | 'available' | 'locked'
  index: number
  isSelected?: boolean
  completedObjectivesCount?: number
  prerequisite?: string
  started?: boolean
  ready?: boolean
  last?: boolean
  onClick?: () => void
}

export function QuestCard({
  quest, state, index, completedObjectivesCount = 0, prerequisite, started, ready, last, onClick,
}: QuestCardProps) {
  const current = state === 'active'
  const locked = state === 'locked'
  const done = state === 'done'
  const kind = quest.isBossQuest ? 'challenge' : 'quest'
  const action = done ? 'Review' : (ready ? 'Finish ' : started || completedObjectivesCount > 0 ? 'Continue ' : 'Start ') + kind
  const total = quest.objectives.length
  const summary = quest.description.split('```')[0].trim()

  return (
    <button
      type="button"
      aria-current={current ? 'step' : undefined}
      disabled={locked}
      onClick={onClick}
      className="path-quest"
      data-state={state}
      data-challenge={quest.isBossQuest || undefined}
    >
      <span className="path-node mono" aria-hidden="true">
        {done ? <Check size={22} /> : quest.isBossQuest ? <Trophy size={20}/> : locked ? <Lock size={17} /> : <Play size={19} fill="currentColor"/>}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--color-ink-2)]">
          <span>{quest.isBossQuest ? 'Chapter challenge' : last ? 'Final quest' : 'Quest ' + (index + 1)}</span>
          <span className="path-status">
            {current ? quest.isBossQuest ? 'Unlocked' : 'Current quest' : done ? 'Completed' : locked ? 'Locked' : 'Available'}
          </span>
          <span>{quest.estimatedTime} · {quest.xpReward} XP</span>
        </span>
        <span className="path-title">{quest.title.replace(/^⚔️ BOSS: /, '')}</span>
        {quest.isBossQuest && locked && (
          <span className="text-sm leading-relaxed text-[var(--color-ink-2)]">{summary}</span>
        )}
        {locked && prerequisite && (
          <span className="text-sm text-[var(--color-ink-2)]">Complete “{prerequisite}” to unlock.</span>
        )}
        {current && (
          <>
            <span className="text-sm leading-relaxed text-[var(--color-ink-2)]">{summary}</span>
            <span className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[var(--color-ink-2)]">
              <span className="path-meter max-w-36" aria-hidden="true">
                <span style={{ width: total ? (completedObjectivesCount / total) * 100 + '%' : 0 }} />
              </span>
              {completedObjectivesCount} of {total} {quest.objectives[0]?.answer ? 'question' : 'objective'}{total !== 1 && 's'}
            </span>
          </>
        )}
      </span>
      {!locked && (
        <span className={current ? 'study-primary' : 'path-link'}>
          {action} <ArrowRight size={16} aria-hidden="true" />
        </span>
      )}
    </button>
  )
}
export default QuestCard
