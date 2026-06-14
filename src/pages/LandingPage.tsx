import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../contexts/AuthContext'
import { Compass, BookOpen, Award, Zap, Code2, Users } from 'lucide-react'

export function LandingPage() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)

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

  return (
    <div className="grain min-h-screen text-[var(--color-ink)] flex flex-col lg:flex-row relative overflow-hidden">
      {/* Background Atmosphere */}
      <div className="atmosphere" />
      
      {/* 
        ========================================
        LEFT COLUMN: BRAND STORYTELLING
        ========================================
      */}
      <div className="flex-1 lg:w-1/2 relative z-10 p-6 lg:p-12 xl:p-20 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-[var(--color-rule)]" style={{ background: 'var(--color-paper)' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-xl mx-auto lg:mx-0 w-full"
        >
          {/* Logo / Kicker */}
          <div className="flex items-center gap-3 mb-8">
            <div className="grid size-10 place-items-center rounded-lg gold-fill">
              <Compass size={20} strokeWidth={1.5} />
            </div>
            <span className="mono text-[var(--text-xs)] tracking-[var(--track-kicker)] uppercase text-[var(--color-accent)]">
              Atelier
            </span>
          </div>

          <h1 className="display leading-tight mb-6" style={{ fontSize: 'var(--text-display)' }}>
            Master Your Craft
          </h1>
          
          <p className="mb-12 text-[var(--color-ink-2)]" style={{ fontSize: 'var(--text-lg)', lineHeight: 1.6 }}>
            A gamified learning platform built for serious developers. Embark on structured questlines, earn experience points, and ascend through the ranks as you master real-world frontend engineering.
          </p>

          {/* Rank Progression Visualization */}
          <div className="mb-12">
            <h3 className="mono text-[var(--text-3xs)] tracking-[var(--track-kicker)] uppercase text-[var(--color-ink-3)] mb-4">
              Ascension Path
            </h3>
            <div className="flex items-center gap-2 overflow-x-auto pb-4 hide-scrollbar">
              {['Novice', 'Apprentice', 'Journeyman', 'Expert', 'Master'].map((rank, i, arr) => (
                <div key={rank} className="flex items-center gap-2 flex-shrink-0">
                  <div className="px-3 py-1.5 rounded-full border border-[var(--color-rule)] flex items-center gap-2" style={{ background: 'var(--color-paper-2)' }}>
                    <div className="size-2 rounded-full" style={{ background: `color-mix(in oklch, var(--color-accent) ${20 + (i * 20)}%, transparent)` }} />
                    <span className="text-[var(--text-xs)] text-[var(--color-ink-2)]">{rank}</span>
                  </div>
                  {i < arr.length - 1 && (
                    <div className="w-8 h-[1px] bg-[var(--color-rule)] opacity-50" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Core Features */}
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="flex gap-4">
              <div className="shrink-0 mt-1 text-[var(--color-accent)]"><BookOpen size={18} /></div>
              <div>
                <h4 className="text-[var(--text-sm)] mb-1">Structured Quests</h4>
                <p className="text-[var(--text-xs)] text-[var(--color-ink-3)]">Follow curated learning paths designed to build production-ready skills.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="shrink-0 mt-1 text-[var(--color-accent)]"><Zap size={18} /></div>
              <div>
                <h4 className="text-[var(--text-sm)] mb-1">XP & Levels</h4>
                <p className="text-[var(--text-xs)] text-[var(--color-ink-3)]">Earn experience points for completing objectives and unlocking achievements.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="shrink-0 mt-1 text-[var(--color-accent)]"><Code2 size={18} /></div>
              <div>
                <h4 className="text-[var(--text-sm)] mb-1">Real-World Code</h4>
                <p className="text-[var(--text-xs)] text-[var(--color-ink-3)]">Write actual code that runs in your environment, not just in-browser toys.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="shrink-0 mt-1 text-[var(--color-accent)]"><Users size={18} /></div>
              <div>
                <h4 className="text-[var(--text-sm)] mb-1">AI Mentorship</h4>
                <p className="text-[var(--text-xs)] text-[var(--color-ink-3)]">Get contextual feedback and guidance when you hit roadblocks.</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* 
        ========================================
        RIGHT COLUMN: AUTHENTICATION
        ========================================
      */}
      <div className="flex-1 lg:w-1/2 relative z-10 p-6 lg:p-12 xl:p-20 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md relative"
        >
          {/* Ornamental border container */}
          <div 
            className="absolute -inset-4 md:-inset-8 border border-[var(--color-rule)] opacity-50 rounded-2xl pointer-events-none"
            style={{ 
              background: 'linear-gradient(135deg, var(--color-transparent), var(--color-accent-04))' 
            }}
          />
          
          <div 
            className="relative p-8 md:p-10 rounded-[var(--radius-card)] border border-[var(--color-rule)] backdrop-blur-sm"
            style={{ background: 'var(--color-paper-2)' }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-8">
                  <div className="kicker mb-2 text-[var(--color-accent)]">
                    {mode === 'login' ? 'Welcome Back' : 'Begin Your Journey'}
                  </div>
                  <h2 className="display text-[var(--text-2xl)]">
                    {mode === 'login' ? 'Sign In' : 'Create Account'}
                  </h2>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div>
                    <label
                      htmlFor="auth-email"
                      className="mono text-[var(--text-3xs)] tracking-[var(--track-kicker)] uppercase text-[var(--color-ink-3)] mb-2 block"
                    >
                      Email
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                      className="w-full px-4 py-3 bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-[var(--radius-input)] text-[var(--color-ink)] focus:outline-none transition-colors duration-200"
                      onFocus={e => e.currentTarget.style.borderColor = 'var(--color-accent-soft)'}
                      onBlur={e => e.currentTarget.style.borderColor = 'var(--color-rule)'}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="mono text-[var(--text-3xs)] tracking-[var(--track-kicker)] uppercase text-[var(--color-ink-3)] mb-2 block"
                    >
                      Password
                    </label>
                    <input
                      id="auth-password"
                      type="password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required
                      minLength={6}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      className="w-full px-4 py-3 bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-[var(--radius-input)] text-[var(--color-ink)] focus:outline-none transition-colors duration-200"
                      onFocus={e => e.currentTarget.style.borderColor = 'var(--color-accent-soft)'}
                      onBlur={e => e.currentTarget.style.borderColor = 'var(--color-rule)'}
                    />
                  </div>

                  {/* Messages */}
                  <AnimatePresence>
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-[var(--text-xs)] text-[var(--color-danger)] mono px-3 py-2 bg-[oklch(64%_0.16_25/0.08)] rounded-[var(--radius-input)] border border-[oklch(64%_0.16_25/0.2)]"
                      >
                        {error}
                      </motion.div>
                    )}
                    {success && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-[var(--text-xs)] text-[var(--color-success)] mono px-3 py-2 bg-[oklch(68%_0.10_150/0.08)] rounded-[var(--radius-input)] border border-[oklch(68%_0.10_150/0.2)]"
                      >
                        {success}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary w-full h-12 mt-2 transition-all"
                    style={{ opacity: loading ? 0.5 : 1 }}
                  >
                    {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Create Account'}
                  </button>
                </form>

                <div className="mt-8 text-center text-[var(--text-xs)] text-[var(--color-ink-3)]">
                  {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                  <button
                    type="button"
                    onClick={toggleMode}
                    className="text-[var(--color-accent)] hover:underline underline-offset-4 transition-all"
                  >
                    {mode === 'login' ? 'Create one' : 'Sign in'}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
