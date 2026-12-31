import { isSupabaseConfigured, supabase } from './supabase'

export const verifiedPaths = ['aptitude', 'c', 'cpp'] as const
export type VerifiedPath = typeof verifiedPaths[number]
export type VerifiedStatus = {
  verifiedXp: number
  legacyXp: number
  legacyQuestIds: string[]
  completedQuestIds: string[]
  nextQuestByPath: Record<VerifiedPath, string | null>
}
export type VerifiedQuestion = {
  id: string
  description: string
  kind: 'choice' | 'text' | 'number'
  choices?: string[]
}
export type VerifiedAttempt = {
  attemptId: string
  questId: string
  title: string
  expiresAt: string
  questions: VerifiedQuestion[]
}
export type VerifiedResult = VerifiedStatus & { passed: boolean; earnedXp: number }
export type VerifiedEntry = { rank: number; displayName: string; verifiedXp: number; legacyXp: number; completedCount: number }
export type VerifiedPracticeAnswer = {variant:number;fingerprint:string;answer:string}
type Action =
  | { action: 'status' }
  | { action: 'leaderboard' }
  | { action: 'start'; path: VerifiedPath; questId: string }
  | { action: 'submit'; attemptId: string; answers: Record<string, string> }
  | { action: 'practice'; path: VerifiedPath; questId: string; answers: VerifiedPracticeAnswer[] }
export class VerifiedProgressError extends Error {
  constructor(public readonly status?: number) {
    super('Verified service request failed')
    this.name = 'VerifiedProgressError'
  }
}
export function verifiedErrorMessage(error: unknown): string {
  switch (error instanceof VerifiedProgressError ? error.status : undefined) {
    case 401: case 403: return 'Verified progress requires a current signed-in session. Sign in again if needed.'
    case 410: return 'This attempt has expired. Start a fresh challenge.'
    case 404: return 'This challenge or service is unavailable. Refresh your verified status before trying again.'
    case 409: return 'Challenge state has changed. Refresh your verified status before trying again.'
    case 429: return 'Too many verified requests. Wait a moment before retrying.'
    case 400: return 'The server could not accept these answers or this challenge. Check your input and retry.'
    default: return 'The verified service is unavailable right now. Personal practice remains available.'
  }
}
function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new VerifiedProgressError()
  return value as Record<string, unknown>
}
function int(value: unknown, min = 0): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < min) throw new VerifiedProgressError()
  return value
}
function str(value: unknown, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw new VerifiedProgressError()
  return value
}
function id(value: unknown): string {
  const result = str(value, 128)
  if (!/^[A-Za-z0-9][A-Za-z0-9_.:-]*$/.test(result)) throw new VerifiedProgressError()
  return result
}
function status(value: unknown): VerifiedStatus {
  const v = object(value)
  const next = object(v.nextQuestByPath)
  if (!Array.isArray(v.completedQuestIds) || v.completedQuestIds.length > 1000) throw new VerifiedProgressError()
  const completedQuestIds = v.completedQuestIds.map(id)
  if (new Set(completedQuestIds).size !== completedQuestIds.length) throw new VerifiedProgressError()
  const legacy = v.legacyQuestIds ?? []
  if (!Array.isArray(legacy) || legacy.length > 1000) throw new VerifiedProgressError()
  const legacyQuestIds = legacy.map(id)
  if (new Set(legacyQuestIds).size !== legacyQuestIds.length || legacyQuestIds.some(quest => completedQuestIds.includes(quest))) throw new VerifiedProgressError()
  const nextQuestByPath = Object.fromEntries(verifiedPaths.map(path => [
    path, next[path] === null ? null : id(next[path])
  ])) as VerifiedStatus['nextQuestByPath']
  return { verifiedXp: int(v.verifiedXp), legacyXp: int(v.legacyXp ?? 0), legacyQuestIds, completedQuestIds, nextQuestByPath }
}
function attempt(value: unknown): VerifiedAttempt {
  const v = object(value)
  const expiresAt = str(v.expiresAt, 64)
  if (!Number.isFinite(Date.parse(expiresAt))) throw new VerifiedProgressError()
  if (!Array.isArray(v.questions) || !v.questions.length || v.questions.length > 50) throw new VerifiedProgressError()
  const questions: VerifiedQuestion[] = v.questions.map(item => {
    const q = object(item)
    if (q.kind !== 'choice' && q.kind !== 'text' && q.kind !== 'number') throw new VerifiedProgressError()
    const base: VerifiedQuestion = { id: id(q.id), description: str(q.description, 16000), kind: q.kind }
    if (q.kind === 'choice') {
      if (!Array.isArray(q.choices) || q.choices.length < 2 || q.choices.length > 20) throw new VerifiedProgressError()
      const choices = q.choices.map(choice => str(choice, 4000))
      if (new Set(choices).size !== choices.length) throw new VerifiedProgressError()
      return { ...base, choices }
    }
    return base
  })
  if (new Set(questions.map(q => q.id)).size !== questions.length) throw new VerifiedProgressError()
  return { attemptId: id(v.attemptId), questId: id(v.questId), title: str(v.title, 200), expiresAt, questions }
}
function result(value: unknown): VerifiedResult {
  const v = object(value)
  const s = status(v)
  if (typeof v.passed !== 'boolean') throw new VerifiedProgressError()
  const earnedXp = int(v.earnedXp)
  if ((!v.passed && earnedXp !== 0) || earnedXp > s.verifiedXp) throw new VerifiedProgressError()
  return { ...s, passed: v.passed, earnedXp }
}
function entries(value: unknown): VerifiedEntry[] {
  const v = object(value)
  if (!Array.isArray(v.entries) || v.entries.length > 200) throw new VerifiedProgressError()
  return v.entries.map(item => {
    const row = object(item)
    return { rank: int(row.rank, 1), displayName: str(row.displayName, 120),
      verifiedXp: int(row.verifiedXp), legacyXp: int(row.legacyXp ?? 0), completedCount: int(row.completedCount) }
  })
}
async function invoke<T>(accessToken: string, body: Action, parse: (value: unknown) => T): Promise<T> {
  if (!isSupabaseConfigured || !accessToken) throw new VerifiedProgressError(accessToken ? undefined : 401)
  try {
    // Capture the signed-in account's explicit token per request. Never use a
    // client-supplied identity or score, and never fall back to legacy rows.
    const { data, error } = await supabase.functions.invoke<unknown>('verified-progress', {
      body, headers: { Authorization: 'Bearer ' + accessToken }, timeout: 12000
    })
    if (error) {
      const context = (error as { context?: { status?: unknown } }).context
      throw new VerifiedProgressError(typeof context?.status === 'number' ? context.status : undefined)
    }
    return parse(data)
  } catch (error) {
    if (error instanceof VerifiedProgressError) throw error
    throw new VerifiedProgressError()
  }
}

export const verifiedProgressClient = {
  status: (token: string) => invoke(token, { action: 'status' }, status),
  leaderboard: (token: string) => invoke(token, { action: 'leaderboard' }, entries),
  start: (token: string, path: VerifiedPath, questId: string) => invoke(token, { action: 'start', path, questId }, value => {
    const next = attempt(value)
    if (next.questId !== questId) throw new VerifiedProgressError()
    return next
  }),
  practice: (token:string,path:VerifiedPath,questId:string,answers:VerifiedPracticeAnswer[]) =>
    invoke(token,{action:'practice',path,questId,answers},result),
  submit: (token: string, attemptId: string, answers: Record<string, string>) =>
    invoke(token, { action: 'submit', attemptId, answers }, result)
}
