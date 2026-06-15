import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import { 
  Hexagon, Triangle, Circle, Square, Octagon, Box, 
  ChevronRight, ChevronLeft, Lock, CheckCircle2, Trophy, Crown, Flame, Target,
  Star, Swords, Shield, ScrollText, X, Filter
} from 'lucide-react'
import type { UserProgress } from '../data/userProgress'
import { achievements } from '../data/achievements'

const ARCHETYPES = [
  { id: 'the-architect', label: 'The Architect', icon: Hexagon, desc: "Master of Structure" },
  { id: 'the-sentinel', label: 'The Sentinel', icon: Triangle, desc: "Guardian of Logic" },
  { id: 'the-scholar', label: 'The Scholar', icon: Circle, desc: "Seeker of Truth" },
  { id: 'the-artisan', label: 'The Artisan', icon: Square, desc: "Crafter of Beauty" },
  { id: 'the-explorer', label: 'The Explorer', icon: Octagon, desc: "Pioneer of Frontiers" },
  { id: 'the-forger', label: 'The Forger', icon: Box, desc: "Builder of Systems" }
]

const getRank = (level: number) => {
  if (level < 5) return 'Novice'
  if (level < 10) return 'Apprentice'
  if (level < 20) return 'Adept'
  if (level < 30) return 'Expert'
  if (level < 50) return 'Master'
  return 'Grandmaster'
}

const getNextRank = (level: number) => {
  if (level < 5) return { name: 'Apprentice', at: 5, start: 1 }
  if (level < 10) return { name: 'Adept', at: 10, start: 5 }
  if (level < 20) return { name: 'Expert', at: 20, start: 10 }
  if (level < 30) return { name: 'Master', at: 30, start: 20 }
  if (level < 50) return { name: 'Grandmaster', at: 50, start: 30 }
  return { name: 'Max Rank', at: level, start: 50 }
}

interface ProfileProps {
  userProgress?: UserProgress;
  xp?: number;
  level?: number;
  streak?: number;
  xpProgressPercent?: number;
  updateProfile?: (data: Partial<UserProgress>) => void;
}

