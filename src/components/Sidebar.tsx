import { motion } from 'framer-motion'
import {
  Compass, LayoutGrid, BookOpen, Award, MessageSquareText, Settings, Beaker, Crown, Terminal
} from 'lucide-react'

const navItems = [
  { label: 'Overview', page: 'Dashboard', icon: LayoutGrid },
  { label: 'Questlines', page: 'Questline', icon: BookOpen },
  { label: 'Achievements', page: 'Achievements', icon: Award },
  { label: 'Mentor', page: 'Mentor', icon: MessageSquareText },
]

interface SidebarProps {
  currentPage: string
  setCurrentPage: (page: string) => void
  userIsDev?: boolean
  focusMinutes?: number
  weeklyTarget?: number
}

export function Sidebar({ currentPage, setCurrentPage, userIsDev, focusMinutes = 0, weeklyTarget = 360 }: SidebarProps) {
  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return m > 0 ? `${h}h ${m}m` : `${h}h`
  }
  
  const remaining = Math.max(0, weeklyTarget - focusMinutes)
  const progressPct = Math.min(100, Math.round((focusMinutes / weeklyTarget) * 100))
  return (
    <aside className="glass sticky top-0 h-screen hidden w-[300px] shrink-0 lg:flex flex-col p-6 self-start z-20">
      <div className="flex items-center gap-3 px-1 py-1 cursor-pointer" onClick={() => setCurrentPage('Dashboard')}>
        <div className="size-9 rounded-md overflow-hidden border border-[var(--color-rule)] flex items-center justify-center shrink-0 bg-[#000000]">
          <img src="/favicon.png" alt="Atelier Logo" className="size-full object-cover" />
        </div>
        <div>
          <div className="display text-[15px] leading-none">Atelier</div>
          <div className="mono mt-1 text-[10px] uppercase tracking-[0.22em] text-[var(--color-ink-3)]">Mastery System</div>
        </div>
      </div>

      <div className="mt-10 px-1">
        <div className="kicker mb-4">Chapters</div>
      </div>
      <nav className="space-y-1" aria-label="Primary">
        {navItems.map(({ label, page, icon: Icon }) => {
          const isActive = currentPage === page || (page === 'Questline' && currentPage === 'QuestDetail')
          return (
            <button
              type="button"
              key={label}
              onClick={() => setCurrentPage(page)}
              aria-current={isActive ? 'page' : undefined}
              data-active={isActive}
              className={`relative group flex w-full items-center justify-between rounded-md px-3 py-2.5 text-sm transition-colors duration-200 cursor-pointer ${
                isActive ? 'text-[var(--color-ink)]' : 'text-[var(--color-ink-2)] hover:text-[var(--color-ink)]'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active-pill"
                  className="absolute inset-0 bg-[var(--color-accent-07)] rounded-md z-0"
                  transition={{
                    type: 'spring',
                    stiffness: 380,
                    damping: 30
                  }}
                />
              )}
              <span className="relative z-10 flex items-center gap-3">
                <Icon size={16} strokeWidth={1.6} />
                <span>{label}</span>
              </span>
              {isActive && <span className="relative z-10 state-dot state-active" />}
            </button>
          )
        })}
      </nav>

      <div className="mt-auto space-y-4">
        <div className="surface-2 gold-edge mb-1 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="kicker">This Week</div>
            <div className="mono text-xs text-[var(--color-ink-2)]">{formatTime(focusMinutes)}</div>
          </div>
          <div className="progress-track mt-3 h-1">
            <motion.div
              className="progress-fill h-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
          <div className="mt-3 text-[11px] leading-5 text-[var(--color-ink-3)]">
            {remaining > 0 ? `${formatTime(remaining)} until your weekly target.` : 'Weekly target achieved!'}
          </div>
        </div>

        {/* Developer Tools section */}
        {userIsDev && (
          <div className="pt-3 border-t border-[var(--color-rule-2)] space-y-1">
            <div className="mono text-[9px] uppercase tracking-[0.15em] text-[var(--color-ink-3)] px-3 mb-1">Developer Mode</div>
            <button
              type="button"
              onClick={() => setCurrentPage('DeveloperMode')}
              className={`row-hover flex w-full items-center gap-3 rounded-md px-3 py-2 text-xs transition-colors cursor-pointer ${
                currentPage === 'DeveloperMode' ? 'text-[var(--color-accent)] font-medium bg-emerald-500/5' : 'text-[var(--color-ink-3)] hover:text-[var(--color-ink)]'
              }`}
            >
              <Terminal size={14} strokeWidth={1.6} className="text-emerald-400" />
              <span>Developer Panel</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setCurrentPage('Profile')}
          className="row-hover flex w-full items-center gap-3 rounded-md px-3 py-2 text-xs text-[var(--color-ink-3)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
        >
          <Crown size={14} strokeWidth={1.6} className="text-[var(--color-accent)]" /> 
          <span className="text-[var(--color-ink)]">Trophy Room</span>
        </button>
      </div>
    </aside>
  )
}
