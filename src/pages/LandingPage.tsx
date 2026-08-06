import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, MotionValue } from 'framer-motion'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float, MeshDistortMaterial, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { useAuth } from '../contexts/AuthContext'
import { Compass, ChevronRight, Lock, Mail, Target, Trophy } from 'lucide-react'

// ==========================================
// 3D SCENE CONFIGURATION
// ==========================================
function Monolith({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  const groupRef = useRef<THREE.Group>(null)
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    if (!groupRef.current || !meshRef.current) return
    
    const p = scrollProgress.get() // 0 to 1

    meshRef.current.rotation.y += delta * (0.1 + p * 2)
    meshRef.current.rotation.x += delta * 0.05

    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, -5 + (p * 24), 0.1)
    
    const scale = 1 + p * 2
    groupRef.current.scale.set(scale, scale, scale)
  })

  return (
    <group ref={groupRef} position={[0, 0, -5]}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        <mesh ref={meshRef}>
          <icosahedronGeometry args={[2, 0]} />
          <MeshDistortMaterial 
            color="#ffb84d"
            emissive="#b37700"
            emissiveIntensity={0.5}
            roughness={0.2}
            metalness={0.8}
            distort={0.3}
            speed={2}
            wireframe={true}
          />
        </mesh>
        
        <mesh>
          <octahedronGeometry args={[1.2, 0]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.1} metalness={1} />
        </mesh>
      </Float>
    </group>
  )
}

function Scene({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <Environment preset="city" />
      <Monolith scrollProgress={scrollProgress} />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
    </>
  )
}

// ==========================================
// SCROLL SECTIONS (HTML OVERLAYS)
// ==========================================

function HeroSection({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [0, 0.12], [1, 0])
  const y = useTransform(progress, [0, 0.12], [0, -100])
  const scale = useTransform(progress, [0, 0.12], [1, 0.9])
  const display = useTransform(progress, (v) => v >= 0.12 ? 'none' : 'flex')

  return (
    <motion.div 
      style={{ opacity, y, scale, display }}
      className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none px-6 text-center"
    >
      <div className="flex items-center gap-3 mb-8">
        <div className="grid size-10 place-items-center rounded-lg gold-fill shadow-[0_0_20px_var(--color-accent-25)]">
          <Compass size={20} strokeWidth={1.5} />
        </div>
        <span className="mono text-[var(--text-xs)] tracking-[var(--track-kicker)] uppercase text-[var(--color-ink-2)]">
          Atelier Protocol
        </span>
      </div>

      <h1 className="display leading-[0.9] tracking-[-0.03em] mb-6 max-w-5xl mx-auto" 
          style={{ fontSize: 'clamp(4rem, 10vw, 9rem)' }}>
        <span className="block text-[var(--color-ink)]">Master</span>
        <span className="block bg-clip-text text-transparent bg-gradient-to-r from-[var(--color-ink)] via-[var(--color-ink)] to-[var(--color-accent)]">Your Craft.</span>
      </h1>
      
      <div className="flex flex-col items-center gap-4 mt-12 animate-pulse">
        <p className="text-[var(--text-sm)] text-[var(--color-accent)] mono uppercase tracking-[0.2em] font-medium drop-shadow-[0_0_10px_var(--color-accent-35)]">
          Scroll To Ascend
        </p>
        <div className="w-[1px] h-16 bg-gradient-to-b from-[var(--color-accent)] to-transparent" />
      </div>
    </motion.div>
  )
}

