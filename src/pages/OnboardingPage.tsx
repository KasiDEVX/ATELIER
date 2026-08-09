import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'
import { 
  Hexagon, Triangle, Circle, Square, Octagon, Box, 
  ChevronRight, ChevronLeft, Lock, CheckCircle2 
} from 'lucide-react'
import type { UserProgress } from '../data/userProgress'

const ARCHETYPES = [
  { id: 'the-architect', label: 'The Architect', icon: Hexagon, desc: "Master of Structure" },
  { id: 'the-sentinel', label: 'The Sentinel', icon: Triangle, desc: "Guardian of Logic" },
  { id: 'the-scholar', label: 'The Scholar', icon: Circle, desc: "Seeker of Truth" },
  { id: 'the-artisan', label: 'The Artisan', icon: Square, desc: "Crafter of Beauty" },
  { id: 'the-explorer', label: 'The Explorer', icon: Octagon, desc: "Pioneer of Frontiers" },
  { id: 'the-forger', label: 'The Forger', icon: Box, desc: "Builder of Systems" }
]

const PATHS = [
  { id: 'frontend', label: 'Frontend Development', available: true },
  { id: 'backend', label: 'Backend Development', available: false },
  { id: 'cyber', label: 'Cybersecurity', available: false },
  { id: 'ai', label: 'AI Engineering', available: false }
]

// ==========================================
// 3D ARCHETYPE COMPONENT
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

// ==========================================
// NAVIGATION TRANSITIONS
// ==========================================
const stepVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 50 : -50,
    opacity: 0,
    filter: 'blur(4px)'
  }),
  center: {
    x: 0,
    opacity: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const }
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -50 : 50,
    opacity: 0,
    filter: 'blur(4px)',
    transition: { duration: 0.3, ease: [0.4, 0, 1, 1] as const }
  })
}

// ==========================================
// COMPONENT PROPS
// ==========================================
interface OnboardingPageProps {
  completeOnboarding: (data: Partial<UserProgress>) => void;
}

