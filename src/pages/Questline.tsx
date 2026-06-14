import { useRef } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { BookOpen } from 'lucide-react'
import { QuestCard } from '../components/QuestCard'
import { learningPath, QuestSection } from '../data/learningPath'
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

interface TimelineModuleProps {
  section: QuestSection
  userProgress: UserProgress
  setCurrentPage: (page: string) => void
  setSelectedQuestId: (id: string) => void
}

function TimelineModule({ section, userProgress, setCurrentPage, setSelectedQuestId }: TimelineModuleProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const details = categoryDetails[section.category] || { moduleName: 'Module', subtitle: 'Developer Questline' }
  const isUnlocked = progressService.isQuestlineUnlocked(section.category, userProgress)

  // Track scroll progress of this module section relative to the viewport
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 80%", "end 60%"]
  })

  // Smooth out scroll tracking using spring physics
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 25,
    restDelta: 0.001
  })

  return (
    <motion.div 
      ref={containerRef}
      variants={lift} 
      className={`space-y-6 relative ${!isUnlocked ? 'opacity-40' : ''}`}
    >
      {/* Module Title */}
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

      {/* Vertical Timeline Stack */}
      <div className="relative pl-6 sm:pl-12 space-y-8 py-2 overflow-visible">
        
        {/* Scroll-Linked Connection Thread */}
        <div className="absolute left-[9px] sm:left-[21px] top-6 bottom-6 w-[2px] pointer-events-none select-none">
          {/* Backing grey trail */}
          <div className="absolute inset-0 bg-[var(--color-rule)]/40 rounded-full" />
          {/* Glowing gold connector active trail */}
          {isUnlocked && (
            <motion.div 
              className="absolute top-0 left-0 right-0 bg-gradient-to-b from-[var(--color-accent)] to-[#B8860B] rounded-full"
              style={{ 
                height: '100%',
                transformOrigin: 'top',
                scaleY
              }}
            />
          )}
        </div>

        {/* Quest cards connected to the path */}
        {section.quests.map((q, i) => {
          const state = progressService.getQuestState(q, userProgress)
          const isDone = state === 'done'
          const isCurrent = state === 'active'

          return (
            <div key={q.id} className="relative flex items-center group overflow-visible">
              
              {/* Connector Dot node */}
              <div className="absolute left-[-26px] sm:left-[-40px] top-1/2 -translate-y-1/2 z-20 flex items-center justify-center pointer-events-none">
                {isCurrent && isUnlocked && (
                  <span className="absolute size-4 rounded-full border border-[var(--color-accent)] bg-[var(--color-accent-07)] animate-ping" />
                )}
                <div 
                  className={`size-3 rounded-full border-2 transition-all duration-300 ${
                    isDone && isUnlocked
                      ? 'bg-emerald-400 border-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]' 
                      : isCurrent && isUnlocked
                        ? 'bg-[var(--color-accent)] border-[var(--color-accent-3)] shadow-[0_0_8px_rgba(212,175,55,0.4)]'
                        : 'bg-[var(--color-paper-3)] border-[var(--color-rule-4)]'
                  }`}
                />
              </div>

              {/* Horizontal Connecting line */}
              <div 
                className="absolute left-[-20px] sm:left-[-28px] top-1/2 -translate-y-1/2 h-px bg-[var(--color-rule)]/50 pointer-events-none group-hover:bg-[var(--color-accent-soft)] transition-colors"
                style={{ width: '20px' }}
              />

              {/* Viewport-triggered slide reveal wrap */}
              <motion.div 
                className="flex-1 min-w-0"
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-8% 0px -8% 0px" }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                <QuestCard
                  quest={q}
                  state={state}
                  index={i}
                  completedObjectivesCount={progressService.getCompletedObjectivesCount(q, userProgress)}
                  onClick={() => {
                    if (state !== 'locked' && isUnlocked) {
                      setSelectedQuestId(q.id)
                      setCurrentPage('QuestDetail')
                    }
                  }}
                />
              </motion.div>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}

export function Questline({ userProgress, setCurrentPage, setSelectedQuestId }: QuestlineProps) {
  return (
    <motion.div initial="hidden" animate="show" className="space-y-12 pb-12">
      {/* Hero Header */}
      <motion.div variants={lift} className="surface-2 gold-edge rounded-2xl p-6 sm:p-10 relative overflow-hidden">
        <div className="relative z-10">
          <span className="kicker mb-3">Mastery Map</span>
          <h1 className="type-hero display leading-[1.04] text-[var(--color-ink)] mt-2">
            Explore <span className="display-accent">Questlines</span>.
          </h1>
          <p className="mt-4 max-w-[56ch] text-[15px] leading-[1.7] text-[var(--color-ink-2)] font-light">
            Each chapter represents a milestone in web engineering. Progress through sequential challenges, submit code to unlock advanced levels, and earn XP.
          </p>
        </div>
      </motion.div>

      {/* Chapters Outline as vertical timeline modules */}
      <div className="space-y-12 max-w-4xl mx-auto">
        {learningPath.map((section) => (
          <TimelineModule
            key={section.category}
            section={section}
            userProgress={userProgress}
            setCurrentPage={setCurrentPage}
            setSelectedQuestId={setSelectedQuestId}
          />
        ))}
      </div>
    </motion.div>
  )
}

export default Questline
