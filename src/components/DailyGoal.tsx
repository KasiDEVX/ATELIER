import { useRef, useState } from 'react'
import { Check, Target, X } from 'lucide-react'
import { AtelierFox } from './AtelierFox'
import './DailyGoal.css'

interface DailyGoalProps {
  minutes: number
  target?: number
  save: (minutes: number) => void
}

export function DailyGoal({minutes, target, save}: DailyGoalProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [choice, setChoice] = useState(target ?? 10)
  const reached = target && minutes >= target
  return <>
    <button type="button" className="goal-pill" aria-haspopup="dialog" onClick={() => {
      setChoice(target ?? 10)
      dialog.current?.showModal()
    }}>
      {reached ? <Check size={17}/> : <Target size={17}/>}
      {target ? (reached ? 'Goal met · ' : 'Today · ') + minutes + ' / ' + target + ' min' : 'Set daily goal'}
    </button>
    <dialog ref={dialog} className="goal-settings" aria-labelledby="goal-title">
      <button aria-label="Close daily goal" className="goal-close" onClick={() => dialog.current?.close()}><X size={20}/></button>
      <AtelierFox celebrating={!!reached}/>
      <h2 id="goal-title">{reached ? 'You met today’s goal!' : 'Set your daily goal'}</h2>
      <p>You’ve studied for {minutes} {minutes === 1 ? 'minute' : 'minutes'} today. Time spent working on quests and using the mentor counts toward your goal.</p>
      <div role="group" aria-label="Daily minutes">
        {[5,10,15,30].map(n => <button key={n} aria-pressed={choice === n} onClick={() => setChoice(n)}>{n} min</button>)}
      </div>
      <button className="study-primary" onClick={() => { save(choice); dialog.current?.close() }}>Save goal</button>
    </dialog>
  </>
}
