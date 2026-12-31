import {useEffect,useState,useRef} from 'react'
import {Trophy,RotateCcw} from 'lucide-react'
import {useAuth} from '../contexts/AuthContext'
import {scoreClient,type ScoreEntry} from '../lib/scoreClient'
export function ProtectedLeaderboard(){
 const {user,session,recoveryMode,loading}=useAuth()
 if(loading)return <p role="status">Checking sign-in…</p>
 if(!user||recoveryMode||session?.user.id!==user.id||!session.access_token)return <p>Sign in to see the leaderboard.</p>
 return <BoardSession key={user.id} accessToken={session.access_token}/>
}
function BoardSession({accessToken}:{accessToken:string}){
 const [rows,setRows]=useState<ScoreEntry[]|null>(null)
 const [error,setError]=useState(false)
 const seq=useRef(0),token=useRef(accessToken);token.current=accessToken
 async function load(){
  const n=++seq.current;setError(false);setRows(null)
  try{const next=await scoreClient.leaderboard(token.current);if(n===seq.current)setRows(next)}
  catch{if(n===seq.current)setError(true)}
 }
 useEffect(()=>{void load();return()=>{seq.current++}},[])
 return <section className="surface-2 rounded-2xl p-5 sm:p-7 space-y-5 min-w-0">
  <div className="flex flex-wrap gap-3 justify-between items-center">
   <div><span className="kicker">Community</span><h2 className="display text-2xl flex gap-2 items-center"><Trophy size={22}/> Leaderboard</h2></div>
   <button type="button" onClick={()=>void load()} aria-label="Refresh leaderboard" className="surface-2 px-3 py-2 rounded-lg border border-[var(--color-rule-2)] text-sm flex gap-2 items-center"><RotateCcw size={16}/>Refresh</button>
  </div>
  {error?<p role="alert">Leaderboard temporarily unavailable. Please refresh.</p>:!rows?<p role="status">Loading rankings…</p>:rows.length===0?<p role="status">No learners have earned XP yet.</p>:
   <div className="min-w-0">
    <div className="grid grid-cols-[3rem_minmax(0,1fr)_5.5rem_3.5rem] gap-2 px-2 sm:px-4 py-2 text-xs font-semibold text-[var(--color-ink-3)]"><span>Rank</span><span>Learner</span><span className="text-right">XP</span><span className="text-right">Level</span></div>
    <ol className="space-y-2" aria-label="Community leaderboard">
    {rows.map(row=><li key={row.rank} className={'grid grid-cols-[3rem_minmax(0,1fr)_5.5rem_3.5rem] gap-2 items-center px-2 sm:px-4 py-3 rounded-xl border '+(row.isYou?'border-[var(--color-accent)] bg-[var(--color-accent-10)]':'border-[var(--color-rule-2)]')}>
     <span className="font-semibold">#{row.rank}</span><span className="min-w-0 break-words font-semibold">{row.displayName}{row.isYou&&<small className="block text-xs font-normal">You</small>}</span>
     <span className="text-right font-semibold tabular-nums">{row.xp.toLocaleString()}</span><span className="text-right tabular-nums">{row.level}</span>
    </li>)}
    </ol>
   </div>}
 </section>
}
