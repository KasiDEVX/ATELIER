import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../contexts/AuthContext'

interface AuthModalProps {
  open: boolean
  onClose: () => void
}

export function AuthModal({ open, onClose }: AuthModalProps) {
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
    } else {
      // Login success — close modal
      onClose()
    }
  }

  const toggleMode = () => {
    setMode(m => m === 'login' ? 'register' : 'login')
    setError(null)
    setSuccess(null)
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
            style={{ backgroundColor: 'var(--color-glass)', backdropFilter: 'blur(12px)' }}
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full"
            style={{
              maxWidth: '24rem',
              background: 'var(--color-paper-2)',
              border: 'var(--rule-hair) solid var(--color-rule)',
              borderRadius: 'var(--radius-card)',
              padding: 'var(--space-lg)',
              boxShadow: '0 20px 50px oklch(0% 0 0 / 0.2)'
            }}
          >
            {/* Header */}
            <div style={{ marginBottom: 'var(--space-md)' }}>
              <div className="kicker" style={{ color: 'var(--color-accent)' }}>
                {mode === 'login' ? 'Welcome Back' : 'Join Atelier'}
              </div>
              <h2
                className="display"
                style={{
                  fontSize: 'var(--text-xl)',
                  color: 'var(--color-ink)',
                  marginTop: 'var(--space-3xs)',
                }}
              >
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </h2>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
              <div>
                <label
                  htmlFor="auth-email"
                  className="mono"
                  style={{
                    display: 'block',
                    fontSize: 'var(--text-3xs)',
                    textTransform: 'uppercase',
                    letterSpacing: 'var(--track-kicker)',
                    color: 'var(--color-ink-3)',
                    marginBottom: 'var(--space-3xs)',
                  }}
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
                  style={{
                    width: '100%',
                    padding: 'var(--space-2xs) var(--space-xs)',
                    background: 'var(--color-paper)',
                    border: 'var(--rule-hair) solid var(--color-rule)',
                    borderRadius: 'var(--radius-input)',
                    color: 'var(--color-ink)',
                    fontFamily: 'var(--font-body)',
                    fontSize: 'var(--text-sm)',
                    outline: 'none',
                    transition: 'border-color var(--dur-short) var(--ease-out)',
                  }}
                  onFocus={e => e.currentTarget.style.borderColor = 'var(--color-accent-soft)'}
                  onBlur={e => e.currentTarget.style.borderColor = 'var(--color-rule)'}
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mono"
                  style={{
                    display: 'block',
                    fontSize: 'var(--text-3xs)',
                    textTransform: 'uppercase',
                    letterSpacing: 'var(--track-kicker)',
                    color: 'var(--color-ink-3)',
                    marginBottom: 'var(--space-3xs)',
                  }}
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
                  style={{
                    width: '100%',
                    padding: 'var(--space-2xs) var(--space-xs)',
                    background: 'var(--color-paper)',
                    border: 'var(--rule-hair) solid var(--color-rule)',
                    borderRadius: 'var(--radius-input)',
                    color: 'var(--color-ink)',
                    fontFamily: 'var(--font-body)',
                    fontSize: 'var(--text-sm)',
                    outline: 'none',
                    transition: 'border-color var(--dur-short) var(--ease-out)',
                  }}
                  onFocus={e => e.currentTarget.style.borderColor = 'var(--color-accent-soft)'}
                  onBlur={e => e.currentTarget.style.borderColor = 'var(--color-rule)'}
                />
              </div>

              {/* Error message */}
              {error && (
                <div
                  style={{
                    fontSize: 'var(--text-2xs)',
                    color: 'var(--color-danger)',
                    fontFamily: 'var(--font-mono)',
                    padding: 'var(--space-3xs) var(--space-2xs)',
                    background: 'var(--color-danger-08, oklch(64% 0.16 25 / 0.08))',
                    borderRadius: 'var(--radius-input)',
                    border: 'var(--rule-hair) solid var(--color-danger)',
                  }}
                >
                  {error}
                </div>
              )}

              {/* Success message */}
              {success && (
                <div
                  style={{
                    fontSize: 'var(--text-2xs)',
                    color: 'var(--color-success)',
                    fontFamily: 'var(--font-mono)',
                    padding: 'var(--space-3xs) var(--space-2xs)',
                    background: 'var(--color-success-08)',
                    borderRadius: 'var(--radius-input)',
                    border: 'var(--rule-hair) solid var(--color-success-40)',
                  }}
                >
                  {success}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  marginTop: 'var(--space-3xs)',
                  height: '40px',
                  opacity: loading ? 0.5 : 1,
                }}
              >
                {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <div
              style={{
                marginTop: 'var(--space-md)',
                textAlign: 'center',
                fontSize: 'var(--text-2xs)',
                color: 'var(--color-ink-3)',
              }}
            >
              {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button
                type="button"
                onClick={toggleMode}
                style={{
                  color: 'var(--color-accent)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-body)',
                  fontSize: 'var(--text-2xs)',
                  textDecoration: 'underline',
                  textUnderlineOffset: '2px',
                }}
              >
                {mode === 'login' ? 'Create one' : 'Sign in'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