export function Profile({ 
  userProgress, 
  xp = 0, 
  level = 1, 
  streak = 0, 
  xpProgressPercent = 0,
  updateProfile 
}: ProfileProps) {
  const { scrollY } = useScroll()
  const yParallax = useTransform(scrollY, [0, 500], [0, 150])
  const opacityFade = useTransform(scrollY, [0, 300], [1, 0])

  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isVaultOpen, setIsVaultOpen] = useState(false)
  const [selectedAchievement, setSelectedAchievement] = useState<any>(null)

  if (!userProgress) return null;

  const currentArchetype = ARCHETYPES.find(a => a.id === userProgress.avatarId) || ARCHETYPES[0]
  const ArchIcon = currentArchetype.icon

  const rank = getRank(level)
  const nextRank = getNextRank(level)
  const rankProgress = Math.min(100, Math.max(0, ((level - nextRank.start) / (nextRank.at - nextRank.start)) * 100))

  const unlockedAchievementDetails = achievements.filter(a => userProgress.unlockedAchievements.includes(a.id))
  const showcaseRarest = unlockedAchievementDetails.length > 0 ? unlockedAchievementDetails[0] : achievements.find(a => a.rarity === 'Legendary') || achievements[0]
  const showcaseFeatured = unlockedAchievementDetails.length > 1 ? unlockedAchievementDetails[1] : achievements[1]
  const showcaseBoss = achievements.find(a => a.category === 'Boss') || achievements[2]

  return (
    <>
      <div className="relative min-h-screen bg-[var(--color-paper)] overflow-hidden pb-32">
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--color-paper-2),var(--color-paper))] opacity-80" />
          <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-[var(--color-accent-05)] to-transparent opacity-50" />
          <motion.div style={{ y: yParallax, opacity: opacityFade }} className="absolute -top-32 -right-32 text-[var(--color-accent-05)]">
            <ArchIcon size={600} strokeWidth={0.5} />
          </motion.div>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-12 space-y-16">
          <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="surface-2 rounded-3xl p-8 sm:p-12 relative overflow-hidden border border-[var(--color-rule)] shadow-2xl backdrop-blur-sm">
              <div className="absolute top-0 right-0 p-6 flex gap-3 z-20">
                <button 
                  onClick={() => setIsEditOpen(true)}
                  className="btn btn-ghost border border-[var(--color-rule)] px-4 py-2 text-[var(--text-xs)] uppercase tracking-widest text-[var(--color-ink-3)] hover:text-[var(--color-ink)] hover:border-[var(--color-accent)] transition-colors cursor-pointer bg-[var(--color-paper)]"
                >
                  Edit Profile
                </button>
              </div>

              <div className="flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10">
                <div className="relative shrink-0 mt-8 md:mt-0">
                  <div className="size-32 rounded-2xl bg-[var(--color-paper-3)] border border-[var(--color-rule)] flex items-center justify-center shadow-[0_0_40px_var(--color-accent-10)] overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-accent-10)] to-transparent" />
                    <ArchIcon size={64} className="text-[var(--color-accent)] relative z-10 drop-shadow-[0_0_10px_var(--color-accent)]" />
                  </div>
                </div>

                <div className="flex-1 text-center md:text-left space-y-4">
                  <div>
                    <h1 className="display text-[var(--text-5xl)] text-[var(--color-ink)] leading-none mb-2 tracking-tight uppercase drop-shadow-md">
                      {userProgress.displayName || 'TRAVELER'}
                    </h1>
                    <div className="mono text-[var(--color-accent)] text-[var(--text-sm)] tracking-[0.2em] uppercase">
                      @{userProgress.playerTag || 'UNKNOWN'}
                    </div>
                  </div>

                  <div className="pt-4 flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-12">
                    <div>
                      <div className="mono text-[var(--text-3xs)] uppercase tracking-[0.3em] text-[var(--color-ink-3)] mb-2">Rank</div>
                      <div className="display text-[var(--text-4xl)] text-[var(--color-ink)] tracking-[0.15em] leading-none drop-shadow-[0_0_15px_var(--color-ink-3)]">
                        {rank.toUpperCase()}
                      </div>
                    </div>
                    
                    <div className="flex-1 w-full max-w-sm space-y-3 pt-2">
                      <div className="flex justify-between items-end">
                        <div className="mono text-[var(--text-xs)] uppercase tracking-widest text-[var(--color-ink-2)]">Level {level}</div>
                        <div className="mono text-[var(--text-xs)] uppercase tracking-widest text-[var(--color-ink-3)]">{xp} XP</div>
                      </div>
                      <div className="h-1.5 w-full bg-[var(--color-paper-3)] rounded-full overflow-hidden shadow-inner">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${xpProgressPercent}%` }} transition={{ duration: 1, ease: 'easeOut' }} className="h-full bg-[var(--color-accent)] shadow-[0_0_10px_var(--color-accent)]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-12 pt-8 border-t border-[var(--color-rule)] relative z-10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-2">
                  <div className="mono text-[var(--text-xs)] uppercase tracking-widest text-[var(--color-ink-2)]">{rank.toUpperCase()}</div>
                  <div className="mono text-[var(--text-xs)] uppercase tracking-widest text-[var(--color-ink-3)]">NEXT: {nextRank.name.toUpperCase()} (LVL {nextRank.at})</div>
                </div>
                <div className="h-2 w-full bg-[var(--color-paper-3)] rounded-full overflow-hidden relative border border-[var(--color-rule)]">
                  <div className="absolute inset-0 flex justify-between px-1 pointer-events-none z-10">
                    {[...Array(nextRank.at - nextRank.start)].map((_, i) => (
                      <div key={i} className="h-full w-px bg-[var(--color-paper)] opacity-30" />
                    ))}
                  </div>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${rankProgress}%` }} transition={{ duration: 1.5, ease: 'easeOut', delay: 0.2 }} className="h-full bg-[var(--color-ink-3)]" />
                </div>
              </div>
            </div>
          </motion.section>

          <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} className="space-y-6">
            <div className="flex items-center gap-4 border-b border-[var(--color-rule)] pb-4">
              <Trophy size={20} className="text-[var(--color-accent)]" />
              <h2 className="display text-[var(--text-2xl)] tracking-widest text-[var(--color-ink)] uppercase">Showcase Cabinet</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <ShowcaseCard label="Featured Achievement" icon={Star} achievement={showcaseFeatured} unlocked={userProgress.unlockedAchievements.includes(showcaseFeatured?.id)} onClick={() => setSelectedAchievement(showcaseFeatured)} />
              <ShowcaseCard label="Rarest Achievement" icon={Crown} achievement={showcaseRarest} unlocked={userProgress.unlockedAchievements.includes(showcaseRarest?.id)} onClick={() => setSelectedAchievement(showcaseRarest)} />
              <ShowcaseCard label="Featured Boss Victory" icon={Swords} achievement={showcaseBoss} unlocked={userProgress.unlockedAchievements.includes(showcaseBoss?.id)} onClick={() => setSelectedAchievement(showcaseBoss)} />
            </div>
          </motion.section>

          <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }}>
            <div className="surface-2 rounded-2xl p-8 sm:p-10 border border-[var(--color-rule)] shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center text-center md:text-left gap-8 sm:gap-10">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/4 opacity-10 pointer-events-none">
                <ArchIcon size={400} strokeWidth={1} />
              </div>
              <div className="size-24 shrink-0 rounded-full border-2 border-[var(--color-accent)] flex items-center justify-center bg-[var(--color-paper)] relative z-10 shadow-[0_0_30px_var(--color-accent-20)]">
                <ArchIcon size={40} className="text-[var(--color-accent)]" />
              </div>
              <div className="relative z-10 space-y-2">
                <div className="mono text-[var(--text-xs)] uppercase tracking-[0.2em] text-[var(--color-ink-3)]">Chosen Archetype</div>
                <h3 className="display text-[var(--text-4xl)] text-[var(--color-ink)] tracking-widest uppercase">{currentArchetype.label}</h3>
                <p className="text-[var(--color-ink-2)] text-[var(--text-base)] max-w-xl">{currentArchetype.desc}. Your foundational geometric emblem dictates your approach to problem solving in the Atelier Protocol.</p>
              </div>
            </div>
          </motion.section>

          <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex items-center gap-4 border-b border-[var(--color-rule)] pb-4">
                <Target size={20} className="text-[var(--color-accent)]" />
                <h2 className="display text-[var(--text-2xl)] tracking-widest text-[var(--color-ink)] uppercase">Statistics</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <StatBlock label="Quests" value={userProgress.stats.questsCompleted} />
                <StatBlock label="Bosses" value={userProgress.stats.bossesCompleted} />
                <StatBlock label="Achievements" value={userProgress.unlockedAchievements.length} />
                <StatBlock label="Streak" value={streak} suffix=" Days" />
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-4 border-b border-[var(--color-rule)] pb-4">
                <ScrollText size={20} className="text-[var(--color-accent)]" />
                <h2 className="display text-[var(--text-2xl)] tracking-widest text-[var(--color-ink)] uppercase">Current Journey</h2>
              </div>
              <div className="surface-2 rounded-2xl p-8 border border-[var(--color-rule)] h-[calc(100%-4rem)] flex flex-col justify-center relative overflow-hidden min-h-[200px]">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[radial-gradient(ellipse_at_top_right,var(--color-accent-10),transparent_70%)] pointer-events-none" />
                <div className="mono text-[var(--text-xs)] uppercase tracking-[0.2em] text-[var(--color-accent)] mb-2 relative z-10">Active Path</div>
                <h3 className="display text-[var(--text-3xl)] text-[var(--color-ink)] tracking-wide uppercase mb-6 relative z-10">{userProgress.chosenPath}</h3>
                <div className="space-y-2 relative z-10 mt-auto">
                  <div className="flex justify-between items-center mono text-[var(--text-2xs)] uppercase tracking-widest text-[var(--color-ink-3)]">
                    <span>Path Progress</span>
                    <span>{userProgress.completedQuests.length > 0 ? 'Active' : 'Beginning'}</span>
                  </div>
                  <div className="h-1.5 w-full bg-[var(--color-paper-3)] rounded-full overflow-hidden">
                     <div className="h-full bg-[var(--color-ink)] w-1/3 shadow-[0_0_8px_var(--color-ink-3)]" />
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} className="space-y-6">
            <div className="flex items-center gap-4 border-b border-[var(--color-rule)] pb-4">
              <Shield size={20} className="text-[var(--color-accent)]" />
              <h2 className="display text-[var(--text-2xl)] tracking-widest text-[var(--color-ink)] uppercase">Collection</h2>
              <div className="ml-auto mono text-[var(--text-xs)] text-[var(--color-ink-3)] tracking-widest">
                {userProgress.unlockedAchievements.length} / {achievements.length}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {achievements.slice(0, 15).map(ach => {
                const isUnlocked = userProgress.unlockedAchievements.includes(ach.id)
                return (
                  <button 
                    key={ach.id} onClick={() => setSelectedAchievement(ach)}
                    className={`aspect-square rounded-xl border p-4 flex flex-col items-center justify-center text-center transition-all duration-300 ${
                      isUnlocked 
                        ? 'border-[var(--color-accent-30)] bg-[var(--color-paper-2)] hover:border-[var(--color-accent)] shadow-[0_0_15px_var(--color-accent-05)] cursor-pointer' 
                        : 'border-[var(--color-rule)] bg-[var(--color-paper)] opacity-40 grayscale hover:grayscale-0 hover:opacity-80 cursor-pointer'
                    }`}
                  >
                    <div className={`size-10 mb-3 rounded-full flex items-center justify-center ${isUnlocked ? 'bg-[var(--color-accent-10)] text-[var(--color-accent)]' : 'bg-[var(--color-paper-3)] text-[var(--color-ink-3)]'}`}>
                      <Star size={20} />
                    </div>
                    <div className={`mono text-[var(--text-3xs)] uppercase tracking-widest leading-tight ${isUnlocked ? 'text-[var(--color-ink)]' : 'text-[var(--color-ink-3)]'}`}>
                      {ach.hiddenTitle && !isUnlocked ? '???' : ach.title}
                    </div>
                  </button>
                )
              })}
            </div>
            <div className="text-center pt-8">
              <button onClick={() => setIsVaultOpen(true)} className="btn btn-ghost text-[var(--text-xs)] mono uppercase tracking-widest text-[var(--color-ink-3)] hover:text-[var(--color-ink)] border border-[var(--color-rule)] px-6 py-3 rounded-lg hover:border-[var(--color-accent)] transition-colors bg-[var(--color-paper)] cursor-pointer">
                View Complete Archive
              </button>
            </div>
          </motion.section>
        </div>
      </div>

      <AnimatePresence>
        {isEditOpen && updateProfile && createPortal(
          <EditProfilePanel 
            userProgress={userProgress} 
            onClose={() => setIsEditOpen(false)} 
            onSave={(data: any) => {
              updateProfile(data)
              setIsEditOpen(false)
            }} 
          />,
          document.body
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isVaultOpen && createPortal(
          <AchievementVaultModal 
            userProgress={userProgress} 
            achievements={achievements}
            onClose={() => setIsVaultOpen(false)} 
            onSelectAchievement={setSelectedAchievement}
          />,
          document.body
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedAchievement && createPortal(
          <AchievementDetailModal 
            achievement={selectedAchievement}
            unlocked={userProgress.unlockedAchievements.includes(selectedAchievement.id)}
            onClose={() => setSelectedAchievement(null)} 
          />,
          document.body
        )}
      </AnimatePresence>
    </>
  )
}

