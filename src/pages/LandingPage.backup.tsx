import { useState, useEffect } from 'react'
import { motion, AnimatePresence, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion'
import { useAuth } from '../contexts/AuthContext'
import { Compass, ChevronRight, Lock, Mail, Star, Shield, Trophy, CheckCircle2, Swords, Target } from 'lucide-react'

// --- Animated XP Counter ---
function XPCounter({ target }: { target: number }) {
  const [count, setCount] = useState(0)
  
  useEffect(() => {
    let startTime: number
    const duration = 2000 
    
    const animate = (time: number) => {
      if (!startTime) startTime = time
      const progress = Math.min((time - startTime) / duration, 1)
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
      setCount(Math.floor(easeProgress * target))
      
      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }
    
    requestAnimationFrame(animate)
  }, [target])

  return (
    <span className="mono text-[var(--color-accent)] font-bold tabular-nums">
      {count.toLocaleString()} XP
    </span>
  )
}

export function LandingPage() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)

  // Mouse Parallax for Left Column Background Elements
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const parallaxX1 = useSpring(useMotionTemplate`calc(${mouseX}px * 0.02)`, { stiffness: 100, damping: 30 })
  const parallaxY1 = useSpring(useMotionTemplate`calc(${mouseY}px * 0.02)`, { stiffness: 100, damping: 30 })
  const parallaxX2 = useSpring(useMotionTemplate`calc(${mouseX}px * -0.03)`, { stiffness: 100, damping: 30 })
  const parallaxY2 = useSpring(useMotionTemplate`calc(${mouseY}px * -0.03)`, { stiffness: 100, damping: 30 })

  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX - window.innerWidth / 2)
      mouseY.set(e.clientY - window.innerHeight / 2)
    }
    window.addEventListener('mousemove', handleGlobalMouseMove)
    return () => window.removeEventListener('mousemove', handleGlobalMouseMove)
  }, [mouseX, mouseY])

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

  const toggleMode = () => {
    setMode(m => m === 'login' ? 'register' : 'login')
    setError(null)
    setSuccess(null)
  }

  const progressionSteps = [
    { rank: 'Novice', level: 'Lvl 1-10', quest: 'Foundations', active: true },
    { rank: 'Apprentice', level: 'Lvl 11-25', quest: 'Core Modules', active: false },
    { rank: 'Journeyman', level: 'Lvl 26-45', quest: 'Advanced Trails', active: false },
    { rank: 'Expert', level: 'Lvl 46-70', quest: 'Boss Battles', active: false },
    { rank: 'Master', level: 'Lvl 71+', quest: 'Real-World Mastery', active: false }
  ]

  return (
    <div className="grain min-h-screen text-[var(--color-ink)] flex flex-col lg:flex-row relative overflow-hidden bg-[var(--color-paper)]">
      
      {/* 
        ========================================
        LEFT COLUMN: BRAND STORYTELLING
        ========================================
      */}
      <div className="flex-1 lg:w-[60%] relative z-10 p-6 lg:p-12 xl:p-24 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-[var(--color-rule)] overflow-hidden">
        
        {/* Dynamic Typography Mask / Glowing Core */}
        <div className="absolute top-1/2 left-[20%] -translate-y-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle_at_center,var(--color-accent-10),transparent_60%)] blur-[100px] pointer-events-none z-0" />

        {/* Foreground Editorial Content */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full max-w-2xl"
        >
          {/* Logo */}
          <div className="flex items-center gap-3 mb-12">
            <div className="grid size-10 place-items-center rounded-lg gold-fill shadow-[0_0_20px_var(--color-accent-25)]">
              <Compass size={20} strokeWidth={1.5} />
            </div>
            <span className="mono text-[var(--text-xs)] tracking-[var(--track-kicker)] uppercase text-[var(--color-ink-2)]">
              Atelier Protocol
            </span>
          </div>

          {/* Oversized Editorial Typography */}
          <h1 className="display leading-[0.9] tracking-[-0.03em] mb-8" 
              style={{ fontSize: 'clamp(3.5rem, 8vw, 7rem)' }}>
            <span className="block text-[var(--color-ink-3)]">Master</span>
            <span className="block bg-clip-text text-transparent bg-gradient-to-r from-[var(--color-ink)] via-[var(--color-ink)] to-[var(--color-accent)]">Your Craft.</span>
          </h1>
          
          <div className="h-px w-24 bg-[var(--color-accent-55)] mb-8" />

          <p className="text-[var(--color-ink-2)] max-w-lg mb-12 font-light flex flex-col gap-2" 
             style={{ fontSize: 'var(--text-lg)', lineHeight: 1.6 }}>
            <span>Complete quests. Build real projects. Validate mastery.</span>
            <span>Earn <XPCounter target={15420} /> and rise through the ranks.</span>
          </p>

          {/* Elegant Rank Index - Focused on Progression */}
          <div className="relative mt-8">
            <h3 className="mono text-[var(--text-3xs)] tracking-[var(--track-kicker)] uppercase text-[var(--color-ink-3)] mb-6 flex items-center gap-4">
              Progression System <span className="h-px flex-1 bg-[var(--color-rule-2)]" />
            </h3>
            
            <div className="flex flex-col gap-1 relative pl-4 border-l border-[var(--color-rule)]">
              {progressionSteps.map((step, i) => (
                <motion.div 
                  key={step.rank}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + (i * 0.1), duration: 0.5 }}
                  className="group relative py-3 pl-6"
                >
                  {/* Timeline Indicator */}
                  <div className="absolute left-[-21px] top-1/2 -translate-y-1/2 flex items-center justify-center w-10 h-10">
                    <div className="size-2.5 rounded-full border border-[var(--color-paper)] z-10 transition-all duration-500 group-hover:scale-150 group-hover:shadow-[0_0_10px_var(--color-accent)]" 
                         style={{ background: step.active ? 'var(--color-accent)' : `color-mix(in oklch, var(--color-accent) ${20 + (i * 15)}%, transparent)` }} 
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-4">
                      <span className="display text-[var(--text-md)] tracking-wide text-[var(--color-ink-2)] group-hover:text-[var(--color-ink)] transition-colors duration-300">
                        {step.rank}
                      </span>
                      <span className="mono text-[var(--text-2xs)] px-2 py-0.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-[var(--color-ink-3)]">
                        {step.level}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[var(--color-ink-3)] group-hover:text-[var(--color-accent-2)] transition-colors duration-300">
                      <Target size={14} />
                      <span className="text-[var(--text-xs)]">{step.quest}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* 
        ========================================
        RIGHT COLUMN: AUTHENTICATION
        ========================================
      */}
      <div className="flex-1 lg:w-[40%] relative z-20 p-6 lg:p-12 xl:p-20 flex flex-col items-center justify-center bg-[var(--color-paper)] lg:bg-[radial-gradient(ellipse_at_center,var(--color-paper-2),var(--color-paper))] border-l border-[var(--color-rule)]">
        
        {/* Contextual Stats above the form */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="w-full max-w-md mb-8 flex items-center justify-center gap-4 text-[var(--text-xs)] text-[var(--color-ink-3)] mono uppercase tracking-widest text-center"
        >
          <div className="flex items-center gap-2"><Target size={14} className="text-[var(--color-accent-2)]" /> 50+ Quests</div>
          <span className="text-[var(--color-rule)]">•</span>
          <div className="flex items-center gap-2"><Trophy size={14} className="text-[var(--color-accent-2)]" /> Achievements</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="w-full max-w-md relative"
        >
          <div className="w-full relative rounded-[var(--radius-card)]">
            <div 
              className="relative p-8 md:p-10 rounded-[var(--radius-card)] border border-[var(--color-rule)] backdrop-blur-md overflow-hidden shadow-2xl"
              style={{ background: 'oklch(10% 0.007 60 / 0.9)' }}
            >
              {/* Subtle glass reflection highlight */}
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
                      {mode === 'login' ? 'Authentication' : 'Initiation'}
                    </div>
                    <h2 className="display text-[var(--text-2xl)] tracking-tight">
                      {mode === 'login' ? 'Welcome Back' : 'Forge Account'}
                    </h2>
                  </div>

                  <form onSubmit={handleSubmit} className="flex flex-col gap-5 relative z-10">
                    <div className="group/input">
                      <label
                        htmlFor="auth-email"
                        className="mono flex items-center gap-2 text-[var(--text-3xs)] tracking-[var(--track-kicker)] uppercase text-[var(--color-ink-3)] mb-2 group-focus-within/input:text-[var(--color-accent)] transition-colors"
                      >
                        <Mail size={12} /> Email Address
                      </label>
                      <input
                        id="auth-email"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                        autoComplete="email"
                        className="w-full px-4 py-3.5 bg-[var(--color-paper-3)] border border-[var(--color-rule)] rounded-[var(--radius-input)] text-[var(--color-ink)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent-soft)] transition-all duration-300 shadow-inner"
                      />
                    </div>

                    <div className="group/input">
                      <label
                        htmlFor="auth-password"
                        className="mono flex items-center gap-2 text-[var(--text-3xs)] tracking-[var(--track-kicker)] uppercase text-[var(--color-ink-3)] mb-2 group-focus-within/input:text-[var(--color-accent)] transition-colors"
                      >
                        <Lock size={12} /> Password
                      </label>
                      <input
                        id="auth-password"
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                        minLength={6}
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        className="w-full px-4 py-3.5 bg-[var(--color-paper-3)] border border-[var(--color-rule)] rounded-[var(--radius-input)] text-[var(--color-ink)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent-soft)] transition-all duration-300 shadow-inner"
                      />
                    </div>

                    {/* Feedback Messages */}
                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, height: 0, y: -10 }}
                          animate={{ opacity: 1, height: 'auto', y: 0 }}
                          exit={{ opacity: 0, height: 0, y: -10 }}
                          className="text-[var(--text-xs)] text-[var(--color-danger)] mono px-4 py-3 bg-[oklch(64%_0.16_25/0.08)] rounded-[var(--radius-input)] border border-[oklch(64%_0.16_25/0.2)] flex items-center gap-2"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-danger)] animate-pulse" />
                          {error}
                        </motion.div>
                      )}
                      {success && (
                        <motion.div
                          initial={{ opacity: 0, height: 0, y: -10 }}
                          animate={{ opacity: 1, height: 'auto', y: 0 }}
                          exit={{ opacity: 0, height: 0, y: -10 }}
                          className="text-[var(--text-xs)] text-[var(--color-success)] mono px-4 py-3 bg-[oklch(68%_0.10_150/0.08)] rounded-[var(--radius-input)] border border-[oklch(68%_0.10_150/0.2)] flex items-center gap-2"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-success)]" />
                          {success}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn btn-primary w-full h-12 mt-4 transition-all duration-300 flex items-center justify-center gap-2 group/btn relative overflow-hidden"
                      style={{ opacity: loading ? 0.7 : 1 }}
                    >
                      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover/btn:animate-[shimmer_1.5s_infinite]" />
                      <span className="relative z-10 font-medium">
                        {loading ? 'Authenticating...' : mode === 'login' ? 'Initialize Session' : 'Begin Journey'}
                      </span>
                      {!loading && (
                        <ChevronRight size={16} className="relative z-10 transition-transform duration-300 group-hover/btn:translate-x-1" />
                      )}
                    </button>
                  </form>

                  <div className="mt-8 text-center text-[var(--text-xs)] text-[var(--color-ink-3)] pt-6 border-t border-[var(--color-rule)]">
                    {mode === 'login' ? "New to the protocol? " : 'Already established? '}
                    <button
                      type="button"
                      onClick={toggleMode}
                      className="text-[var(--color-accent)] font-medium hover:text-[var(--color-accent-3)] transition-colors focus:outline-none group/link relative inline-flex items-center gap-1"
                    >
                      {mode === 'login' ? 'Create an account' : 'Sign in here'}
                      <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[var(--color-accent)] transition-all duration-300 group-hover/link:w-full" />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
