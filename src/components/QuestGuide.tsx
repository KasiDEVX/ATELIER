import { useState } from 'react'
import { ArrowRight, CircleHelp, X } from 'lucide-react'
import { getQuestById } from '../data/learningPath'
import { useAuth } from '../contexts/AuthContext'
import type { UserProgress } from '../data/userProgress'
import { AtelierFox } from './AtelierFox'
import './QuestGuide.css'

interface GuideProps {
  progress: UserProgress
  format: 'code' | 'output' | 'choice'
  checked?: boolean
  attempted: boolean
  retry: boolean
  ready: boolean
  onPractice: () => void
  onHint: () => void
}

export function QuestGuide({progress, format, checked, attempted, retry, ready, onPractice, onHint}: GuideProps) {
  const {user} = useAuth()
  const key = 'atelier:guide:' + user?.id
  const [open, setOpen] = useState(() => {
    if (progress.completedQuests.length || progress.completedBossQuests.length || progress.experienceLevel === 'confident') return false
    try { return localStorage.getItem(key) !== 'hidden' } catch { return true }
  })
  function toggle() {
    try { localStorage.setItem(key, open ? 'hidden' : 'open') } catch { /* Optional preference. */ }
    setOpen(!open)
  }
  const check = format === 'code' ? 'Check solution' : 'Check answer'
  const message = ready ? 'Select Complete quest to collect your XP and unlock the next step.'
    : checked ? 'Continue to the next question, or submit your answers when they’re all correct.'
    : retry ? 'Take another look at the hint, then change your answer and check it again.'
    : attempted ? 'Select “' + check + '” to see what worked. You can try again without losing XP.'
    : format === 'code' ? 'Start with the first objective. Write your code in the workspace and ask for a hint whenever you need one.'
    : format === 'choice' ? 'Choose an answer, then check it. Your correct answers stay saved while you work through the rest.'
    : 'Follow the program one line at a time. Type exactly what it prints, including any spaces.'
  if (!open) return <button type="button" className="guide-toggle" onClick={toggle}><CircleHelp size={16}/> Quest guide</button>
  return <section className="quest-guide" aria-label="Quest guide">
    <AtelierFox celebrating={ready || checked}/>
    <div>
      <strong>{ready ? 'Ready to finish' : checked ? 'Correct!' : retry ? 'Let’s try that again' : attempted ? 'Check your work' : 'Your first step'}</strong>
      <p>{message}</p>
      <button type="button" className="guide-action" onClick={retry ? onHint : onPractice}>
        {retry ? 'Get help' : checked ? 'See next step' : ready ? 'Go to reward' : attempted ? 'Go to checks' :
          format === 'code' ? 'Go to editor' : 'Go to answer'} <ArrowRight size={15}/>
      </button>
    </div>
    <button type="button" aria-label="Hide quest guide" onClick={toggle}><X size={18}/></button>
  </section>
}

export function focusPractice(selector: string) {
  requestAnimationFrame(() => {
    const target = document.querySelector<HTMLElement>('#study-main ' + selector)
    target?.focus({preventScroll: true})
    target?.scrollIntoView({ block: 'center' })
  })
}

export function QuestReward({before, after}: {before: UserProgress, after: UserProgress}) {
  const quest = getQuestById(before.activeQuest)
  const gained = quest && after.submissions?.[quest.id]?.status === 'completed' && before.activeQuest !== after.activeQuest
  return <div className="quest-reward" role="status">
    <div>
      <strong>{gained ? 'Quest complete · +' + quest.xpReward + ' XP' : 'Quest completed'}</strong>
      <p>{gained ? 'Base XP earned. Bonuses are included in your total.' : 'Review your saved work below.'}</p>
    </div>
  </div>
}
