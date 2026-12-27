import type { Quest } from '../data/learningPath'
import type { UserProgress } from '../data/userProgress'
import { validateObjectiveAnswer } from '../services/validators/answerValidator'
import { materializeAptitudeObjective, restoreAptitudeVariant } from '../data/aptitudeVariants'
import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

const keyFor = (user: string, id: string) => 'atelier:draft:v1:' + user + ':' + id

export function readQuestDraft(user: string | undefined, id: string) {
  if (!user) return null
  try {
    const value = JSON.parse(localStorage.getItem(keyFor(user, id)) ?? 'null')
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null
  } catch { return null }
}

// Only count checked work. An edited draft can have a passing older submission.
export function questSummary(user: string | undefined, quest: Quest, progress: UserProgress) {
  const draft = readQuestDraft(user, quest.id)
  const submission = progress.submissions?.[quest.id]
  const result = submission?.validationResult
  const verified = quest.objectives.filter(o => {
    if (o.answer && draft?.checked && result?.overallVerdict !== 'pass') {
      const savedVariant = draft.variants?.[o.id]
      const index = restoreAptitudeVariant(o, savedVariant)
      if (savedVariant && index === 0) return false
      return draft.checked[o.id] && validateObjectiveAnswer(materializeAptitudeObjective(o, index), draft.answers?.[o.id]).passed
    }
    return result?.objectiveResults.some(r => r.objectiveId === o.id && r.verdict === 'pass')
  })
  const changed = draft && submission && submission.submissionMethod !== 'answers' && (
    draft.method !== submission.submissionMethod || draft.url?.trim() !== (submission.url ?? '') ||
    (draft.method === 'code' && (draft.code !== submission.sourceCode || draft.language !== submission.sourceLanguage))
  )
  const ready = submission?.submissionMethod !== 'github' && !changed && !!result && (result.overallVerdict === 'pass' || result.overallVerdict === 'needs-review')
  return { count: verified.length, started: !!draft || !!submission, ready,
    next: quest.objectives.find(o => !verified.includes(o)) }
}

// Quest screens are keyed by account and quest so state never moves between drafts.
export function useQuestDraft<T extends object>(id: string, initial: T, enabled: boolean) {
  const { user } = useAuth()
  const key = user && keyFor(user.id, id)
  const [seed] = useState(() => enabled ? readQuestDraft(user?.id, id) : null)
  const [draft, setDraft] = useState<T>(() => seed ? { ...initial, ...seed } : initial)
  const [original] = useState(() => draft)
  const [status, setStatus] = useState(seed ? 'Draft restored' : '')

  useEffect(() => {
    if (!key || !enabled || draft === original) return
    try {
      localStorage.setItem(key, JSON.stringify(draft))
      setStatus('Saved on this device')
    } catch { setStatus('Draft could not be saved') }
  }, [key, enabled, draft, original])
  return [draft, setDraft, status] as const
}

export function clearQuestDraft(user: string | undefined, id: string) {
  if (user) {
    try { localStorage.removeItem(keyFor(user, id)) } catch { /* Storage unavailable */ }
  }
}