function ShowcaseCard({ label, icon: Icon, achievement, unlocked, onClick }: any) {
  if (!achievement) return null

  return (
    <motion.button 
      whileHover={{ scale: 1.02, rotateX: 2, rotateY: -2 }}
      onClick={onClick}
      className={`w-full text-left surface-2 rounded-2xl p-6 border transition-all duration-500 relative overflow-hidden group flex flex-col h-full min-h-[220px] ${
        unlocked 
          ? 'border-[var(--color-accent-30)] hover:border-[var(--color-accent)] shadow-[0_10px_30px_-10px_var(--color-accent-10)] cursor-pointer' 
          : 'border-[var(--color-rule)] opacity-60 cursor-pointer'
      }`}
    >
      <div className="absolute -right-6 -bottom-6 opacity-5 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none">
        <Icon size={140} />
      </div>
      
      <div className="mono text-[var(--text-3xs)] uppercase tracking-[0.2em] text-[var(--color-accent)] mb-6 flex items-center gap-2 relative z-10">
        <Icon size={12} />
        {label}
      </div>

      <div className="mt-auto relative z-10">
        <h4 className={`display text-[var(--text-2xl)] tracking-wide uppercase leading-none mb-3 ${unlocked ? 'text-[var(--color-ink)]' : 'text-[var(--color-ink-2)]'}`}>
          {achievement.hiddenTitle && !unlocked ? '???' : achievement.title}
        </h4>
        <p className="text-[var(--text-xs)] text-[var(--color-ink-3)] line-clamp-2 leading-relaxed font-sans">
          {achievement.hiddenTitle && !unlocked ? 'Keep exploring the protocol to reveal this secret.' : achievement.description}
        </p>
      </div>

      {!unlocked && (
        <div className="absolute inset-0 bg-[var(--color-paper-2)]/40 backdrop-blur-[2px] flex items-center justify-center z-20">
          <Lock size={24} className="text-[var(--color-ink-3)]" />
        </div>
      )}
    </motion.button>
  )
}

