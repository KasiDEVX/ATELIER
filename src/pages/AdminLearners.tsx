import { Fragment, useEffect, useState } from 'react'
import { Search, Users, UserCheck, Activity, BookOpen, RefreshCw, ChevronLeft, ChevronRight, ShieldCheck, ArrowUpRight } from 'lucide-react'
import { fetchLearners, type LearnerPage, type LearnerSummary } from '../lib/adminLearners'
import { learningPaths, pathLabels, getQuestById, type PathId } from '../data/learningPath'
import { achievements } from '../data/achievements'

const fmtDate = (value: string | null) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString() : '—'
const fmtNumber = (value: number | null) => value === null ? '—' : value.toLocaleString()
const pathIds = Object.keys(learningPaths) as PathId[]
const knownAchievements = new Map(achievements.map(a => [a.id, a.title]))
const questIds = new Set(Object.values(learningPaths).flatMap(s => s.flatMap(c => c.quests.map(q => q.id))))
const completedIds = (learner: LearnerSummary) => new Set(learner.completedQuestIds.filter(id => questIds.has(id)))
const matchingAchievements = (learner: LearnerSummary) => Array.from(new Set(learner.achievementIds)).filter(id => knownAchievements.has(id))

function LearnerDetails({ learner }: { learner: LearnerSummary }) {
  const completed = completedIds(learner)
  const earned = matchingAchievements(learner)
  const currentQuest = learner.activeQuest ? getQuestById(learner.activeQuest) : null
  return <div className="surface-2 rounded-xl p-5 border border-[var(--color-rule)] space-y-5" aria-label="Selected learner details">
    <div>
      <div className="mono text-xs uppercase tracking-wider text-[var(--color-ink-3)]">Learner details · read-only</div>
      <h3 className="text-lg font-semibold break-all mt-1">{learner.email || 'No email'}</h3>
      <p className="mono text-xs break-all text-[var(--color-ink-3)]">{learner.id}</p>
    </div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {[['Practice XP', fmtNumber(learner.xp)], ['Level', fmtNumber(learner.level)], ['Streak', fmtNumber(learner.streak)], ['Study minutes', fmtNumber(learner.studyMinutes)]].map(([label, value]) =>
        <div key={label} className="p-3 rounded-lg border border-[var(--color-rule)]"><p className="text-xs text-[var(--color-ink-3)]">{label}</p><strong className="text-xl">{value}</strong></div>)}
    </div>
    <dl className="grid sm:grid-cols-2 gap-3 text-sm">
      <div><dt className="text-xs text-[var(--color-ink-3)]">Joined</dt><dd>{fmtDate(learner.createdAt)}</dd></div>
      <div><dt className="text-xs text-[var(--color-ink-3)]">Last sign-in (Supabase Auth)</dt><dd>{fmtDate(learner.lastSignInAt)}</dd></div>
      <div><dt className="text-xs text-[var(--color-ink-3)]">Last progress sync</dt><dd>{fmtDate(learner.updatedAt)}</dd></div>
      <div><dt className="text-xs text-[var(--color-ink-3)]">Current quest</dt><dd>{currentQuest?.title || '—'}</dd></div>
    </dl>
    <div>
      <h4 className="font-semibold mb-3">Learning paths</h4>
      <div className="grid sm:grid-cols-2 gap-3">
        {pathIds.map(id => {
          const quests = learningPaths[id].flatMap(s => s.quests)
          const count = quests.filter(q => completed.has(q.id)).length
          return <div key={id} className="p-3 border border-[var(--color-rule)] rounded-lg">
            <div className="flex justify-between text-xs gap-2 mb-2"><span>{pathLabels[id]}</span><span>{count}/{quests.length}</span></div>
            <progress aria-label={pathLabels[id] + ' completed'} value={count} max={quests.length} className="w-full h-2 accent-emerald-500"/>
            {count > 0 && <details className="mt-2 text-xs"><summary className="cursor-pointer text-[var(--color-ink-2)]">Completed quests</summary><ul className="mt-2 space-y-1">{quests.filter(q => completed.has(q.id)).map(q => <li key={q.id}>✓ {q.title}</li>)}</ul></details>}
          </div>
        })}
      </div>
    </div>
    <div>
      <h4 className="font-semibold mb-2">Achievements ({earned.length})</h4>
      {earned.length ? <div className="flex flex-wrap gap-2">{earned.map(id => <span key={id} className="text-xs rounded-full border border-[var(--color-rule)] px-3 py-1">{knownAchievements.get(id)}</span>)}</div> : <p className="text-sm text-[var(--color-ink-3)]">No synced achievements.</p>}
    </div>
    <p className="text-xs text-[var(--color-ink-3)]">Practice stats are client-reported, not verified rankings. Missing progress is shown separately. No source code, answers, credentials or session tokens are displayed.</p>
  </div>
}

