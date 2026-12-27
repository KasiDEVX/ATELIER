import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ChevronDown, ChevronRight, Cloud, CloudOff, LogIn, LogOut, Moon, Sun, UserRound, Zap, Volume2, VolumeX } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { AuthModal } from './AuthModal'
import { syncService } from '../services/syncService'
import { getSoundMuted, hasSoundAssets, setSoundMuted, subscribeSoundMute } from '../lib/soundEffects'

interface HeaderProps {
  currentPage: string
  setCurrentPage: (page: string) => void
  breadcrumbs: { label: string, page?: string }[]
  syncing?: boolean
  userDisplayName?: string
  performanceMode?: 'auto' | 'high-performance'
  togglePerformanceMode?: () => void
}

const titles: Record<string, string> = {
  Dashboard: 'Home', Questline: 'Learning paths', QuestDetail: 'Quest',
  Mentor: 'AI Mentor', Profile: 'My profile', DeveloperMode: 'Developer panel',
}

export function Header({
  currentPage, setCurrentPage, breadcrumbs, syncing, userDisplayName,
  performanceMode = 'auto', togglePerformanceMode,
}: HeaderProps) {
  const { user, signOut, loading } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const account = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    function closeOutside(event: Event) {
      if (!account.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [menuOpen])

  const displayName = userDisplayName?.trim() || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Traveler'
  const initials = displayName.split(/\s+/).slice(0, 2).map((part: string) => part[0]).join('').toUpperCase()
  const cloud = syncing || syncService.isSyncing()
  const SyncIcon = cloud ? Cloud : CloudOff
  const themeLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode'
  const ThemeIcon = isDark ? Sun : Moon
  const performance = performanceMode === 'high-performance'
  const soundMuted = useSyncExternalStore(subscribeSoundMute, getSoundMuted, () => false)
  const SoundIcon = soundMuted ? VolumeX : Volume2

  return (
    <>
      <header className="atelier-topbar">
        <div className="flex min-w-0 items-center gap-2.5 lg:hidden">
          <button type="button" className="shrink-0" aria-label="Atelier home" onClick={() => setCurrentPage('Dashboard')}>
            <img src="/favicon.png" alt="" width={32} height={32} className="rounded-lg"/>
          </button>
          <span className="truncate font-medium">{titles[currentPage] || currentPage}</span>
        </div>

        <nav className="atelier-trail hidden lg:flex" aria-label="Breadcrumb">
          {breadcrumbs.map(({label, page}, i) => (
            <div key={i}>
              {i > 0 && <ChevronRight size={14} aria-hidden="true"/>}
              {page ? <button type="button" onClick={() => setCurrentPage(page)}>{label}</button>
                : <span aria-current="page" className="truncate">{label}</span>}
            </div>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {user && <span className="atelier-sync hidden sm:flex">
            <SyncIcon size={15} strokeWidth={1.7}/>
            {syncing ? 'Syncing' : cloud ? 'Cloud sync on' : 'Local only'}
          </span>}
          <button type="button" onClick={toggleTheme} title={themeLabel} aria-label="Toggle theme" className="atelier-icon">
            <ThemeIcon size={19} strokeWidth={1.7}/>
          </button>
          {!loading && !user ? (
            <button type="button" onClick={() => setAuthModalOpen(true)} className="atelier-account">
              <LogIn size={16}/> Sign in
            </button>
          ) : (
            <div className="relative" ref={account} onKeyDown={event => {
              if (event.key === 'Escape' && menuOpen) {
                setMenuOpen(false)
                trigger.current?.focus()
              }
            }}>
              <button type="button" ref={trigger} onClick={() => setMenuOpen(!menuOpen)}
                aria-label={'Account for ' + displayName} aria-expanded={menuOpen}
                aria-controls={menuOpen ? 'atelier-account-options' : undefined} className="atelier-account">
                <span className="atelier-avatar">{initials}</span>
                <span className="hidden truncate max-w-36 sm:inline">{displayName}</span>
                <ChevronDown size={14}/>
              </button>
              {menuOpen && (
                <div id="atelier-account-options" className="atelier-options">
                  <div className="truncate">{user?.email || displayName}</div>
                  <button type="button" onClick={() => { setMenuOpen(false); setCurrentPage('Profile') }}>
                    <UserRound size={17}/> My profile
                  </button>
                  {togglePerformanceMode && <button type="button" role="switch" aria-checked={performance}
                    aria-label="High performance mode" onClick={togglePerformanceMode}>
                    <Zap size={17}/> High performance <span>{performance ? 'On' : 'Off'}</span>
                  </button>}
                  <button type="button" role="switch" aria-checked={!soundMuted}
                    aria-label="Sound effects" aria-description={hasSoundAssets ? undefined : 'Sound clips are not installed yet'}
                    title={hasSoundAssets ? undefined : 'Sound clips are not installed yet'}
                    onClick={() => setSoundMuted(!soundMuted)}>
                    <SoundIcon size={17}/> Sound effects <span>{soundMuted ? 'Off' : 'On'}</span>
                  </button>
                  {user && <button type="button" onClick={() => { setMenuOpen(false); void signOut() }}>
                    <LogOut size={17}/> Sign out
                  </button>}
                </div>
              )}
            </div>
          )}
        </div>
      </header>
      {authModalOpen && <AuthModal open onClose={() => setAuthModalOpen(false)}/>}
    </>
  )
}
