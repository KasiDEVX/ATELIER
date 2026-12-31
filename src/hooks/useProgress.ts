import { useState, useEffect, useRef, useCallback } from 'react'
import { getQuestPathId, type PathId } from '../data/learningPath'
import { scoreClient,scoreErrorMessage,type ProtectedScore } from '../lib/scoreClient'
import { UserProgress } from '../data/userProgress'
import { progressService } from '../services/progressService'
import type { User } from '@supabase/supabase-js'

export function useProgress(authUser?: User | null,accessToken?:string) {
  const [userProgressState, setUserProgressState] = useState<UserProgress>(() => progressService.getProgress())
  const [questStarted, setQuestStarted] = useState(false)
  const [isCompleting, setIsCompleting] = useState(false)
  const [loadedAccount, setLoadedAccount] = useState<string>()
  const [syncing, setSyncing] = useState(false)
  const [scoreStatus,setScoreStatus]=useState<ProtectedScore|null>(null)
  const [completionError,setCompletionError]=useState('')
  const requestSequence=useRef(0)
  const pendingCompletion=useRef(false)
  const tokenRef=useRef(accessToken);tokenRef.current=accessToken
  const userRef=useRef(authUser?.id);userRef.current=authUser?.id
  const completionTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearCompletion = () => {
    if (completionTimer.current !== null) clearTimeout(completionTimer.current)
    completionTimer.current = null
    setCompletionError('')
    setIsCompleting(false)
  }

  useEffect(() => () => {
    if (completionTimer.current !== null) clearTimeout(completionTimer.current)
  }, [])

  // Hydrate from cloud when auth user changes
  useEffect(() => {
    let cancelled = false
    requestSequence.current++
    pendingCompletion.current=false
    if(completionTimer.current!==null){clearTimeout(completionTimer.current);completionTimer.current=null}
    setScoreStatus(null);setCompletionError('');setIsCompleting(false)
    if (authUser?.id) {
      setSyncing(true)
      progressService.hydrateFromCloud(authUser.id)
        .then((hydrated) => {
          if (cancelled) return
          setUserProgressState(progressService.setProtectedScore(authUser.id,{xp:hydrated.xp,level:Math.floor(hydrated.xp/250)+1}))
          progressService.setSyncEnabled(true, authUser.id)
          const token=tokenRef.current,seq=++requestSequence.current
          if(token)void scoreClient.status(token).then(score=>{
            if(!cancelled&&seq===requestSequence.current&&userRef.current===authUser.id){setScoreStatus(score);setUserProgressState(progressService.setProtectedScore(authUser.id,score))}
          }).catch(()=>{/* Last synced score stays visible; no new XP is minted offline. */})
        })
        .catch((err) => {
          console.warn('[useProgress] Cloud hydration failed:', err)
          if(!cancelled&&progressService.isActiveAccount(authUser.id))setUserProgressState(progressService.setProtectedScore(authUser.id,{xp:0,level:1}))
        })
        .finally(() => {
          if (cancelled) return
          setLoadedAccount(authUser.id)
          setSyncing(false)
        })
    } else {
      // User logged out — stop sync but keep local data
      setLoadedAccount(undefined)
      progressService.setSyncEnabled(false)
    }
    return () => { cancelled = true }
  }, [authUser?.id])

  // Get the active quest's submission state from persisted progress
  const activeQuestId = userProgressState.activeQuest
  const activeSubmission = userProgressState.submissions?.[activeQuestId] || null
  const questSubmitted = activeSubmission?.status === 'submitted' || activeSubmission?.status === 'completed'
  const questCompleted = activeSubmission?.status === 'completed'

  /**
   * Unified submission: accepts code, GitHub URL, or both.
   * Validation runs on whichever source is provided (code preferred if both).
   */
  const submitQuest = async (input: {
    sourceCode?: string;
    sourceLanguage?: string;
    githubUrl?: string;
    answers?: Record<string, string>;
  }) => {
    if (!activeQuestId) return
    const updated = await progressService.submitQuest(activeQuestId, input)
    setUserProgressState(updated)
  }

  /**
   * Step 2: Complete a submitted quest — grants XP, achievements, unlocks next quest.
   */
  const claimCompletedQuest = async (questId:string) => {
    const owner=userRef.current,token=tokenRef.current
    if(!owner||!token||pendingCompletion.current)return false
    const submission=progressService.getProgress().submissions[questId]
    const path=getQuestPathId(questId)
    const source=path==='frontend'&&submission?.sourceCode?{code:submission.sourceCode,language:(submission.sourceLanguage||'html').toLowerCase()}:undefined
    pendingCompletion.current=true
    setCompletionError('')
    try{
      const award=await scoreClient.complete(token,questId,source)
      if(userRef.current!==owner||!progressService.isActiveAccount(owner))return false
      requestSequence.current++
      setScoreStatus(award)
      setUserProgressState(progressService.setProtectedScore(owner,award))
      return true
    }catch(e){if(userRef.current===owner)setCompletionError(scoreErrorMessage(e));return false}
    finally{if(userRef.current===owner)pendingCompletion.current=false}
  }

  const completeActiveQuest = async (practiceOnly=false) => {
    const owner=userRef.current,token=tokenRef.current,questId=progressService.getProgress().activeQuest
    if(!owner||!questId||completionTimer.current!==null||pendingCompletion.current)return
    const submission=progressService.getProgress().submissions[questId]
    const path=getQuestPathId(questId)
    if(!submission||submission.status!=='submitted'||submission.validationResult?.overallVerdict!=='pass')return
    pendingCompletion.current=true;setIsCompleting(true);setCompletionError('')
    let committed=false
    try{
      if(!practiceOnly){
        if(!token)throw Error('Sign-in required')
        const source=path==='frontend'&&submission.sourceCode?{code:submission.sourceCode,language:(submission.sourceLanguage||'html').toLowerCase()}:undefined
        const award=await scoreClient.complete(token,questId,source)
        if(userRef.current!==owner||!progressService.isActiveAccount(owner))return
        requestSequence.current++;setScoreStatus(award)
        if(progressService.getProgress().activeQuest!==questId){
          setUserProgressState(progressService.setProtectedScore(owner,award));return
        }
        setUserProgressState(progressService.completeSubmittedQuest(questId,award))
      }else{
        if(path==='frontend')return
        setUserProgressState(progressService.completeSubmittedQuest(questId))
      }
      committed=true
      setQuestStarted(false)
      completionTimer.current=setTimeout(()=>{completionTimer.current=null;setIsCompleting(false)},1500)
    }catch(e){if(userRef.current===owner)setCompletionError(scoreErrorMessage(e))}
    finally{if(userRef.current===owner){pendingCompletion.current=false;if(!committed)setIsCompleting(false)}}
  }

  const switchPath = (path: PathId) => {
    clearCompletion()
    setUserProgressState(progressService.switchPath(path))
    setQuestStarted(false)
  }

  const resetProgress = () => {
    clearCompletion()
    const reset = progressService.resetProgress()
    setUserProgressState(reset)
    setQuestStarted(false)
    setCompletionError('')
    setIsCompleting(false)
  }

  /**
   * Finalizes the onboarding flow and triggers cloud sync.
   */
  const completeOnboarding = (profileData: Partial<UserProgress>) => {
    const updated = {
      ...userProgressState,
      ...profileData,
      profileCompleted: true
    }
    progressService.saveProgress(updated)
    const saved = progressService.getProgress()
    setUserProgressState(saved)
    return saved.activeQuest
  }

  const updateProfile = useCallback((profileData: Partial<UserProgress>) => {
    if (!progressService.isActiveAccount(authUser?.id)) return
    const updated = {
      ...progressService.getProgress(),
      ...profileData
    }
    progressService.saveProgress(updated)
    setUserProgressState(progressService.getProgress())
  }, [authUser?.id])

  const level = userProgressState.level
  const xp = userProgressState.xp

  // Calculate level progression percentage dynamically using calculateLevel from service
  const currentLevelMinXp = (level - 1) * 250
  const xpProgressPercent = Math.min(100, Math.max(0, ((xp - currentLevelMinXp) / 250) * 100))

  return {
    userProgress: userProgressState,
    level,
    xp,
    streak: userProgressState.stats.currentStreak,
    xpProgressPercent,
    questStarted,
    setQuestStarted,
    questSubmitted,
    questCompleted,
    isCompleting,
    activeSubmission,
    submitQuest,
    switchPath,
    completeActiveQuest,
    claimCompletedQuest,
    completionError,
    scoreStatus,
    resetProgress,
    completeOnboarding,
    updateProfile,
    syncing,
    focusSeries: userProgressState.stats.weeklyFocusSeries,
    ready: !!authUser && loadedAccount === authUser.id,
    weeklyTarget: userProgressState.dailyGoalMinutes ? 7 * userProgressState.dailyGoalMinutes : 360,
    focusMinutes: userProgressState.stats.weeklyStudyMinutes,
    questsCleared: userProgressState.stats.questsCompleted + userProgressState.stats.bossesCompleted,
  }
}
export default useProgress