function JourneySection({ progress }: { progress: MotionValue<number> }) {
  const beat1Opacity = useTransform(progress, [0.12, 0.20, 0.30, 0.38], [0, 1, 1, 0])
  const beat1Y = useTransform(progress, [0.12, 0.20, 0.30, 0.38], [50, 0, 0, -50])
  const beat1Display = useTransform(progress, (v) => (v >= 0.12 && v <= 0.38) ? 'block' : 'none')

  const beat2Opacity = useTransform(progress, [0.38, 0.45, 0.55, 0.62], [0, 1, 1, 0])
  const beat2Y = useTransform(progress, [0.38, 0.45, 0.55, 0.62], [50, 0, 0, -50])
  const beat2Display = useTransform(progress, (v) => (v >= 0.38 && v <= 0.62) ? 'block' : 'none')

  const beat3Opacity = useTransform(progress, [0.62, 0.70, 0.82, 0.90], [0, 1, 1, 0])
  const beat3Y = useTransform(progress, [0.62, 0.70, 0.82, 0.90], [50, 0, 0, -50])
  const beat3Display = useTransform(progress, (v) => (v >= 0.62 && v <= 0.90) ? 'block' : 'none')

  const beats = [
    { op: beat1Opacity, y: beat1Y, disp: beat1Display, rank: "01 Novice", title: "Forge The Foundations", desc: "Complete rigorous, structured quests." },
    { op: beat2Opacity, y: beat2Y, disp: beat2Display, rank: "02 Journeyman", title: "Defeat Boss Battles", desc: "Prove your skills against real-world systems." },
    { op: beat3Opacity, y: beat3Y, disp: beat3Display, rank: "03 Master", title: "Validate Mastery", desc: "Earn 15,000+ XP and claim your title." }
  ]

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center">
      {beats.map((beat, i) => (
        <motion.div 
          key={i}
          style={{ opacity: beat.op, y: beat.y, display: beat.disp }}
          className="absolute max-w-2xl px-6 text-center"
        >
          <div className="mono text-[var(--color-accent)] tracking-widest text-[var(--text-sm)] mb-4">{beat.rank}</div>
          <h2 className="display text-[var(--text-4xl)] text-[var(--color-ink)] mb-4">{beat.title}</h2>
          <p className="text-[var(--text-xl)] text-[var(--color-ink-2)]">{beat.desc}</p>
        </motion.div>
      ))}
    </div>
  )
}

function CeremonySection({ progress, onEnter }: { progress: MotionValue<number>, onEnter: () => void }) {
  const opacity = useTransform(progress, [0.88, 1.0], [0, 1])
  const pointerEvents = useTransform(progress, (v) => v >= 0.88 ? 'auto' : 'none')
  const display = useTransform(progress, (v) => v >= 0.88 ? 'flex' : 'none')

  return (
    <motion.div 
      style={{ opacity, pointerEvents, display }}
      className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[var(--color-paper)]/80 backdrop-blur-xl px-6"
    >
      <div className="flex flex-col items-center gap-10">
        <div className="mono text-[var(--color-ink-3)] tracking-[0.4em] text-[var(--text-xs)] uppercase mb-8">
          Your Journey Starts Here
        </div>
        
        <button 
          onClick={onEnter}
          className="group relative flex flex-col items-center focus:outline-none"
        >
          <div className="overflow-hidden pb-2">
            <span className="block display text-[clamp(2rem,7vw,4.5rem)] leading-none tracking-tight text-[var(--color-ink-2)] group-hover:text-[var(--color-ink)] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-2 group-hover:scale-105">
              Enter Atelier.
            </span>
          </div>
          
          <div className="relative w-full h-[1px] bg-[var(--color-rule)] mt-2 overflow-hidden">
            <div className="absolute inset-y-0 left-0 w-full bg-[var(--color-accent)] -translate-x-full group-hover:translate-x-0 transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]" />
          </div>
          
          <div className="absolute top-full mt-4 flex items-center gap-2 opacity-0 -translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-700 ease-out delay-100">
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] animate-pulse" />
            <span className="mono text-[var(--color-accent)] tracking-[0.2em] text-[var(--text-3xs)] uppercase">
              Initialize Sequence
            </span>
          </div>
        </button>
      </div>
    </motion.div>
  )
}

