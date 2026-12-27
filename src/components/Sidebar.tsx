import { useState } from 'react'
import {
  Award, BookOpen, Check, House, MessageSquareText, PanelLeftClose, PanelLeftOpen,
  Play, Target, Terminal, Trophy, UserRound,
} from 'lucide-react'

export const navItems = [
  { label: 'Home', page: 'Dashboard', icon: House, short: 'Home' },
  { label: 'Current quest', page: 'QuestDetail', icon: Play, short: 'Quest' },
  { label: 'Learning paths', page: 'Questline', icon: BookOpen, short: 'Paths' },
  { label: 'AI Mentor', page: 'Mentor', icon: MessageSquareText, short: 'Mentor' },
  { label: 'Achievements', page: 'Achievements', icon: Award, short: 'Awards' },
  { label: 'Leaderboard', page: 'Leaderboard', icon: Trophy, short: 'Ranks' },
  { label: 'My profile', page: 'Profile', icon: UserRound, short: 'Profile' },
]

interface SidebarProps {
  hasCurrentQuest: boolean
  currentPage: string
  setCurrentPage: (page: string) => void
  userIsDev?: boolean
  focusMinutes?: number
  weeklyTarget?: number
}

function formatTime(minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h ? (m ? h + 'h ' + m + 'm' : h + 'h') : m + 'm'
}

const preferenceKey = 'atelier-sidebar-collapsed'

export function Sidebar({ hasCurrentQuest, currentPage, setCurrentPage, userIsDev, focusMinutes = 0, weeklyTarget = 360 }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem(preferenceKey) === 'true' }
    catch { return false }
  })
  const [tip, setTip] = useState<{ label: string, y: number } | null>(null)
  const toggle = () => {
    setTip(null)
    setCollapsed(!collapsed)
    try { localStorage.setItem(preferenceKey, String(!collapsed)) }
    catch { /* Keep the in-memory preference when storage is unavailable. */ }
  }
  const describe = (label: string) => {
    const show = (event: React.SyntheticEvent<HTMLElement>) => {
      if (!collapsed) return
      const bounds = event.currentTarget.getBoundingClientRect()
      setTip({ label, y: Math.max(24, Math.min(window.innerHeight - 24, bounds.top + bounds.height / 2)) })
    }
    const hide = () => setTip(null)
    return { onMouseEnter: show, onFocus: show, onBlur: hide, onMouseLeave: hide }
  }

  const items = navItems.filter(item => item.page !== 'QuestDetail' || hasCurrentQuest)
  if (userIsDev) items.push({label:'Developer panel', page:'DeveloperMode', icon:Terminal, short:'Dev'})
  const ratio = weeklyTarget > 0 ? Math.min(1, Math.max(0, focusMinutes / weeklyTarget)) : 0
  const times = formatTime(focusMinutes) + ' of ' + formatTime(weeklyTarget)
  const toggleLabel = collapsed ? 'Expand sidebar' : 'Collapse sidebar'
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose
  const GoalIcon = ratio === 1 ? Check : Target

  return (
    <aside className="atelier-sidebar hidden lg:flex" data-collapsed={collapsed}
      onKeyDown={event => { if (event.key === 'Escape') setTip(null) }}>
      <div className="atelier-sidebar-head">
        <button type="button" className="atelier-brand" aria-label="Atelier home" disabled={collapsed}
          aria-hidden={collapsed} onClick={() => setCurrentPage('Dashboard')}>
          <img src="/favicon.png" alt="" width={34} height={34}/>
          Atelier
        </button>
        <button type="button" className="atelier-icon" onClick={toggle} aria-label={toggleLabel}
          title={toggleLabel} aria-expanded={!collapsed} aria-controls="atelier-nav">
          <ToggleIcon size={19} strokeWidth={1.7}/>
        </button>
      </div>
      <div className="atelier-rail-scroll" onScroll={() => setTip(null)}>
        <nav id="atelier-nav" aria-label="Primary">
          {items.map(({ label, page, icon: Icon }) => {
            const active = currentPage === page
            return (
              <div key={page}>
                {page === 'Dashboard' && <div className="atelier-section"><span>Learn</span></div>}
                {page === 'Achievements' && <div className="atelier-section"><span>Progress</span></div>}
                <button type="button" className="atelier-link" aria-label={label} {...describe(label)}
                  data-active={active} aria-current={active ? 'page' : undefined}
                  onClick={() => { setTip(null); setCurrentPage(page) }}>
                  <Icon size={20} strokeWidth={active ? 2 : 1.7}/>
                  <span>{label}</span>
                </button>
              </div>
            )
          })}
        </nav>
        <div className="atelier-week" role="progressbar" aria-label="Weekly goal"
          aria-valuenow={Math.round(ratio * 100)} aria-valuetext={times} tabIndex={collapsed ? 0 : undefined}
          {...describe('Weekly goal · ' + times)}>
          <div className="atelier-ring">
            <svg viewBox="0 0 40 40" aria-hidden="true" fill="none" strokeWidth="3">
              <circle cx="20" cy="20" r="18" stroke="var(--color-rule)"/>
              <circle cx="20" cy="20" r="18" stroke="currentColor" strokeLinecap="round"
                pathLength="100" strokeDasharray={ratio * 100 + ' 100'} transform="rotate(-90 20 20)"/>
            </svg>
            <GoalIcon size={18} strokeWidth={1.8}/>
          </div>
          <span>{ratio === 1 ? 'Goal reached' : 'Weekly goal'}<small>{times}</small></span>
        </div>
      </div>
      {tip && <div aria-hidden="true" className="atelier-rail-tip" style={{top: tip.y}}>{tip.label}</div>}
    </aside>
  )
}
