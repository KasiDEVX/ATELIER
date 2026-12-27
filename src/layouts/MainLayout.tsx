import { useEffect, useRef, useState } from 'react'
import { Ellipsis, Terminal } from 'lucide-react'
import { Sidebar, navItems } from '../components/Sidebar'
import { Header } from '../components/Header'
import './navigation.css'

interface BreadcrumbItem {
  label: string
  page?: string
}

interface MainLayoutProps {
  reviewing: boolean
  hasCurrentQuest: boolean
  currentPage: string
  setCurrentPage: (page: string) => void
  breadcrumbs: BreadcrumbItem[]
  syncing?: boolean
  userIsDev?: boolean
  focusMinutes?: number
  weeklyTarget?: number
  userDisplayName?: string
  performanceMode?: 'auto' | 'high-performance'
  togglePerformanceMode?: () => void
  children: React.ReactNode
}

export function MainLayout({ 
  reviewing, hasCurrentQuest, currentPage,
  setCurrentPage, 
  breadcrumbs, 
  syncing, 
  userIsDev, 
  focusMinutes, 
  weeklyTarget, 
  userDisplayName, 
  performanceMode,
  togglePerformanceMode,
  children 
}: MainLayoutProps) {
  const [more, setMore] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const activePage = reviewing ? 'Questline' : currentPage
  const mobileItems = navItems.filter(item => item.page !== 'QuestDetail' || hasCurrentQuest)
  if (userIsDev) mobileItems.push({ label:'Developer panel', page:'DeveloperMode', icon:Terminal, short:'Dev' })
  const mobileNav = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!more) return
    const closeOutside = (event: Event) => {
      if (!mobileNav.current?.contains(event.target as Node)) setMore(false)
    }
    const onResize = () => setMore(false)
    window.addEventListener('resize', onResize)
    document.addEventListener('focusin', closeOutside)
    document.addEventListener('pointerdown', closeOutside)
    return () => {
      window.removeEventListener('resize', onResize)
      document.removeEventListener('focusin', closeOutside)
      document.removeEventListener('pointerdown', closeOutside)
    }
  }, [more])
  const navigate = (page: string) => {
    setMore(false)
    setCurrentPage(page)
  }
  return (
    <div className="study-shell min-h-screen text-[var(--color-ink)] lg:flex">

      {/* Desktop Sidebar */}
      <Sidebar hasCurrentQuest={hasCurrentQuest} currentPage={activePage} setCurrentPage={setCurrentPage} userIsDev={userIsDev} focusMinutes={focusMinutes} weeklyTarget={weeklyTarget} />

      {/* Main Layout Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Header */}
        <Header 
          currentPage={currentPage} 
          setCurrentPage={setCurrentPage} 
          breadcrumbs={breadcrumbs} 
          syncing={syncing} 
          userDisplayName={userDisplayName} 
          performanceMode={performanceMode}
          togglePerformanceMode={togglePerformanceMode}
        />

        {/* Main Content Area */}
        <main id="study-main" tabIndex={-1} className="outline-none relative z-10 flex-1 px-5 pb-28 pt-8 lg:px-10 lg:pt-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav ref={mobileNav} onKeyDown={e => {
        if (more && e.key === 'Escape') {
          setMore(false)
          menuButton.current?.focus()
        }
      }} className="mobile-nav atelier-mobile glass fixed inset-x-3 bottom-3 z-30 mx-auto flex max-w-md items-stretch gap-1 rounded-2xl p-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] lg:hidden" aria-label="Mobile">
        {more && (
          <div className="study-more" id="more-navigation">
            {mobileItems.slice(4).map(({label, page, icon: Icon}, i) =>
              <button key={page} type="button" autoFocus={i === 0} onClick={() => navigate(page)}
                aria-current={activePage === page ? 'page' : undefined}>
                <Icon size={19} strokeWidth={1.7}/>{label}
              </button>)}
          </div>
        )}
        {mobileItems.slice(0,4).map(({ label, page, icon: Icon, short }) => (
          <button key={page} type="button" onClick={() => navigate(page)} aria-label={label}
            aria-current={activePage === page ? 'page' : undefined}
            data-active={activePage === page} className="mobile-nav-item">
            <Icon size={20} strokeWidth={activePage === page ? 2 : 1.7} />
            <span>{short}</span>
          </button>
        ))}
        <button type="button" className="mobile-nav-item" ref={menuButton} aria-controls={more ? "more-navigation" : undefined} aria-expanded={more} data-active={more || mobileItems.slice(4).some(item => item.page === activePage)}
          onClick={() => setMore(!more)}>
          <Ellipsis size={20}/>More
        </button>
      </nav>
    </div>
  )
}