// ==========================================
// MOBILE INLINE AUTH (scroll-driven, no click gate)
// ==========================================
function MobileAuthSection({ progress, authProps }: { progress: MotionValue<number>, authProps: any }) {
  const opacity = useTransform(progress, [0.86, 1.0], [0, 1])
  const pointerEvents = useTransform(progress, (v) => v >= 0.86 ? 'auto' : 'none')
  const display = useTransform(progress, (v) => v >= 0.86 ? 'flex' : 'none')

  const { mode, toggleMode, email, setEmail, password, setPassword, error, success, loading, handleSubmit } = authProps

  return (
    <motion.div
      style={{ opacity, pointerEvents, display }}
      className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[var(--color-paper)]/95 backdrop-blur-xl px-5"
    >
      <div className="w-full max-w-sm flex flex-col items-center">
        <div className="mono text-[var(--color-ink-3)] tracking-[0.3em] text-[var(--text-3xs)] uppercase mb-5">
          Your Journey Starts Here
        </div>

        <div className="w-full p-6 rounded-[var(--radius-card)] border border-[var(--color-rule)] backdrop-blur-md bg-[oklch(10%_0.007_60_/_0.9)] shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
          <div className="mb-6 text-center">
            <div className="kicker mb-2 text-[var(--color-accent)] inline-block px-3 py-1 bg-[var(--color-accent-08)] rounded-full border border-[var(--color-accent-15)] text-[var(--text-3xs)]">
              {mode === 'login' ? 'The Forge' : 'Initiation'}
            </div>
            <h2 className="display text-[var(--text-xl)] tracking-tight">
              {mode === 'login' ? 'Welcome Back' : 'Forge Account'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label htmlFor="mobile-auth-email" className="mono flex items-center gap-2 text-[var(--text-3xs)] tracking-[var(--track-kicker)] uppercase text-[var(--color-ink-3)] mb-1.5">
                <Mail size={11} /> Email
              </label>
              <input
                id="mobile-auth-email" type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email"
                className="w-full px-3.5 py-3 bg-[var(--color-paper-3)] border border-[var(--color-rule)] rounded-[var(--radius-input)] text-[var(--color-ink)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent-soft)] text-[var(--text-sm)]"
              />
            </div>

            <div>
              <label htmlFor="mobile-auth-password" className="mono flex items-center gap-2 text-[var(--text-3xs)] tracking-[var(--track-kicker)] uppercase text-[var(--color-ink-3)] mb-1.5">
                <Lock size={11} /> Password
              </label>
              <input
                id="mobile-auth-password" type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className="w-full px-3.5 py-3 bg-[var(--color-paper-3)] border border-[var(--color-rule)] rounded-[var(--radius-input)] text-[var(--color-ink)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent-soft)] text-[var(--text-sm)]"
              />
            </div>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-[var(--text-xs)] text-[var(--color-danger)] mono px-3 py-2 bg-[oklch(64%_0.16_25/0.08)] rounded-[var(--radius-input)] border border-[oklch(64%_0.16_25/0.2)] flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-danger)] animate-pulse" /> {error}
                </motion.div>
              )}
              {success && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-[var(--text-xs)] text-[var(--color-success)] mono px-3 py-2 bg-[oklch(68%_0.10_150/0.08)] rounded-[var(--radius-input)] border border-[oklch(68%_0.10_150/0.2)] flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-success)]" /> {success}
                </motion.div>
              )}
            </AnimatePresence>

            <button type="submit" disabled={loading} className="btn btn-primary w-full h-11 mt-2 flex items-center justify-center gap-2" style={{ opacity: loading ? 0.7 : 1 }}>
              <span className="font-medium">{loading ? 'Authenticating...' : mode === 'login' ? 'Initialize Session' : 'Begin Journey'}</span>
              {!loading && <ChevronRight size={15} />}
            </button>
          </form>

          <div className="mt-5 text-center text-[var(--text-xs)] text-[var(--color-ink-3)] pt-4 border-t border-[var(--color-rule)]">
            {mode === 'login' ? "New to the protocol? " : 'Already established? '}
            <button type="button" onClick={toggleMode} className="text-[var(--color-accent)] font-medium">
              {mode === 'login' ? 'Create account' : 'Sign in'}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function FullScreenAuth({ authProps }: { authProps: any }) {
  const { mode, toggleMode, email, setEmail, password, setPassword, error, success, loading, handleSubmit } = authProps
  
  return (
    <motion.div 
      initial={{ opacity: 0, filter: 'blur(20px)' }}
      animate={{ opacity: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, filter: 'blur(10px)' }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-start sm:justify-center bg-[var(--color-paper)]/95 backdrop-blur-2xl px-6 overflow-y-auto py-8 sm:py-0"
    >
      {/* Background Atmosphere */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5, delay: 0.3 }}
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--color-paper-2),var(--color-paper))] pointer-events-none" 
      />

      {/* Contextual Stats above the form */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
        className="w-full max-w-md mb-8 flex items-center justify-center gap-4 text-[var(--text-xs)] text-[var(--color-ink-3)] mono uppercase tracking-widest text-center relative z-10"
      >
        <div className="flex items-center gap-2"><Target size={14} className="text-[var(--color-accent-2)]" /> 50+ Quests</div>
        <span className="text-[var(--color-rule)]">•</span>
        <div className="flex items-center gap-2"><Trophy size={14} className="text-[var(--color-accent-2)]" /> Achievements</div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md relative z-10"
      >
        <div className="relative p-8 md:p-10 rounded-[var(--radius-card)] border border-[var(--color-rule)] backdrop-blur-md overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.5)] bg-[oklch(10%_0.007_60_/_0.9)]">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-ink-3)]/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, x: mode === 'login' ? -20 : 20, filter: 'blur(4px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: mode === 'login' ? 20 : -20, filter: 'blur(4px)' }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
            >
              <div className="mb-10 text-center relative z-10">
                <div className="kicker mb-3 text-[var(--color-accent)] inline-block px-3 py-1 bg-[var(--color-accent-08)] rounded-full border border-[var(--color-accent-15)]">
                  {mode === 'login' ? 'The Forge' : 'Initiation'}
                </div>
                <h2 className="display text-[var(--text-2xl)] tracking-tight">
                  {mode === 'login' ? 'Welcome Back' : 'Forge Account'}
                </h2>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-5 relative z-10">
                <div className="group/input">
                  <label htmlFor="auth-email" className="mono flex items-center gap-2 text-[var(--text-3xs)] tracking-[var(--track-kicker)] uppercase text-[var(--color-ink-3)] mb-2 group-focus-within/input:text-[var(--color-accent)] transition-colors">
                    <Mail size={12} /> Email Address
                  </label>
                  <input
                    id="auth-email" type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email"
                    className="w-full px-4 py-3.5 bg-[var(--color-paper-3)] border border-[var(--color-rule)] rounded-[var(--radius-input)] text-[var(--color-ink)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent-soft)] transition-all duration-300 shadow-inner"
                  />
                </div>

                <div className="group/input">
                  <label htmlFor="auth-password" className="mono flex items-center gap-2 text-[var(--text-3xs)] tracking-[var(--track-kicker)] uppercase text-[var(--color-ink-3)] mb-2 group-focus-within/input:text-[var(--color-accent)] transition-colors">
                    <Lock size={12} /> Password
                  </label>
                  <input
                    id="auth-password" type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className="w-full px-4 py-3.5 bg-[var(--color-paper-3)] border border-[var(--color-rule)] rounded-[var(--radius-input)] text-[var(--color-ink)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent-soft)] transition-all duration-300 shadow-inner"
                  />
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-[var(--text-xs)] text-[var(--color-danger)] mono px-4 py-3 bg-[oklch(64%_0.16_25/0.08)] rounded-[var(--radius-input)] border border-[oklch(64%_0.16_25/0.2)] flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-danger)] animate-pulse" /> {error}
                    </motion.div>
                  )}
                  {success && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-[var(--text-xs)] text-[var(--color-success)] mono px-4 py-3 bg-[oklch(68%_0.10_150/0.08)] rounded-[var(--radius-input)] border border-[oklch(68%_0.10_150/0.2)] flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-success)]" /> {success}
                    </motion.div>
                  )}
                </AnimatePresence>

                <button type="submit" disabled={loading} className="btn btn-primary w-full h-12 mt-4 transition-all duration-300 flex items-center justify-center gap-2 group/btn relative overflow-hidden" style={{ opacity: loading ? 0.7 : 1 }}>
                  <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover/btn:animate-[shimmer_1.5s_infinite]" />
                  <span className="relative z-10 font-medium">{loading ? 'Authenticating...' : mode === 'login' ? 'Initialize Session' : 'Begin Journey'}</span>
                  {!loading && <ChevronRight size={16} className="relative z-10 transition-transform duration-300 group-hover/btn:translate-x-1" />}
                </button>
              </form>

              <div className="mt-8 text-center text-[var(--text-xs)] text-[var(--color-ink-3)] pt-6 border-t border-[var(--color-rule)]">
                {mode === 'login' ? "New to the protocol? " : 'Already established? '}
                <button type="button" onClick={toggleMode} className="text-[var(--color-accent)] font-medium hover:text-[var(--color-accent-3)] transition-colors focus:outline-none group/link relative inline-flex items-center gap-1">
                  {mode === 'login' ? 'Create an account' : 'Sign in here'}
                  <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[var(--color-accent)] transition-all duration-300 group-hover/link:w-full" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(max-width: 768px)')
    setIsMobile(media.matches)
    const listener = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    media.addEventListener('change', listener)
    return () => media.removeEventListener('change', listener)
  }, [])
  
  // Track scroll position of the tall container
  const { scrollYProgress } = useScroll({ 
    target: containerRef,
    offset: ["start start", "end end"]
  })

  // Auth & UI State
  const { signIn, signUp } = useAuth()
  const [showAuth, setShowAuth] = useState(false)
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)

  // Lock body scroll when auth overlay is active (desktop)
  useEffect(() => {
    if (showAuth) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [showAuth])

  const toggleMode = () => {
    setMode(m => m === 'login' ? 'register' : 'login')
    setError(null)
    setSuccess(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)
    const action = mode === 'login' ? signIn : signUp
    const { error } = await action(email, password)
    setLoading(false)
    if (error) {
      setError(error)
    } else if (mode === 'register') {
      setSuccess('Account created. Check your email to confirm, then sign in.')
      setMode('login')
    }
  }

  const authProps = { mode, toggleMode, email, setEmail, password, setPassword, error, success, loading, handleSubmit }

  return (
    <>
      <div ref={containerRef} className="h-[300vh] relative bg-[var(--color-paper)] text-[var(--color-ink)]">
        
        {/* Pinned Section: Sticks to the screen while you scroll down the 500vh container */}
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
          
          {isMobile ? (
            <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,var(--color-paper-2),var(--color-paper))] overflow-hidden">
              {/* Subtle ambient glows */}
              <div className="absolute top-[20%] left-[10%] w-72 h-72 rounded-full bg-[var(--color-accent)]/10 blur-[100px]" />
              <div className="absolute bottom-[30%] right-[10%] w-96 h-96 rounded-full bg-[var(--color-accent-2)]/5 blur-[120px]" />
              
              {/* CSS/SVG-based stars or particles */}
              <div className="absolute inset-0 opacity-40 bg-[radial-gradient(1.5px_1.5px_at_20px_30px,#eee,transparent_50%),radial-gradient(2px_2px_at_40px_70px,#fff,transparent_50%),radial-gradient(1px_1px_at_50px_160px,#ddd,transparent_50%),radial-gradient(2.5px_2.5px_at_90px_40px,#fff,transparent_50%),radial-gradient(1.5px_1.5px_at_130px_80px,#eee,transparent_50%),radial-gradient(2px_2px_at_160px_120px,#fff,transparent_50%)] bg-[size:200px_200px]" />
            </div>
          ) : (
            <div className="absolute inset-0 z-0">
              <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
                <Scene scrollProgress={scrollYProgress} />
              </Canvas>
            </div>
          )}

          <HeroSection progress={scrollYProgress} />
          <JourneySection progress={scrollYProgress} />
          
          {/* Mobile: inline auth form at ceremony position (no click gate needed) */}
          {/* Desktop: ceremony button → click → fixed auth overlay */}
          {isMobile ? (
            <MobileAuthSection progress={scrollYProgress} authProps={authProps} />
          ) : (
            <CeremonySection progress={scrollYProgress} onEnter={() => setShowAuth(true)} />
          )}

        </div>
      </div>

      {/* Full Screen Authentication Portal (desktop only) */}
      {!isMobile && (
        <AnimatePresence>
          {showAuth && (
            <FullScreenAuth authProps={authProps} />
          )}
        </AnimatePresence>
      )}
    </>
  )
}
