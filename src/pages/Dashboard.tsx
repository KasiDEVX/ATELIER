import { DailyMissions } from '../components/DailyMissions'
import { DailyGoal } from '../components/DailyGoal'
import { ArrowRight, Award, Check, Clock3, Flame, LockKeyhole, Sparkles } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { questSummary } from '../hooks/useQuestDraft'
import { getPathId, getPathSections, pathLabels } from '../data/learningPath'
import type { UserProgress } from '../data/userProgress'
import { progressService } from '../services/progressService'
import { achievements } from '../data/achievements'

interface DashboardProps {
  saveGoal: (minutes: number) => void
  userProgress: UserProgress
  xp: number
  level: number
  streak: number
  focusMinutes: number
  questsCleared: number
  focusSeries: number[]
  xpProgressPercent: number
  setCurrentPage: (page: string) => void
  setSelectedQuestId: (id: string) => void
}


function Meter({percent}: {percent: number}) {
  return <div className="study-meter" aria-hidden="true"><span style={{width: percent + '%'}}/></div>
}

export function Dashboard({saveGoal, userProgress: progress, xp, level, streak, focusMinutes, questsCleared,
  focusSeries, xpProgressPercent, setCurrentPage, setSelectedQuestId}: DashboardProps) {
  const {user} = useAuth()
  const path = getPathId(progress.chosenPath)
  const sections = getPathSections(path)
  const quests = sections.flatMap(section => section.quests)
  const index = quests.findIndex(q => q.id === progress.activeQuest)
  const quest = quests[index]
  const chapter = sections.find(s => s.quests.includes(quest))
  const { count: done, started, ready, next } = quest
    ? questSummary(user?.id, quest, progress)
    : { count: 0, started: false, ready: false, next: undefined }
  const total = quest?.objectives.length ?? 0
  const name = progress.displayName?.trim().split(/\s+/)[0]
  const recent = progress.unlockedAchievements.slice().reverse().map(id => achievements.find(a => a.id === id)).filter(a => !!a).slice(0, 2)
  const start = Math.max(0, Math.min(index < 0 ? quests.length : index - 1, quests.length - 3))
  const openQuest = (id:string) => {
    setSelectedQuestId(id)
    setCurrentPage('QuestDetail')
  }
  const attempts = (id:string) => progress.submissions[id]?.validationResult?.attemptNumber ?? 0
  const review = quests.filter(q => progress.submissions[q.id]?.status === 'completed' && attempts(q.id) > 1)
    .sort((a,b) => attempts(b.id) - attempts(a.id))[0]
  const paths = () => setCurrentPage('Questline')
  const instruction = quest?.objectives[0]?.answer
    ? path === 'aptitude' ? 'Work through the questions at your own pace. Check each answer to see the method.' : 'Read the code, then predict the result. Check your answers to see what to revisit.'
    : next?.description ?? quest?.description
  return (
    <div className="study-home">
      <div className="study-welcome">
        <h1>{questsCleared || started ? 'Welcome back' : 'Welcome'}{name && ', ' + name}.</h1>
        <div className="flex flex-wrap items-center gap-4">
          <span title="Consecutive days signed in"><Flame size={17}/>{streak}-day streak</span>
          <DailyGoal target={progress.dailyGoalMinutes} minutes={focusSeries[(new Date().getDay()+6)%7]} save={saveGoal}/>
        </div>
      </div>
      <section className="study-hero">
        <img src="/study-ridge.svg" alt="" />
        <div>
          <div className="study-label">{quest ? quest.isBossQuest ? chapter?.category + ' / Chapter challenge' : chapter?.category + '  /  Quest ' + ((chapter?.quests.indexOf(quest) ?? 0) + 1) + ' of ' + chapter?.quests.length : 'Path complete'}</div>
          <h2>{quest?.title ?? pathLabels[path]}</h2>
          <p>{!quest ? 'You’ve finished every quest in this path. Review your work or choose another subject.'
            : ready ? 'Your solution is checked. Open the quest to review the results and collect your XP.' : instruction}</p>
          {quest && <>
            <div className="study-meta">
              <span><Clock3 size={15}/>{quest.estimatedTime}</span>
              <span><Sparkles size={15}/>+{quest.xpReward} XP</span>
              <span>{done} of {total} {quest.objectives[0]?.answer ? 'question' : 'objective'}{total !== 1 && 's'}</span>
            </div>
            <Meter percent={total ? done / total * 100 : 0}/>
          </>}
          <button className="study-primary" onClick={quest ? () => openQuest(quest.id) : paths}>
            {!quest ? 'Explore learning paths' : ready ? 'Finish quest' : started ? 'Continue quest' : 'Start quest'} <ArrowRight size={18}/>
          </button>
        </div>
      </section>
      <DailyMissions progress={progress} practice={quest ? () => openQuest(quest.id) : paths} mentor={() => setCurrentPage('Mentor')}/>
      <div className="study-columns">
        <section>
          <div className="study-row"><h2>{pathLabels[path]}</h2><button onClick={paths}>View paths <ArrowRight size={15}/></button></div>
          {quests.slice(start, start+3).map(q => {
            const state = progressService.getQuestState(q, progress)
            const locked = state === 'locked'
            return <button key={q.id} className="study-stop" data-state={state} disabled={locked} onClick={() => openQuest(q.id)}>
              <i>{locked ? <LockKeyhole size={14}/> : state === 'done' ? <Check size={16}/> : <span/>}</i>
              <span>{q.title}<small>{locked ? 'Complete “' + quests[quests.indexOf(q)-1]?.title + '” to unlock' : state === 'done' ? 'Completed · Review' : q.isBossQuest ? 'Chapter challenge' : 'Current quest'}</small></span>
              {!locked && <ArrowRight size={16}/>}
            </button>
          })}
        </section>
        <section>
          <div className="study-row"><h2>Your progress</h2><span>Level {level}</span></div>
          <div className="study-row study-values"><span>{xp.toLocaleString()} XP</span><span>{Math.max(0, level*250-xp)} XP to level {level+1}</span></div>
          <Meter percent={xpProgressPercent}/>
          <div className="study-row study-values" aria-label="My week"><h3 className="font-semibold">My week</h3><span>{focusMinutes} min</span></div>
          <div className="study-row study-values"><span>{progress.stats.weeklyQuestCount} quests completed</span><span>{progress.stats.weeklyXP.toLocaleString()} XP earned</span></div>
          <div className="study-week">{focusSeries.map((minutes,i) =>
            <div key={i} title={minutes + ' minutes'}><span>{minutes}</span>
              <i style={{height: 3 + 26 * minutes / Math.max(1,...focusSeries)}}/>
              {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]}</div>)}</div>
          <div className="study-row study-values"><span>Best sign-in streak</span><span>{progress.stats.longestStreak} days</span></div>
        </section>
      </div>
      {review && <div className="study-row mt-5 rounded-2xl surface-2 p-5">
        <div><h2>Worth revisiting</h2>
          <p className="mt-2 text-sm text-[var(--color-ink-2)]">You checked {review.title} {attempts(review.id)} times. See how you solved it.</p>
        </div>
        <button onClick={() => openQuest(review.id)}>Review solution <ArrowRight size={16}/></button>
      </div>}
      <div className="study-footer">
        <button onClick={() => setCurrentPage('Achievements')}><Award size={18}/>{recent.length ? recent.map(a => a.title).join(' · ') : 'Explore achievements'} <ArrowRight size={15}/></button>
        <span>{questsCleared} quest{questsCleared !== 1 && 's'} completed</span>
      </div>
    </div>
  )
}
