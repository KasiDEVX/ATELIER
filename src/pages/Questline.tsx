import { useRef, useState } from 'react'
import { Check, ChevronDown, LocateFixed, Search, Monitor, Terminal, Code2, Calculator, Trophy } from 'lucide-react'
import { QuestCard } from '../components/QuestCard'
import { useAuth } from '../contexts/AuthContext'
import { questSummary } from '../hooks/useQuestDraft'
import { getPathSections, getPathId, pathLabels, type PathId, type Quest } from '../data/learningPath'
import type { UserProgress } from '../data/userProgress'
import { progressService } from '../services/progressService'
import './Questline.css'

interface QuestlineProps {
  switchPath: (path: PathId) => void
  userProgress: UserProgress
  setCurrentPage: (page: string) => void
  setSelectedQuestId: (id: string) => void
}

const symbols = { frontend: Monitor, c: Terminal, cpp: Code2, aptitude: Calculator }
const paths = Object.keys(pathLabels) as PathId[]

function matchesTopic(quest: Quest, query: string) {
  return [quest.title, quest.description, ...quest.objectives.map(o => o.description)]
    .some(text => text.toLowerCase().includes(query))
}

export function Questline({ userProgress, setCurrentPage, setSelectedQuestId, switchPath }: QuestlineProps) {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [challengesOnly, setChallengesOnly] = useState(false)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [showPrevious, setShowPrevious] = useState(false)
  const outline = useRef<HTMLDivElement>(null)
  const selected = getPathId(userProgress.chosenPath)
  const sections = getPathSections(selected)
  const challenges = sections.flatMap(section => section.quests).filter(quest => quest.isBossQuest)
  const completed = new Set([...userProgress.completedQuests, ...userProgress.completedBossQuests])
  const finished = (quest: Quest) => completed.has(quest.id)
  const current = progressService.getActiveQuestForPath(selected, userProgress)
  const query = search.trim().toLowerCase()
  const modules = sections.map(({ category, quests }) => {
    const activeIndex = quests.findIndex(quest => quest.id === current)
    const matches = quests.filter(quest => (!challengesOnly || quest.isBossQuest)
      && (category.toLowerCase().includes(query) || matchesTopic(quest, query)))
    const open = expanded[category] ?? (challengesOnly || !!query || activeIndex >= 0)
    return { category, quests, activeIndex, matches, open }
  })
  const count = modules.reduce((sum, module) => sum + module.matches.length, 0)

  function resetOutline(value = '') {
    setSearch(value)
    setExpanded({})
    setShowPrevious(false)
  }

  function choosePath(path: PathId) {
    resetOutline()
    setChallengesOnly(false)
    if (path !== selected) switchPath(path)
  }

  function jumpToCurrent() {
    resetOutline()
    setChallengesOnly(false)
    requestAnimationFrame(() => {
      const button = outline.current?.querySelector<HTMLButtonElement>('[aria-current="step"]')
      button?.focus({ preventScroll: true })
      button?.scrollIntoView({ block: 'center' })
    })
  }

  return (
    <div className="learning-paths mx-auto max-w-5xl">
      <h1 className="display type-section">Learning paths</h1>
      <p className="hidden sm:block mt-2 text-[var(--color-ink-2)]">Pick a path to continue. Each one remembers where you left off.</p>

      <label className="block sm:hidden text-sm mt-4">
        Switch path
        <select className="mobile-path-select" value={selected} onChange={e => choosePath(e.target.value as PathId)}>
          {paths.map(path => {
            const all = getPathSections(path).flatMap(section => section.quests)
            return <option key={path} value={path}>{pathLabels[path]} · {all.filter(finished).length}/{all.length}</option>
          })}
        </select>
      </label>
      <div role="group" aria-label="Choose a learning path" className="mt-6 hidden sm:grid grid-cols-2 gap-3 md:grid-cols-4">
        {paths.map(path => {
          const quests = getPathSections(path).flatMap(section => section.quests)
          const done = quests.filter(finished).length
          const Symbol = symbols[path]
          return (
            <button key={path} type="button" aria-pressed={path === selected} className="path-choice"
              onClick={() => choosePath(path)}>
              <span className="path-symbol"><Symbol size={20}/>{path === selected && <Check size={17}/>}</span>
              <span className="font-medium">
                {pathLabels[path]}
              </span>
              <span className="path-meter" aria-hidden="true"><span style={{ width: (done / quests.length) * 100 + '%' }} /></span>
              <span className="text-xs text-[var(--color-ink-2)]">{done} of {quests.length} complete</span>
            </button>
          )
        })}
      </div>
      {selected !== 'frontend' && <p className="mt-3 text-sm text-[var(--color-ink-2)]">Practice preview · Answers are checked in your browser.</p>}

      <div className="mt-4 sm:mt-7 mb-2 sm:mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <label className="path-search">
          <Search size={18} aria-hidden="true" />
          <input type="search" value={search} onChange={event => resetOutline(event.target.value)}
            aria-label={'Search ' + pathLabels[selected]} placeholder="Search topics or quests" />
        </label>
        <button type="button" aria-pressed={challengesOnly} className="challenge-filter" onClick={() => {
          resetOutline()
          setChallengesOnly(!challengesOnly)
        }}>
          <Trophy size={16} aria-hidden="true" /> Challenges {challenges.filter(finished).length}/{challenges.length}
        </button>
        {current ? (
          <button type="button" className="path-link" onClick={jumpToCurrent} aria-label="Jump to current quest">
            <LocateFixed size={17} aria-hidden="true" /> <span className="hidden sm:inline">Jump to current quest</span><span className="sm:hidden">Current quest</span>
          </button>
        ) : <p role="status">Path complete · Open any chapter to review.</p>}
      </div>

      <div ref={outline}>
        {query && (
          <p role="status" className="mb-3 text-sm text-[var(--color-ink-2)]">
            {count ? count + (count === 1 ? ' match' : ' matches') : 'No matching quests'} in {pathLabels[selected]}.{' '}
            <button className="path-link" type="button" onClick={() => resetOutline()}>Clear search</button>
          </p>
        )}
        {modules.map(({ category, quests, activeIndex, matches, open }, i) => {
          if (!matches.length) return null
          const fold = !query && !challengesOnly && activeIndex > 0
          const visible = fold && !showPrevious ? matches.slice(activeIndex) : matches
          const previous = sections[i - 1]?.quests.at(-1)
          const id = 'chapter-' + i
          return (
            <section key={category} className="path-section">
              <h2>
                <button type="button" className="path-heading" aria-controls={id} aria-expanded={open}
                  onClick={() => setExpanded({ ...expanded, [category]: !open })}>
                  <span className="display type-xl">{category}</span>
                  <span className="ml-auto text-sm text-[var(--color-ink-2)]">
                    {quests.filter(finished).length} / {quests.length} complete
                  </span>
                  <ChevronDown size={18} aria-hidden="true" className={open ? 'rotate-180' : ''} />
                </button>
              </h2>
              <div hidden={!open} id={id} className="pb-5">
                {fold && (
                  <button className="path-link mb-2" type="button" aria-expanded={showPrevious} onClick={() => setShowPrevious(!showPrevious)}>
                    {showPrevious ? 'Hide' : 'Show'} {activeIndex} earlier {activeIndex === 1 ? 'quest' : 'quests'}
                  </button>
                )}
                <ol className={query || challengesOnly ? undefined : "quest-trail"}>
                  {visible.map(quest => {
                    const index = quests.indexOf(quest)
                    const state = progressService.getQuestState(quest, userProgress)
                    const summary = state === 'active' ? questSummary(user?.id, quest, userProgress) : null
                    return (
                      <li key={quest.id}>
                        <QuestCard
                          quest={quest}
                          state={state}
                          index={index}
                          last={index === quests.length - 1}
                          prerequisite={(quests[index - 1] ?? previous)?.title}
                          completedObjectivesCount={summary?.count}
                          started={summary?.started}
                          ready={summary?.ready}
                          onClick={() => {
                            setSelectedQuestId(quest.id)
                            setCurrentPage('QuestDetail')
                          }}
                        />
                      </li>
                    )
                  })}
                </ol>
                {!query && quests.every(finished) && <p className="chapter-reward"><Trophy size={20}/> {category} complete · {quests.length} quests cleared</p>}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
export default Questline