export function AdminLearners() {
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [refresh, setRefresh] = useState(0)
  const [data, setData] = useState<LearnerPage | null>(null)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  useEffect(() => {
    const abort = new AbortController()
    setData(null)
    setSelected(null)
    setError('')
    void fetchLearners(search, page, abort.signal).then(result => {
      if (!abort.signal.aborted) setData(result)
    }).catch(err => {
      if (!abort.signal.aborted) setError(err instanceof Error ? err.message : 'Learner data is unavailable.')
    })
    return () => abort.abort()
  }, [search, page, refresh])
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setSearch(query.trim())
    setPage(0)
    setRefresh(r => r + 1)
  }
  const stats = data ? [
    { label: 'Registered accounts', value: data.overview.registered, icon: Users },
    { label: 'Confirmed email', value: data.overview.confirmed, icon: UserCheck },
    { label: 'Accounts signed in (last 7 days)', value: data.overview.signedIn7d, icon: Activity },
    { label: 'Completed onboarding', value: data.overview.onboarded, icon: BookOpen },
  ] : []
  return <section className="space-y-4">
    <div className="flex items-start gap-2 text-xs text-[var(--color-ink-3)]"><ShieldCheck size={16} className="shrink-0 text-emerald-500"/> Only the server-authorized administrator can read this data. No ability to impersonate or modify learner accounts.</div>
    <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
      <label className="flex-1 min-w-0 text-xs font-semibold">Find a learner
        <input type="search" value={query} maxLength={254} placeholder="Search email or exact user ID" onChange={e => setQuery(e.target.value)} className="block mt-1 w-full min-w-0 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] p-3 text-sm font-normal"/>
      </label>
      <button type="submit" className="btn btn-primary h-11 px-4 flex items-center gap-2"><Search size={15}/> Search</button>
      <button type="button" className="btn h-11 px-3 border border-[var(--color-rule)] rounded-lg flex items-center gap-2" onClick={() => setRefresh(r => r + 1)}><RefreshCw size={15}/> Refresh</button>
    </form>
    {error ? <p role="alert" className="surface-2 border border-[var(--color-rule)] rounded-lg p-4">{error}</p> : !data ? <p role="status" className="p-4 text-sm text-[var(--color-ink-3)]">Loading learner overview…</p> : <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map(({ label, value, icon: Icon }) => <div key={label} className="surface-2 rounded-xl p-4 border border-[var(--color-rule)] min-w-0"><Icon size={16} className="text-emerald-500 mb-2"/><p className="text-xs text-[var(--color-ink-3)]">{label}</p><p className="text-2xl font-semibold mt-1">{value.toLocaleString()}</p></div>)}
      </div>
      <div className="surface-2 rounded-xl border border-[var(--color-rule)] p-4 space-y-3">
        <div className="flex justify-between items-center"><h3 className="font-semibold">Learners</h3><span className="mono text-xs text-[var(--color-ink-3)]">{data.matching} matching</span></div>
        {!data.learners.length && <p className="text-sm text-[var(--color-ink-3)]">No matching accounts.</p>}
        {data.learners.map(l => <Fragment key={l.id}><button type="button" onClick={() => setSelected(l.id === selected ? null : l.id)} aria-expanded={l.id === selected} className="w-full text-left grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border border-[var(--color-rule)] rounded-lg p-3 hover:border-emerald-500 focus-visible:outline focus-visible:outline-emerald-500">
          <div className="min-w-0"><div className="font-semibold text-sm break-all">{l.email || 'No email'}</div><div className="text-xs text-[var(--color-ink-3)] mt-1">{l.emailConfirmed ? 'Confirmed' : 'Unconfirmed'} · {l.onboarded ? 'Onboarded' : l.hasProgress ? 'Not onboarded' : 'No synced progress'}</div><div className="text-xs text-[var(--color-ink-3)] mt-1">{l.chosenPath || 'No path selected'} · {fmtNumber(l.xp)} XP · {completedIds(l).size} quests</div></div>
          <ArrowUpRight size={18} className="text-emerald-500"/>
        </button>{l.id === selected && <LearnerDetails learner={l}/>}</Fragment>)}
        <div className="flex items-center justify-between text-xs pt-2">
          <button type="button" disabled={!page} onClick={() => setPage(p => p - 1)} className="p-2 rounded-lg border border-[var(--color-rule)] disabled:opacity-40 flex items-center gap-1"><ChevronLeft size={15}/>Previous</button>
          <span>Page {page + 1} of {Math.max(1, Math.ceil(data.matching / 25))}</span>
          <button type="button" disabled={(page + 1) * 25 >= data.matching || page >= 10000} onClick={() => setPage(p => p + 1)} className="p-2 rounded-lg border border-[var(--color-rule)] disabled:opacity-40 flex items-center gap-1">Next<ChevronRight size={15}/></button>
        </div>
      </div>
    </>}
  </section>
}
