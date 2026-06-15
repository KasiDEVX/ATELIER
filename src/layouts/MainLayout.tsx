import { LayoutGrid, BookOpen, Award, MessageSquareText, UserRound } from 'lucide-react'
import { Sidebar } from '../components/Sidebar'
import { Header } from '../components/Header'

interface BreadcrumbItem {
  label: string
  page?: string
}

interface MainLayoutProps {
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

const mobileNavItems = [
  { label: 'Overview', page: 'Dashboard', icon: LayoutGrid },
  { label: 'Questlines', page: 'Questline', icon: BookOpen },
  { label: 'Achievements', page: 'Achievements', icon: Award },
  { label: 'Mentor', page: 'Mentor', icon: MessageSquareText },
]

export function MainLayout({ 
  currentPage, 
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
  return (
    <div className="grain min-h-screen text-[var(--color-ink)] lg:flex">
      {/* Background visual effects */}
      <div className="atmosphere" />

      {/* Desktop Sidebar */}
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} userIsDev={userIsDev} focusMinutes={focusMinutes} weeklyTarget={weeklyTarget} />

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
        <main className="relative z-10 flex-1 px-5 pb-28 pt-8 lg:px-10 lg:pt-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav glass fixed inset-x-3 bottom-3 z-30 mx-auto flex max-w-md items-stretch gap-1 rounded-2xl p-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] lg:hidden" aria-label="Mobile">
        {mobileNavItems.map(({ label, page, icon: Icon }) => {
          const isActive = currentPage === page || (page === 'Questline' && currentPage === 'QuestDetail')
          return (
            <button
              type="button"
              key={label}
              onClick={() => setCurrentPage(page)}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
              data-active={isActive}
              className="mobile-nav-item"
            >
              <Icon size={17} strokeWidth={1.6} />
              <span>{label}</span>
            </button>
          )
        })}
        <button
          type="button"
          aria-label="Profile"
          onClick={() => setCurrentPage('Profile')}
          data-active={currentPage === 'Profile'}
          className="mobile-nav-item"
        >
          <UserRound size={17} strokeWidth={1.6} />
          <span>Profile</span>
        </button>
      </nav>
    </div>
  )
}
