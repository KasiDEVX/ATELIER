import { supabase } from './supabase'

export interface LearnerSummary {
  id: string
  email: string | null
  createdAt: string
  lastSignInAt: string | null
  emailConfirmed: boolean
  updatedAt: string | null
  hasProgress: boolean
  onboarded: boolean
  chosenPath: string | null
  xp: number | null
  level: number | null
  streak: number | null
  studyMinutes: number | null
  completedQuestIds: string[]
  achievementIds: string[]
  activeQuest: string | null
}
export interface LearnerPage {
  overview: { registered: number; confirmed: number; signedIn7d: number; onboarded: number }
  matching: number
  page: number
  learners: LearnerSummary[]
}
export async function fetchLearners(search: string, page: number, signal: AbortSignal): Promise<LearnerPage> {
  const { data, error } = await supabase.rpc('atelier_admin_learners', {
    p_search: search, p_page: page,
  }).abortSignal(signal)
  if (error || !data || !Array.isArray(data.learners) || !data.overview || data.page !== page)
    throw new Error(error?.code === '42501' ? 'Developer access has been revoked.' : 'Learner data is unavailable. Try again.')
  return data as LearnerPage
}
