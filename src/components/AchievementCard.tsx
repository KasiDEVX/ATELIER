import { ShieldCheck, Diamond, Flame, Lock } from 'lucide-react'

const iconMap = {
  ShieldCheck,
  Diamond,
  Flame,
  Lock,
}

interface AchievementCardProps {
  title: string
  detail: string
  iconName: 'ShieldCheck' | 'Diamond' | 'Flame' | 'Lock'
  isLocked?: boolean
  progress?: { current: number; target: number }
  rarity?: string
}

export function AchievementCard({
  title,
  detail,
  iconName,
  isLocked = false,
  progress,
  rarity
}: AchievementCardProps) {
  const Icon = isLocked ? Lock : iconMap[iconName]

  return (
    <article className={`row-hover flex flex-col gap-3 rounded-xl p-4 transition-all duration-300 ${
      isLocked ? 'surface-2 opacity-65 grayscale-[20%]' : 'surface-3 gold-edge'
    }`}>
      <div className="flex items-center gap-4">
        <div className={`grid size-11 shrink-0 place-items-center rounded-md ${
          isLocked ? 'bg-[var(--color-paper-3)] text-[var(--color-ink-3)] border border-[var(--color-rule)]' : 'gold-fill'
        }`}>
          <Icon size={17} strokeWidth={1.6} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className={`text-sm font-semibold truncate ${isLocked ? 'text-[var(--color-ink-2)]' : 'text-[var(--color-ink)]'}`}>
              {title}
            </h4>
            {rarity && !isLocked && (
              <span className="mono text-[8px] uppercase tracking-wider text-[var(--color-accent)]">
                {rarity}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-[var(--color-ink-3)] leading-relaxed">
            {detail}
          </p>
        </div>
      </div>

      {progress && progress.target > 0 && (
        <div className="mt-1 space-y-1">
          <div className="flex justify-between items-center text-[9px] mono text-[var(--color-ink-3)]">
            <span>Progress</span>
            <span>{progress.current} / {progress.target}</span>
          </div>
          <div className="progress-track h-1.5 w-full bg-[var(--color-paper-3)] rounded-full overflow-hidden">
            <div
              className={`progress-fill h-full rounded-full transition-all duration-500 ${
                isLocked ? 'bg-[var(--color-ink-3)] opacity-40' : ''
              }`}
              style={{ width: `${Math.min(100, (progress.current / progress.target) * 100)}%` }}
            />
          </div>
        </div>
      )}
    </article>
  )
}

