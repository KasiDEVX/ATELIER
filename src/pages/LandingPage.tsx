import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Eye, EyeOff, Flag, LockKeyhole, Moon, Sparkles, Sun } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { AtelierFox } from '../components/AtelierFox'
import './OnboardingPage.css'
import './SignIn.css'

type Mode = 'login' | 'register' | 'forgot'
type Provider = 'google' | 'facebook'

const providerLabels: Record<Provider, string> = { google: 'Google', facebook: 'Facebook' }

function ProviderMark({ provider }: { provider: Provider }) {
  return provider === 'google'
    ? <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.8 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.5a4.7 4.7 0 0 1-2 3.1v2.6h3.2c1.9-1.8 3.1-4.4 3.1-7.6Z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.2-2.6c-.9.6-2.1.9-3.5.9a6 6 0 0 1-5.7-4.2H3v2.7A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.3 13.7a6 6 0 0 1 0-3.4V7.6H3a10 10 0 0 0 0 8.8l3.3-2.7Z"/><path fill="#EA4335" d="M12 6.1c1.5 0 2.9.5 4 1.6l3-2.9A9.9 9.9 0 0 0 12 2a10 10 0 0 0-9 5.6l3.3 2.7A6 6 0 0 1 12 6.1Z"/></svg>
    : <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1877F2"/><path fill="#fff" d="M13.6 24v-9h3l.5-3.5h-3.5V9.3c0-1 .3-1.7 1.7-1.7h1.9V4.4c-.3 0-1.5-.2-2.9-.2-2.9 0-4.8 1.7-4.8 4.9v2.4H6.2V15h3.3v9z"/></svg>
}

