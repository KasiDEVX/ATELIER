import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Beaker, Database, Award, Bug, Play, RotateCcw, ShieldCheck, 
  Terminal, User, CheckCircle2, ChevronRight, AlertCircle, Save
} from 'lucide-react'
import { ValidationSandbox } from './ValidationSandbox'
import { achievements } from '../data/achievements'
import { learningPath } from '../data/learningPath'
import { userProgress as defaultProgress, type UserProgress } from '../data/userProgress'
import { AdminLearners } from './AdminLearners'
import { progressService } from '../services/progressService'

type TabType = 'learners' | 'sandbox' | 'inspector' | 'tester' | 'debugger'

export function DeveloperMode() {
  const [activeTab, setActiveTab] = useState<TabType>('learners')
  // The original debugging tools now mutate only an ephemeral synthetic profile.
  const [userProgress, setSimulation] = useState<UserProgress>(() => structuredClone(defaultProgress))
  const updateProfile = (data: Partial<UserProgress>) => setSimulation(prev => ({ ...prev, ...data }))
  const resetProgress = () => setSimulation(structuredClone(defaultProgress))
  const xp = userProgress.xp
  const level = userProgress.level
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  
  // Custom manual state for editing JSON or values
  const [inputXp, setInputXp] = useState(xp.toString())
  const [inputLevel, setInputLevel] = useState(level.toString())

  const showStatusMsg = (msg: string) => {
    setSuccessMsg(msg)
    setTimeout(() => setSuccessMsg(null), 3000)
  }

  // ── Tab 1: Progress Inspector actions ──
  const handleUpdateStats = () => {
    const newXp = parseInt(inputXp, 10)
    const newLevel = parseInt(inputLevel, 10)
    
    if (isNaN(newXp) || isNaN(newLevel)) return

    updateProfile({
      xp: newXp,
      level: newLevel
    })
    showStatusMsg('Simulation stats updated.')
  }

  const handleJsonUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const jsonStr = formData.get('progressJson') as string
    try {
      const parsed = JSON.parse(jsonStr)
      updateProfile(parsed)
      showStatusMsg('Simulation updated with manual JSON overwrite.')
    } catch (err) {
      alert('Invalid JSON structure. Please check syntax.')
    }
  }

  // ── Tab 2: Achievement Tester actions ──
  const handleToggleAchievement = (achId: string) => {
    const isUnlocked = userProgress.unlockedAchievements?.includes(achId)
    const newUnlocked = isUnlocked
      ? userProgress.unlockedAchievements.filter((id: string) => id !== achId)
      : [...(userProgress.unlockedAchievements || []), achId]

    updateProfile({
      unlockedAchievements: newUnlocked
    })
    showStatusMsg(`Achievement ${achId} ${isUnlocked ? 'locked' : 'unlocked'}.`)
  }

  // ── Tab 3: Quest Debugger actions ──
  const handleToggleQuestComplete = (questId: string, currentStatus: string) => {
    const isCompleted = currentStatus === 'done'
    const isBoss = questId.includes('boss')

    let newCompletedQuests = [...(userProgress.completedQuests || [])]
    let newCompletedBossQuests = [...(userProgress.completedBossQuests || [])]

    if (isBoss) {
      newCompletedBossQuests = isCompleted
        ? newCompletedBossQuests.filter((id: string) => id !== questId)
        : [...newCompletedBossQuests, questId]
    } else {
      newCompletedQuests = isCompleted
        ? newCompletedQuests.filter((id: string) => id !== questId)
        : [...newCompletedQuests, questId]
    }

    // Determine unlocked questlines dynamically based on all completed / boss-completed quests
    const newUnlockedQuestlines = ['HTML'] // HTML is always unlocked by default
    const allCompletedList = [...newCompletedQuests, ...newCompletedBossQuests]
    const allQuests = learningPath.flatMap(section => section.quests)

    allCompletedList.forEach(completedId => {
      // Find the category of the completed quest and make sure it is unlocked
      const completedSection = learningPath.find(s => s.quests.some(q => q.id === completedId))
      if (completedSection && !newUnlockedQuestlines.includes(completedSection.category)) {
        newUnlockedQuestlines.push(completedSection.category)
      }

      // Find the next quest in the learning path and unlock its category as well
      const currentIndex = allQuests.findIndex(q => q.id === completedId)
      const nextQuest = currentIndex !== -1 && currentIndex + 1 < allQuests.length
        ? allQuests[currentIndex + 1]
        : null
      if (nextQuest) {
        const section = learningPath.find(s => s.quests.some(q => q.id === nextQuest.id))
        if (section && !newUnlockedQuestlines.includes(section.category)) {
          newUnlockedQuestlines.push(section.category)
        }
      }
    })

    const questsCompletedCount = newCompletedQuests.length + newCompletedBossQuests.length

    updateProfile({
      completedQuests: newCompletedQuests,
      completedBossQuests: newCompletedBossQuests,
      unlockedQuestlines: newUnlockedQuestlines,
      stats: {
        ...userProgress.stats,
        questsCompleted: questsCompletedCount
      }
    })
    showStatusMsg(`Quest ${questId} marked ${isCompleted ? 'incomplete' : 'completed'}.`)
  }

  const handleSetActiveQuest = (questId: string) => {
    const allQuests = learningPath.flatMap(s => s.quests)
    const activeIdx = allQuests.findIndex(q => q.id === questId)

    if (activeIdx !== -1) {
      // Find all quest IDs at or after the selected quest index
      const questsToReset = allQuests.slice(activeIdx).map(q => q.id)

      // Filter completedQuests and completedBossQuests to exclude these reset quests
      const newCompletedQuests = (userProgress.completedQuests || []).filter(
        (id: string) => !questsToReset.includes(id)
      )
      const newCompletedBossQuests = (userProgress.completedBossQuests || []).filter(
        (id: string) => !questsToReset.includes(id)
      )

      // Filter out submissions for these reset quests
      const newSubmissions = { ...(userProgress.submissions || {}) }
      questsToReset.forEach(id => {
        delete newSubmissions[id]
      })

      // Determine unlocked questlines based on the newly filtered completed lists
      const newUnlockedQuestlines = ['HTML']
      const allCompletedList = [...newCompletedQuests, ...newCompletedBossQuests]
      
      allCompletedList.forEach(completedId => {
        const completedSection = learningPath.find(s => s.quests.some(q => q.id === completedId))
        if (completedSection && !newUnlockedQuestlines.includes(completedSection.category)) {
          newUnlockedQuestlines.push(completedSection.category)
        }
        
        // Also unlock next quest's category
        const currentIndex = allQuests.findIndex(q => q.id === completedId)
        const nextQuest = currentIndex !== -1 && currentIndex + 1 < allQuests.length
          ? allQuests[currentIndex + 1]
          : null
        if (nextQuest) {
          const section = learningPath.find(s => s.quests.some(q => q.id === nextQuest.id))
          if (section && !newUnlockedQuestlines.includes(section.category)) {
            newUnlockedQuestlines.push(section.category)
          }
        }
      })

      // Also ensure the current active quest's category is unlocked
      const section = learningPath.find(s => s.quests.some(q => q.id === questId))
      if (section && !newUnlockedQuestlines.includes(section.category)) {
        newUnlockedQuestlines.push(section.category)
      }

      updateProfile({
        activeQuest: questId,
        completedQuests: newCompletedQuests,
        completedBossQuests: newCompletedBossQuests,
        submissions: newSubmissions,
        unlockedQuestlines: newUnlockedQuestlines,
        stats: {
          ...userProgress.stats,
          questsCompleted: newCompletedQuests.length + newCompletedBossQuests.length
        }
      })
      showStatusMsg(`Active quest pointer rewound to ${questId} and subsequent progress cleared.`)
    }
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      
      {/* DIFFERENTIATION ANCHOR: Developer Mode Terminal Header */}
      <div className="relative overflow-hidden border border-emerald-500/20 bg-[#0A0E0A] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="absolute top-0 right-0 p-1 bg-emerald-500/10 text-emerald-400 font-mono text-[8px] uppercase tracking-widest border-l border-b border-emerald-500/20">
          Atelier // Operations
        </div>
        <div className="flex items-center gap-3">
          <div className="relative flex size-10 shrink-0 place-items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Terminal size={18} strokeWidth={1.8} />
            <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-mono font-bold text-white uppercase tracking-wider">Developer Mode</h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">Admin Access</span>
            </div>
            <p className="text-[var(--color-ink-3)] text-xs mt-0.5">Monitor synced learner progress and test progression in an isolated simulation.</p>
          </div>
        </div>

        {/* Live Notification Indicator */}
        <AnimatePresence>
          {successMsg && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-3.5 py-1.5 rounded-lg text-xs font-mono flex items-center gap-2"
            >
              <CheckCircle2 size={13} />
              {successMsg}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Tabs Layout */}
      <div className="flex flex-wrap border-b border-[var(--color-rule)] gap-2">
        {(['learners', 'sandbox', 'inspector', 'tester', 'debugger'] as TabType[]).map((tab) => {
          let Icon = Beaker
          let label = 'Validation Sandbox'
          if (tab === 'learners') { Icon = User; label = 'Learner overview' }
          if (tab === 'inspector') { Icon = Database; label = 'Progress Inspector' }
          if (tab === 'tester') { Icon = Award; label = 'Achievement Tester' }
          if (tab === 'debugger') { Icon = Bug; label = 'Quest Debugger' }

          const isActive = activeTab === tab
          return (
            <button
              key={tab}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveTab(tab)}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-mono tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
                isActive 
                  ? 'border-emerald-500 text-emerald-400 font-semibold bg-emerald-500/5' 
                  : 'border-transparent text-[var(--color-ink-3)] hover:text-[var(--color-ink-2)] hover:border-[var(--color-rule)]'
              }`}
            >
              <Icon size={13} />
              {label}
            </button>
          )
        })}
      </div>

      {/* Tab Contents */}
      <div className="mt-6">
        {activeTab === 'learners' && <AdminLearners />}
        {activeTab !== 'learners' && <p className="text-xs p-3 mb-4 rounded-lg border border-[var(--color-rule)] text-[var(--color-ink-3)]">Local test simulation only. No learner or personal profile data is changed or synced.</p>}
        {activeTab === 'sandbox' && (
          <ValidationSandbox />
        )}

        {activeTab === 'inspector' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left side actions */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* Quick Progression editor */}
              <div className="surface-2 rounded-xl p-5 border border-[var(--color-rule)] space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-[var(--color-rule-2)]">
                  <User size={14} className="text-emerald-400" />
                  <h3 className="text-xs font-mono uppercase tracking-wider text-white">Modify Progression</h3>
                </div>
                
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-[var(--color-ink-3)] uppercase block">Total XP</label>
                    <input 
                      type="number" 
                      value={inputXp} 
                      onChange={(e) => setInputXp(e.target.value)}
                      className="w-full bg-[#050505] border border-[var(--color-rule)] rounded px-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-[var(--color-ink-3)] uppercase block">Level</label>
                    <input 
                      type="number" 
                      value={inputLevel} 
                      onChange={(e) => setInputLevel(e.target.value)}
                      className="w-full bg-[#050505] border border-[var(--color-rule)] rounded px-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                </div>

                <button
                  onClick={handleUpdateStats}
                  className="w-full btn btn-primary h-9 text-xs font-mono uppercase tracking-wider cursor-pointer bg-emerald-500 text-black hover:bg-emerald-400 flex items-center justify-center gap-1.5"
                >
                  <Save size={13} />
                  Update Stats
                </button>
              </div>

              {/* Reset state card */}
              <div className="surface-2 rounded-xl p-5 border border-red-500/10 space-y-4 bg-red-500/02">
                <div className="flex items-center gap-2 pb-2 border-b border-red-500/10">
                  <AlertCircle size={14} className="text-red-400" />
                  <h3 className="text-xs font-mono uppercase tracking-wider text-red-400">Destructive Actions</h3>
                </div>
                <p className="text-[11px] text-[var(--color-ink-3)] leading-relaxed">
                  Reset synthetic test data to defaults. No signed-in account data is affected.
                </p>
                <button
                  onClick={() => {
                    if (confirm('Reset this test simulation?')) {
                      resetProgress()
                      setInputXp('0')
                      setInputLevel('1')
                      showStatusMsg('Progression reset to default state.')
                    }
                  }}
                  className="w-full h-9 rounded text-xs font-mono uppercase tracking-wider cursor-pointer border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-all flex items-center justify-center gap-1.5"
                >
                  <RotateCcw size={13} />
                  Reset Simulation
                </button>
              </div>
            </div>

            {/* Right side JSON viewer/editor */}
            <div className="lg:col-span-2">
              <form onSubmit={handleJsonUpdate} className="surface-2 rounded-xl p-5 border border-[var(--color-rule)] flex flex-col h-full gap-4">
                <div className="flex items-center justify-between pb-2 border-b border-[var(--color-rule-2)]">
                  <div className="flex items-center gap-2">
                    <Database size={14} className="text-emerald-400" />
                    <h3 className="text-xs font-mono uppercase tracking-wider text-white">JSON State Payload</h3>
                  </div>
                  <button
                    type="submit"
                    className="h-8 px-3 rounded text-[11px] font-mono uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-black transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Save size={12} /> Overwrite state
                  </button>
                </div>

                <textarea
                  name="progressJson"
                  defaultValue={JSON.stringify(userProgress, null, 2)}
                  key={JSON.stringify(userProgress)}
                  className="w-full flex-1 min-h-[300px] bg-[#050505] text-[11px] font-mono text-emerald-400 p-4 border border-[var(--color-rule)] rounded-lg focus:outline-none focus:border-emerald-500/40 leading-relaxed resize-y"
                  spellCheck={false}
                />
              </form>
            </div>
          </div>
        )}

        {activeTab === 'tester' && (
          <div className="surface-2 rounded-xl p-5 border border-[var(--color-rule)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--color-rule-2)]">
              <div className="flex items-center gap-2">
                <Award size={15} className="text-emerald-400" />
                <h3 className="text-xs font-mono uppercase tracking-wider text-white">Achievement Locks</h3>
              </div>
              <span className="mono text-[10px] text-[var(--color-ink-3)]">
                {userProgress.unlockedAchievements?.length || 0} / {achievements.length} Unlocked
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {achievements.map((ach) => {
                const isUnlocked = userProgress.unlockedAchievements?.includes(ach.id)
                return (
                  <div 
                    key={ach.id} 
                    className={`p-4 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                      isUnlocked 
                        ? 'bg-emerald-500/02 border-emerald-500/20' 
                        : 'bg-[var(--color-paper-3)] border-[var(--color-rule)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] text-[var(--color-ink-3)] uppercase tracking-wider">{ach.id}</div>
                      <h4 className="text-xs font-semibold text-white mt-0.5 truncate">{ach.title}</h4>
                      <p className="text-[10px] text-[var(--color-ink-3)] mt-0.5 truncate">{ach.description}</p>
                    </div>
                    <button
                      onClick={() => handleToggleAchievement(ach.id)}
                      className={`h-7 px-3 rounded text-[9px] font-mono uppercase tracking-wider cursor-pointer border transition-all ${
                        isUnlocked 
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20' 
                          : 'bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-ink-2)] hover:text-white'
                      }`}
                    >
                      {isUnlocked ? 'Unlock ✓' : 'Lock ✕'}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {activeTab === 'debugger' && (
          <div className="space-y-6">
            {learningPath.map((section) => (
              <div key={section.category} className="surface-2 rounded-xl p-5 border border-[var(--color-rule)] space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-[var(--color-rule-2)]">
                  <div className="mono text-xs text-white tracking-wider font-semibold uppercase">{section.category} Foundations</div>
                </div>

                <div className="space-y-3">
                  {section.quests.map((q) => {
                    const questState = progressService.getQuestState(q, userProgress)
                    const isActive = q.id === userProgress.activeQuest

                    return (
                      <div 
                        key={q.id} 
                        className="p-4 bg-[var(--color-paper-3)] border border-[var(--color-rule)] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                              questState === 'done' 
                                ? 'bg-emerald-500/10 text-emerald-400' 
                                : questState === 'active'
                                  ? 'bg-[var(--color-accent-07)] text-[var(--color-accent)]'
                                  : 'bg-[#1a1a1a] text-[var(--color-ink-3)]'
                            }`}>
                              {questState}
                            </span>
                            <h4 className="text-sm font-semibold text-white">{q.title}</h4>
                          </div>
                          <p className="text-[11px] text-[var(--color-ink-3)] mt-1">{q.id} · {q.objectives.length} Objectives</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => handleToggleQuestComplete(q.id, questState)}
                            className={`h-8 px-3 rounded text-[10px] font-mono uppercase tracking-wider cursor-pointer border transition-all ${
                              questState === 'done'
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                                : 'bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-ink-2)] hover:text-white'
                            }`}
                          >
                            {questState === 'done' ? 'Mark Incomplete' : 'Mark Completed'}
                          </button>
                          {!isActive && (
                            <button
                              onClick={() => handleSetActiveQuest(q.id)}
                              className="h-8 px-3 rounded text-[10px] font-mono uppercase tracking-wider cursor-pointer border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent-soft)] transition-all"
                            >
                              Set Active
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}
export default DeveloperMode
