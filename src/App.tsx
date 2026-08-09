import { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { MainLayout } from './layouts/MainLayout'
import { Dashboard } from './pages/Dashboard'
import { Questline } from './pages/Questline'
import { QuestDetail } from './pages/QuestDetail'
import { Profile } from './pages/Profile'
import { Leaderboard } from './pages/Leaderboard'
import { Mentor } from './pages/Mentor'
import { Achievements } from './pages/Achievements'
import { useProgress } from './hooks/useProgress'
import { getQuestById, learningPath } from './data/learningPath'
import { LevelUpModal } from './components/LevelUpModal'
import { ValidationSandbox } from './pages/ValidationSandbox'
import { useActivityTracker } from './hooks/useActivityTracker'
import { LandingPage } from './pages/LandingPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { isDeveloper } from './utils/developerAccess'
import { DeveloperMode } from './pages/DeveloperMode'
import { ThemeProvider } from './contexts/ThemeContext'

function AppContent() {
  const { user, loading } = useAuth()
  const progress = useProgress(user)
  
  // Track user activity globally
  useActivityTracker(progress.userProgress, progress.updateProfile)

  const [currentPage, setCurrentPage] = useState('Dashboard')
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
  
  const [prevLevel, setPrevLevel] = useState<number | null>(null)
  const [showLevelUp, setShowLevelUp] = useState(false)

  const userIsDev = isDeveloper(user)

  // Route guard: Redirect non-developers if they try to access developer routes
  useEffect(() => {
    if ((currentPage === 'Sandbox' || currentPage === 'DeveloperMode') && !userIsDev) {
      setCurrentPage('Dashboard')
    }
  }, [currentPage, userIsDev])

  // Initialize prevLevel on mount
  useEffect(() => {
    if (prevLevel === null && progress.level > 0) {
      setPrevLevel(progress.level)
    }
  }, [progress.level, prevLevel])

  // Detect level up ascension
  useEffect(() => {
    if (prevLevel !== null && progress.level > prevLevel) {
      setShowLevelUp(true)
      setPrevLevel(progress.level)
    }
  }, [progress.level, prevLevel])

  // Sync selectedQuestId with the newly active quest when a quest is submitted
  useEffect(() => {
    if (progress.userProgress.activeQuest) {
      setSelectedQuestId(progress.userProgress.activeQuest)
    }
  }, [progress.userProgress.activeQuest])

  // Dynamic breadcrumbs based on the current page route
  const getBreadcrumbs = () => {
    switch (currentPage) {
      case 'Dashboard':
        return [{ label: 'Overview' }]
      case 'Questline':
        return [
          { label: 'Overview', page: 'Dashboard' },
          { label: 'Questlines' }
        ]
      case 'QuestDetail': {
        const quest = getQuestById(selectedQuestId) || { title: 'Quest' }
        const section = learningPath.find(s => s.quests.some(q => q.id === selectedQuestId))
        const categoryName = section ? `${section.category} Foundations` : 'Questline'
        return [
          { label: 'Overview', page: 'Dashboard' },
          { label: categoryName, page: 'Questline' },
          { label: quest.title }
        ]
      }
      case 'Achievements':
        return [
          { label: 'Overview', page: 'Dashboard' },
          { label: 'Achievements' }
        ]
      case 'Mentor':
        return [
          { label: 'Overview', page: 'Dashboard' },
          { label: 'AI Mentor' }
        ]
      case 'Profile':
        return [
          { label: 'Overview', page: 'Dashboard' },
          { label: 'Profile Settings' }
        ]
      case 'Sandbox':
        return [
          { label: 'Overview', page: 'Dashboard' },
          { label: 'Validation Sandbox' }
        ]
      case 'DeveloperMode':
        return [
          { label: 'Overview', page: 'Dashboard' },
          { label: 'Developer Mode' }
        ]
      default:
        return [{ label: 'Overview' }]
    }
  }

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'Questline':
        return (
          <Questline
            userProgress={progress.userProgress}
            setCurrentPage={setCurrentPage}
            setSelectedQuestId={setSelectedQuestId}
          />
        )
      case 'QuestDetail':
        return (
          <QuestDetail
            userProgress={progress.userProgress}
            selectedQuestId={selectedQuestId}
            setSelectedQuestId={setSelectedQuestId}
            questStarted={progress.questStarted}
            setQuestStarted={progress.setQuestStarted}
            questSubmitted={progress.questSubmitted}
            questCompleted={progress.questCompleted}
            isCompleting={progress.isCompleting}
            activeSubmission={progress.activeSubmission}
            submitQuest={progress.submitQuest}
            completeActiveQuest={progress.completeActiveQuest}
            setCurrentPage={setCurrentPage}
            updateProfile={progress.updateProfile}
          />
        )
      case 'Achievements':
        return <Achievements userProgress={progress.userProgress} />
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
        return <Leaderboard userProgress={progress.userProgress} performanceMode={performanceMode} onBack={() => setCurrentPage('Dashboard')} />
      case 'Sandbox':
        return <ValidationSandbox />
      case 'DeveloperMode':
        return (
          <DeveloperMode
            userProgress={progress.userProgress}
            xp={progress.xp}
            level={progress.level}
            updateProfile={progress.updateProfile}
            resetProgress={progress.resetProgress}
            setSelectedQuestId={setSelectedQuestId}
            setCurrentPage={setCurrentPage}
          />
        )
      case 'Dashboard':
      default:
        return (
          <Dashboard
            userProgress={progress.userProgress}
            xp={progress.xp}
            level={progress.level}
            streak={progress.streak}
            focusMinutes={progress.focusMinutes}
            questsCleared={progress.questsCleared}
            questStarted={progress.questStarted}
            setQuestStarted={progress.setQuestStarted}
            focusSeries={progress.focusSeries}
            weeklyTarget={progress.weeklyTarget}
            xpProgressPercent={progress.xpProgressPercent}
            setCurrentPage={setCurrentPage}
            setSelectedQuestId={setSelectedQuestId}
            performanceMode={performanceMode}
          />
        )
    }
  }

  if (loading) {
    return <div className="min-h-screen bg-[var(--color-paper)] flex items-center justify-center text-[var(--color-ink-3)] mono text-sm uppercase tracking-widest">Loading...</div>
  }

  if (!user) {
    return <LandingPage />
  }

  if (!progress.userProgress.profileCompleted) {
    return <OnboardingPage completeOnboarding={progress.completeOnboarding} />
  }

  return (
    <MainLayout
      currentPage={currentPage}
      setCurrentPage={setCurrentPage}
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

      <LevelUpModal
        isOpen={showLevelUp}
        level={progress.level}
        onClose={() => setShowLevelUp(false)}
      />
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