export function LandingPage() {
  const auth = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const [mode, setMode] = useState<Mode>('login')
  const [busy, setBusy] = useState<string | null>(null)
  const busyRef = useRef(false)
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [confirm, setConfirm] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const recovery = auth.recoveryMode
  const register = mode === 'register'
  const forgot = mode === 'forgot' && !recovery
  const providers = auth.configuredProviders ?? []

  function changeMode(next: Mode) {
    setMode(next)
    setPassword('')
    setConfirm('')
    setVisible(false)
    setMessage(null)
    requestAnimationFrame(() => headingRef.current?.focus())
  }

  async function submit(provider?: Provider) {
    if (busyRef.current) return
    if (recovery && password !== confirm) {
      setMessage({ text: 'The passwords do not match.', error: true })
      return
    }
    busyRef.current = true
    setBusy(provider ?? 'email')
    setMessage(null)
    try {
      if (provider) {
        const result = await auth.signInWithProvider(provider)
        if (result.error) setMessage({ text: result.error, error: true })
      } else if (recovery) {
        const result = await auth.updatePassword(password)
        if (result.error) setMessage({ text: result.error, error: true })
        else setPassword('')
      } else if (forgot) {
        const result = await auth.requestPasswordReset(email.trim())
        setMessage(result.error ? { text: result.error, error: true } : { text: 'If an account matches this email, you will receive a reset link. Check your inbox and spam folder.', error: false })
      } else if (register) {
        const result = await auth.signUp(email.trim(), password)
        if (result.error) setMessage({ text: result.error, error: true })
        else if (result.needsConfirmation) {
          changeMode('login')
          setMessage({ text: 'Check your email for a confirmation link to begin learning.', error: false })
        }
      } else {
        const result = await auth.signIn(email.trim(), password)
        if (result.error) setMessage({ text: result.error, error: true })
      }
    } catch {
      setMessage({ text: "Couldn't reach the sign-in service. Please try again.", error: true })
    } finally {
      busyRef.current = false
      setBusy(null)
    }
  }

  const heading = recovery ? 'Set a new password' : forgot ? 'Reset your password' : register ? 'Create your account' : 'Welcome to Atelier'
  const intro = recovery ? 'Choose a new password to secure your account.' : forgot ? 'We’ll send you a link to get back to your learning.' : register ? 'Create an account, then choose your first learning path.' : 'Sign in to pick up where you left off.'
  const action = recovery ? 'Save new password' : forgot ? 'Send reset link' : register ? 'Create account' : 'Sign in'
  const status = message ?? (auth.authError ? { text: auth.authError, error: true } : null)

  return <main className="setup signin">
    <header className="setup-top">
      <span><img src={import.meta.env.BASE_URL + 'favicon.png'} alt="" width="34" height="34"/>Atelier</span>
      <button type="button" onClick={toggleTheme} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>{isDark ? <Sun size={20}/> : <Moon size={20}/>}</button>
    </header>
    <div className="signin-layout">
      <aside className="signin-story" aria-label="Your learning journey">
        <span className="setup-label signin-kicker"><Sparkles size={15}/> THE LEARNING ATELIER</span>
        <h2>Your path<br/>starts <em>here.</em></h2>
        <p>Small quests, real skills. Build your craft one challenge at a time.</p>
        <div className="signin-orbit" aria-hidden="true">
          <div className="signin-orbit-ring"/>
          <AtelierFox className="signin-companion" celebrating/>
          <span className="signin-orbit-star"><Sparkles size={24}/></span>
          <span className="signin-orbit-chip"><BookOpen size={18}/> Practice</span>
        </div>
        <ol className="signin-journey">
          <li><span><Flag size={19}/></span><div><strong>Choose a path</strong><small>Find your next skill.</small></div></li>
          <li><span><BookOpen size={19}/></span><div><strong>Complete quests</strong><small>Learn by doing.</small></div></li>
          <li><span><Sparkles size={19}/></span><div><strong>Grow your craft</strong><small>Celebrate your progress.</small></div></li>
        </ol>
      </aside>
      <section className="signin-card" aria-labelledby="signin-heading">
        <div className="signin-card-heading">
          <AtelierFox className="signin-mobile-fox"/>
          <span className="setup-label">{recovery || forgot ? 'ACCOUNT RECOVERY' : register ? 'START YOUR JOURNEY' : 'CONTINUE YOUR JOURNEY'}</span>
          <h1 id="signin-heading" ref={headingRef} tabIndex={-1}>{heading}</h1>
          <p>{intro}</p>
        </div>
        {!recovery && !forgot && providers.length > 0 && <>
          <div className="signin-providers">
            {providers.map((provider: Provider) => <button type="button" className="signin-provider" key={provider} disabled={!!busy} onClick={() => void submit(provider)}>
              <ProviderMark provider={provider}/><span>{busy === provider ? 'Connecting…' : 'Continue with ' + providerLabels[provider]}</span>
            </button>)}
          </div>
          <div className="signin-divider"><span>or use email</span></div>
        </>}
        <form onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); void submit() }} aria-busy={!!busy}>
          {!recovery && <label htmlFor="signin-email">Email<input id="signin-email" type="email" autoComplete="email" required value={email} placeholder="you@example.com" disabled={!!busy} onChange={e => setEmail(e.target.value)}/></label>}
          {!forgot && <>
            <div className="signin-password-label"><label htmlFor="signin-password">{recovery ? 'New password' : 'Password'}</label>
              {!register && !recovery && <button type="button" className="signin-link" disabled={!!busy} onClick={() => changeMode('forgot')}>Forgot password?</button>}
            </div>
            <div className="signin-password">
              <input id="signin-password" type={visible ? 'text' : 'password'} autoComplete={register || recovery ? 'new-password' : 'current-password'} required minLength={register || recovery ? 8 : undefined} value={password} placeholder={register || recovery ? 'At least 8 characters' : 'Your password'} disabled={!!busy} onChange={e => setPassword(e.target.value)}/>
              <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={20}/> : <Eye size={20}/>}</button>
            </div>
            {recovery && <label htmlFor="signin-confirm">Confirm password<input id="signin-confirm" type={visible ? 'text' : 'password'} autoComplete="new-password" minLength={8} required value={confirm} disabled={!!busy} onChange={e => setConfirm(e.target.value)}/></label>}
          </>}
          {status && <div className={'signin-feedback' + (status.error ? ' is-error' : '')} role={status.error ? 'alert' : 'status'}>{!status.error && <CheckCircle2 size={18}/>}<span>{status.text}</span></div>}
          <button type="submit" className="study-primary signin-submit" disabled={!!busy}>{busy === 'email' ? 'Connecting…' : action}<ArrowRight size={18}/></button>
        </form>
        {recovery && <button type="button" className="signin-mode" disabled={!!busy} onClick={async () => { if (busyRef.current) return; busyRef.current = true; setBusy("cancel"); try { await auth.cancelRecovery(); changeMode("login") } catch { setMessage({ text: "Could not leave recovery. Please try again.", error: true }) } finally { busyRef.current = false; setBusy(null) } }}><ArrowLeft size={16}/> Return to sign in</button>}
        {!recovery && (forgot
          ? <button type="button" className="signin-mode" disabled={!!busy} onClick={() => changeMode('login')}><ArrowLeft size={16}/> Back to sign in</button>
          : <button type="button" className="signin-mode" disabled={!!busy} onClick={() => changeMode(register ? 'login' : 'register')}>{register ? 'Already have an account? Sign in' : 'New to Atelier? Create an account'}</button>)}
        <div className="signin-card-foot"><LockKeyhole size={14}/> Your progress stays with your account.</div>
      </section>
    </div>
    <footer className="signin-footer">Learn at your pace. Build with intention.</footer>
  </main>
}
