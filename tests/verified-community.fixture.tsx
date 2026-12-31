import { createRoot } from 'react-dom/client'
import { AuthProvider } from '../src/contexts/AuthContext'
import { useState } from 'react'
import { VerifiedCommunity } from '../src/pages/VerifiedCommunity'
import type { UserProgress } from '../src/data/userProgress'
import '../src/index.css'
const practice = { stats: { weeklyStudyMinutes: 44, weeklyQuestCount: 2, weeklyXP: 9999,
  weeklyFocusSeries: [10, 12, 11, 5, 6, 0, 0], longestStreak: 3 } } as UserProgress
function LegacyFixture(){
 const [personal,setPersonal]=useState(true)
 return <><button onClick={()=>setPersonal(true)}>My week</button><button onClick={()=>setPersonal(false)}>Community</button>
 {personal?<p>{practice.stats.weeklyQuestCount} quests completed – {practice.stats.weeklyXP} XP</p>:<VerifiedCommunity/>}</>
}
createRoot(document.getElementById('root')!).render(<AuthProvider>
  <button onClick={() => window.dispatchEvent(new Event('synthetic-account-switch'))}>Switch test account</button>
  <LegacyFixture />
</AuthProvider>)
