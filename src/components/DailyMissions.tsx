import { useEffect, useState } from 'react'
import { ArrowRight, Check, Clock3, Flag, Sparkles, Target } from 'lucide-react'
import type { UserProgress } from '../data/userProgress'
import { missionDay, missions } from '../lib/dailyMissions'
import { studyDate } from '../utils/studyDate'
import './Rewards.css'

export function DailyMissions({progress, practice, mentor}:{
  progress:UserProgress; practice:()=>void; mentor:()=>void
}) {
  const [date,setDate] = useState(studyDate())
  useEffect(() => {
    const tick = setInterval(() => setDate(studyDate()), 15000)
    return () => clearInterval(tick)
  },[])
  const day = missionDay(progress, date)
  const cleared = missions.filter(m => day[m.id] === m.target)
  return <section className="missions" aria-label="Daily missions">
    <div className="study-row">
      <h2>Daily missions</h2>
      <span><Sparkles size={16}/> {cleared.length === 3 ? 'All done · +30 XP' : cleared.length + ' of 3 · Resets at midnight'}</span>
    </div>
    <div className="mission-list">
      {missions.map(({id,title,xp,target,detail}) => {
        const done = day[id] === target
        const Icon = done ? Check : {check:Target,focus:Clock3,finish:Flag}[id]
        return <button key={id} disabled={done} onClick={id === 'focus' && !progress.activeQuest ? mentor : practice}>
          <span className="mission-top"><Icon size={19}/>{title}<b>+{xp} XP</b></span>
          <span>{detail}</span>
          <span className="mission-end">{done ? 'Earned' : id === 'focus' ? day.focus + ' / 5 min' :
            progress.activeQuest ? 'Open quest' : 'Explore paths'} {!done && <ArrowRight size={15}/>}</span>
        </button>
      })}
    </div>
  </section>
}
