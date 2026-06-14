import { Search, Compass, ChevronDown } from 'lucide-react'

interface BreadcrumbItem {
  label: string
  page?: string
}

interface HeaderProps {
  currentPage: string
  setCurrentPage: (page: string) => void
  breadcrumbs: BreadcrumbItem[]
}

export function Header({ currentPage, setCurrentPage, breadcrumbs }: HeaderProps) {
  // Map page names to human-readable names for mobile title
  const pageTitles: Record<string, string> = {
    Dashboard: 'Overview',
    Questline: 'Questlines',
    QuestDetail: 'Quest Detail',
    Achievements: 'Achievements',
    Mentor: 'Mentor',
    Profile: 'Profile Settings',
  }

  return (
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
        <button type="button" aria-label="Search" className="btn-icon">
          <Search size={15} strokeWidth={1.6} />
        </button>
        <button
          type="button"
          onClick={() => setCurrentPage('Profile')}
          className="row-hover flex items-center gap-2.5 rounded-md border border-[var(--color-rule)] py-1 pl-1 pr-3 text-sm cursor-pointer"
        >
          <span className="grid size-7 place-items-center rounded gold-fill mono text-[10px]">AK</span>
          <span className="hidden text-[var(--color-ink-2)] sm:inline">Alex Kim</span>
          <ChevronDown size={13} className="text-[var(--color-ink-3)]" />
        </button>
      </div>
    </header>
  )
}
