import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, useScroll, useTransform, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { 
  Hexagon, Triangle, Circle, Square, Octagon, Box, 
  ChevronRight, ChevronLeft, Lock, CheckCircle2, Trophy, Crown, Flame, Target,
  Star, Swords, Shield, ScrollText, X, Filter
} from 'lucide-react'
import type { UserProgress } from '../data/userProgress'
import { achievements } from '../data/achievements'
import { learningPath, getQuestById } from '../data/learningPath'
import { progressService } from '../services/progressService'

const ARCHETYPES = [
  { id: 'the-architect', label: 'The Architect', icon: Hexagon, desc: "Master of Structure" },
  { id: 'the-sentinel', label: 'The Sentinel', icon: Triangle, desc: "Guardian of Logic" },
  { id: 'the-scholar', label: 'The Scholar', icon: Circle, desc: "Seeker of Truth" },
  { id: 'the-artisan', label: 'The Artisan', icon: Square, desc: "Crafter of Beauty" },
  { id: 'the-explorer', label: 'The Explorer', icon: Octagon, desc: "Pioneer of Frontiers" },
  { id: 'the-forger', label: 'The Forger', icon: Box, desc: "Builder of Systems" }
]

// ==========================================
// 3D ARCHETYPE RENDERING COMPONENTS
// ==========================================
function Archetype3D({ avatarId }: { avatarId: string }) {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    if (!meshRef.current) return
    meshRef.current.rotation.y += delta * 0.4
    meshRef.current.rotation.x += delta * 0.15
  })

  const renderGeometry = () => {
    switch (avatarId) {
      case 'the-architect':
        return <cylinderGeometry args={[1.3, 1.3, 2.2, 6]} />
      case 'the-sentinel':
        return <tetrahedronGeometry args={[1.7, 0]} />
      case 'the-scholar':
        return <sphereGeometry args={[1.5, 24, 24]} />
      case 'the-artisan':
        return <boxGeometry args={[1.6, 1.6, 1.6]} />
      case 'the-explorer':
        return <dodecahedronGeometry args={[1.5, 0]} />
      case 'the-forger':
        return <torusKnotGeometry args={[1.0, 0.3, 48, 8]} />
      default:
        return <boxGeometry args={[1.5, 1.5, 1.5]} />
    }
  }

  return (
    <mesh ref={meshRef}>
      {renderGeometry()}
      <meshStandardMaterial 
        color="#ffb84d"
        emissive="#b37700"
        emissiveIntensity={0.7}
        roughness={0.15}
        metalness={0.9}
        wireframe={true}
      />
    </mesh>
  )
}

