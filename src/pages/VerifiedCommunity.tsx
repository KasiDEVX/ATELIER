import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, ShieldCheck, Trophy, RotateCcw, AlertCircle } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { getQuestById } from '../data/learningPath'
import {
  verifiedProgressClient, verifiedErrorMessage, VerifiedProgressError, verifiedPaths,
  type VerifiedAttempt, type VerifiedEntry, type VerifiedPath, type VerifiedResult, type VerifiedStatus,
} from '../lib/verifiedProgressClient'

const paths: Record<VerifiedPath, string> = { aptitude: 'Interview aptitude', c: 'C code tracing', cpp: 'C++ code tracing' }
type Load<T> = { kind: 'loading' } | { kind: 'ready'; value: T } | { kind: 'error'; message: string }

type OpenQuest=(path:VerifiedPath,id:string)=>void
export function VerifiedCommunity({onOpenQuest}:{onOpenQuest?:OpenQuest}={}) {
  const { user, session, loading, recoveryMode } = useAuth()
  if (loading) return <p role="status" className="surface-2 p-5">Checking sign-in…</p>
  if (recoveryMode || !user || !session?.access_token || session.user.id !== user.id) {
    return <section className="surface-2 p-6 space-y-2">
      <h2 className="display text-xl">Verified practice</h2>
      <p className="text-[var(--color-ink-2)]">Sign in to access server-verified challenges and verified XP.</p>
    </section>
  }
  return <VerifiedCommunitySession key={user.id} accessToken={session.access_token} onOpenQuest={onOpenQuest} />
}

