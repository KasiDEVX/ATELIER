import { useState } from 'react'
import { ArrowRight, Award, Check, Flame, Lock, Medal, Search, ShieldCheck, Star, Trophy } from 'lucide-react'
import type { UserProgress } from '../data/userProgress'
import { achievements, getDisplayData } from '../data/achievements'
import { allQuestSections, getQuestById } from '../data/learningPath'
import { calculateRewards, getAchievementProgress, type UserStats } from '../lib/achievementEngine'
import {scoreBonusAchievementIds} from '../data/scoreBonuses.generated'
import './Achievements.css'

// Hide untracked goals from the earnable catalog, but honor any previous awards.
const untracked = new Set([
  'profile_completed', 'objective_completed', 'night_quests_completed', 'quest_completed_early',
  'leaderboard_ranked', 'hint_never_used', 'quest_completed_no_hints', 'all_quests_completed_no_hints',
])
const filters = ['All', 'Earned', 'Locked'] as const
interface Props {
  userProgress: UserProgress
  onPractice?: () => void
}

export function Achievements({userProgress: p, onPractice}: Props) {
  const [filter, setFilter] = useState<typeof filters[number]>('All')
  const [search, setSearch] = useState('')
  const earned = new Set(p.unlockedAchievements)
  const complete = new Set([...p.completedQuests, ...p.completedBossQuests])
  const chapters = allQuestSections.map(({category, quests}) => ({
    category,
    total: quests.length,
    count: quests.filter(q => complete.has(q.id)).length,
    active: quests.some(q => p.activeQuest === q.id),
  }))
  const stats: UserStats = {
    level:p.level, xp:p.xp, completedQuests:p.completedQuests, completedBossQuests:p.completedBossQuests,
    currentStreak:p.stats.currentStreak, longestStreak:p.stats.longestStreak, unlockedAchievements:p.unlockedAchievements,
    usedHints:{},
    completedCategories:allQuestSections.filter(s => s.quests.filter(q => !q.isBossQuest && complete.has(q.id)).length >= 9).map(s => s.category),
  }
  const catalog = achievements.filter(a => earned.has(a.id) || (!a.isUnique && !untracked.has(a.trigger.event)))
    .map(a => {
      const data = getDisplayData(a, earned)
      const secret = data.isSecret && !data.isEarned
      const {current,target} = getAchievementProgress(a,stats)
      const next = !secret && !data.isEarned && a.trigger.questIds?.find(id => !complete.has(id))
      const title = next && getQuestById(next)?.title
      const priority = data.isEarned ? 10 + p.unlockedAchievements.indexOf(a.id) :
        next && next === p.activeQuest ? 3 : secret ? -1 : current / Math.max(1,target)
      return { ...data, current, target, secret, priority, title, xp:scoreBonusAchievementIds.has(a.id)?calculateRewards(a).xpReward:0,ap:calculateRewards(a).achievementPoints }
    }).sort((a,b) => b.priority - a.priority)
  const earnedCount = catalog.filter(a => a.isEarned).length
  const visible = catalog.filter(a => (filter === 'All' || a.isEarned === (filter === 'Earned')) &&
    [a.displayTitle,a.displayDescription,a.category,a.title].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
  const active = getQuestById(p.activeQuest)

  return <div className="honors mx-auto max-w-6xl">
    <header>
      <div><h1 className="display type-section">Achievements</h1>
        <p>{earnedCount} of {catalog.length} awards earned · {chapters.filter(c => c.total === c.count).length} of {chapters.length} chapters complete</p>
      </div>
      {onPractice && <button className="study-primary" onClick={onPractice}>
        {active ? 'Current quest' : 'Explore paths'} <ArrowRight size={17}/>
      </button>}
    </header>
    <section aria-labelledby="badges-title">
      <h2 id="badges-title" className="display type-xl">Chapter badges</h2>
      <p>Finish every quest in a chapter, including its challenges, to earn the badge.</p>
      <ul className="chapter-medals">
        {chapters.map(({category,total,count,active}) => <li key={category} data-earned={total === count} data-active={active}>
          <div aria-hidden="true">{total === count ? <Trophy/> : active ? <Star/> : <Medal/>}</div>
          <strong>{category}</strong>
          <small>{count === total ? 'Earned' : count+' / '+total+' quests'}</small>
        </li>)}
      </ul>
    </section>
    <section aria-labelledby="awards-title">
      <h2 className="display type-xl" id="awards-title">Your collection</h2>
      <div className="honor-controls">
        <div role="group" aria-label="Filter awards">{filters.map(name =>
          <button key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>)}</div>
        <label><Search size={17}/><input type="search" placeholder="Search awards or quests" aria-label="Search awards or quests"
          value={search} onChange={e => setSearch(e.target.value)}/></label>
      </div>
      <div role="status" className={visible.length ? 'sr-only' : ''}>
        {visible.length ? visible.length+' awards' : search ? 'No matching awards. Try a different search.' :
          filter === 'Earned' ? 'Finish a quest to start your collection.' : 'Every award earned!'}
      </div>
      <ul className="honor-list">
        {visible.map(a => {
          const Icon = a.secret ? Lock : a.category === 'Boss' ? ShieldCheck : a.category === 'Streak' ? Flame : Award
          return <li key={a.id} data-earned={a.isEarned}>
            <div className="honor-label"><Icon size={21}/>{a.category} · {a.rarity}
              {!a.secret && <span>{a.xp>0? "+"+a.xp+" XP · ": ""}{a.ap} AP</span>}
            </div>
            <h3>{a.displayTitle}</h3>
            <p>{a.displayDescription}</p>
            {a.title && <small>Next quest · {a.title}</small>}
            <div className="honor-state">
              {a.isEarned ? <><Check size={16}/> Earned</> : a.secret ? <><Lock size={15}/> Locked</> :
                a.current >= a.target ? 'Checked on quest completion' :
                  <><span>{a.current} / {a.target}</span><progress aria-label={a.displayTitle} value={a.current} max={a.target}/></>}
            </div>
          </li>
        })}
      </ul>
    </section>
  </div>
}
export default Achievements
