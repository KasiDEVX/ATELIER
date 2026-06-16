import { useState, useRef, useEffect, useMemo } from 'react'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  ShieldCheck, ArrowLeft, ArrowRight, BookOpen, FileText, Code,
  Sparkles, CheckCircle2, ChevronRight, Lock, MessageSquareText,
  Play, Send, HelpCircle, GitBranch, ExternalLink, AlertCircle, Loader2
} from 'lucide-react'

import { ProgressRing } from '../components/ProgressRing'
import { Quest, QuestSection, learningPath, getQuestById } from '../data/learningPath'
import { UserProgress, QuestSubmission, SubmissionMethod } from '../data/userProgress'
import { validationService } from '../services/validationService'
import { CodeEditor } from '../components/CodeEditor'

interface QuestDetailProps {
  userProgress: UserProgress
  selectedQuestId: string
  setSelectedQuestId: (id: string) => void
  questStarted: boolean
  setQuestStarted: (val: boolean) => void
  questSubmitted: boolean
  questCompleted: boolean
  isCompleting: boolean
  activeSubmission: QuestSubmission | null
  submitQuest: (input: {
    sourceCode?: string;
    sourceLanguage?: string;
    githubUrl?: string;
  }) => void
  completeActiveQuest: () => void
  setCurrentPage: (page: string) => void
  updateProfile: (updates: Partial<UserProgress>) => void
}

const lift = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
}

const slideVariants = {
  enter: (direction: 'left' | 'right' | null) => ({
    x: direction === 'right' ? 80 : direction === 'left' ? -80 : 0,
    opacity: 0
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: [0.16, 1, 0.3, 1] as const
    }
  },
  exit: (direction: 'left' | 'right' | null) => ({
    x: direction === 'right' ? -80 : direction === 'left' ? 80 : 0,
    opacity: 0,
    transition: {
      duration: 0.2,
      ease: [0.4, 0, 1, 1] as const
    }
  })
}

// ── GitHub URL Validation ──────────────────────────────────────────
const GITHUB_REPO_REGEX = /^https?:\/\/(www\.)?github\.com\/[a-zA-Z0-9](?:[a-zA-Z0-9._-]*[a-zA-Z0-9])?\/[a-zA-Z0-9](?:[a-zA-Z0-9._-]*[a-zA-Z0-9])?\/?$/

type ValidationState = {
  isValid: boolean
  message: string
  type: 'idle' | 'error' | 'success'
}