function ArchetypeCanvas({ avatarId }: { avatarId: string }) {
  return (
    <div className="absolute inset-0 z-10 w-full h-full">
      <Canvas camera={{ position: [0, 0, 5], fov: 40 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <Float speed={3.5} rotationIntensity={0.2} floatIntensity={0.6}>
          <Archetype3D avatarId={avatarId} />
        </Float>
      </Canvas>
    </div>
  )
}

const getRank = (level: number) => {
  if (level < 5) return 'Novice'
  if (level < 10) return 'Apprentice'
  if (level < 20) return 'Journeyman'
  if (level < 30) return 'Expert'
  if (level < 50) return 'Master'
  return 'Grandmaster'
}

const getNextRank = (level: number) => {
  if (level < 5) return { name: 'Apprentice', at: 5, start: 1 }
  if (level < 10) return { name: 'Journeyman', at: 10, start: 5 }
  if (level < 20) return { name: 'Expert', at: 20, start: 10 }
  if (level < 30) return { name: 'Master', at: 30, start: 20 }
  if (level < 50) return { name: 'Grandmaster', at: 50, start: 30 }
  return { name: 'Max Rank', at: level, start: 50 }
}

const RANKS = [
  { name: 'Novice', req: 1 },
  { name: 'Apprentice', req: 5 },
  { name: 'Journeyman', req: 10 },
  { name: 'Expert', req: 20 },
  { name: 'Master', req: 30 }
]

interface ProfileProps {
  userProgress?: UserProgress;
  xp?: number;
  level?: number;
  streak?: number;
  xpProgressPercent?: number;
  updateProfile?: (data: Partial<UserProgress>) => void;
  performanceMode?: 'auto' | 'high-performance';
}

export function Profile({ 
  userProgress, 
  xp = 0, 
  level = 1, 
  streak = 0, 
  xpProgressPercent = 0,
  updateProfile,
  performanceMode = 'auto'
}: ProfileProps) {
  const reduced = useReducedMotion()
  const { scrollY } = useScroll()
  const yParallax = useTransform(scrollY, [0, 500], [0, 150])
  const opacityFade = useTransform(scrollY, [0, 300], [1, 0])

  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isVaultOpen, setIsVaultOpen] = useState(false)
  const [selectedAchievement, setSelectedAchievement] = useState<any>(null)

  if (!userProgress) return null;

  const currentArchetype = ARCHETYPES.find(a => a.id === userProgress.avatarId) || ARCHETYPES[0]
  const ArchIcon = currentArchetype.icon

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return m > 0 ? `${h}h ${m}m` : `${h}h`
  }

  const rank = getRank(level)
  const nextRank = getNextRank(level)
  const rankProgress = Math.min(100, Math.max(0, ((level - nextRank.start) / (nextRank.at - nextRank.start)) * 100))

  const unlockedAchievementDetails = achievements.filter(a => userProgress.unlockedAchievements.includes(a.id))
  const showcaseRarest = unlockedAchievementDetails.length > 0 ? unlockedAchievementDetails[0] : achievements.find(a => a.rarity === 'Legendary') || achievements[0]
  const showcaseFeatured = unlockedAchievementDetails.length > 1 ? unlockedAchievementDetails[1] : achievements[1]
  const showcaseBoss = achievements.find(a => a.category === 'Boss') || achievements[2]

  const activeQuestData = getQuestById(userProgress.activeQuest)
  const activeQuestSection = learningPath.find(s => s.quests.some(q => q.id === userProgress.activeQuest))?.category || 'General'
  
  const lockedAchievements = achievements.filter(a => !userProgress.unlockedAchievements.includes(a.id))
  const nextAchievement = lockedAchievements[0]
  
  let nextAchProgress = 0
  let nextAchLabel = "Progress"
  if (nextAchievement) {
    if (nextAchievement.trigger.threshold) {
      if (nextAchievement.trigger.event === 'xp_earned') {
        nextAchProgress = Math.min(100, (xp / nextAchievement.trigger.threshold) * 100)
        nextAchLabel = `${xp} / ${nextAchievement.trigger.threshold} XP`
      } else if (nextAchievement.trigger.event === 'quest_completed') {
        nextAchProgress = Math.min(100, (userProgress.stats.questsCompleted / nextAchievement.trigger.threshold) * 100)
        nextAchLabel = `${userProgress.stats.questsCompleted} / ${nextAchievement.trigger.threshold} Quests`
      } else if (nextAchievement.trigger.event === 'level_reached') {
        nextAchProgress = Math.min(100, (level / nextAchievement.trigger.threshold) * 100)
        nextAchLabel = `Level ${level} / ${nextAchievement.trigger.threshold}`
      } else {
        nextAchProgress = 40
        nextAchLabel = "In Progress"
      }
    } else {
      nextAchProgress = 30
      nextAchLabel = "In Progress"
    }
  }

  return (
    <>
      <div className="relative min-h-screen bg-[var(--color-paper)] overflow-hidden pb-32">
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--color-paper-2),var(--color-paper))] opacity-80" />
          <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-[var(--color-accent-05)] to-transparent opacity-50" />
          {!reduced && performanceMode !== 'high-performance' && (
            <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
              <Canvas camera={{ position: [0, 0, 50], fov: 60 }}>
                <Stars radius={100} depth={40} count={2000} speed={0.5} fade />
              </Canvas>
            </div>
          )}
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
                  <div className="size-32 rounded-2xl bg-[var(--color-paper-3)] border border-[var(--color-rule)] flex items-center justify-center shadow-[0_0_40px_var(--color-accent-10)] overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-accent-10)] to-transparent" />
                    <ArchetypeCanvas avatarId={userProgress.avatarId} />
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

              <div className="mt-12 pt-12 border-t border-[var(--color-rule)] relative z-10 w-full overflow-x-auto no-scrollbar pb-16">
                <div className="relative w-full min-w-[600px] h-3 px-12">
                  <div className="relative w-full h-full">
                    {/* Background Track */}
                    <div className="absolute left-0 right-0 h-0.5 bg-[var(--color-rule)] opacity-30 top-1.5 -translate-y-1/2 z-0 rounded-full" />
                    
                    {(() => {
                      const currentRankIndex = RANKS.findIndex((r, i) => level >= r.req && (!RANKS[i+1] || level < RANKS[i+1].req));
                      const safeIndex = currentRankIndex === -1 ? RANKS.length - 1 : currentRankIndex;
                      const progressPercentage = (safeIndex / (RANKS.length - 1)) * 100;
                      const totalDuration = 2.0;

                      return (
                        <>
                          {/* Molten Metal Track */}
                          <motion.div 
                            className="absolute left-0 h-0.5 bg-gradient-to-r from-[var(--color-accent-50)] via-[var(--color-accent)] to-[#ffd700] z-0 rounded-full"
                            initial={{ width: '0%' }}
                            animate={{ width: `${progressPercentage}%` }}
                            transition={{ duration: totalDuration, ease: "easeInOut" }}
                            style={{ top: '0.375rem', transform: 'translateY(-50%)', filter: 'drop-shadow(0 0 6px rgba(255, 215, 0, 0.8))' }}
                          />
                          
                          {RANKS.map((r, i) => {
                            const isPastRank = level >= (RANKS[i+1]?.req || 50);
                            const isCurrent = i === safeIndex;
                            const isLocked = i > safeIndex;
                            
                            const nodeDelay = (i / (RANKS.length - 1)) * totalDuration;
                            const leftPos = (i / (RANKS.length - 1)) * 100;

                            return (
                              <div key={r.name} className="absolute top-0 -translate-x-1/2 flex flex-col items-center gap-3 w-32" style={{ left: `${leftPos}%` }}>
                                <motion.div
                                  initial={{ backgroundColor: 'var(--color-paper)', borderColor: 'var(--color-rule)', scale: 1 }}
                                  animate={
                                    isLocked 
                                      ? { backgroundColor: 'var(--color-paper)', borderColor: 'var(--color-rule)', scale: 1 } 
                                      : isCurrent 
                                        ? { backgroundColor: '#ffd700', borderColor: '#ffd700', scale: 1.3 }
                                        : { backgroundColor: 'var(--color-accent)', borderColor: 'var(--color-accent)', scale: 1.1 }
                                  }
                                  transition={{ delay: nodeDelay, duration: 0.3 }}
                                  className="size-3 rounded-full border-2 relative z-10"
                                >
                                  {isCurrent && (
                                    <motion.div 
                                      className="absolute inset-0 rounded-full bg-[#ffd700]"
                                      animate={{ scale: [1, 2.5, 1], opacity: [0.8, 0, 0.8] }}
                                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: nodeDelay }}
                                    />
                                  )}
                                </motion.div>
                                
                                <motion.div 
                                  initial={{ opacity: 0.3, color: 'var(--color-ink-3)' }}
                                  animate={
                                    isLocked 
                                      ? { opacity: 0.3, color: 'var(--color-ink-3)' } 
                                      : isCurrent 
                                        ? { opacity: 1, color: '#ffd700', textShadow: '0 0 10px rgba(255, 215, 0, 0.5)' } 
                                        : { opacity: 1, color: 'var(--color-ink)' }
                                  }
                                  transition={{ delay: nodeDelay, duration: 0.4 }}
                                  className="flex flex-col items-center gap-1.5"
                                >
                                  <div className={`mono text-[var(--text-xs)] uppercase tracking-widest whitespace-nowrap ${isCurrent ? 'font-bold' : ''}`}>
                                    {r.name}
                                  </div>
                                  {isPastRank && (
                                    <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: nodeDelay + 0.2 }}>
                                      <CheckCircle2 size={12} className="text-[var(--color-accent)]" />
                                    </motion.div>
                                  )}
                                </motion.div>
                              </div>
                            )
                          })}
                        </>
                      )
                    })()}
                  </div>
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
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <StatBlock label="Current Streak" value={userProgress.stats.currentStreak} suffix=" Days" />
                <StatBlock label="Longest Streak" value={userProgress.stats.longestStreak} suffix=" Days" />
                <StatBlock label="Login Days" value={userProgress.stats.totalLoginDays} />
                <StatBlock label="Total Focus" value={formatTime(userProgress.stats.totalStudyMinutes)} />
                <StatBlock label="This Week" value={formatTime(userProgress.stats.weeklyStudyMinutes)} />
                <StatBlock label="Achievements" value={userProgress.unlockedAchievements.length} />
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-4 border-b border-[var(--color-rule)] pb-4">
                <ScrollText size={20} className="text-[var(--color-accent)]" />
                <h2 className="display text-[var(--text-2xl)] tracking-widest text-[var(--color-ink)] uppercase">Current Quest</h2>
              </div>
              <div className="surface-2 rounded-2xl p-6 sm:p-8 border border-[var(--color-rule)] relative overflow-hidden group hover:border-[var(--color-accent-30)] transition-colors duration-500 h-[calc(100%-4rem)] flex flex-col justify-between">
                <div className="absolute top-0 right-0 w-48 h-48 bg-[radial-gradient(ellipse_at_top_right,var(--color-accent-10),transparent_70%)] pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
                
                <div>
                  <div className="mono text-[var(--text-xs)] uppercase tracking-[0.2em] text-[var(--color-accent)] mb-1 relative z-10">{activeQuestSection}</div>
                  <h3 className="display text-[var(--text-3xl)] text-[var(--color-ink)] tracking-wide uppercase mb-8 relative z-10">{activeQuestData?.title || 'Unknown Quest'}</h3>
                  
                  <div className="grid grid-cols-3 gap-3 mb-8 relative z-10">
                    <div className="bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-xl p-3 text-center shadow-sm">
                      <div className="mono text-[var(--text-3xs)] uppercase tracking-widest text-[var(--color-ink-3)] mb-1">Objectives</div>
                      <div className="display text-[var(--text-xl)] text-[var(--color-ink)]">
                        {activeQuestData ? progressService.getCompletedObjectivesCount(activeQuestData, userProgress) : 0} / {activeQuestData?.objectives.length || 0}
                      </div>
                    </div>
                    <div className="bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-xl p-3 text-center shadow-sm">
                      <div className="mono text-[var(--text-3xs)] uppercase tracking-widest text-[var(--color-ink-3)] mb-1">Reward</div>
                      <div className="display text-[var(--text-xl)] text-[var(--color-accent)]">{activeQuestData?.xpReward || 0} XP</div>
                    </div>
                    <div className="bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-xl p-3 text-center shadow-sm">
                      <div className="mono text-[var(--text-3xs)] uppercase tracking-widest text-[var(--color-ink-3)] mb-1">Difficulty</div>
                      <div className="display text-[var(--text-xl)] text-[var(--color-ink-2)] truncate px-1" title={activeQuestData?.difficulty || 'Novice'}>{activeQuestData?.difficulty || 'Novice'}</div>
                    </div>
                  </div>
                </div>
                
                <button className="w-full btn btn-ghost border border-[var(--color-accent-30)] hover:bg-[var(--color-accent-10)] text-[var(--color-accent)] hover:text-[var(--color-accent)] py-3 relative z-10 transition-all rounded-xl">
                   <span className="mono uppercase tracking-widest text-[var(--text-xs)] flex items-center justify-center gap-2">
                     Resume Quest <ChevronRight size={14} />
                   </span>
                </button>
              </div>
            </div>
          </motion.section>

          <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} className="space-y-6">
            {nextAchievement && (
              <div className="mb-12 surface-2 rounded-2xl p-6 sm:p-8 border border-[var(--color-rule)] flex flex-col md:flex-row items-center gap-6 justify-between relative overflow-hidden group hover:border-[var(--color-accent-30)] transition-colors duration-500">
                <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-paper-2)] to-transparent pointer-events-none" />
                <div className="flex items-center gap-6 text-center sm:text-left relative z-10 w-full md:w-auto">
                  <div className="size-16 shrink-0 rounded-2xl bg-[var(--color-paper-3)] border border-[var(--color-rule)] flex items-center justify-center text-[var(--color-ink-3)] shadow-[0_4px_20px_-10px_rgba(0,0,0,0.3)]">
                    <Lock size={24} />
                  </div>
                  <div>
                    <div className="mono text-[var(--text-3xs)] uppercase tracking-[0.3em] text-[var(--color-accent)] mb-1">Next Unlock</div>
                    <h3 className="display text-[var(--text-2xl)] text-[var(--color-ink)] tracking-widest uppercase">{nextAchievement.hiddenTitle ? '???' : nextAchievement.title}</h3>
                  </div>
                </div>
                <div className="w-full md:w-1/3 flex flex-col gap-2 relative z-10">
                  <div className="flex justify-between items-end mono text-[var(--text-xs)] uppercase">
                    <span className="text-[var(--color-ink-3)] tracking-widest">{nextAchLabel}</span>
                    <span className="text-[var(--color-accent)] font-bold drop-shadow-[0_0_5px_var(--color-accent-30)]">{Math.floor(nextAchProgress)}%</span>
                  </div>
                  <div className="h-2 w-full bg-[var(--color-paper-3)] rounded-full overflow-hidden shadow-inner border border-[var(--color-rule)]">
                    <motion.div initial={{ width: 0 }} whileInView={{ width: `${nextAchProgress}%` }} transition={{ duration: 1.5, ease: 'easeOut', delay: 0.2 }} className="h-full bg-[var(--color-accent)] shadow-[0_0_10px_var(--color-accent)]" />
                  </div>
                </div>
              </div>
            )}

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

      {createPortal(
        <EditProfilePanel 
          isOpen={isEditOpen}
          userProgress={userProgress} 
          onClose={() => setIsEditOpen(false)} 
          onSave={(data: any) => {
            updateProfile?.(data)
            setIsEditOpen(false)
          }} 
        />,
        document.body
      )}

      {createPortal(
        <AchievementVaultModal 
          isOpen={isVaultOpen}
          userProgress={userProgress} 
          achievements={achievements}
          onClose={() => setIsVaultOpen(false)} 
          onSelectAchievement={setSelectedAchievement}
        />,
        document.body
      )}

      {createPortal(
        <AchievementDetailModal 
          isOpen={!!selectedAchievement}
          achievement={selectedAchievement}
          unlocked={selectedAchievement ? userProgress.unlockedAchievements.includes(selectedAchievement.id) : false}
          onClose={() => setSelectedAchievement(null)} 
        />,
        document.body
      )}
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

