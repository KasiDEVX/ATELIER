import { createRoot } from 'react-dom/client'
import { AuthProvider } from '../src/contexts/AuthContext'
import { Leaderboard } from '../src/pages/Leaderboard'
import type { UserProgress } from '../src/data/userProgress'
import '../src/index.css'
const practice = { stats: { weeklyStudyMinutes: 44, weeklyQuestCount: 2, weeklyXP: 9999,
  weeklyFocusSeries: [10, 12, 11, 5, 6, 0, 0], longestStreak: 3 } } as UserProgress
createRoot(document.getElementById('root')!).render(<AuthProvider>
  <button onClick={() => window.dispatchEvent(new Event('synthetic-account-switch'))}>Switch test account</button>
  <Leaderboard userProgress={practice} />
</AuthProvider>)