// This view is always keyed by the signed-in account. Changing accounts removes
// all attempt/answer/result/ranking state; delayed responses cannot update a new
// account's view. No verified data is persisted into the practice snapshot.
export function VerifiedCommunitySession({ accessToken,onOpenQuest }: { accessToken: string;onOpenQuest?:OpenQuest }) {
  const [status, setStatus] = useState<Load<VerifiedStatus>>({ kind: 'loading' })
  const [ranking, setRanking] = useState<Load<VerifiedEntry[]>>({ kind: 'loading' })
  const [path, setPath] = useState<VerifiedPath>('aptitude')
  const [challenge, setChallenge] = useState<VerifiedAttempt | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState<'start' | 'submit' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<VerifiedResult | null>(null)
  const token = useRef(accessToken)
  token.current = accessToken
  const mounted = useRef(false)
  const statusSequence = useRef(0)
  const rankSequence = useRef(0)
  const operationSequence = useRef(0)
  const inFlight = useRef(false)

  async function loadStatus() {
    const seq = ++statusSequence.current
    setStatus({ kind: 'loading' })
    try {
      const value = await verifiedProgressClient.status(token.current)
      if (mounted.current && seq === statusSequence.current) setStatus({ kind: 'ready', value })
    } catch (e) {
      if (mounted.current && seq === statusSequence.current) setStatus({ kind: 'error', message: verifiedErrorMessage(e) })
    }
  }
  async function loadRanking() {
    const seq = ++rankSequence.current
    setRanking({ kind: 'loading' })
    try {
      const value = await verifiedProgressClient.leaderboard(token.current)
      if (mounted.current && seq === rankSequence.current) setRanking({ kind: 'ready', value })
    } catch (e) {
      if (mounted.current && seq === rankSequence.current) setRanking({ kind: 'error', message: verifiedErrorMessage(e) })
    }
  }
  useEffect(() => {
    mounted.current = true
    void loadStatus()
    void loadRanking()
    return () => {
      mounted.current = false
      statusSequence.current++
      rankSequence.current++
      operationSequence.current++
      inFlight.current = false
    }
    // Access-token refresh should not clear a same-account challenge.
    // Account changes remount this session via its key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function start() {
    const questId = status.kind === 'ready' ? status.value.nextQuestByPath[path] : null
    if (!questId || challenge || inFlight.current) return
    inFlight.current = true
    const seq = ++operationSequence.current
    setBusy('start')
    setError(null)
    setOutcome(null)
    try {
      const next = await verifiedProgressClient.start(token.current, path, questId)
      if (!mounted.current || seq !== operationSequence.current) return
      setAnswers({})
      setChallenge(next)
    } catch (e) {
      if (!mounted.current || seq !== operationSequence.current) return
      setError(verifiedErrorMessage(e))
      if (e instanceof VerifiedProgressError && [404,409,410].includes(e.status ?? 0)) void loadStatus()
    } finally {
      if (mounted.current && seq === operationSequence.current) {
        inFlight.current = false
        setBusy(null)
      }
    }
  }
  const answerFor = (id: string) => typeof answers[id] === 'string' ? answers[id] : ''
  const answered = challenge?.questions.reduce((total, q) => total + (answerFor(q.id).trim() ? 1 : 0), 0) ?? 0
  async function submit() {
    if (!challenge || answered !== challenge.questions.length || inFlight.current) return
    const current = challenge
    const submittedAnswers = Object.fromEntries(current.questions.map(q => [q.id, answerFor(q.id)]))
    inFlight.current = true
    const seq = ++operationSequence.current
    // An older status request must not replace the verified submission receipt.
    statusSequence.current++
    setBusy('submit')
    setError(null)
    try {
      const next = await verifiedProgressClient.submit(token.current, current.attemptId, submittedAnswers)
      if (!mounted.current || seq !== operationSequence.current) return
      setStatus({ kind: 'ready', value: {
        ...next
      } })
      setOutcome(next)
      setChallenge(null)
      setAnswers({})
      void loadRanking()
    } catch (e) {
      if (!mounted.current || seq !== operationSequence.current) return
      setError(verifiedErrorMessage(e))
      // An unspecified network/service failure has an unknown commit outcome.
      // Retain the exact attempt and answers; retrying is server-idempotent.
      if (e instanceof VerifiedProgressError && [404,409,410].includes(e.status ?? 0)) {
        setChallenge(null)
        setAnswers({})
        void loadStatus()
        void loadRanking()
      }
    } finally {
      if (mounted.current && seq === operationSequence.current) {
        inFlight.current = false
        setBusy(null)
      }
    }
  }
  const nextQuest = status.kind === 'ready' ? status.value.nextQuestByPath[path] : undefined
  return <div className="space-y-4 min-w-0">
    <section className="surface-2 gold-edge rounded-2xl p-5 sm:p-7 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="kicker">Community quest progress</span>
          <h2 className="display text-2xl mt-1 flex items-center gap-2"><ShieldCheck size={24} aria-hidden="true" className="text-[var(--color-accent)]" /> Ranking progress</h2>
        </div>
        <div className="surface-2 px-4 py-3 rounded-xl min-w-0">
          <p className="text-sm text-[var(--color-ink-2)]">Ranking XP</p>
          <p className="display text-3xl" data-testid="ranking-xp">{status.kind === 'ready' ? (status.value.verifiedXp + status.value.legacyXp).toLocaleString() : '-'}</p>
          <p className="text-sm text-[var(--color-ink-2)]">Verified XP</p>
          <p className="font-semibold" data-testid="verified-xp">
            {status.kind === 'ready' ? status.value.verifiedXp.toLocaleString() : '—'}
          </p>
          {status.kind === 'ready' && <p className="text-xs">{status.value.completedQuestIds.length} verified quests</p>}
          {status.kind === 'ready' && status.value.legacyQuestIds.length > 0 && <p className="text-xs mt-2">{status.value.legacyXp.toLocaleString()} historical XP · {status.value.legacyQuestIds.length} migrated quests</p>}
        </div>
      </div>
      <p className="text-sm text-[var(--color-ink-2)]">Completed aptitude, C and C++ quests from before the migration receive historical ranking credit. New eligible submissions earn server-verified XP. Historical credit is never called verified; passing a previous quest upgrades its credit without counting it twice. Frontend quests remain personal practice.</p>
      {status.kind === 'loading' && <p role="status">Loading verified progress…</p>}
      {status.kind === 'error' && <div role="alert" className="surface-2 rounded-xl p-4 space-y-3">
        <p className="flex items-center gap-2"><AlertCircle size={18} aria-hidden="true" /> {status.message}</p>
        <button className="study-primary" onClick={() => void loadStatus()}>Retry verified status</button>
      </div>}
      {status.kind === 'ready' && !challenge && <div className="space-y-3">
        <label htmlFor="verified-path" className="block text-sm font-semibold">Choose an eligible path</label>
        <select id="verified-path" className="surface-2 p-3 rounded-xl w-full sm:w-auto max-w-full text-[var(--color-ink)] border border-[var(--color-rule-2)]"
          value={path} disabled={busy !== null} onChange={e => { setPath(e.target.value as VerifiedPath); setOutcome(null); setError(null) }}>
          {verifiedPaths.map(p => <option key={p} value={p}>{paths[p]}</option>)}
        </select>
        {nextQuest ? <p className="text-sm text-[var(--color-ink-2)]">Next ranked quest: <span className="font-semibold">{getQuestById(nextQuest)?.title ?? nextQuest}</span></p>
          : <p role="status">{paths[path]} has no remaining uncredited challenges.</p>}
        <button type="button" className="study-primary disabled:opacity-50" disabled={!nextQuest || busy !== null} onClick={() => {if(onOpenQuest&&nextQuest)onOpenQuest(path,nextQuest);else void start()}}>
          {onOpenQuest?'Open learning quest':busy === 'start' ? 'Preparing challenge…' : 'Start verified challenge'}
        </button>
      </div>}
      {error && <p role="alert" className="surface-2 rounded-xl p-3 text-sm break-words flex items-start gap-2"><AlertCircle className="shrink-0 mt-0.5" size={18} aria-hidden="true" />{error}</p>}
      {outcome && <div role="status" className="surface-2 rounded-xl p-4 space-y-1">
        <p className="font-semibold flex items-center gap-2">{outcome.passed && <CheckCircle2 size={18} aria-hidden="true" />}
          {outcome.passed ? 'Verified challenge passed' : 'Challenge not passed'}</p>
        <p>{outcome.passed
          ? outcome.earnedXp > 0 ? '+' + outcome.earnedXp + ' verified XP earned.' : 'Already recorded. No additional verified XP was awarded.'
          : 'No verified XP awarded. Practice the topic and try a fresh challenge.'}</p>
      </div>}
    </section>
    {challenge && <section className="surface-2 rounded-2xl p-5 sm:p-7 space-y-4">
      <div className="flex flex-wrap gap-3 justify-between items-start">
        <div className="min-w-0">
          <span className="kicker">Server-issued challenge</span>
          <h3 className="display text-2xl break-words">{challenge.title}</h3>
          <p className="text-sm text-[var(--color-ink-2)]">Expires {new Date(challenge.expiresAt).toLocaleString()}. The server checks expiry and awards.</p>
        </div>
        <p className="text-sm" aria-live="polite">{answered}/{challenge.questions.length} answered</p>
      </div>
      <form onSubmit={e => { e.preventDefault(); void submit() }} className="space-y-4">
        {challenge.questions.map((q, i) => <fieldset disabled={busy !== null} key={q.id} className="surface-2 border border-[var(--color-rule-2)] p-4 rounded-xl space-y-3 min-w-0">
          <legend className="px-1 font-semibold text-sm">Question {i + 1}</legend>
          <p className="whitespace-pre-wrap break-words leading-relaxed" id={'verified-q-' + i}>{q.description}</p>
          {q.kind === 'choice' ? <div role="radiogroup" aria-labelledby={'verified-q-' + i} className="space-y-2">
            {q.choices?.map((choice, choiceIndex) => <label key={choiceIndex} className="flex items-start gap-3 rounded-lg border border-[var(--color-rule-2)] p-3 cursor-pointer">
              <input type="radio" className="mt-1 shrink-0" name={'verified-answer-' + i} value={choice}
                checked={answerFor(q.id) === choice} onChange={() => setAnswers(prev => ({ ...prev, [q.id]: choice }))} required />
              <span className="min-w-0 whitespace-pre-wrap break-words">{choice}</span>
            </label>)}
          </div> : <label className="block text-sm">
            Your answer
            <textarea aria-label={'Answer to question ' + (i + 1)} aria-describedby={'verified-q-' + i}
              inputMode={q.kind === 'number' ? 'decimal' : 'text'} rows={q.kind === 'number' ? 1 : 3}
              maxLength={4000} required value={answers[q.id] ?? ''} placeholder={q.kind === 'number' ? 'Enter the number' : 'Enter the exact output'}
              onChange={e => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
              className="surface-2 mt-2 w-full rounded-lg border border-[var(--color-rule-2)] px-3 py-2 resize-y" />
          </label>}
        </fieldset>)}
        <p className="text-xs text-[var(--color-ink-2)]">Submit once when all answers are ready. The server determines correctness and award amounts.</p>
        {error && <p className="text-sm font-semibold">If the service could not return a result, retry the same submission. No extra reward is added for a replay.</p>}
        <button type="submit" className="study-primary disabled:opacity-50 w-full sm:w-auto" disabled={busy !== null || answered !== challenge.questions.length}>
          {busy === 'submit' ? 'Checking with server…' : 'Submit verified challenge'}
        </button>
      </form>
    </section>}
    <section className="surface-2 rounded-2xl p-5 sm:p-7 space-y-4">
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <div>
          <span className="kicker">Community rankings</span>
          <h2 className="display text-2xl flex gap-2 items-center"><Trophy size={22} aria-hidden="true" /> Quest leaderboard</h2>
        </div>
        <button type="button" className="surface-2 px-3 py-2 rounded-lg border border-[var(--color-rule-2)] text-sm flex items-center gap-2"
          disabled={ranking.kind === 'loading'} onClick={() => void loadRanking()} aria-label="Refresh verified rankings">
          <RotateCcw size={16} aria-hidden="true" /> Refresh
        </button>
      </div>
      <p className="text-sm text-[var(--color-ink-2)]">Ranked by verified XP plus one-time historical credit. Each quest counts once. Learners use server-assigned display names.</p>
      {ranking.kind === 'loading' ? <p role="status">Loading verified rankings…</p>
        : ranking.kind === 'error' ? <p role="alert">Rankings unavailable. {ranking.message}</p>
          : ranking.value.length === 0 ? <p role="status">No ranking credit has been recorded yet. Complete an eligible learning quest to join.</p>
            : <ol className="space-y-2" aria-label="Verified ranking entries">
              {ranking.value.map((row, i) => <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border border-[var(--color-rule-2)] rounded-xl p-3">
                <span className="font-semibold">#{row.rank}</span>
                <div className="min-w-0"><p className="font-semibold break-words">{row.displayName}</p><p className="text-xs text-[var(--color-ink-2)]">{row.completedCount} credited quests</p></div>
                <div className="text-right"><p className="font-bold">{(row.verifiedXp+row.legacyXp).toLocaleString()}</p><p className="text-xs">ranking XP</p><p className="text-xs">{row.verifiedXp.toLocaleString()} verified · {row.legacyXp.toLocaleString()} historical</p></div>
              </li>)}
            </ol>}
    </section>
  </div>
}
