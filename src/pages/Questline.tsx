import { motion } from 'framer-motion'
import { BookOpen } from 'lucide-react'
import { QuestCard } from '../components/QuestCard'
import { learningPath } from '../data/learningPath'
import { UserProgress } from '../data/userProgress'
import { progressService } from '../services/progressService'

interface QuestlineProps {
  userProgress: UserProgress
  setCurrentPage: (page: string) => void
  setSelectedQuestId: (id: string) => void
}

const lift = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
}

const categoryDetails: Record<string, { moduleName: string; subtitle: string }> = {
  HTML: { moduleName: 'Module 1', subtitle: 'Core Interface Construction & Semantics' },
  CSS: { moduleName: 'Module 2', subtitle: 'Styling, Layouts & Animation Systems' },
  JavaScript: { moduleName: 'Module 3', subtitle: 'Dynamic Behavior & Async Architecture' },
  React: { moduleName: 'Module 4', subtitle: 'Component-driven Client Engineering' },
}

export function Questline({ userProgress, setCurrentPage, setSelectedQuestId }: QuestlineProps) {
  return (
    <motion.div initial="hidden" animate="show" className="space-y-12 pb-12">
      {/* Hero Header */}
      <motion.div variants={lift} className="surface-2 gold-edge rounded-2xl p-6 sm:p-10 relative overflow-hidden">
        <div className="relative z-10">
          <span className="kicker mb-3">HTML Foundations</span>
          <h1 className="type-hero display leading-[1.04] text-[var(--color-ink)] mt-2">
            Explore <span className="display-accent">Questlines</span>.
          </h1>
          <p className="mt-4 max-w-[56ch] text-[15px] leading-[1.7] text-[var(--color-ink-2)] font-light">
            Each chapter represents a milestone in web engineering. Progress through sequential challenges, submit code to unlock advanced levels, and earn XP.
          </p>
        </div>
      </motion.div>

      {/* Chapters Outline */}
      {learningPath.map((section) => {
        const details = categoryDetails[section.category] || { moduleName: 'Module', subtitle: 'Developer Questline' }
        const isUnlocked = progressService.isQuestlineUnlocked(section.category, userProgress)

        return (
          <motion.div key={section.category} variants={lift} className={`space-y-6 ${!isUnlocked ? 'opacity-40' : ''}`}>
            <div className="flex items-center justify-between border-b border-[var(--color-rule)] pb-4">
              <div className="flex items-center gap-3">
                <div className={`grid size-9 place-items-center rounded-lg ${isUnlocked ? 'gold-fill' : 'surface-3 text-[var(--color-ink-3)] border border-[var(--color-rule)]'}`}>
                   <BookOpen size={16} strokeWidth={1.6} />
                </div>
                <div>
                  <h3 className="display text-base font-medium text-[var(--color-ink)]">{details.moduleName}</h3>
                  <div className="mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-3)] mt-0.5">{details.subtitle}</div>
                </div>
              </div>
              <span className="mono text-[10px] text-[var(--color-ink-3)]">{section.quests.length} Quests</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {section.quests.map((q, i) => {
                const state = progressService.getQuestState(q, userProgress)
                return (
                  <QuestCard
                    key={q.id}
                    quest={q}
                    state={state}
                    index={i}
                    completedObjectivesCount={progressService.getCompletedObjectivesCount(q, userProgress)}
                    onClick={() => {
                      if (state !== 'locked') {
                        setSelectedQuestId(q.id)
                        setCurrentPage('QuestDetail')
                      }
                    }}
                  />
                )
              })}
            </div>
          </motion.div>
        )
      })}
    </motion.div>
  )
}
export default Questline