export function OnboardingPage({ completeOnboarding }: OnboardingPageProps) {
  // Wizard steps: 0 = Identity, 1 = Archetype, 2 = Path, 3 = Review
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(1) // 1 = forward, -1 = backward

  const [displayName, setDisplayName] = useState('')
  const [playerTag, setPlayerTag] = useState('')
  const [avatarId, setAvatarId] = useState('the-architect')
  const [chosenPath, setChosenPath] = useState('Frontend Development')
  const [isValidName, setIsValidName] = useState(false)

  // Validate Step 0 (Identity)
  useEffect(() => {
    setIsValidName(displayName.trim().length >= 3 && playerTag.trim().length >= 3)
  }, [displayName, playerTag])

  const goNext = () => {
    if (step === 0 && !isValidName) return
    setDirection(1)
    setStep(s => s + 1)
  }

  const goBack = () => {
    setDirection(-1)
    setStep(s => s - 1)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValidName) return
    completeOnboarding({
      displayName: displayName.trim(),
      playerTag: playerTag.trim(),
      avatarId,
      chosenPath
    })
  }

  const selectedArchetype = ARCHETYPES.find(a => a.id === avatarId) || ARCHETYPES[0]
  const CurrentIcon = selectedArchetype.icon

  // Render current step form items
  const renderStepContent = () => {
    switch (step) {
      case 0: // step 1: Identity
        return (
          <motion.div
            key="step-identity"
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="space-y-4 sm:space-y-6 md:space-y-8 flex-1 flex flex-col justify-center py-2 md:py-0"
          >
            <div>
              <span className="mono text-[10px] text-[var(--color-accent)] uppercase tracking-[0.2em] px-2 py-0.5 bg-[var(--color-accent-08)] rounded border border-[var(--color-accent-15)]">Step 01 / 03</span>
              <h2 className="display text-xl sm:text-2xl md:text-3xl text-[var(--color-ink)] mt-2 sm:mt-4">Establish Identity</h2>
              <p className="text-xs sm:text-sm text-[var(--color-ink-2)] mt-1">Configure your markers within the Atelier Protocol.</p>
            </div>

            <div className="space-y-4 sm:space-y-6">
              <div className="group/input">
                <label className="mono flex items-center gap-2 text-[var(--text-3xs)] tracking-[var(--track-kicker)] uppercase text-[var(--color-ink-3)] mb-1.5 sm:mb-2 group-focus-within/input:text-[var(--color-accent)] transition-colors">
                  Display Name
                </label>
                <input 
                  type="text" 
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  placeholder="E.g., The Nameless One"
                  maxLength={24}
                  className="w-full bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-lg focus:border-[var(--color-accent)] px-3.5 sm:px-4 py-2.5 sm:py-3 text-sm text-[var(--color-ink)] focus:outline-none transition-colors placeholder:text-[var(--color-ink-3)]/40 shadow-inner"
                />
                <p className="text-[10px] text-[var(--color-ink-3)] mt-1">How you will appear on leaderboards and quest feedback.</p>
              </div>

              <div className="group/input">
                <label className="mono flex items-center gap-2 text-[var(--text-3xs)] tracking-[var(--track-kicker)] uppercase text-[var(--color-ink-3)] mb-1.5 sm:mb-2 group-focus-within/input:text-[var(--color-accent)] transition-colors">
                  Player Tag
                </label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={playerTag}
                    onChange={e => setPlayerTag(e.target.value.replace(/[^a-zA-Z0-9-]/g, ''))}
                    placeholder="ShadowForge"
                    maxLength={24}
                    className="w-full bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-lg focus:border-[var(--color-accent)] px-3.5 sm:px-4 py-2.5 sm:py-3 pl-8 text-sm text-[var(--color-ink)] focus:outline-none transition-colors placeholder:text-[var(--color-ink-3)]/40 mono tracking-widest shadow-inner"
                  />
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-accent)] text-sm mono">@</span>
                </div>
                <p className="text-[10px] text-[var(--color-ink-3)] mt-1">Your unique system locator handle. Letters and numbers only.</p>
              </div>
            </div>

            <div className="pt-2 sm:pt-4">
              <button
                type="button"
                onClick={goNext}
                disabled={!isValidName}
                className="btn btn-primary h-11 w-full justify-between pl-5 sm:pl-6 pr-4 font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center transition-all duration-300"
              >
                <span>Select Archetype</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        )

      case 1: // step 2: Archetype Select
        return (
          <motion.div
            key="step-archetype"
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="space-y-4 sm:space-y-6 md:space-y-8 flex-1 flex flex-col justify-center py-2 md:py-0"
          >
            <div>
              <span className="mono text-[10px] text-[var(--color-accent)] uppercase tracking-[0.2em] px-2 py-0.5 bg-[var(--color-accent-08)] rounded border border-[var(--color-accent-15)]">Step 02 / 03</span>
              <h2 className="display text-xl sm:text-2xl md:text-3xl text-[var(--color-ink)] mt-2 sm:mt-4">Select Archetype</h2>
              <p className="text-xs sm:text-sm text-[var(--color-ink-2)] mt-1">Choose your foundational geometric emblem.</p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {ARCHETYPES.map(arch => {
                const Icon = arch.icon
                const isSelected = avatarId === arch.id
                return (
                  <button
                    key={arch.id}
                    type="button"
                    onClick={() => setAvatarId(arch.id)}
                    className={`relative group flex flex-col items-center justify-center gap-1.5 sm:gap-3 p-2.5 sm:p-4 rounded-xl border transition-all duration-300 focus:outline-none cursor-pointer ${
                      isSelected 
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent-05)] shadow-[0_0_15px_var(--color-accent-10)]' 
                        : 'border-[var(--color-rule)] bg-[var(--color-paper)] hover:border-[var(--color-ink-2)]'
                    }`}
                  >
                    <Icon 
                      size={20} 
                      strokeWidth={isSelected ? 1.5 : 1}
                      className={`transition-colors duration-300 sm:size-6 ${isSelected ? 'text-[var(--color-accent)]' : 'text-[var(--color-ink-2)] group-hover:text-[var(--color-ink)]'}`} 
                    />
                    <span className={`text-[8px] sm:text-[9px] mono tracking-widest uppercase transition-colors duration-300 text-center leading-tight ${isSelected ? 'text-[var(--color-accent)]' : 'text-[var(--color-ink-3)] group-hover:text-[var(--color-ink)]'}`}>
                      {arch.label}
                    </span>
                    {isSelected && (
                      <div className="absolute -top-1 -right-1">
                        <div className="bg-[var(--color-accent)] text-[var(--color-paper)] rounded-full p-0.5 shadow-[0_0_8px_var(--color-accent)]">
                          <CheckCircle2 size={9} strokeWidth={3} />
                        </div>
                      </div>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="flex gap-3 pt-2 sm:pt-4">
              <button
                type="button"
                onClick={goBack}
                className="btn btn-ghost h-11 px-4 sm:px-5 border border-[var(--color-rule)] hover:border-[var(--color-ink-2)] flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer text-xs font-mono uppercase tracking-wider text-[var(--color-ink-3)] hover:text-[var(--color-ink)] transition-all"
              >
                <ChevronLeft size={14} /> Back
              </button>
              <button
                type="button"
                onClick={goNext}
                className="btn btn-primary h-11 flex-1 justify-between pl-5 sm:pl-6 pr-4 font-semibold cursor-pointer flex items-center transition-all"
              >
                <span>Choose Path</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        )

      case 2: // step 3: Path Selection
        return (
          <motion.div
            key="step-path"
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="space-y-4 sm:space-y-6 md:space-y-8 flex-1 flex flex-col justify-center py-2 md:py-0"
          >
            <div>
              <span className="mono text-[10px] text-[var(--color-accent)] uppercase tracking-[0.2em] px-2 py-0.5 bg-[var(--color-accent-08)] rounded border border-[var(--color-accent-15)]">Step 03 / 03</span>
              <h2 className="display text-xl sm:text-2xl md:text-3xl text-[var(--color-ink)] mt-2 sm:mt-4">Select Focus</h2>
              <p className="text-xs sm:text-sm text-[var(--color-ink-2)] mt-1">Declare your initial learning focus.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
              {PATHS.map(path => (
                <button
                  key={path.id}
                  type="button"
                  disabled={!path.available}
                  onClick={() => setChosenPath(path.label)}
                  className={`w-full flex items-center justify-between p-3 sm:p-4 rounded-xl border text-left transition-all duration-300 ${
                    !path.available 
                      ? 'border-[var(--color-rule)] bg-[var(--color-paper-2)] opacity-40 cursor-not-allowed'
                      : chosenPath === path.label
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent-05)] shadow-[0_0_15px_var(--color-accent-10)]'
                        : 'border-[var(--color-rule)] bg-[var(--color-paper)] hover:border-[var(--color-ink-2)] focus:outline-none cursor-pointer'
                  }`}
                >
                  <div>
                    <div className={`text-xs sm:text-[var(--text-sm)] font-medium mb-0.5 ${!path.available ? 'text-[var(--color-ink-3)]' : 'text-[var(--color-ink)]'}`}>
                      {path.label}
                    </div>
                    {!path.available && (
                      <div className="mono text-[8px] tracking-widest text-[var(--color-ink-3)] uppercase">
                        Locked
                      </div>
                    )}
                  </div>
                  
                  {!path.available ? (
                    <Lock size={12} className="text-[var(--color-ink-3)]" />
                  ) : chosenPath === path.label ? (
                    <div className="size-2 rounded-full bg-[var(--color-accent)] shadow-[0_0_8px_var(--color-accent)]" />
                  ) : (
                    <div className="size-2 rounded-full border border-[var(--color-rule)]" />
                  )}
                </button>
              ))}
            </div>

            <div className="flex gap-3 pt-2 sm:pt-4">
              <button
                type="button"
                onClick={goBack}
                className="btn btn-ghost h-11 px-4 sm:px-5 border border-[var(--color-rule)] hover:border-[var(--color-ink-2)] flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer text-xs font-mono uppercase tracking-wider text-[var(--color-ink-3)] hover:text-[var(--color-ink)] transition-all"
              >
                <ChevronLeft size={14} /> Back
              </button>
              <button
                type="button"
                onClick={goNext}
                className="btn btn-primary h-11 flex-1 justify-between pl-5 sm:pl-6 pr-4 font-semibold cursor-pointer flex items-center transition-all"
              >
                <span>Review Configuration</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        )

      case 3: // step 4: Final Confirmation
        return (
          <motion.div
            key="step-review"
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="space-y-4 sm:space-y-6 md:space-y-8 flex-1 flex flex-col justify-center py-2 md:py-0"
          >
            <div>
              <span className="mono text-[10px] text-[var(--color-accent)] uppercase tracking-[0.2em] px-2 py-0.5 bg-[var(--color-accent-08)] rounded border border-[var(--color-accent-15)]">Initiation Ceremony</span>
              <h2 className="display text-xl sm:text-2xl md:text-3xl text-[var(--color-ink)] mt-2 sm:mt-4">Ignite the Protocol</h2>
              <p className="text-xs sm:text-sm text-[var(--color-ink-2)] mt-1">Review your configuration before initiating.</p>
            </div>

            <div className="space-y-2.5 sm:space-y-3.5 bg-[var(--color-paper)] p-4 sm:p-5 rounded-xl border border-[var(--color-rule)] relative overflow-hidden">
              <div className="flex justify-between items-center py-1.5 sm:py-2 border-b border-[var(--color-rule)]/40">
                <span className="mono text-[10px] uppercase text-[var(--color-ink-3)]">Identity</span>
                <span className="text-xs sm:text-sm font-semibold uppercase">{displayName}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 sm:py-2 border-b border-[var(--color-rule)]/40">
                <span className="mono text-[10px] uppercase text-[var(--color-ink-3)]">Handle</span>
                <span className="mono text-xs text-[var(--color-accent)]">@{playerTag}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 sm:py-2 border-b border-[var(--color-rule)]/40">
                <span className="mono text-[10px] uppercase text-[var(--color-ink-3)]">Archetype</span>
                <span className="text-xs sm:text-sm font-semibold uppercase">{selectedArchetype.label}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 sm:py-2">
                <span className="mono text-[10px] uppercase text-[var(--color-ink-3)]">Learning path</span>
                <span className="text-xs sm:text-sm font-semibold uppercase text-[var(--color-ink-2)]">{chosenPath}</span>
              </div>
            </div>

            <div className="flex gap-3 pt-2 sm:pt-4">
              <button
                type="button"
                onClick={goBack}
                className="btn btn-ghost h-11 sm:h-12 px-4 sm:px-5 border border-[var(--color-rule)] hover:border-[var(--color-ink-2)] flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer text-xs font-mono uppercase tracking-wider text-[var(--color-ink-3)] hover:text-[var(--color-ink)] transition-all"
              >
                <ChevronLeft size={14} /> Back
              </button>
              
              <button
                type="submit"
                className="btn btn-primary h-11 sm:h-12 flex-1 justify-center font-bold tracking-widest cursor-pointer uppercase flex items-center transition-all overflow-hidden relative group/btn"
              >
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover/btn:animate-[shimmer_1.5s_infinite]" />
                <span className="relative z-10 flex items-center gap-2 mt-0.5">
                  Ignite Forge <ChevronRight size={15} />
                </span>
              </button>
            </div>
          </motion.div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-[var(--color-paper)] flex items-center justify-center p-3 sm:p-6 md:p-8 text-[var(--color-ink)] selection:bg-[var(--color-accent-25)] selection:text-[var(--color-accent)] relative overflow-y-auto">
      
      {/* Global Background Vibe */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--color-paper-2),var(--color-paper))] pointer-events-none" />

      {/* Main Panel */}
      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-5xl bg-[var(--color-paper-2)] rounded-[var(--radius-card)] border border-[var(--color-rule)] shadow-[0_40px_100px_rgba(0,0,0,0.5)] flex flex-col md:flex-row overflow-hidden relative z-10 my-auto md:max-h-[85vh] md:h-full"
      >
        {/* LEFT PANEL: Live Preview & R3F 3D Canvas */}
        <div className="w-full md:w-[42%] bg-[oklch(15%_0.01_60)] border-b md:border-b-0 md:border-r border-[var(--color-rule)] p-4 sm:p-6 md:p-10 flex flex-col justify-center relative overflow-hidden shrink-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--color-accent-08),transparent_70%)] pointer-events-none" />

          <div className="relative z-10 w-full max-w-sm mx-auto space-y-3 sm:space-y-6">
            <div className="mono text-[var(--text-3xs)] tracking-[0.25em] uppercase text-[var(--color-ink-3)] text-center drop-shadow-sm hidden sm:block">
              Identity Matrix
            </div>

            {/* RPG Player Card */}
            <div className="rounded-xl sm:rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper)] shadow-2xl overflow-hidden relative group">
              <div className="absolute inset-0 rounded-xl sm:rounded-2xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] pointer-events-none z-20" />
              
              {/* Banner Area: Houses the 3D canvas rendering the selected archetype */}
              <div className="h-28 sm:h-36 md:h-40 bg-[var(--color-paper-3)] border-b border-[var(--color-rule)] relative overflow-hidden flex items-center justify-center">
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(var(--color-rule)_1px,transparent_1px)] [background-size:16px_16px] z-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-paper)] to-transparent z-10 pointer-events-none" />
                
                {/* 3D Canvas Render */}
                <ArchetypeCanvas avatarId={avatarId} />
              </div>

              {/* Profile Card Contents */}
              <div className="p-4 sm:p-6 relative">
                {/* Floating Avatar Emblem Overlap */}
                <div className="absolute -top-6 sm:-top-8 left-4 sm:left-6 size-12 sm:size-16 rounded-lg sm:rounded-xl bg-[var(--color-paper)] border border-[var(--color-rule)] shadow-xl flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-accent-10)] to-transparent" />
                  <CurrentIcon size={20} className="text-[var(--color-accent)] relative z-10 sm:size-6" />
                </div>

                <div className="mt-5 sm:mt-8 mb-3 sm:mb-6">
                  <h2 className="display text-lg sm:text-xl md:text-[var(--text-2xl)] text-[var(--color-ink)] leading-none mb-1 tracking-tight truncate uppercase">
                    {displayName || 'TRAVELER'}
                  </h2>
                  <div className="mono text-[var(--color-accent)] text-[11px] sm:text-[var(--text-xs)] tracking-widest truncate uppercase">
                    @{playerTag || 'UNKNOWN'}
                  </div>
                </div>

                {/* Stats (shown on md+ screens to optimize mobile vertical space) */}
                <div className="hidden md:block mb-5 pt-4 border-t border-[var(--color-rule)] space-y-2">
                  <div>
                    <div className="mono text-[8px] uppercase tracking-widest text-[var(--color-ink-3)] mb-0.5">Rank</div>
                    <div className="display text-[var(--text-2xl)] text-[var(--color-ink)] tracking-[0.15em] leading-none">
                      NOVICE
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 mono text-[10px] text-[var(--color-ink-2)] tracking-widest uppercase">
                    <span>Level 1</span>
                    <span className="size-1 rounded-full bg-[var(--color-rule)]" />
                    <span>0 XP</span>
                  </div>
                </div>

                {/* Path display */}
                <div className="p-2.5 sm:p-3.5 rounded-lg bg-[var(--color-paper-2)] border border-[var(--color-rule)]">
                  <div className="mono text-[8px] uppercase tracking-widest text-[var(--color-ink-3)] mb-1">Chosen Path</div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[var(--color-ink)] truncate font-semibold">{chosenPath}</span>
                    <div className="size-1.5 rounded-full bg-[var(--color-accent)] shadow-[0_0_8px_var(--color-accent)] shrink-0 ml-2" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Creation Wizard Form */}
        <div className="flex-1 p-4 sm:p-6 md:p-10 lg:p-12 overflow-y-auto relative flex flex-col justify-between min-h-0">
          
          {/* Header Step-Indicator Progress Line */}
          <div className="w-full relative h-[2px] bg-[var(--color-rule)]/30 rounded-full mb-4 sm:mb-8">
            <motion.div 
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-3)] rounded-full shadow-[0_0_6px_var(--color-accent)]"
              animate={{ width: `${((step + 1) / 4) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-center max-w-xl mx-auto w-full">
            <AnimatePresence mode="wait" custom={direction}>
              {renderStepContent()}
            </AnimatePresence>
          </form>
        </div>
      </motion.div>
    </div>
  )
}

export default OnboardingPage