function EditProfilePanel({ isOpen, userProgress, onClose, onSave }: any) {
  const [displayName, setDisplayName] = useState(userProgress.displayName)
  const [playerTag, setPlayerTag] = useState(userProgress.playerTag)
  const [avatarId, setAvatarId] = useState(userProgress.avatarId)

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            key="bg"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          <motion.div
            key="panel"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-[var(--color-paper)] border-l border-[var(--color-rule)] shadow-2xl z-50 flex flex-col"
          >
            <div className="p-4 sm:p-6 border-b border-[var(--color-rule)] flex justify-between items-center bg-[var(--color-paper)]">
          <h2 className="display text-lg sm:text-[var(--text-xl)] tracking-widest uppercase">Edit Profile</h2>
          <button onClick={onClose} className="p-2 hover:bg-[var(--color-paper-2)] rounded-full text-[var(--color-ink-3)] hover:text-[var(--color-ink)] transition-colors cursor-pointer">
            <X size={20} />
          </button>
        </div>
        <div className="p-4 sm:p-6 flex-1 overflow-y-auto space-y-4 sm:space-y-6">
          {/* 3D Preview Card */}
          <div className="h-32 sm:h-44 bg-[var(--color-paper-3)] border border-[var(--color-rule)] rounded-xl relative overflow-hidden flex items-center justify-center shadow-inner">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(var(--color-rule)_1px,transparent_1px)] [background-size:16px_16px] z-0" />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-paper)] to-transparent z-10 pointer-events-none" />
            <div className="absolute top-3 left-4 mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-ink-3)] z-20">
              Archetype Matrix
            </div>
            <ArchetypeCanvas avatarId={avatarId} />
          </div>

          <div className="space-y-2 sm:space-y-3">
            <label className="mono text-[var(--text-xs)] uppercase tracking-[0.2em] text-[var(--color-ink-3)]">Display Name</label>
            <input 
              value={displayName} onChange={e => setDisplayName(e.target.value)}
              className="w-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] rounded-lg px-3.5 sm:px-4 py-2.5 sm:py-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none transition-colors"
            />
          </div>
          <div className="space-y-2 sm:space-y-3">
            <label className="mono text-[var(--text-xs)] uppercase tracking-[0.2em] text-[var(--color-ink-3)]">Player Tag</label>
            <div className="relative">
              <span className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 text-[var(--color-accent)] mono text-sm">@</span>
              <input 
                value={playerTag} onChange={e => setPlayerTag(e.target.value.replace(/[^a-zA-Z0-9-]/g, '').toUpperCase())}
                className="w-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] rounded-lg pl-9 sm:pl-10 pr-3.5 sm:pr-4 py-2.5 sm:py-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none transition-colors uppercase mono tracking-widest"
              />
            </div>
          </div>
          <div className="space-y-2 sm:space-y-3">
            <label className="mono text-[var(--text-xs)] uppercase tracking-[0.2em] text-[var(--color-ink-3)]">Archetype</label>
            <div className="grid grid-cols-3 gap-2">
              {ARCHETYPES.map(arch => {
                const Icon = arch.icon
                const isSelected = avatarId === arch.id
                return (
                  <button key={arch.id} onClick={() => setAvatarId(arch.id)} className={`p-2.5 sm:p-3 rounded-xl border flex flex-col items-center gap-1.5 sm:gap-2 transition-colors cursor-pointer ${isSelected ? 'border-[var(--color-accent)] bg-[var(--color-accent-05)] text-[var(--color-accent)]' : 'border-[var(--color-rule)] text-[var(--color-ink-3)] hover:border-[var(--color-ink-3)]'}`}>
                    <Icon size={18} className="sm:size-5" />
                    <span className="mono text-[8px] sm:text-[var(--text-3xs)] uppercase tracking-wider text-center leading-none">{arch.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
        <div className="p-4 sm:p-6 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)]">
          <button 
            onClick={() => onSave({ displayName, playerTag, avatarId })}
            className="w-full py-3.5 sm:py-4 rounded-xl bg-[var(--color-paper-3)] border border-[var(--color-accent)] text-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-paper)] transition-colors duration-300 mono uppercase tracking-widest text-xs sm:text-[var(--text-sm)] cursor-pointer"
          >
            Save Configuration
          </button>
        </div>
      </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function AchievementVaultModal({ isOpen, userProgress, achievements, onClose, onSelectAchievement }: any) {
  const [filter, setFilter] = useState('all')
  
  const filtered = achievements.filter((a: any) => {
    const unlocked = userProgress.unlockedAchievements.includes(a.id)
    if (filter === 'unlocked') return unlocked
    if (filter === 'locked') return !unlocked
    return true
  })

  return (
    <AnimatePresence>
      {isOpen && (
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
      )}
    </AnimatePresence>
  )
}

function AchievementDetailModal({ isOpen, achievement, unlocked, onClose }: any) {
  return (
    <AnimatePresence>
      {isOpen && achievement && (
        <motion.div 
          key="bg"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-[60] flex items-center justify-center p-4"
        >
          <motion.div
            key="panel"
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
      )}
    </AnimatePresence>
  )
}
