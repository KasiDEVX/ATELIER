import { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import type { User, Session } from '@supabase/supabase-js'

type AuthProviderName = 'google' | 'facebook'
type AuthResult = { error: string | null }

const providerFlags = (import.meta.env.VITE_OAUTH_PROVIDERS || '').split(',').map((value: string) => value.trim().toLowerCase())
const configuredProviders = (['google', 'facebook'] as const).filter(provider => isSupabaseConfigured && providerFlags.includes(provider))
const recoveryKey = 'atelier-auth-recovery-user'
const unavailable = 'Sign-in is unavailable right now. Please try again later.'
const retry = 'Could not connect to the sign-in service. Please try again.'
const invalidRecovery = 'This password reset link is invalid or expired. Request a new link.'

function appRedirect(recovery = false) {
  // Resolve only our build-time base on the current origin; no user-controlled next URL.
  const url = new URL(import.meta.env.BASE_URL, window.location.origin)
  if (url.origin !== window.location.origin) throw new Error('Invalid app base URL')
  if (recovery) url.searchParams.set('auth_flow', 'recovery')
  return url.href
}

function initialCallback() {
  const url = new URL(window.location.href)
  const fragment = new URLSearchParams(url.hash.slice(1))
  return {
    recovery: url.searchParams.get('auth_flow') === 'recovery' || fragment.get('type') === 'recovery',
    failed: url.searchParams.has('error') || url.searchParams.has('error_code') || fragment.has('error') || fragment.has('error_code'),
  }
}
// Preserve the callback marker before the SDK consumes the auth URL fragment.
const callback = initialCallback()

function readRecoveryId() {
  try { return sessionStorage.getItem(recoveryKey) } catch { return null }
}
function storeRecoveryId(id: string | null) {
  try {
    if (id) sessionStorage.setItem(recoveryKey, id)
    else sessionStorage.removeItem(recoveryKey)
  } catch { /* Memory-only recovery remains functional when storage is blocked. */ }
}
function clearCallbackMarkers() {
  const url = new URL(window.location.href)
  url.searchParams.delete('auth_flow')
  for (const key of ['error', 'error_code', 'error_description']) url.searchParams.delete(key)
  const hash = new URLSearchParams(url.hash.slice(1))
  if (hash.has('error') || hash.has('error_code') || hash.get('type') === 'recovery') url.hash = ''
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
}
function safeError(error: { code?: string; status?: number } | null, fallback: string) {
  if (!error) return null
  switch (error.code) {
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Too many attempts. Please wait a moment before trying again.'
    case 'email_not_confirmed':
      return 'Please confirm your email address before signing in.'
    case 'weak_password':
      return 'Choose a stronger password and try again.'
    case 'invalid_credentials':
      return 'Email or password is incorrect. Please check and try again.'
    default:
      return error.status === 429 ? 'Too many attempts. Please try again later.' : fallback
  }
}

interface AuthContextValue {
  user: User | null
  session: Session | null
  loading: boolean
  configuredProviders: readonly AuthProviderName[]
  authError: string | null
  recoveryMode: boolean
  signIn: (email: string, password: string) => Promise<AuthResult>
  signUp: (email: string, password: string) => Promise<AuthResult & { needsConfirmation: boolean }>
  signInWithProvider: (provider: AuthProviderName) => Promise<AuthResult>
  requestPasswordReset: (email: string) => Promise<AuthResult>
  updatePassword: (password: string) => Promise<AuthResult>
  cancelRecovery: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const recoveryId = useRef<string | null>(readRecoveryId())
  const [recoveryMode, setRecoveryMode] = useState(!callback.failed && (callback.recovery || !!recoveryId.current))
  const [authError, setAuthError] = useState<string | null>(
    callback.failed ? (callback.recovery ? invalidRecovery : 'Social sign-in was interrupted. Please try again.') : null
  )
  const clearRecovery = () => {
    recoveryId.current = null
    storeRecoveryId(null)
    setRecoveryMode(false)
    clearCallbackMarkers()
  }
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }
    let active = true
    if (callback.failed) clearRecovery()
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, current) => {
      if (!active) return
      if (event === 'PASSWORD_RECOVERY' && current?.user) {
        recoveryId.current = current.user.id
        storeRecoveryId(current.user.id)
        setRecoveryMode(true)
        setAuthError(null)
      } else if (event === 'SIGNED_OUT') {
        clearRecovery()
      }
      setSession(current)
      setUser(current?.user ?? null)
    })
    let initialTimer: ReturnType<typeof setTimeout> | undefined
    supabase.auth.getSession().then(({ data: { session: initial }, error }) => {
      if (!active) return
      setSession(initial)
      setUser(initial?.user ?? null)
      if (error) setAuthError(callback.recovery ? invalidRecovery : retry)
      if (!initial?.user && (callback.recovery || recoveryId.current)) {
        clearRecovery()
        setAuthError(invalidRecovery)
      } else if (recoveryId.current && recoveryId.current !== initial?.user.id) {
        clearRecovery()
      }
      // Supabase queues the PASSWORD_RECOVERY notification on the next tick.
      // Keep app hydration gated until the queued callback has been observed.
      initialTimer = setTimeout(() => { if (active) setLoading(false) }, 0)
    }).catch(() => {
      if (!active) return
      setAuthError(callback.recovery ? invalidRecovery : retry)
      clearRecovery()
      setLoading(false)
    })
    return () => {
      active = false
      if (initialTimer !== undefined) clearTimeout(initialTimer)
      subscription.unsubscribe()
    }
  }, [])

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured) return { error: unavailable }
    setAuthError(null)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      return { error: safeError(error, 'Could not sign in. Please check your details and try again.') }
    } catch { return { error: retry } }
  }
  const signUp = async (email: string, password: string) => {
    if (!isSupabaseConfigured) return { error: unavailable, needsConfirmation: false }
    setAuthError(null)
    try {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: appRedirect() } })
      return { error: safeError(error, 'Could not create the account. Please try again.'), needsConfirmation: !error && !data.session }
    } catch { return { error: retry, needsConfirmation: false } }
  }
  const signInWithProvider = async (provider: AuthProviderName) => {
    if (!configuredProviders.includes(provider)) return { error: 'This sign-in method is not enabled yet.' }
    setAuthError(null)
    try {
      const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: appRedirect() } })
      return { error: safeError(error, 'Social sign-in could not start. Please try again.') }
    } catch { return { error: retry } }
  }
  const requestPasswordReset = async (email: string) => {
    if (!isSupabaseConfigured) return { error: unavailable }
    setAuthError(null)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: appRedirect(true) })
      // A generic success response prevents distinguishing registered from unregistered emails.
      if (error?.code === 'user_not_found') return { error: null }
      return { error: safeError(error, 'Could not request a reset link. Please try again.') }
    } catch { return { error: retry } }
  }
  const updatePassword = async (password: string) => {
    if (!user || recoveryId.current !== user.id) return { error: invalidRecovery }
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (!error) { clearRecovery(); setAuthError(null) }
      return { error: safeError(error, 'Could not update your password. Please request another link if this one has expired.') }
    } catch { return { error: retry } }
  }
  const signOut = async () => {
    await supabase.auth.signOut()
  }
  const cancelRecovery = async () => {
    // Never enter onboarding by merely dismissing a recovery form.
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) { setAuthError('Could not return to sign-in. Please try again.'); return }
    clearRecovery()
    setAuthError(null)
  }
  return (
    <AuthContext.Provider value={{ user, session, loading, configuredProviders, authError, recoveryMode, signIn, signUp, signInWithProvider, requestPasswordReset, updatePassword, cancelRecovery, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
