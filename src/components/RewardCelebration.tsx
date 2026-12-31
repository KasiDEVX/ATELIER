import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowUpRight, Award, Flame, ShieldCheck, Sparkles, Trophy, X } from 'lucide-react'
import { useReducedMotion } from 'framer-motion'
import { AtelierFox } from './AtelierFox'
import { type RewardReceipt, subscribeToRewards } from '../lib/rewardEvents'
import { RARITY_CONFIG } from '../data/achievements'
import { playSound } from '../lib/soundEffects'
import './Rewards.css'

function XpCount({ amount }: { amount: number }) {
  const reducedMotion = useReducedMotion()
  const [count, setCount] = useState(amount)
  useEffect(() => {
    if (reducedMotion || typeof requestAnimationFrame !== 'function') { setCount(amount); return }
    const start = performance.now()
    let frame: number
    const tick = (time: number) => {
      const fraction = Math.min(1, (time - start) / 480)
      setCount(Math.round(amount * (1 - (1 - fraction) ** 3)))
      if (fraction < 1) frame = requestAnimationFrame(tick)
    }
    setCount(0)
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [amount, reducedMotion])
  return <div className="reward-xp">
    <span aria-hidden="true">+{count} XP</span><span className="sr-only">+{amount} XP</span>
  </div>
}

const isDialog = (r: RewardReceipt) => !!(r.quest || r.awards.length || r.chapter || r.rankUp || r.levelUp)

export function RewardCelebration({ accountId, next }: { accountId: string; next: () => void }) {
  // A FIFO queue, scoped to this authenticated mount. The permanent awards already
  // live in progress; never replay their celebrations on reload or cloud hydration.
  const [queue, setQueue] = useState<RewardReceipt[]>([])
  const batch = queue[0]
  const dialog = useRef<HTMLDialogElement>(null)
  const primaryButton = useRef<HTMLButtonElement>(null)
  const played = useRef(new WeakSet<RewardReceipt>())
  const showDialog = !!batch && isDialog(batch)

  useEffect(() => subscribeToRewards(accountId, receipt => setQueue(current => [...current, receipt])), [accountId])
  const dismiss = (receipt: RewardReceipt) => setQueue(current => current[0] === receipt ? current.slice(1) : current)

  useEffect(() => {
    const el = dialog.current
    if (!showDialog || !el) return
    if (!el.open) el.showModal()
    return () => { if (el.open) el.close() }
  }, [showDialog])

  useEffect(() => {
    if (!batch) return
    if (isDialog(batch)) primaryButton.current?.focus({ preventScroll: true })
    else {
      const timeout = setTimeout(() => dismiss(batch), 2600)
      return () => clearTimeout(timeout)
    }
  }, [batch])

  useEffect(() => {
    if (!batch || played.current.has(batch)) return
    played.current.add(batch)
    const cues = [
      ...(batch.quest ? ['questComplete' as const] : []),
      ...(batch.awards.length || batch.chapter ? ['achievement' as const] : []),
      ...(batch.rankUp ? ['rankUp' as const] : []),
    ]
    const timers: ReturnType<typeof setTimeout>[] = []
    cues.forEach((cue, index) => {
      if (!index) playSound(cue)
      else timers.push(setTimeout(() => playSound(cue), index * 520))
    })
    return () => timers.forEach(clearTimeout)
  }, [batch])

  if (!batch) return null
  if (!showDialog) return <div className="reward-toast" role="status">
    <Sparkles size={20}/><span>{batch.missions.map(m => m.title).join(' · ')} <strong>+{batch.xp} XP</strong></span>
  </div>

  const { quest, chapter, awards, missions, rankUp, levelUp } = batch
  const heading = chapter ? chapter + ' mastered!' : quest?.isBossQuest ? 'Challenge cleared!'
    : quest ? 'Quest complete!' : rankUp ? 'New rank unlocked!' : levelUp ? 'Level up!' : 'Achievement unlocked!'
  return <dialog ref={dialog} className="reward-dialog" aria-labelledby="reward-heading" onCancel={event => {
      event.preventDefault(); dismiss(batch)
    }}>
    <div className="reward-dialog-top">
      <span>{queue.length > 1 ? queue.length + ' rewards in queue' : 'Reward earned'}</span>
      <button type="button" className="reward-close" aria-label="Close celebration" onClick={() => dismiss(batch)}><X size={19}/></button>
    </div>
    <div className="reward-art" aria-hidden="true">
      {Array.from({length:14},(_,i) => <i key={i} style={{'--angle':i*360/14 + 'deg'} as CSSProperties}/>)}
      <AtelierFox celebrating/>
    </div>
    <h2 id="reward-heading">{heading}</h2>
    {quest && <p>{quest.title}</p>}
    <XpCount key={batch.quest?.id ?? batch.xp + ':' + (levelUp?.to ?? '')} amount={batch.xp}/>
    {rankUp && <div className="reward-rank" aria-label={'Rank increased from ' + rankUp.from + ' to ' + rankUp.to}>
      <span><ArrowUpRight size={19}/> New rank</span><strong>{rankUp.to}</strong><small>{rankUp.from} → {rankUp.to}</small>
    </div>}
    {levelUp && <p className="reward-level">Level {levelUp.from} → {levelUp.to}</p>}
    {(chapter || awards.length > 0) && <section className="reward-unlocks" aria-label="Newly earned badges and achievements">
      <h3>{(chapter ? 1 : 0) + awards.length === 1 ? 'New award' : 'New awards'}</h3>
      {chapter && <article className="reward-medal" style={{'--medal-color':'var(--color-accent)', '--reveal-delay':'100ms'} as CSSProperties}>
        <div className="reward-medal-icon"><Trophy size={23} aria-hidden="true"/></div>
        <div><small>Chapter badge earned</small><strong>{chapter}</strong><p>Every quest completed.</p></div>
      </article>}
      {awards.map(({achievement, xpReward, achievementPoints}, i) => {
        const Icon = achievement.category === 'Boss' ? ShieldCheck : achievement.category === 'Streak' ? Flame : Award
        return <article className="reward-medal" key={achievement.id}
          style={{'--medal-color':RARITY_CONFIG[achievement.rarity].color, '--reveal-delay':Math.min(600, 150 + (i + Number(!!chapter)) * 110) + 'ms'} as CSSProperties}>
          <div className="reward-medal-icon"><Icon size={23} aria-hidden="true"/></div>
          <div><small>{achievement.rarity} · Achievement earned</small><strong>{achievement.title}</strong><p>{achievement.description}</p>
          <span className="reward-medal-value">{xpReward>0? "+"+xpReward+" XP · ": ""} · {achievementPoints} AP</span></div>
        </article>
      })}
    </section>}
    {quest && <div className="reward-line"><span>Quest reward</span><b>{batch.protectedXp? (batch.questXp>0?"+"+batch.questXp+" XP":"Practice saved"): "+"+quest.xpReward+" XP"}</b></div>}
    {missions.map(mission => <div className="reward-line" key={mission.id}><span>Mission · {mission.title}</span><b>+{mission.xp} XP</b></div>)}
    <div className="reward-actions">
      <button ref={primaryButton} type="button" className="study-primary" onClick={() => {
        dismiss(batch); if (quest) next()
      }}>{quest ? batch.hasNextQuest ? 'Next quest' : 'Explore paths' : 'Continue'}</button>
      {quest && <button type="button" className="reward-review" onClick={() => dismiss(batch)}>Review my work</button>}
    </div>
  </dialog>
}
