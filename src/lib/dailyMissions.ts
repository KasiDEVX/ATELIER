import type { UserProgress } from '../data/userProgress'
import { studyDate } from '../utils/studyDate'

export const missions = [
  {id:'check', title:'Pass a check', detail:'Submit a correct solution or answer set.', xp:5, target:1},
  {id:'focus', title:'Find your rhythm', detail:'Study for five minutes in a quest or with the mentor.', xp:10, target:5},
  {id:'finish', title:'Finish a quest', detail:'Complete a new quest or chapter challenge.', xp:15, target:1},
] as const

export type MissionDay = {date:string; check:number; focus:number; finish:number}
export function missionDay(progress: UserProgress, date = studyDate()): MissionDay {
  const saved = progress.dailyMissions
  const day = { date, check:0, focus:0, finish:0 }
  if (saved?.date === date) {
    for (const {id,target} of missions) {
      if (Number.isInteger(saved[id])) day[id] = Math.min(target, Math.max(0, saved[id]))
    }
  }
  return day
}

export function missionAwards(before:UserProgress, after:UserProgress) {
  const day = after.dailyMissions
  if (!day) return []
  const prior = missionDay(before, day.date)
  return missions.filter(({id,target}) => day[id] >= target && prior[id] < target)
}

export function applyMissions(before:UserProgress, after:UserProgress, date = studyDate(), awardXp = true): UserProgress {
  if (!before.profileCompleted || !after.profileCompleted) return after
  const day = missionDay(before, date)
  const id = before.activeQuest
  const submission = after.submissions[id]
  const priorSubmission = before.submissions[id]
  const newAttempt = !priorSubmission || submission?.submittedAt !== priorSubmission.submittedAt ||
    submission?.validationResult?.attemptNumber !== priorSubmission.validationResult?.attemptNumber
  if (submission && newAttempt && submission.status === 'submitted' &&
      submission.submissionMethod !== 'github' && submission.validationResult?.overallVerdict === 'pass') day.check = 1
  const completed = !!id && (after.completedQuests.includes(id) || after.completedBossQuests.includes(id))
    && !before.completedQuests.includes(id) && !before.completedBossQuests.includes(id)
  if (completed) day.finish = 1
  day.focus = Math.min(5, day.focus + Math.max(0, after.stats.totalStudyMinutes - before.stats.totalStudyMinutes))
  const result = {...after, dailyMissions:day}
  const bonus = awardXp ? missionAwards(before, result).reduce((sum,m) => sum + m.xp, 0) : 0
  const xp = after.xp + bonus
  return {...result, xp, level: bonus ? Math.floor(xp / 250) + 1 : after.level, stats:{
    ...after.stats, weeklyXP: after.stats.weeklyXP + bonus + (completed ? Math.max(0,after.xp-before.xp) : 0),
    weeklyQuestCount: after.stats.weeklyQuestCount + Number(completed)
  }}
}
