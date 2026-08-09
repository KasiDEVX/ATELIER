import { useState } from 'react'
import { motion } from 'framer-motion'
import { Compass, ChevronDown, LogIn, LogOut, Cloud, CloudOff, Zap, ZapOff } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { AuthModal } from './AuthModal'
import { syncService } from '../services/syncService'

interface BreadcrumbItem {
  label: string
  page?: string
}

interface HeaderProps {
  currentPage: string
  setCurrentPage: (page: string) => void
  breadcrumbs: BreadcrumbItem[]
  syncing?: boolean
  userDisplayName?: string
  performanceMode?: 'auto' | 'high-performance'
  togglePerformanceMode?: () => void
}

export function Header({ 
  currentPage, 
  setCurrentPage, 
  breadcrumbs, 
  syncing, 
  userDisplayName,
  performanceMode = 'auto',
  togglePerformanceMode
}: HeaderProps) {
  const { user, signOut, loading } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  // Map page names to human-readable names for mobile title
  const pageTitles: Record<string, string> = {
    Dashboard: 'Overview',
    Questline: 'Questlines',
    QuestDetail: 'Quest Detail',
    Achievements: 'Achievements',
    Mentor: 'Mentor',
    Profile: 'Profile Settings',
  }

  const displayName = userDisplayName || (user?.user_metadata?.full_name) || (user?.email
    ? user.email.split('@')[0]
    : 'Traveler')

  // User initials for avatar
  const initials = displayName.substring(0, 2).toUpperCase()

  return (
    <>
      <header className="glass sticky top-0 z-20 flex h-16 min-w-0 items-center justify-between border-b border-[var(--color-rule)] px-5 lg:px-10">
        {/* Mobile Title */}
        <div className="flex min-w-0 items-center gap-3 lg:hidden">
          <div
            className="grid size-8 shrink-0 place-items-center rounded-md gold-fill cursor-pointer"
            onClick={() => setCurrentPage('Dashboard')}
          >
            <Compass size={14} strokeWidth={1.6} />
          </div>
          <span className="display truncate text-[15px]">{pageTitles[currentPage] || currentPage}</span>
        </div>

        {/* Desktop Breadcrumbs */}
        <div className="hidden min-w-0 items-center gap-2.5 text-sm text-[var(--color-ink-3)] lg:flex">
          {breadcrumbs.map((crumb, idx) => (
            <div key={idx} className="flex items-center gap-2.5">
              {idx > 0 && <span className="text-[var(--color-rule)]">/</span>}
              {crumb.page ? (
                <button
                  type="button"
                  onClick={() => setCurrentPage(crumb.page!)}
                  className="hover:text-[var(--color-ink)] transition-colors cursor-pointer"
                >
                  {crumb.label}
                </button>
              ) : (
                <span className={idx === breadcrumbs.length - 1 ? 'truncate text-[var(--color-ink-2)]' : ''}>
                  {crumb.label}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Sync indicator */}
          {user && (
            <div
              className="hidden sm:flex items-center gap-1.5"
              style={{
                fontSize: 'var(--text-3xs)',
                fontFamily: 'var(--font-mono)',
                color: 'var(--color-ink-3)',
                letterSpacing: 'var(--track-kicker)',
                textTransform: 'uppercase',
              }}
            >
              {syncing ? (
                <>
                  <Cloud size={12} className="text-[var(--color-accent)]" />
                  <span>Syncing</span>
                </>
              ) : syncService.isSyncing() ? (
                <>
                  <Cloud size={12} className="text-[var(--color-success)]" />
                  <span>Synced</span>
                </>
              ) : (
                <>
                  <CloudOff size={12} />
                  <span>Local</span>
                </>
              )}
            </div>
          )}

          {/* Theme Toggle — Skiper26-style yin/yang */}
          <button
            type="button"
            onClick={(e) => toggleTheme(e)}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="btn-icon cursor-pointer text-[var(--color-ink-3)] hover:text-[var(--color-accent)] transition-colors"
            aria-label="Toggle theme"
          >
            <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="size-[18px]">
              <motion.g
                animate={{ rotate: isDark ? 0 : -180 }}
                transition={{ ease: 'easeInOut', duration: 0.8 }}
              >
                <path
                  d="M120 67.5C149.25 67.5 172.5 90.75 172.5 120C172.5 149.25 149.25 172.5 120 172.5"
                  fill="currentColor"
                />
                <path
                  d="M120 67.5C90.75 67.5 67.5 90.75 67.5 120C67.5 149.25 90.75 172.5 120 172.5"
                  fill={isDark ? 'var(--color-paper)' : 'var(--color-ink)'}
                />
              </motion.g>
              <motion.path
                animate={{ rotate: isDark ? 0 : 180 }}
                transition={{ ease: 'easeInOut', duration: 0.8 }}
                d="M120 3.75C55.5 3.75 3.75 55.5 3.75 120C3.75 184.5 55.5 236.25 120 236.25C184.5 236.25 236.25 184.5 236.25 120C236.25 55.5 184.5 3.75 120 3.75ZM120 214.5V172.5C90.75 172.5 67.5 149.25 67.5 120C67.5 90.75 90.75 67.5 120 67.5V25.5C172.5 25.5 214.5 67.5 214.5 120C214.5 172.5 172.5 214.5 120 214.5Z"
                fill="currentColor"
              />
            </svg>
          </button>

          <button 
            type="button" 
            onClick={togglePerformanceMode}
            title={performanceMode === 'auto' ? "Switch to High Performance Mode (disable 3D stars)" : "Switch to Default Mode (enable 3D stars)"}
            className={`btn-icon cursor-pointer ${performanceMode === 'high-performance' ? 'text-[var(--color-accent)] animate-pulse bg-[var(--color-accent-08)]' : 'text-[var(--color-ink-3)]'}`}
          >
            {performanceMode === 'high-performance' ? <ZapOff size={15} strokeWidth={1.6} /> : <Zap size={15} strokeWidth={1.6} />}
          </button>

          {!loading && !user ? (
            /* Not logged in — show Sign In button */
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="btn btn-ghost flex items-center gap-2 cursor-pointer"
              style={{
                fontSize: 'var(--text-2xs)',
                fontFamily: 'var(--font-mono)',
                height: '36px',
                padding: '0 var(--space-xs)',
                borderRadius: 'var(--radius-input)',
              }}
            >
              <LogIn size={14} />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          ) : (
            /* Logged in — show user menu */
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="row-hover flex items-center gap-2.5 rounded-md border border-[var(--color-rule)] py-1 pl-1 pr-3 text-sm cursor-pointer"
              >
                <span className="grid size-7 place-items-center rounded gold-fill mono text-[10px]">{initials}</span>
                <span className="hidden text-[var(--color-ink-2)] sm:inline">{displayName}</span>
                <ChevronDown size={13} className="text-[var(--color-ink-3)]" />
              </button>

              {/* Dropdown */}
              {menuOpen && (
                <div
                  className="absolute right-0 mt-2 w-48 z-30"
                  style={{
                    background: 'var(--color-paper-2)',
                    border: 'var(--rule-hair) solid var(--color-rule)',
                    borderRadius: 'var(--radius-input)',
                    padding: 'var(--space-3xs)',
                    boxShadow: '0 8px 24px oklch(0% 0 0 / 0.4)',
                  }}
                >
                  {user && (
                    <div
                      style={{
                        padding: 'var(--space-3xs) var(--space-2xs)',
                        fontSize: 'var(--text-3xs)',
                        fontFamily: 'var(--font-mono)',
                        color: 'var(--color-ink-3)',
                        borderBottom: 'var(--rule-hair) solid var(--color-rule-2)',
                        marginBottom: 'var(--space-3xs)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {user.email}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage('Profile')
                      setMenuOpen(false)
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-2xs)',
                      width: '100%',
                      padding: 'var(--space-3xs) var(--space-2xs)',
                      fontSize: 'var(--text-2xs)',
                      color: 'var(--color-ink-2)',
                      background: 'none',
                      border: 'none',
                      borderRadius: 'var(--radius-input)',
                      cursor: 'pointer',
                      transition: 'background var(--dur-short) var(--ease-out)',
                      textAlign: 'left',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--color-accent-05)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    Profile
                  </button>
                  {user && (
                    <button
                      type="button"
                      onClick={async () => {
                        await signOut()
                        setMenuOpen(false)
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-2xs)',
                        width: '100%',
                        padding: 'var(--space-3xs) var(--space-2xs)',
                        fontSize: 'var(--text-2xs)',
                        color: 'var(--color-danger)',
                        background: 'none',
                        border: 'none',
                        borderRadius: 'var(--radius-input)',
                        cursor: 'pointer',
                        transition: 'background var(--dur-short) var(--ease-out)',
                        textAlign: 'left',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'oklch(64% 0.16 25 / 0.06)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    >
                      <LogOut size={13} />
                      Sign Out
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Close dropdown when clicking outside */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setMenuOpen(false)}
        />
      )}
    </>
  )
}