function StatBlock({ label, value, suffix = '' }: any) {
  return (
    <div className="surface-2 rounded-xl p-5 border border-[var(--color-rule)] flex flex-col justify-between h-full min-h-[120px]">
      <div className="mono text-[var(--text-3xs)] sm:text-[var(--text-2xs)] uppercase tracking-[0.2em] text-[var(--color-ink-3)] mb-2">
        {label}
      </div>
      <div className="display text-[var(--text-4xl)] sm:text-[var(--text-5xl)] text-[var(--color-ink)] tracking-widest drop-shadow-[0_0_10px_var(--color-ink-3)] mt-auto leading-none">
        {value}{suffix && <span className="text-[var(--text-base)] text-[var(--color-ink-3)] ml-1 tracking-normal">{suffix}</span>}
      </div>
    </div>
  )
}

function EditProfilePanel({ userProgress, onClose, onSave }: any) {
  const [displayName, setDisplayName] = useState(userProgress.displayName)
  const [playerTag, setPlayerTag] = useState(userProgress.playerTag)
  const [avatarId, setAvatarId] = useState(userProgress.avatarId)

  return (
    <>
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
      />
      <motion.div
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-[var(--color-paper)] border-l border-[var(--color-rule)] shadow-2xl z-50 flex flex-col"
      >
        <div className="p-6 border-b border-[var(--color-rule)] flex justify-between items-center bg-[var(--color-paper)]">
          <h2 className="display text-[var(--text-xl)] tracking-widest uppercase">Edit Profile</h2>
          <button onClick={onClose} className="p-2 hover:bg-[var(--color-paper-2)] rounded-full text-[var(--color-ink-3)] hover:text-[var(--color-ink)] transition-colors cursor-pointer">
            <X size={20} />
          </button>
        </div>
        <div className="p-6 flex-1 overflow-y-auto space-y-6">
          <div className="space-y-3">
            <label className="mono text-[var(--text-xs)] uppercase tracking-[0.2em] text-[var(--color-ink-3)]">Display Name</label>
            <input 
              value={displayName} onChange={e => setDisplayName(e.target.value)}
              className="w-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] rounded-lg px-4 py-3 text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none transition-colors"
            />
          </div>
          <div className="space-y-3">
            <label className="mono text-[var(--text-xs)] uppercase tracking-[0.2em] text-[var(--color-ink-3)]">Player Tag</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-accent)] mono">@</span>
              <input 
                value={playerTag} onChange={e => setPlayerTag(e.target.value.replace(/[^a-zA-Z0-9-]/g, '').toUpperCase())}
                className="w-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] rounded-lg pl-10 pr-4 py-3 text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none transition-colors uppercase mono tracking-widest"
              />
            </div>
          </div>
          <div className="space-y-3">
            <label className="mono text-[var(--text-xs)] uppercase tracking-[0.2em] text-[var(--color-ink-3)]">Archetype</label>
            <div className="grid grid-cols-3 gap-2">
              {ARCHETYPES.map(arch => {
                const Icon = arch.icon
                const isSelected = avatarId === arch.id
                return (
                  <button key={arch.id} onClick={() => setAvatarId(arch.id)} className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-colors cursor-pointer ${isSelected ? 'border-[var(--color-accent)] bg-[var(--color-accent-05)] text-[var(--color-accent)]' : 'border-[var(--color-rule)] text-[var(--color-ink-3)] hover:border-[var(--color-ink-3)]'}`}>
                    <Icon size={20} />
                    <span className="mono text-[var(--text-3xs)] uppercase tracking-wider text-center leading-none">{arch.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
        <div className="p-6 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)]">
          <button 
            onClick={() => onSave({ displayName, playerTag, avatarId })}
            className="w-full py-4 rounded-xl bg-[var(--color-paper-3)] border border-[var(--color-accent)] text-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-paper)] transition-colors duration-300 mono uppercase tracking-widest text-[var(--text-sm)] cursor-pointer"
          >
            Save Configuration
          </button>
        </div>
      </motion.div>
    </>
  )
}

function AchievementVaultModal({ userProgress, achievements, onClose, onSelectAchievement }: any) {
  const [filter, setFilter] = useState('all')
  
  const filtered = achievements.filter((a: any) => {
    const unlocked = userProgress.unlockedAchievements.includes(a.id)
    if (filter === 'unlocked') return unlocked
    if (filter === 'locked') return !unlocked
    return true
  })

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-[var(--color-paper)] z-50 overflow-y-auto">
        <div className="sticky top-0 z-20 bg-[var(--color-paper)]/80 backdrop-blur-md border-b border-[var(--color-rule)] px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button onClick={onClose} className="flex items-center gap-1 text-[var(--color-ink-3)] hover:text-[var(--color-ink)] transition-colors mono text-[var(--text-xs)] uppercase tracking-widest cursor-pointer group">
              <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
              <span className="hidden sm:inline">Back</span>
            </button>
            <div className="h-4 w-px bg-[var(--color-rule)] hidden sm:block" />
            <Trophy className="text-[var(--color-accent)] hidden sm:block" size={20} />
            <h2 className="display text-[var(--text-xl)] tracking-widest uppercase">The Archive</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex bg-[var(--color-paper-2)] rounded-lg p-1 border border-[var(--color-rule)]">
              {['all', 'unlocked', 'locked'].map(f => (
                <button 
                  key={f} onClick={() => setFilter(f)}
                  className={`px-3 sm:px-4 py-1.5 rounded-md mono text-[var(--text-3xs)] sm:text-[var(--text-xs)] uppercase tracking-widest transition-colors cursor-pointer ${filter === f ? 'bg-[var(--color-paper-3)] text-[var(--color-ink)] shadow-sm' : 'text-[var(--color-ink-3)] hover:text-[var(--color-ink)]'}`}
                >
                  {f}
                </button>
              ))}
            </div>
            <button onClick={onClose} className="p-2 hover:bg-[var(--color-paper-2)] rounded-full transition-colors cursor-pointer text-[var(--color-ink-3)] hover:text-[var(--color-ink)]"><X size={20}/></button>
          </div>
        </div>
        <div className="max-w-7xl mx-auto p-6 md:p-12">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filtered.map((ach: any) => {
              const isUnlocked = userProgress.unlockedAchievements.includes(ach.id)
              return (
                <button 
                  key={ach.id} onClick={() => onSelectAchievement(ach)}
                  className={`aspect-square rounded-xl border p-4 flex flex-col items-center justify-center text-center transition-all duration-300 cursor-pointer ${
                    isUnlocked ? 'border-[var(--color-accent-30)] bg-[var(--color-paper-2)] hover:border-[var(--color-accent)] shadow-[0_0_15px_var(--color-accent-05)]' : 'border-[var(--color-rule)] opacity-40 grayscale hover:grayscale-0 hover:opacity-80'
                  }`}
                >
                  <div className={`size-10 mb-3 rounded-full flex items-center justify-center ${isUnlocked ? 'bg-[var(--color-accent-10)] text-[var(--color-accent)]' : 'bg-[var(--color-paper-3)] text-[var(--color-ink-3)]'}`}>
                    <Star size={20} />
                  </div>
                  <div className={`mono text-[var(--text-3xs)] uppercase tracking-widest leading-tight ${isUnlocked ? 'text-[var(--color-ink)]' : 'text-[var(--color-ink-3)]'}`}>
                    {ach.hiddenTitle && !isUnlocked ? '???' : ach.title}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </motion.div>
    </>
  )
}

function AchievementDetailModal({ achievement, unlocked, onClose }: any) {
  return (
    <>
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-md z-[60] flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
          onClick={e => e.stopPropagation()}
          className="w-full max-w-sm surface-2 border border-[var(--color-accent-20)] rounded-3xl p-8 relative overflow-hidden shadow-[0_20px_50px_-10px_rgba(0,0,0,0.8)] text-center"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,var(--color-accent-10),transparent_50%)] pointer-events-none" />
          
          <button onClick={onClose} className="absolute top-4 right-4 p-2 text-[var(--color-ink-3)] hover:text-[var(--color-ink)] transition-colors z-10 cursor-pointer"><X size={20}/></button>

          <div className={`size-24 mx-auto rounded-full flex items-center justify-center mb-6 relative ${unlocked ? 'bg-[var(--color-accent-10)] text-[var(--color-accent)] shadow-[0_0_30px_var(--color-accent-20)]' : 'bg-[var(--color-paper-3)] text-[var(--color-ink-3)] border border-[var(--color-rule)]'}`}>
            <Star size={40} />
            {unlocked && (
               <div className="absolute -bottom-2 bg-[var(--color-accent)] text-[var(--color-paper)] text-[10px] mono uppercase tracking-widest px-3 py-1 rounded-full font-bold">
                 Mastered
               </div>
            )}
          </div>

          <div className="mono text-[var(--text-3xs)] uppercase tracking-[0.3em] text-[var(--color-ink-3)] mb-2">
            {achievement.category} {achievement.rarity !== 'Common' && `• ${achievement.rarity}`}
          </div>
          <h3 className={`display text-[var(--text-3xl)] uppercase tracking-widest leading-none mb-4 ${unlocked ? 'text-[var(--color-ink)] drop-shadow-[0_0_10px_var(--color-accent-20)]' : 'text-[var(--color-ink-2)]'}`}>
            {achievement.hiddenTitle && !unlocked ? '???' : achievement.title}
          </h3>

          <div className="bg-[var(--color-paper-3)] rounded-xl p-4 border border-[var(--color-rule)] text-left mt-6">
            <div className="mono text-[var(--text-3xs)] uppercase tracking-[0.2em] text-[var(--color-accent)] mb-2 flex items-center gap-2">
              {unlocked ? <CheckCircle2 size={12} /> : <Lock size={12} />} 
              {unlocked ? 'Achievement Lore' : 'Unlock Condition'}
            </div>
            <div className="font-sans text-[var(--text-sm)] text-[var(--color-ink-3)] leading-relaxed">
               {achievement.hiddenTitle && !unlocked ? 'This secret remains hidden. Keep exploring the protocol.' : achievement.description}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </>
  )
}
