import { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { clearQuestDraft } from './hooks/useQuestDraft'
import { MainLayout } from './layouts/MainLayout'
import { Dashboard } from './pages/Dashboard'
import { Questline } from './pages/Questline'
import { QuestDetail } from './pages/QuestDetail'
import { AnswerQuest } from './pages/AnswerQuest'
import { Profile } from './pages/Profile'
import { Leaderboard } from './pages/Leaderboard'
import { Mentor } from './pages/Mentor'
import { Achievements } from './pages/Achievements'
import { progressService } from './services/progressService'
import { useProgress } from './hooks/useProgress'
import { getQuestById, allQuestSections } from './data/learningPath'
import { RewardCelebration } from './components/RewardCelebration'
import { ValidationSandbox } from './pages/ValidationSandbox'
import { useActivityTracker } from './hooks/useActivityTracker'
import { LandingPage } from './pages/LandingPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { useDeveloperAccess } from './utils/developerAccess'
import { DeveloperMode } from './pages/DeveloperMode'
import { ThemeProvider } from './contexts/ThemeContext'

function AppContent() {
  const { user, session, loading, recoveryMode } = useAuth()
  const progress = useProgress(loading || recoveryMode ? null : user)
  
  const [currentPage, setCurrentPage] = useState('Dashboard')
  useActivityTracker(progress.userProgress, progress.updateProfile, progress.ready && progress.userProgress.profileCompleted,
    ['QuestDetail', 'Mentor'].includes(currentPage))
  const [selectedQuestId, setSelectedQuestId] = useState(progress.userProgress.activeQuest)
  
  const [performanceMode, setPerformanceMode] = useState<'auto' | 'high-performance'>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      return (window.localStorage.getItem('atelier-performance-mode') as 'auto' | 'high-performance') || 'auto'
    }
    return 'auto'
  })

  const togglePerformanceMode = () => {
    const nextMode = performanceMode === 'auto' ? 'high-performance' : 'auto'
    setPerformanceMode(nextMode)
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem('atelier-performance-mode', nextMode)
    }
  }
  
  const userIsDev = useDeveloperAccess(loading || recoveryMode ? null : user?.id ?? null, session?.user.id === user?.id ? session?.access_token : undefined)

  // Route guard: Redirect non-developers if they try to access developer routes
  useEffect(() => {
    if ((currentPage === 'Sandbox' || currentPage === 'DeveloperMode') && !userIsDev) {
      setCurrentPage('Dashboard')
    }
  }, [currentPage, userIsDev])

  useEffect(() => { if (!progress.ready) setCurrentPage('Dashboard') }, [progress.ready])

  const { activeQuest, submissions } = progress.userProgress
  const openCurrentQuest = () => {
    if (!activeQuest) return setCurrentPage('Questline')
    setSelectedQuestId(activeQuest)
    setCurrentPage('QuestDetail')
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    document.getElementById('study-main')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [currentPage, selectedQuestId])

  useEffect(() => {
    if (submissions?.[selectedQuestId]?.status === 'completed') {
      clearQuestDraft(user?.id, selectedQuestId)
    }
  }, [submissions, selectedQuestId, user?.id])

  // Dynamic breadcrumbs based on the current page route
  const getBreadcrumbs = () => {
    switch (currentPage) {
      case 'Dashboard':
        return [{ label: 'Home' }]
      case 'Questline':
        return [
          { label: 'Home', page: 'Dashboard' },
          { label: 'Learning paths' }
        ]
      case 'QuestDetail': {
        const quest = getQuestById(selectedQuestId) || { title: 'Quest' }
        const section = allQuestSections.find(s => s.quests.some(q => q.id === selectedQuestId))
        const categoryName = section?.category ?? 'Learning paths'
        return [
          { label: 'Home', page: 'Dashboard' },
          { label: categoryName, page: 'Questline' },
          { label: quest.title }
        ]
      }
      case 'Leaderboard':
        return [{ label: 'Home', page: 'Dashboard' }, { label: 'Leaderboard' }]
      case 'Achievements':
        return [
          { label: 'Home', page: 'Dashboard' },
          { label: 'Achievements' }
        ]
      case 'Mentor':
        return [
          { label: 'Home', page: 'Dashboard' },
          { label: 'AI Mentor' }
        ]
      case 'Profile':
        return [
          { label: 'Home', page: 'Dashboard' },
          { label: 'Profile Settings' }
        ]
      case 'Sandbox':
        return [
          { label: 'Home', page: 'Dashboard' },
          { label: 'Validation Sandbox' }
        ]
      case 'DeveloperMode':
        return [
          { label: 'Home', page: 'Dashboard' },
          { label: 'Developer Mode' }
        ]
      default:
        return [{ label: 'Home' }]
    }
  }

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'Questline':
        return (
          <Questline
            userProgress={progress.userProgress} switchPath={progress.switchPath}
            setCurrentPage={setCurrentPage}
            setSelectedQuestId={setSelectedQuestId}
          />
        )
      case 'QuestDetail': {
        const selected = getQuestById(selectedQuestId)
        const submission = submissions?.[selectedQuestId] ?? null
        const screenKey = user?.id + ':' + selectedQuestId
        if (selected?.objectives.some(o => o.answer)) return <AnswerQuest key={screenKey} onNext={openCurrentQuest} onOpenQuest={id=>setSelectedQuestId(id)} quest={selected} progress={progress.userProgress} submit={progress.submitQuest} complete={progress.completeActiveQuest} isCompleting={progress.isCompleting} back={() => setCurrentPage('Questline')} />
        return (
          <QuestDetail key={screenKey}
            userProgress={progress.userProgress}
            selectedQuestId={selectedQuestId}
            setSelectedQuestId={setSelectedQuestId}
            questCompleted={submission?.status === 'completed'}
            isCompleting={progress.isCompleting}
            activeSubmission={submission}
            submitQuest={progress.submitQuest}
            completeActiveQuest={progress.completeActiveQuest}
            setCurrentPage={setCurrentPage}
            updateProfile={progress.updateProfile}
          />
        )
      }
      case 'Achievements':
        return <Achievements onPractice={openCurrentQuest} userProgress={progress.userProgress} />
      case 'Mentor':
        return <Mentor userProgress={progress.userProgress} updateProfile={progress.updateProfile} />
      case 'Profile':
        return (
          <Profile 
            userProgress={progress.userProgress}
            xp={progress.xp}
            level={progress.level}
            streak={progress.streak}
            xpProgressPercent={progress.xpProgressPercent}
            updateProfile={progress.updateProfile}
            performanceMode={performanceMode}
          />
        )
      case 'Leaderboard':
        return <Leaderboard userProgress={progress.userProgress} performanceMode={performanceMode} onBack={() => setCurrentPage('Dashboard')} onOpenVerifiedQuest={(path,id)=>{
          const quest=getQuestById(id)
          if(!quest)return
          const state=progressService.getQuestState(quest,progress.userProgress)
          const next=state==='locked'?progressService.getActiveQuestForPath(path,progress.userProgress):id
          progress.switchPath(path)
          if(next){setSelectedQuestId(next);setCurrentPage('QuestDetail')}else setCurrentPage('Questline')
        }} />
      case 'Sandbox':
        return userIsDev ? <ValidationSandbox /> : null
      case 'DeveloperMode':
        return userIsDev ? <DeveloperMode key={'developer:'+user?.id} /> : null
      case 'Dashboard':
      default:
        return (
          <Dashboard
            saveGoal={dailyGoalMinutes => progress.updateProfile({ dailyGoalMinutes })}
            userProgress={progress.userProgress}
            xp={progress.xp}
            level={progress.level}
            streak={progress.streak}
            focusMinutes={progress.focusMinutes}
            questsCleared={progress.questsCleared}
            focusSeries={progress.focusSeries}
            xpProgressPercent={progress.xpProgressPercent}
            setCurrentPage={setCurrentPage}
            setSelectedQuestId={setSelectedQuestId}
          />
        )
    }
  }

  if (loading || (user && !recoveryMode && !progress.ready)) {
    return <div className="min-h-screen bg-[var(--color-paper)] flex items-center justify-center text-[var(--color-ink-3)] mono text-sm uppercase tracking-widest">Loading...</div>
  }

  if (!user || recoveryMode) {
    return <LandingPage />
  }

  if (!progress.userProgress.profileCompleted) {
    return <OnboardingPage completeOnboarding={profile => {
      const id = progress.completeOnboarding(profile)
      setSelectedQuestId(id)
      setCurrentPage(id ? 'QuestDetail' : 'Questline')
    }} />
  }

  return (
    <MainLayout
      reviewing={currentPage === 'QuestDetail' && selectedQuestId !== activeQuest}
      hasCurrentQuest={!!activeQuest}
      currentPage={currentPage}
      setCurrentPage={page => page === 'QuestDetail' ? openCurrentQuest() : setCurrentPage(page)}
      breadcrumbs={getBreadcrumbs()}
      syncing={progress.syncing}
      userIsDev={userIsDev}
      focusMinutes={progress.focusMinutes}
      weeklyTarget={progress.weeklyTarget}
      userDisplayName={progress.userProgress.displayName}
      performanceMode={performanceMode}
      togglePerformanceMode={togglePerformanceMode}
    >
      {renderCurrentPage()}

      <RewardCelebration key={'rewards:'+user.id} accountId={user.id} next={openCurrentQuest}/>
    </MainLayout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </AuthProvider>
  )
}