function validateGitHubUrl(value: string): ValidationState {
  if (!value.trim()) {
    return { isValid: false, message: '', type: 'idle' }
  }

  // Check if it's a valid URL at all
  try {
    new URL(value)
  } catch {
    return {
      isValid: false,
      message: 'Please enter a valid URL',
      type: 'error'
    }
  }

  // Check if it matches github.com
  if (!value.match(/^https?:\/\/(www\.)?github\.com\//i)) {
    return {
      isValid: false,
      message: 'URL must be a GitHub repository (github.com)',
      type: 'error'
    }
  }

  // Check the full owner/repo pattern
  if (!GITHUB_REPO_REGEX.test(value.trim())) {
    return {
      isValid: false,
      message: 'Use format: https://github.com/owner/repo',
      type: 'error'
    }
  }

  return {
    isValid: true,
    message: 'Valid GitHub repository',
    type: 'success'
  }
}

// ── Validation Results Display Component ──────────────────────────
function ValidationResultsCard({ 
  result,
  objectives,
  onHelpRequest
}: { 
  result: import('../types/validation').QuestValidationResult,
  objectives?: import('../data/learningPath').Objective[],
  onHelpRequest?: (objectiveId: string) => void
}) {
  const allPassed: string[] = []
  const allFailed: string[] = []
  result.objectiveResults?.forEach(objRes => {
    if (objRes.passedRules) allPassed.push(...objRes.passedRules)
    if (objRes.failedRules) allFailed.push(...objRes.failedRules)
  })
  const total = allPassed.length + allFailed.length
  const scorePercent = total > 0 ? Math.round((allPassed.length / total) * 100) : 0

  return (
    <div className="surface-3 rounded-xl p-4 border border-[var(--color-rule-2)] space-y-4">
      <div className="flex items-center justify-between border-b border-[var(--color-rule-2)] pb-3">
        <div>
          <div className="mono text-[9px] uppercase tracking-[0.15em] text-[var(--color-ink-3)]">Validation Status</div>
          <div className="flex items-center gap-1.5 mt-1">
            {result.overallVerdict === 'pass' ? (
              <>
                <CheckCircle2 size={14} className="text-emerald-400" />
                <span className="text-sm font-medium text-emerald-400">Passed</span>
              </>
            ) : result.overallVerdict === 'fail' ? (
              <>
                <AlertCircle size={14} className="text-red-400" />
                <span className="text-sm font-medium text-red-400">Failed</span>
              </>
            ) : (
              <>
                <HelpCircle size={14} className="text-amber-400" />
                <span className="text-sm font-medium text-amber-400">Needs Review / Pending</span>
              </>
            )}
          </div>
        </div>

        <div className="text-right">
          <div className="mono text-[9px] uppercase tracking-[0.15em] text-[var(--color-ink-3)]">Score</div>
          <div
            className="text-lg font-bold display mt-0.5"
            style={{
              color: result.overallVerdict === 'pass' ? '#10b981' : '#ef4444'
            }}
          >
            {scorePercent}%
          </div>
        </div>
      </div>

      {/* Rules & Evidence List */}
      <div className="space-y-4">
        <div className="mono text-[9px] uppercase tracking-[0.15em] text-[var(--color-ink-3)] mb-2">Evaluated Rules & Evidence</div>
        <div className="space-y-4">
          {(() => {
            const items: React.ReactNode[] = []

            result.objectiveResults?.forEach(objRes => {
              if (objRes.ruleResults) {
                const ruleEntries = Object.entries(objRes.ruleResults)
                if (ruleEntries.length > 0) {
                  const objective = objectives?.find(o => o.id === objRes.objectiveId)
                  const hasHint = !!(objective?.hint?.explanation || objective?.hint?.code || objective?.hint?.commonMistake)
                  const isObjFailed = objRes.verdict === 'fail'

                  items.push(
                    <div key={`obj-${objRes.objectiveId}`} className="space-y-2.5">
                      {objective && (
                        <div className="flex items-center justify-between px-1 mb-1">
                          <h4 className="text-[13px] font-medium text-[var(--color-ink)] flex items-center gap-2">
                            {isObjFailed ? (
                              <AlertCircle size={14} className="text-red-400 shrink-0" />
                            ) : (
                              <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                            )}
                            {objective.description}
                          </h4>
                          {isObjFailed && hasHint && onHelpRequest && (
                            <button
                              type="button"
                              onClick={() => onHelpRequest(objRes.objectiveId)}
                              className="inline-flex items-center gap-1 cursor-pointer"
                              style={{
                                padding: 'var(--space-3xs) var(--space-2xs)',
                                borderRadius: 'var(--radius-input)',
                                fontSize: 'var(--text-3xs)',
                                fontFamily: 'var(--font-mono)',
                                textTransform: 'uppercase',
                                letterSpacing: 'var(--track-kicker)',
                                fontWeight: 500,
                                color: 'var(--color-ink-3)',
                                border: 'var(--rule-hair) solid var(--color-rule)',
                                backgroundColor: 'transparent',
                                transition: 'all var(--dur-short) var(--ease-out)',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.color = 'var(--color-accent)';
                                e.currentTarget.style.borderColor = 'var(--color-accent-soft)';
                                e.currentTarget.style.backgroundColor = 'var(--color-accent-05)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.color = 'var(--color-ink-3)';
                                e.currentTarget.style.borderColor = 'var(--color-rule)';
                                e.currentTarget.style.backgroundColor = 'transparent';
                              }}
                            >
                              <HelpCircle size={10} />
                              <span>Need Help?</span>
                            </button>
                          )}
                        </div>
                      )}
                      
                      <div className="space-y-2">
                        {ruleEntries.map(([ruleId, passed]) => {
                          const ruleEvidence = objRes.evidence?.find(
                            ev => ev.kind === 'rule' && (ev as any).ruleId === ruleId
                          ) as any

                          return (
                            <div key={ruleId} className="p-3 bg-[var(--color-paper)] rounded-xl border border-[var(--color-rule-3)] space-y-2">
                              <div className="flex items-center gap-2">
                                {passed ? (
                                  <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                                ) : (
                                  <AlertCircle size={13} className="text-red-400 shrink-0" />
                                )}
                                <span className="font-mono text-xs text-[var(--color-ink-2)] font-semibold">{ruleId}</span>
                              </div>
                              {ruleEvidence && (
                                <div className="text-[10px] text-[var(--color-ink-3)] pl-5 space-y-1">
                                  {ruleEvidence.lineNumber && (
                                    <div>Line: {ruleEvidence.lineNumber}</div>
                                  )}
                                  {ruleEvidence.snippet && (
                                    <pre className="bg-[#050505] p-2 rounded border border-[var(--color-rule-4)] text-[10px] font-mono text-[var(--color-ink-3)] overflow-x-auto">
                                      {ruleEvidence.snippet}
                                    </pre>
                                  )}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                }
              }
            })

            if (items.length === 0) {
              return <div className="text-[11px] text-[var(--color-ink-3)] italic">No rule-based objectives configured to validate for this quest.</div>
            }
            return items
          })()}
        </div>
      </div>
    </div>
  )
}

export function QuestDetail({
  userProgress,
  selectedQuestId,
  setSelectedQuestId,
  questStarted,
  setQuestStarted,
  questSubmitted,
  questCompleted,
  isCompleting,
  activeSubmission,
  submitQuest,
  completeActiveQuest,
  setCurrentPage,
  updateProfile
}: QuestDetailProps) {
  const [mentorState, setMentorState] = useState<'idle' | 'typing' | 'active'>('idle')
  const [mentorAction, setMentorAction] = useState<'explain' | 'hint' | 'review' | null>(null)

  const reduced = useReducedMotion()

  const [displayedQuestId, setDisplayedQuestId] = useState(selectedQuestId)
  const [completingObjectiveIndex, setCompletingObjectiveIndex] = useState<number>(3)
  const [slideDirection, setSlideDirection] = useState<'left' | 'right' | null>(null)
  const [activeResource, setActiveResource] = useState<string | null>(null)
  const [helpModalObjectiveId, setHelpModalObjectiveId] = useState<string | null>(null)
  
  // Quick AI Mentor State (for Help Modal)
  const [quickMentorState, setQuickMentorState] = useState<'idle' | 'typing' | 'answered'>('idle')
  const [quickMentorInput, setQuickMentorInput] = useState('')
  const [quickMentorAnswer, setQuickMentorAnswer] = useState('')
  const [quickMentorError, setQuickMentorError] = useState<string | null>(null)

  // Reset quick mentor when modal closes or changes
  useEffect(() => {
    setQuickMentorState('idle')
    setQuickMentorInput('')
    setQuickMentorAnswer('')
    setQuickMentorError(null)
  }, [helpModalObjectiveId])

  const handleAskQuickMentor = async () => {
    if (!quickMentorInput.trim() || quickMentorState === 'typing') return;
    
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      setQuickMentorError("Missing Gemini API Key in .env.local");
      return;
    }

    const creditsUsed = userProgress.stats.mentorQuestionsUsed || 0;
    const creditsLimit = userProgress.stats.mentorWeeklyLimit || 15;
    if (creditsUsed >= creditsLimit) {
      setQuickMentorError("You have used all mentor credits for this week.");
      return;
    }

    const obj = currentQuest.objectives.find(o => o.id === helpModalObjectiveId);
    if (!obj) return;

    setQuickMentorState('typing');
    setQuickMentorError(null);

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      
      let contextStr = `You are an AI Mentor for the Atelier learning platform.
The user is asking a quick question about a specific objective in a quest.
Current Quest: ${currentQuest.title}
Objective: ${obj.description}
`;

      if (obj.hint?.explanation) {
        contextStr += `Provided Explanation/Hint: ${obj.hint.explanation}\n`;
      }

      // Check for failed rules on this objective
      const objRes = activeSubmission?.validationResult?.objectiveResults?.find(r => r.objectiveId === obj.id);
      if (objRes && objRes.failedRules && objRes.failedRules.length > 0) {
        contextStr += `Failed Validation Rules for this objective: ${objRes.failedRules.join(', ')}\n`;
      }

      contextStr += `
Keep your answer concise and direct. It will be displayed in a small modal. Answer the specific question directly. If they ask about a failed rule, explain what the rule means and give a brief example. Do not use more than 3-4 short paragraphs.`;

      const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
        systemInstruction: contextStr
      });

      const result = await model.generateContent(quickMentorInput);
      const responseText = result.response.text();

      setQuickMentorAnswer(responseText);
      setQuickMentorState('answered');

      // Deduct credit
      updateProfile({
        stats: {
          ...userProgress.stats,
          mentorQuestionsUsed: creditsUsed + 1,
          lastMentorQuestionDate: new Date().toISOString()
        }
      });
    } catch (err: any) {
      console.error("Mentor Error:", err);
      setQuickMentorError("Connection error: " + err.message);
      setQuickMentorState('idle');
    }
  }

  // ── Submission state ──
  const [submissionMethod, setSubmissionMethod] = useState<SubmissionMethod>('code')
  const [codeContent, setCodeContent] = useState('')
  const [selectedLanguage, setSelectedLanguage] = useState('HTML')
  const [urlInput, setUrlInput] = useState('')
  const [urlTouched, setUrlTouched] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // ── Inline validation (code editor preview, not submission) ──
  const [manualResult, setManualResult] = useState<import('../types/validation').QuestValidationResult | null>(null)
  const [isValidatingCode, setIsValidatingCode] = useState(false)
  const [isEditingAfterSubmit, setIsEditingAfterSubmit] = useState(false)

  // Hydrate the URL input from persisted submission on mount/quest change
  useEffect(() => {
    if (activeSubmission?.url) {
      setUrlInput(activeSubmission.url)
      setUrlTouched(true)
    } else {
      setUrlInput('')
      setUrlTouched(false)
    }
    // Restore submission method from persisted data
    if (activeSubmission?.submissionMethod) {
      setSubmissionMethod(activeSubmission.submissionMethod)
    }
    setIsEditingAfterSubmit(false)
  }, [selectedQuestId, activeSubmission?.url, activeSubmission?.submissionMethod])

  const validation = useMemo(() => validateGitHubUrl(urlInput), [urlInput])

  // Track and sync selectedQuestId changes synchronously during render
  const [prevSelectedQuestId, setPrevSelectedQuestId] = useState(selectedQuestId)
  if (selectedQuestId !== prevSelectedQuestId) {
    setPrevSelectedQuestId(selectedQuestId)
    if (!isCompleting) {
      setDisplayedQuestId(selectedQuestId)
      setMentorState('idle')
      setMentorAction(null)
    }
  }

  // Find currentQuest dynamically
  const currentQuest = useMemo(() => {
    return getQuestById(displayedQuestId) || learningPath[0].quests[0]
  }, [displayedQuestId])

  // Stagger objectives reveal during submission sequence
  useEffect(() => {
    if (isCompleting) {
      const total = currentQuest.objectives.length
      let current = 3
      const interval = setInterval(() => {
        if (current < total) {
          current++
          setCompletingObjectiveIndex(current)
        } else {
          clearInterval(interval)
        }
      }, 250)
      return () => clearInterval(interval)
    } else {
      setCompletingObjectiveIndex(3)
    }
  }, [isCompleting, currentQuest.objectives.length])

  // Default language based on quest ID
  useEffect(() => {
    if (selectedQuestId.startsWith('html')) {
      setSelectedLanguage('HTML')
    } else if (selectedQuestId.startsWith('css')) {
      setSelectedLanguage('CSS')
    } else if (selectedQuestId.startsWith('js')) {
      setSelectedLanguage('JavaScript')
    } else {
      setSelectedLanguage('HTML')
    }
    setCodeContent('')
    setManualResult(null)
  }, [selectedQuestId])

  // ── Inline code validation (preview only, not submission) ──
  const handleValidateCode = async () => {
    if (!codeContent.trim()) return
    setIsValidatingCode(true)

    await new Promise(resolve => setTimeout(resolve, 600))

    const fileExtension = selectedLanguage.toLowerCase() === 'html' ? 'html' :
                          selectedLanguage.toLowerCase() === 'css' ? 'css' :
                          selectedLanguage.toLowerCase() === 'javascript' ? 'js' : 'jsx';
    const filename = `index.${fileExtension}`;

    const context = {
      questId: currentQuest.id,
      category: selectedLanguage,
      submissionUrl: 'manual-submission',
      attemptNumber: 1,
      sourceContent: {
        [filename]: codeContent
      }
    }

    try {
      const res = await validationService.validateQuest(
        currentQuest.id,
        currentQuest.objectives as import('../types/validation').ValidatedObjective[],
        context
      )
      setManualResult(res)
    } catch (err) {
      console.error('Manual validation failed:', err)
    } finally {
      setIsValidatingCode(false)
    }
  }

  // ── Unified submission handler ──
  const handleSubmit = async () => {
    if ((questSubmitted && !isEditingAfterSubmit) || isSubmitting) return

    if (submissionMethod === 'code' && !codeContent.trim()) return
    if (submissionMethod === 'github' && !validation.isValid) return

    setIsSubmitting(true)
    try {
      await submitQuest({
        sourceCode: codeContent.trim() || undefined,
        sourceLanguage: selectedLanguage,
        githubUrl: urlInput.trim() || undefined,
      })
      setIsEditingAfterSubmit(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCompleteQuest = () => {
    if (!questSubmitted || questCompleted || isCompleting) return
    if (!activeSubmission?.validationResult || !validationService.canComplete(activeSubmission.validationResult)) {
      return
    }
    completeActiveQuest()
  }

  const activeSection = useMemo(() => {
    return learningPath.find(s => s.quests.some(q => q.id === currentQuest.id)) || learningPath[0]
  }, [currentQuest])

  const activeIndex = useMemo(() => {
    return activeSection.quests.findIndex(q => q.id === currentQuest.id)
  }, [activeSection, currentQuest])

  const chapterText = useMemo(() => {
    return `${activeSection.category} · Challenge ${activeIndex + 1} of ${activeSection.quests.length}`
  }, [activeSection, activeIndex])

  const allQuests = useMemo(() => {
    return learningPath.flatMap(s => s.quests)
  }, [])

  const globalIndex = useMemo(() => {
    return allQuests.findIndex(q => q.id === currentQuest.id)
  }, [allQuests, currentQuest])

  const triggerMentorAction = (action: 'explain' | 'hint' | 'review') => {
    setMentorAction(action)
    setMentorState('typing')

    // Simulate thinking delay
    const delay = reduced ? 100 : 1200
    setTimeout(() => {
      setMentorState('active')
    }, delay)
  }

  const getMentorContent = () => {
    if (mentorAction === 'explain') {
      return `To master ${currentQuest.title}, you need to understand how browser and helper tools interpret these properties. This quest emphasizes building semantic structures and clean document nodes.`
    }
    if (mentorAction === 'hint') {
      return `For ${currentQuest.title}, pay attention to the sequential outline requirements. Make sure you avoid shortcuts, and always associate controls with clear labels.`
    }
    if (mentorAction === 'review') {
      return `I've checked the state of your project. If you have completed the requirements, hit the Submit Project button. Make sure you test keyboard tabbing and screen reader visibility.`
    }
    return ""
  }

  const handlePrev = () => {
    if (globalIndex > 0) {
      setSlideDirection('left')
      setSelectedQuestId(allQuests[globalIndex - 1].id)
    }
  }

  const handleNext = () => {
    if (globalIndex < allQuests.length - 1) {
      setSlideDirection('right')
      setSelectedQuestId(allQuests[globalIndex + 1].id)
    }
  }

  // Dynamic resources appropriate to any quest in learningPath
  const dynamicResources = useMemo(() => {
    const resources = [
      { title: 'Lesson Notes', description: `Master the concepts of ${currentQuest.title} and core implementation rules.`, type: 'notes' },
      { title: 'Documentation', description: `W3C Living Standard specifications and official MDN documentation.`, type: 'docs' },
      { title: 'Examples', description: `Interactive code samples illustrating ${currentQuest.title} patterns.`, type: 'examples' },
    ]

    const hasMentorTips = currentQuest.objectives.some(obj => obj.hint?.commonMistake)
    if (hasMentorTips) {
      resources.push({ title: 'Mentor Tips', description: `Best practices, performance tips, and accessibility validation warnings.`, type: 'tips' })
    }

    return resources
  }, [currentQuest])

  const isQuestCompleted = userProgress.completedQuests.includes(currentQuest.id) ||
                            userProgress.completedBossQuests.includes(currentQuest.id)
  const isActiveQuest = currentQuest.id === userProgress.activeQuest

  // Determine completion status for each objective dynamically
  const objectiveCompletionStatus = useMemo(() => {
    return currentQuest.objectives.map((obj, idx) => {
      if (isQuestCompleted || questCompleted) return true

      if (isCompleting) {
        return idx < completingObjectiveIndex
      }

      // Check validation results (prefer active submission, fallback to local manual preview)
      const validationResult = activeSubmission?.validationResult || manualResult
      if (validationResult?.objectiveResults) {
        const objResult = validationResult.objectiveResults.find(r => r.objectiveId === obj.id)
        return objResult?.verdict === 'pass' || objResult?.verdict === 'needs-review'
      }

      return false
    })
  }, [currentQuest.objectives, isQuestCompleted, questCompleted, isCompleting, completingObjectiveIndex, activeSubmission?.validationResult, manualResult])

  // Determine if an objective explicitly failed validation
  const objectiveFailedStatus = useMemo(() => {
    return currentQuest.objectives.map((obj) => {
      const validationResult = activeSubmission?.validationResult || manualResult
      if (validationResult?.objectiveResults) {
        const objResult = validationResult.objectiveResults.find(r => r.objectiveId === obj.id)
        return objResult?.verdict === 'fail'
      }
      return false
    })
  }, [currentQuest.objectives, activeSubmission?.validationResult, manualResult])

  // Calculate actual completion percentage based on validated objectives
  const completionPct = useMemo(() => {
    if (isQuestCompleted || questCompleted) return 100
    if (isCompleting) {
      const total = currentQuest.objectives.length
      if (total === 0) return 0
      return Math.round((completingObjectiveIndex / total) * 100)
    }

    const total = currentQuest.objectives.length
    if (total === 0) return 0

    const completedCount = objectiveCompletionStatus.filter(Boolean).length
    return Math.round((completedCount / total) * 100)
  }, [isQuestCompleted, questCompleted, isCompleting, completingObjectiveIndex, currentQuest.objectives.length, objectiveCompletionStatus])

  // Determine if the quest has been fully mastered (all objectives passed)
  const questMastered = useMemo(() => {
    if (isQuestCompleted || questCompleted) return true

    const total = currentQuest.objectives.length
    if (total === 0) return false

    return objectiveCompletionStatus.every(Boolean)
  }, [isQuestCompleted, questCompleted, objectiveCompletionStatus, currentQuest.objectives.length])

  // Check if the current submission method has valid content for submission
  const canSubmit = submissionMethod === 'code'
    ? !!codeContent.trim()
    : validation.isValid

  return (
    <motion.div initial="hidden" animate="show" className="space-y-6">
      {/* Back button and breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setCurrentPage('Questline')}
          className="btn-icon size-9 rounded-lg border border-[var(--color-rule)] flex items-center justify-center text-[var(--color-ink-3)] hover:text-[var(--color-accent)] cursor-pointer"
        >
          <ArrowLeft size={14} />
        </button>
        <div className="flex min-w-0 items-center gap-2.5 text-xs text-[var(--color-ink-3)]">
          <button type="button" onClick={() => setCurrentPage('Dashboard')} className="hover:text-[var(--color-ink)] cursor-pointer">Overview</button>
          <span>/</span>
          <button type="button" onClick={() => setCurrentPage('Questline')} className="hover:text-[var(--color-ink)] cursor-pointer">{activeSection.category} Foundations</button>
          <span>/</span>
          <span className="truncate text-[var(--color-ink-2)]">{currentQuest.title}</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 xl:grid-cols-[1fr_340px] items-start">

        {/* Left Column (Main content) */}
        <div className="min-w-0 overflow-hidden">
          <AnimatePresence custom={slideDirection} mode="wait">
            <motion.div
              key={displayedQuestId}
              custom={slideDirection}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-6"
            >

          {/* HERO CARD */}
          <motion.div variants={lift} className="surface-2 gold-edge rounded-2xl p-6 sm:p-10 relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                <span className="kicker">{chapterText} · {currentQuest.difficulty}</span>
                {questMastered ? (
                  <span className="mono text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full uppercase tracking-wider font-semibold flex items-center gap-1.5 animate-pulse">
                    <Sparkles size={11} /> Quest Mastered
                  </span>
                ) : (
                  <span className="mono text-[10px] bg-[var(--color-paper)] text-[var(--color-ink-3)] border border-[var(--color-rule)] px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5 font-medium">
                    <ShieldCheck size={11} /> Mastery Pending
                  </span>
                )}
              </div>
              <h1 className="type-hero display leading-[1.04] text-[var(--color-ink)] mt-2">
                {currentQuest.title}
              </h1>
              <p className="mt-4 max-w-[56ch] text-[15px] leading-[1.7] text-[var(--color-ink-2)] font-light">
                {currentQuest.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-[var(--color-rule-2)] pt-6">
                <div>
                  <div className="mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-3)]">Reward</div>
                  <div className="gold-text mono text-base font-semibold mt-1">+{currentQuest.xpReward} XP</div>
                </div>
                <div className="w-px h-8 bg-[var(--color-rule-2)] hidden sm:block" />
                <div>
                  <div className="mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-3)]">Difficulty</div>
                  <div className="mono text-sm text-[var(--color-ink-2)] mt-1">{currentQuest.difficulty}</div>
                </div>
                <div className="w-px h-8 bg-[var(--color-rule-2)] hidden sm:block" />
                <div>
                  <div className="mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-3)]">Est. Time</div>
                  <div className="mono text-sm text-[var(--color-ink-2)] mt-1">{currentQuest.estimatedTime}</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* OBJECTIVES */}
          <motion.div variants={lift} className="surface-2 gold-edge rounded-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="kicker">Verify Mastery</span>
                <h3 className="type-xl display mt-1">Quest Objectives</h3>
              </div>
              <ShieldCheck size={20} className="text-[var(--color-accent)]" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {currentQuest.objectives.map((obj, idx) => {
                const isObjCompleted = objectiveCompletionStatus[idx]
                const isObjFailed = objectiveFailedStatus[idx]

                return (
                  <div
                    key={obj.id}
                    className={`surface-3 rounded-xl p-5 border flex items-start gap-3.5 transition-all duration-300 ${
                      isObjCompleted 
                        ? 'border-emerald-500/20 bg-emerald-500/05' 
                        : isObjFailed
                          ? 'border-red-500/20 bg-red-500/05'
                          : 'border-[var(--color-rule)]'
                    }`}
                  >
                    <div className="grid place-items-center mt-0.5 size-4 relative shrink-0">
                      <AnimatePresence mode="wait">
                        {isObjCompleted ? (
                          <motion.div
                            key="checked"
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                          >
                            <CheckCircle2 size={16} className="text-[var(--color-accent)]" />
                          </motion.div>
                        ) : isObjFailed ? (
                          <motion.div
                            key="failed"
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                          >
                            <AlertCircle size={16} className="text-red-400" />
                          </motion.div>
                        ) : (
                          <motion.div
                            key="unchecked"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="size-4 rounded-full border border-[var(--color-rule)]"
                          />
                        )}
                      </AnimatePresence>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-[var(--color-ink)]">{obj.description}</div>
                      <div className={`mt-1 mono text-[9px] uppercase tracking-[0.1em] font-semibold ${
                        isObjCompleted ? 'text-emerald-400' : isObjFailed ? 'text-red-400' : 'text-[var(--color-ink-3)]'
                      }`}>
                        {isObjCompleted ? '✓ Verified' : isObjFailed ? '❌ Failed' : '○ Pending'}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </motion.div>

          {/* RESOURCES */}
          <motion.div variants={lift} className="surface-2 gold-edge rounded-2xl p-6 sm:p-8">
            <div className="mb-6">
              <span className="kicker">Reference Guide</span>
              <h3 className="type-xl display mt-1">Curated Resources</h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {dynamicResources.map((res) => {
                let Icon = BookOpen
                if (res.type === 'docs') Icon = FileText
                if (res.type === 'examples') Icon = Code
                if (res.type === 'tips') Icon = Sparkles

                const isActive = activeResource === res.type

                return (
                  <a
                    href="#"
                    key={res.title}
                    onClick={(e) => {
                      e.preventDefault()
                      if (res.type !== 'docs') {
                        setActiveResource(isActive ? null : res.type)
                      }
                    }}
                    className={`row-hover flex items-start gap-4 rounded-xl surface-3 p-5 border transition-all duration-300 group relative ${isActive ? 'border-[var(--color-accent)] ring-1 ring-[var(--color-accent)]' : 'border-[var(--color-rule)]'}`}
                  >
                    <div className={`grid size-10 place-items-center rounded-lg shrink-0 mt-0.5 transition-colors duration-300 ${isActive ? 'bg-[var(--color-accent)] text-[var(--color-paper)]' : 'gold-fill'}`}>
                      <Icon size={16} strokeWidth={1.6} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className={`text-sm font-medium transition-colors duration-300 ${isActive ? 'text-[var(--color-accent)]' : 'text-[var(--color-ink)] group-hover:text-[var(--color-accent)]'}`}>{res.title}</h4>
                        {res.type !== 'docs' && (
                          <ChevronRight size={13} className={`transition-transform duration-300 ${isActive ? 'rotate-90 text-[var(--color-accent)]' : 'text-[var(--color-ink-3)] group-hover:translate-x-0.5'}`} />
                        )}
                        {res.type === 'docs' && (
                          <ExternalLink size={13} className="text-[var(--color-ink-3)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
                        )}
                      </div>
                      <p className={`mt-1 text-xs leading-relaxed transition-colors duration-300 ${isActive ? 'text-[var(--color-ink-2)]' : 'text-[var(--color-ink-3)]'}`}>{res.description}</p>
                    </div>
                  </a>
                )
              })}
            </div>

            <AnimatePresence mode="wait">
              {activeResource && activeResource !== 'docs' && (
                <motion.div
                  key={activeResource}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden mt-6"
                >
                  <div className="p-6 sm:p-8 rounded-xl surface-3 border border-[var(--color-accent-soft)] space-y-8 bg-gradient-to-b from-[var(--color-accent-04)] to-transparent relative">
                    <div className="flex items-center gap-3 border-b border-[var(--color-rule-2)] pb-4">
                      {activeResource === 'notes' && <BookOpen className="text-[var(--color-accent)]" size={20} />}
                      {activeResource === 'examples' && <Code className="text-[var(--color-accent)]" size={20} />}
                      {activeResource === 'tips' && <Sparkles className="text-[var(--color-accent)]" size={20} />}
                      <h4 className="type-lg display text-[var(--color-ink)]">
                        {activeResource === 'notes' && 'Lesson Notes'}
                        {activeResource === 'examples' && 'Code Examples'}
                        {activeResource === 'tips' && 'Mentor Tips'}
                      </h4>
                    </div>
                    
                    <div className="space-y-8">
                      {currentQuest.objectives.map((obj, idx) => {
                        const title = obj.description || `Objective ${idx + 1}`
                        
                        if (activeResource === 'notes' && obj.hint?.explanation) {
                          return (
                            <div key={obj.id} className="space-y-2">
                              <h5 className="font-semibold text-[15px] text-[var(--color-ink)] flex items-start gap-2.5">
                                <div className="size-1.5 rounded-full bg-[var(--color-accent)] mt-1.5 shrink-0" />
                                <span>{title}</span>
                              </h5>
                              <p className="text-[14px] text-[var(--color-ink-2)] leading-relaxed pl-4 border-l border-[var(--color-rule-2)] ml-[3px]">
                                {obj.hint.explanation}
                              </p>
                            </div>
                          )
                        }
                        
                        if (activeResource === 'examples' && obj.hint?.code) {
                          return (
                            <div key={obj.id} className="space-y-3">
                              <h5 className="font-semibold text-[15px] text-[var(--color-ink)] flex items-start gap-2.5">
                                <div className="size-1.5 rounded-full bg-[var(--color-accent)] mt-1.5 shrink-0" />
                                <span>{title}</span>
                              </h5>
                              <div className="pl-4 ml-[3px]">
                                <pre className="bg-[#050505] p-5 rounded-xl border border-[var(--color-rule-4)] text-[13px] font-mono text-[var(--color-ink-3)] overflow-x-auto selection:bg-[var(--color-accent-04)] selection:text-[var(--color-ink)] shadow-inner">
                                  <code>{obj.hint.code}</code>
                                </pre>
                              </div>
                            </div>
                          )
                        }
                        
                        if (activeResource === 'tips' && obj.hint?.commonMistake) {
                          return (
                            <div key={obj.id} className="space-y-2">
                              <h5 className="font-semibold text-[15px] text-amber-400 flex items-start gap-2.5">
                                <AlertCircle size={14} strokeWidth={2.5} className="mt-0.5 shrink-0" />
                                <span>{title}</span>
                              </h5>
                              <p className="text-[14px] text-[var(--color-ink-2)] leading-relaxed pl-6">
                                {obj.hint.commonMistake}
                              </p>
                            </div>
                          )
                        }
                        
                        return null
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* ── UNIFIED SUBMISSION SECTION ── */}
          {isActiveQuest && (
            <motion.div variants={lift} className="surface-2 gold-edge rounded-2xl p-6 sm:p-8 border border-[var(--color-accent-soft)] relative overflow-hidden">
              <div className="absolute inset-0 bg-radial-gradient from-[var(--color-accent-04)] to-transparent pointer-events-none" />

              <div className="relative z-10">
                {/* Header */}
                <div className="flex items-center gap-3 mb-1">
                  <div className="grid size-9 place-items-center rounded-lg gold-fill shrink-0">
                    <Send size={16} strokeWidth={1.6} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="kicker">Submit Your Work</span>
                      {questCompleted && (
                        <span className="mono text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
                          Completed
                        </span>
                      )}
                      {questSubmitted && !questCompleted && (
                        <span className="mono text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                          <Loader2 size={9} className="animate-spin" />
                          Pending Review
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--color-ink-3)] mt-0.5">
                      Choose a submission method and validate your solution
                    </p>
                  </div>
                </div>

                {/* ── STATE: Not submitted yet ── */}
                {(!questSubmitted || isEditingAfterSubmit) && (
                  <div className="mt-6 space-y-6">

                    {/* Submission Method Selector Tabs */}
                    <div>
                      <div className="mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-3)] mb-3">
                        Submission Method
                      </div>
                      <div className="grid grid-cols-2 gap-2 p-1 bg-[var(--color-paper)] rounded-xl border border-[var(--color-rule)]">
                        <button
                          type="button"
                          onClick={() => setSubmissionMethod('code')}
                          className={`
                            flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-medium
                            transition-all duration-200 cursor-pointer
                            ${submissionMethod === 'code'
                              ? 'bg-[var(--color-accent-04)] border border-[var(--color-accent-soft)] text-[var(--color-accent)] shadow-sm'
                              : 'text-[var(--color-ink-3)] hover:text-[var(--color-ink-2)] border border-transparent'
                            }
                          `}
                        >
                          <Code size={14} />
                          Code Editor
                        </button>
                        <button
                          type="button"
                          onClick={() => setSubmissionMethod('github')}
                          className={`
                            flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-medium
                            transition-all duration-200 cursor-pointer
                            ${submissionMethod === 'github'
                              ? 'bg-[var(--color-accent-04)] border border-[var(--color-accent-soft)] text-[var(--color-accent)] shadow-sm'
                              : 'text-[var(--color-ink-3)] hover:text-[var(--color-ink-2)] border border-transparent'
                            }
                          `}
                        >
                          <GitBranch size={14} />
                          GitHub Repository
                        </button>
                      </div>
                    </div>

                    {/* ── Code Editor Panel ── */}
                    <AnimatePresence mode="wait">
                      {submissionMethod === 'code' && (
                        <motion.div
                          key="code-panel"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-4"
                        >
                          {/* Language Selector and Validate Button */}
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                            <div className="flex flex-col gap-1.5 flex-1 max-w-[200px]">
                              <label htmlFor="language-select" className="mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-3)]">
                                Language
                              </label>
                              <select
                                id="language-select"
                                value={selectedLanguage}
                                onChange={(e) => setSelectedLanguage(e.target.value)}
                                className="h-10 px-3 bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-xl text-xs text-[var(--color-ink)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)] cursor-pointer"
                              >
                                <option value="HTML">HTML</option>
                                <option value="CSS">CSS</option>
                                <option value="JavaScript">JavaScript</option>
                                <option value="React">React (future-ready)</option>
                              </select>
                            </div>

                            <div className="flex items-end justify-end pt-5 sm:pt-0">
                              <button
                                type="button"
                                onClick={handleValidateCode}
                                disabled={isValidatingCode || !codeContent.trim()}
                                className="btn btn-ghost h-10 px-5 text-xs font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 border border-[var(--color-rule)] hover:border-[var(--color-accent-soft)]"
                              >
                                {isValidatingCode ? (
                                  <>
                                    <Loader2 size={13} className="animate-spin" />
                                    Validating...
                                  </>
                                ) : (
                                  <>
                                    <Play size={13} />
                                    Preview Validation
                                  </>
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Textarea Code Editor */}
                          <div className="space-y-2">
                            <label htmlFor="code-textarea" className="mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-3)] block">
                              Source Code
                            </label>
                            <CodeEditor
                              value={codeContent}
                              onChange={setCodeContent}
                              language={(selectedLanguage.toLowerCase() === 'react' ? 'javascript' : selectedLanguage.toLowerCase()) as any}
                              placeholder={`Paste your ${selectedLanguage} code here...`}
                            />
                          </div>

                          {/* Optional GitHub URL as additional evidence */}
                          <div className="space-y-2">
                            <label htmlFor="github-url-optional" className="mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-3)] flex items-center gap-1.5">
                              GitHub URL <span className="text-[var(--color-ink-3)]/50 normal-case tracking-normal">(optional — stored as evidence)</span>
                            </label>
                            <div className="relative">
                              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-ink-3)]/40 pointer-events-none">
                                <GitBranch size={13} />
                              </div>
                              <input
                                id="github-url-optional"
                                type="url"
                                value={urlInput}
                                onChange={(e) => setUrlInput(e.target.value)}
                                placeholder="https://github.com/username/repository"
                                className="w-full h-9 pl-9 pr-4 rounded-lg text-xs bg-[var(--color-paper)] border border-[var(--color-rule)] text-[var(--color-ink-2)] placeholder:text-[var(--color-ink-3)]/30 focus:outline-none focus:border-[var(--color-accent-soft)]"
                              />
                            </div>
                          </div>

                          {/* Preview Validation Results */}
                          {manualResult && <ValidationResultsCard result={manualResult} objectives={currentQuest.objectives} onHelpRequest={setHelpModalObjectiveId} />}
                        </motion.div>
                      )}

                      {/* ── GitHub Panel ── */}
                      {submissionMethod === 'github' && (
                        <motion.div
                          key="github-panel"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-4"
                        >
                          <div>
                            <label htmlFor="github-url-input" className="mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-3)] mb-2 block">
                              GitHub Repository URL
                            </label>
                            <div className="relative">
                              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-ink-3)] pointer-events-none">
                                <GitBranch size={15} />
                              </div>
                              <input
                                ref={inputRef}
                                id="github-url-input"
                                type="url"
                                value={urlInput}
                                onChange={(e) => {
                                  setUrlInput(e.target.value)
                                  if (!urlTouched) setUrlTouched(true)
                                }}
                                onBlur={() => setUrlTouched(true)}
                                placeholder="https://github.com/username/repository"
                                className={`
                                  w-full h-11 pl-10 pr-4 rounded-xl text-sm
                                  bg-[var(--color-paper)] border transition-all duration-200
                                  text-[var(--color-ink)] placeholder:text-[var(--color-ink-3)]/40
                                  focus:outline-none focus:ring-2 focus:ring-offset-0
                                  ${urlTouched && validation.type === 'error'
                                    ? 'border-red-500/50 focus:ring-red-500/20 focus:border-red-500/60'
                                    : urlTouched && validation.type === 'success'
                                      ? 'border-emerald-500/40 focus:ring-emerald-500/20 focus:border-emerald-500/50'
                                      : 'border-[var(--color-rule)] focus:ring-[var(--color-accent)]/20 focus:border-[var(--color-accent-soft)]'
                                  }
                                `}
                              />
                              {/* Validation icon inside input */}
                              {urlTouched && urlInput.trim() && (
                                <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                                  <AnimatePresence mode="wait">
                                    {validation.type === 'success' ? (
                                      <motion.div
                                        key="valid"
                                        initial={{ scale: 0, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0, opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                      >
                                        <CheckCircle2 size={15} className="text-emerald-400" />
                                      </motion.div>
                                    ) : (
                                      <motion.div
                                        key="invalid"
                                        initial={{ scale: 0, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0, opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                      >
                                        <AlertCircle size={15} className="text-red-400" />
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              )}
                            </div>

                            {/* Inline validation message */}
                            <AnimatePresence mode="wait">
                              {urlTouched && validation.message && (
                                <motion.p
                                  key={validation.message}
                                  initial={{ opacity: 0, y: -4, height: 0 }}
                                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                                  exit={{ opacity: 0, y: -4, height: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className={`mt-2 text-[11px] flex items-center gap-1.5 ${
                                    validation.type === 'error' ? 'text-red-400' : 'text-emerald-400'
                                  }`}
                                >
                                  {validation.type === 'error'
                                    ? <AlertCircle size={11} />
                                    : <CheckCircle2 size={11} />
                                  }
                                  {validation.message}
                                </motion.p>
                              )}
                            </AnimatePresence>
                          </div>

                          <div className="surface-3 rounded-xl p-4 border border-[var(--color-rule-2)]">
                            <div className="flex items-start gap-3">
                              <HelpCircle size={14} className="text-[var(--color-ink-3)] shrink-0 mt-0.5" />
                              <p className="text-[11px] text-[var(--color-ink-3)] leading-relaxed">
                                Atelier will extract source files from your repository and run validation against your quest objectives. Make sure your code is committed and pushed.
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Submit button + reward */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2 border-t border-[var(--color-rule-2)]">
                      <div>
                        <div className="mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-3)]">Submission Reward</div>
                        <div className="gold-text mono text-lg font-bold mt-0.5">+{currentQuest.xpReward} XP</div>
                      </div>
                      <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={!canSubmit || isSubmitting}
                        className="btn btn-primary h-11 px-6 font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 size={14} className="animate-spin" />
                            Validating...
                          </>
                        ) : (
                          <>
                            <Send size={14} />
                            Validate Solution
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* ── STATE: Submitted — show result + complete button ── */}
                {questSubmitted && !questCompleted && !isEditingAfterSubmit && (
                  <div className="mt-6 space-y-5">
                    {/* Submitted info display */}
                    <div className="surface-3 rounded-xl p-4 border border-amber-500/15">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="grid size-8 place-items-center rounded-lg bg-amber-500/10 shrink-0 mt-0.5">
                            {activeSubmission?.submissionMethod === 'code'
                              ? <Code size={14} className="text-amber-400" />
                              : <GitBranch size={14} className="text-amber-400" />
                            }
                          </div>
                          <div className="min-w-0">
                            <div className="mono text-[9px] uppercase tracking-[0.15em] text-[var(--color-ink-3)] mb-1">
                              {activeSubmission?.submissionMethod === 'code' ? 'Code Submission' : 'GitHub Repository'}
                            </div>
                            {activeSubmission?.url && (
                              <a
                                href={activeSubmission.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-[var(--color-accent)] hover:text-[var(--color-accent-2)] transition-colors flex items-center gap-1.5 truncate"
                              >
                                <span className="truncate">{activeSubmission.url}</span>
                                <ExternalLink size={11} className="shrink-0" />
                              </a>
                            )}
                            {activeSubmission?.submissionMethod === 'code' && !activeSubmission?.url && (
                              <span className="text-sm text-[var(--color-ink-2)]">Direct code submission</span>
                            )}
                            {activeSubmission?.submittedAt && (
                              <div className="mono text-[9px] text-[var(--color-ink-3)] mt-1.5">
                                Submitted {new Date(activeSubmission.submittedAt).toLocaleDateString('en-US', {
                                  month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Validation Results display */}
                    {activeSubmission?.validationResult && (
                      <ValidationResultsCard result={activeSubmission.validationResult} objectives={currentQuest.objectives} onHelpRequest={setHelpModalObjectiveId} />
                    )}

                    {/* Mastery status & Edit Solution action */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2 border-t border-[var(--color-rule-2)]">
                      <div>
                        <div className="mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-3)]">Submission Reward</div>
                        <div className="gold-text mono text-lg font-bold mt-0.5">+{currentQuest.xpReward} XP</div>
                        <div className="text-[10px] text-[var(--color-ink-3)] mt-0.5 flex items-center gap-1">
                          <Lock size={10} /> Unlock: Next challenge
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            if (activeSubmission?.sourceCode) {
                              setCodeContent(activeSubmission.sourceCode)
                            }
                            if (activeSubmission?.sourceLanguage) {
                              setSelectedLanguage(activeSubmission.sourceLanguage)
                            }
                            if (activeSubmission?.url) {
                              setUrlInput(activeSubmission.url)
                              setUrlTouched(true)
                            }
                            setIsEditingAfterSubmit(true)
                          }}
                          className="btn btn-ghost h-12 px-5 text-xs font-semibold cursor-pointer border border-[var(--color-rule)] hover:border-[var(--color-accent-soft)] flex items-center gap-2"
                        >
                          Edit Solution
                        </button>
                        <button
                          type="button"
                          onClick={handleCompleteQuest}
                          disabled={isCompleting || !questMastered}
                          className="btn btn-primary h-12 px-6 font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                          {isCompleting ? (
                            <>
                              <Loader2 size={15} className="animate-spin" />
                              Verifying...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={15} />
                              Complete Quest
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── STATE: Completed ── */}
                {questCompleted && (
                  <div className="mt-6 space-y-4">
                    {/* Success banner */}
                    <div className="surface-3 rounded-xl p-4 border border-emerald-500/20 bg-emerald-500/5">
                      <div className="flex items-start gap-3">
                        <div className="grid size-8 place-items-center rounded-lg bg-emerald-500/15 shrink-0 mt-0.5">
                          <CheckCircle2 size={14} className="text-emerald-400" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-emerald-300">Quest Completed</div>
                          <p className="text-[11px] text-[var(--color-ink-3)] mt-0.5 leading-relaxed">
                            You earned <span className="gold-text font-semibold">+{currentQuest.xpReward} XP</span>. Your next challenge is now available.
                          </p>
                          {activeSubmission?.url && (
                            <a
                              href={activeSubmission.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 text-[11px] text-[var(--color-accent)] hover:text-[var(--color-accent-2)] transition-colors flex items-center gap-1 inline-flex"
                            >
                              <GitBranch size={10} />
                              <span className="truncate max-w-[280px]">{activeSubmission.url}</span>
                              <ExternalLink size={9} className="shrink-0" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>

        {/* Right Column (Sidebar) */}
        <div className="space-y-6">

          {/* PROGRESS CARD */}
          <div className="surface-2 gold-edge rounded-2xl p-6 flex flex-col gap-6">
            <div>
              <span className="kicker">Quest Progression</span>
              <div className="flex justify-between items-baseline mt-1.5">
                <span className="mono text-xs text-[var(--color-ink-2)]">{chapterText}</span>
                <span className="mono text-[10px] text-[var(--color-ink-3)]">
                  {completionPct}% Complete
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-[var(--color-rule)]/40 pt-2">
                <span className="text-[9px] mono text-[var(--color-ink-3)] uppercase tracking-[0.1em]">Mastery</span>
                {questMastered ? (
                  <span className="text-[10px] font-semibold text-emerald-400 flex items-center gap-1.5">
                    <Sparkles size={11} className="animate-pulse" /> Mastered
                  </span>
                ) : (
                  <span className="text-[10px] text-[var(--color-ink-3)] flex items-center gap-1.5 font-medium">
                    <ShieldCheck size={11} /> Pending
                  </span>
                )}
              </div>
            </div>

            <div className="flex justify-center py-2">
              <ProgressRing pct={completionPct} />
            </div>

            {/* Pagination Controls */}
            <div className="grid grid-cols-3 gap-2 border-t border-[var(--color-rule)] pt-5">
              <button
                type="button"
                onClick={handlePrev}
                disabled={globalIndex === 0}
                className="flex flex-col items-center justify-center py-2 px-1 rounded-lg surface-3 border border-[var(--color-rule)] text-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[var(--color-paper-4)] transition-all cursor-pointer"
              >
                <ArrowLeft size={13} className="text-[var(--color-ink-2)]" />
                <span className="mono text-[8px] uppercase tracking-[0.1em] text-[var(--color-ink-3)] mt-1.5">Prev Quest</span>
              </button>

              <div className="flex flex-col items-center justify-center py-2 px-1 rounded-lg surface-3 border border-[var(--color-accent-soft)] bg-[var(--color-accent-04)] text-center">
                <div className={`size-2 rounded-full ${isActiveQuest ? 'bg-[var(--color-accent-3)]' : isQuestCompleted ? 'bg-[var(--color-success)]' : 'bg-[var(--color-rule)]'}`} />
                <span className="mono text-[8px] uppercase tracking-[0.1em] text-[var(--color-accent)] mt-2">
                  {isActiveQuest ? 'Active' : isQuestCompleted ? 'Done' : 'Locked'}
                </span>
              </div>

              <button
                type="button"
                onClick={handleNext}
                disabled={globalIndex === allQuests.length - 1}
                className="flex flex-col items-center justify-center py-2 px-1 rounded-lg surface-3 border border-[var(--color-rule)] text-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[var(--color-paper-4)] transition-all cursor-pointer"
              >
                <ArrowRight size={13} className="text-[var(--color-ink-2)]" />
                <span className="mono text-[8px] uppercase tracking-[0.1em] text-[var(--color-ink-3)] mt-1.5">Next Quest</span>
              </button>
            </div>
          </div>

          {/* AI MENTOR PANEL */}
          <div className="surface-2 gold-edge rounded-2xl p-6 flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <div className="grid size-9 place-items-center rounded-lg gold-fill">
                <MessageSquareText size={16} strokeWidth={1.6} />
              </div>
              <div>
                <h4 className="display text-sm font-medium text-[var(--color-ink)]">AI Mentor</h4>
                <div className="mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-accent-2)] mt-0.5">INTELLIGENT GUIDE</div>
              </div>
            </div>

            <div className="surface-3 rounded-xl p-4 border border-[var(--color-rule)] min-h-[160px] flex flex-col relative overflow-hidden">
              <AnimatePresence mode="wait">
                {mentorState === 'idle' && (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col items-center justify-center text-center p-4"
                  >
                    <HelpCircle size={32} className="text-[var(--color-rule)] stroke-[1.2] mb-3" />
                    <p className="text-xs text-[var(--color-ink-3)] leading-relaxed">
                      Need help? Ask for explanations, hint pointers, or code reviews relating to this quest's objectives.
                    </p>
                  </motion.div>
                )}

                {mentorState === 'typing' && (
                  <motion.div
                    key="typing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col items-center justify-center"
                  >
                    <div className="flex gap-1.5 items-center">
                      <span className="size-1.5 rounded-full bg-[var(--color-accent)] animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="size-1.5 rounded-full bg-[var(--color-accent)] animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="size-1.5 rounded-full bg-[var(--color-accent)] animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-3)] mt-3">Analyzing Quest Context...</span>
                  </motion.div>
                )}

                {mentorState === 'active' && (
                  <motion.div
                    key="active"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col justify-between"
                  >
                    <p className="text-xs text-[var(--color-ink-2)] leading-relaxed italic pr-1">
                      "{getMentorContent()}"
                    </p>
                    <div className="border-t border-[var(--color-rule-2)] pt-3 mt-3 flex items-center justify-between">
                      <span className="mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-accent)] font-medium">Verified Guide</span>
                      <button
                        type="button"
                        onClick={() => {
                          setMentorState('idle')
                          setMentorAction(null)
                        }}
                        className="text-[10px] mono text-[var(--color-ink-3)] hover:text-[var(--color-ink)] cursor-pointer"
                      >
                        Reset Guide
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => triggerMentorAction('explain')}
                disabled={mentorState === 'typing'}
                className="btn btn-ghost h-10 w-full rounded-xl text-xs flex justify-between px-4 hover:border-[var(--color-accent-soft)] hover:bg-[var(--color-accent-04)] cursor-pointer disabled:opacity-40"
              >
                <span>Explain Concept</span>
                <ChevronRight size={12} className="text-[var(--color-ink-3)]" />
              </button>

              <button
                type="button"
                onClick={() => triggerMentorAction('hint')}
                disabled={mentorState === 'typing'}
                className="btn btn-ghost h-10 w-full rounded-xl text-xs flex justify-between px-4 hover:border-[var(--color-accent-soft)] hover:bg-[var(--color-accent-04)] cursor-pointer disabled:opacity-40"
              >
                <span>Give Hint</span>
                <ChevronRight size={12} className="text-[var(--color-ink-3)]" />
              </button>

              <button
                type="button"
                onClick={() => triggerMentorAction('review')}
                disabled={mentorState === 'typing'}
                className="btn btn-ghost h-10 w-full rounded-xl text-xs flex justify-between px-4 hover:border-[var(--color-accent-soft)] hover:bg-[var(--color-accent-04)] cursor-pointer disabled:opacity-40"
              >
                <span>Review Code</span>
                <ChevronRight size={12} className="text-[var(--color-ink-3)]" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* HELP MODAL OVERLAY */}
      <AnimatePresence>
        {helpModalObjectiveId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setHelpModalObjectiveId(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto surface-1 border border-[var(--color-rule)] rounded-2xl shadow-2xl"
            >
              {(() => {
                const obj = currentQuest.objectives.find(o => o.id === helpModalObjectiveId)
                if (!obj) return null
                const title = obj.description || 'Objective Help'

                return (
                  <div className="p-6 sm:p-8 space-y-8">
                    <div className="flex items-start justify-between gap-4 border-b border-[var(--color-rule-2)] pb-4">
                      <div>
                        <span className="kicker text-[var(--color-accent)]">Need Help?</span>
                        <h2 className="text-xl font-display font-medium text-[var(--color-ink)] mt-1">{title}</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setHelpModalObjectiveId(null)}
                        className="p-2 text-[var(--color-ink-3)] hover:text-[var(--color-ink)] hover:bg-[var(--color-rule-2)] rounded-lg transition-colors cursor-pointer"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                      </button>
                    </div>

                    <div className="space-y-6">
                      {obj.hint?.explanation && (
                        <div className="space-y-2">
                          <h4 className="text-sm font-semibold text-[var(--color-ink)] flex items-center gap-2">
                            <BookOpen size={14} className="text-[var(--color-accent)]" />
                            Explanation
                          </h4>
                          <p className="text-[14px] text-[var(--color-ink-2)] leading-relaxed bg-[var(--color-paper)] p-4 rounded-xl border border-[var(--color-rule-2)]">
                            {obj.hint.explanation}
                          </p>
                        </div>
                      )}

                      {obj.hint?.code && (
                        <div className="space-y-2">
                          <h4 className="text-sm font-semibold text-[var(--color-ink)] flex items-center gap-2">
                            <Code size={14} className="text-[var(--color-accent)]" />
                            Example Code
                          </h4>
                          <pre className="bg-[#050505] p-5 rounded-xl border border-[var(--color-rule-4)] text-[13px] font-mono text-[var(--color-ink-3)] overflow-x-auto shadow-inner">
                            <code>{obj.hint.code}</code>
                          </pre>
                        </div>
                      )}

                      {obj.hint?.commonMistake && (
                        <div className="space-y-2">
                          <h4 className="text-sm font-semibold text-amber-400 flex items-center gap-2">
                            <AlertCircle size={14} strokeWidth={2.5} />
                            Common Mistake
                          </h4>
                          <p className="text-[14px] text-[var(--color-ink-2)] leading-relaxed bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl">
                            {obj.hint.commonMistake}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* AI MENTOR SECTION */}
                    <div className="pt-6 border-t border-[var(--color-rule-2)] mt-8">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-sm font-semibold text-[var(--color-ink)] flex items-center gap-2">
                          <div className="grid size-6 place-items-center rounded-md gold-fill">
                            <MessageSquareText size={12} strokeWidth={1.6} />
                          </div>
                          Ask AI Mentor
                        </h4>
                        <span className="mono text-[10px] uppercase tracking-[0.1em] px-2.5 py-1 rounded-md font-bold bg-[var(--color-accent-10)] text-[var(--color-accent)]">
                          Mentor Credits: {Math.max(0, (userProgress.stats.mentorWeeklyLimit || 15) - (userProgress.stats.mentorQuestionsUsed || 0))} / {userProgress.stats.mentorWeeklyLimit || 15} Remaining
                        </span>
                      </div>

                      {quickMentorError && (
                        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs">
                          {quickMentorError}
                        </div>
                      )}

                      {quickMentorState === 'answered' ? (
                        <div className="space-y-4">
                          <div className="bg-[var(--color-paper-2)] p-4 rounded-xl border border-[var(--color-rule)]">
                            <div className="mono text-[10px] text-[var(--color-ink-3)] mb-2 uppercase">Your Question:</div>
                            <div className="text-sm text-[var(--color-ink)]">{quickMentorInput}</div>
                          </div>
                          <div className="bg-[var(--color-accent-05)] p-4 rounded-xl border border-[var(--color-accent-20)]">
                            <div className="mono text-[10px] text-[var(--color-accent)] mb-2 uppercase">Mentor Response:</div>
                            <div className="text-sm text-[var(--color-ink-2)] whitespace-pre-wrap">{quickMentorAnswer}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setQuickMentorState('idle');
                              setQuickMentorInput('');
                              setQuickMentorAnswer('');
                            }}
                            className="btn btn-ghost w-full justify-center h-10 text-xs mt-2"
                          >
                            Ask another question
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <textarea
                            value={quickMentorInput}
                            onChange={(e) => setQuickMentorInput(e.target.value)}
                            disabled={quickMentorState === 'typing'}
                            placeholder="Still stuck? Ask the mentor a specific question about this objective..."
                            className="w-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] focus:border-[var(--color-accent-soft)] focus:ring-1 focus:ring-[var(--color-accent-soft)] rounded-xl p-4 text-sm text-[var(--color-ink)] min-h-[100px] resize-none transition-colors"
                          />
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={handleAskQuickMentor}
                              disabled={!quickMentorInput.trim() || quickMentorState === 'typing'}
                              className="btn btn-primary h-10 px-6 text-xs flex items-center gap-2"
                            >
                              {quickMentorState === 'typing' ? (
                                <>
                                  <span className="size-1.5 rounded-full bg-white animate-bounce" style={{ animationDelay: '0ms' }} />
                                  <span className="size-1.5 rounded-full bg-white animate-bounce" style={{ animationDelay: '150ms' }} />
                                  <span className="size-1.5 rounded-full bg-white animate-bounce" style={{ animationDelay: '300ms' }} />
                                  <span>Analyzing...</span>
                                </>
                              ) : (
                                <>
                                  <span>Ask Mentor</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
export default QuestDetail
