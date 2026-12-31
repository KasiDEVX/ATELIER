import { QuestGuide, QuestReward, focusPractice } from '../components/QuestGuide'
import { useEffect, useRef, useState } from 'react'
import { askMentor, MentorRequestError } from '../lib/mentorClient'
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, ExternalLink, Lightbulb, X } from 'lucide-react'
import { CodeEditor } from '../components/CodeEditor'
import { getQuestById, learningPath } from '../data/learningPath'
import type { UserProgress, QuestSubmission } from '../data/userProgress'
import { useQuestDraft } from '../hooks/useQuestDraft'
import { validationService } from '../services/validationService'
import { safeGitHubRepoUrl } from '../lib/submissionSecurity'
import './QuestDetail.css'
interface QuestDetailProps {
  userProgress: UserProgress
  selectedQuestId: string
  setSelectedQuestId: (id: string) => void
  questCompleted: boolean
  isCompleting: boolean
  activeSubmission: QuestSubmission | null
  submitQuest: (input: {
    sourceCode?: string;
    sourceLanguage?: string;
    githubUrl?: string;
  }) => void
  completeActiveQuest: () => void | Promise<void>
  completionError?:string
  setCurrentPage: (page: string) => void
  updateProfile: (updates: Partial<UserProgress>) => void
}

type ValidationState = {
  isValid: boolean
  message: string
  type: 'idle' | 'error' | 'success'
}

function validateGitHubUrl(value: string): ValidationState {
  if (!value.trim()) return { isValid: false, message: '', type: 'idle' }
  return safeGitHubRepoUrl(value)
    ? { isValid: true, message: 'Valid GitHub repository', type: 'success' }
    : { isValid: false, message: 'Use format: https://github.com/owner/repo', type: 'error' }
}
export function QuestDetail({
  selectedQuestId, setSelectedQuestId, userProgress, activeSubmission, questCompleted,
  isCompleting, submitQuest, completeActiveQuest, completionError, setCurrentPage, updateProfile
}: QuestDetailProps) {
  const initialProgress = useRef(userProgress)
  const currentQuest = getQuestById(selectedQuestId) ?? learningPath[0].quests[0]
  const section = learningPath.find(s => s.quests.some(q => q.id === currentQuest.id)) ?? learningPath[0]
  const completed = questCompleted || userProgress.completedQuests.includes(selectedQuestId)
    || userProgress.completedBossQuests.includes(selectedQuestId)
  const active = !completed && userProgress.activeQuest === currentQuest.id
  const next = getQuestById(userProgress.activeQuest)
  const result = activeSubmission?.validationResult
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [draft, setDraft, saveStatus] = useQuestDraft(selectedQuestId, {
    code: activeSubmission?.sourceCode ?? '',
    language: activeSubmission?.sourceLanguage ?? String(section.category),
    url: activeSubmission?.url ?? '',
    method: activeSubmission?.submissionMethod === 'github' ? 'github' : 'code'
  }, active)
  const {code, language, url, method} = draft
  const [panel, setPanel] = useState<'instructions' | 'workspace'>(
    activeSubmission || completed || code || url ? 'workspace' : 'instructions'
  )
  const github = method === 'github'
  const urlCheck = validateGitHubUrl(url.trim())
  const canCheck = github ? urlCheck.isValid : !!code.trim() && (!url.trim() || urlCheck.isValid)
  const changed = !!activeSubmission && (method !== activeSubmission.submissionMethod ||
    url.trim() !== (activeSubmission.url ?? '') || (!github &&
      (code !== activeSubmission.sourceCode || language !== activeSubmission.sourceLanguage)))
  const ready = active && !github && !!result && !changed && validationService.canComplete(result)
  const objectives = currentQuest.objectives.map(objective => ({
    ...objective,
    check: result?.objectiveResults.find(r => r.objectiveId === objective.id)
  }))
  const failed = objectives.find(o => o.check?.verdict === 'fail')
  const reason = failed?.check?.evidence?.find(e => e.kind === 'rule' && !e.passed && e.snippet)
  const passed = objectives.filter(o => o.check?.verdict === 'pass').length
  const [helpModalObjectiveId, setHelpModalObjectiveId] = useState<string | null>(null)
  const help = objectives.find(o => o.id === helpModalObjectiveId)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (helpModalObjectiveId) dialog.current?.showModal()
  }, [helpModalObjectiveId])

  async function checkSolution() {
    if (!active || !canCheck || busy) return
    setBusy(true)
    setError('')
    try {
      await submitQuest({
        sourceCode: github ? undefined : code,
        sourceLanguage: github ? undefined : language,
        githubUrl: url.trim() || undefined
      })
    } catch {
      setError('We couldn’t check this solution. Your work is still here. Try again.')
    } finally {
      setBusy(false)
    }
  }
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

      const reply = await askMentor(quickMentorInput, contextStr)
      const responseText = reply.text;
      setQuickMentorAnswer(responseText);
      setQuickMentorState('answered');

      // Deduct credit
      updateProfile({
        stats: {
          ...userProgress.stats,
          mentorQuestionsUsed: reply.limit - reply.remaining,
          mentorWeeklyLimit: reply.limit,
          lastMentorQuestionDate: new Date().toISOString()
        }
      });
    } catch (err: unknown) {
      if (err instanceof MentorRequestError && err.remaining !== undefined) updateProfile({stats:{...userProgress.stats,mentorQuestionsUsed:err.limit-err.remaining,mentorWeeklyLimit:err.limit}})
      setQuickMentorError(err instanceof MentorRequestError ? err.message : 'Mentor temporarily unavailable.');
      setQuickMentorState('idle');
    }
  }

  return (
    <article className="quest-desk">
      <header>
        <button className="qd-link" onClick={() => setCurrentPage('Questline')}>
          <ArrowLeft size={15}/> Learning paths
        </button>
        <div className="qd-row mt-3">
          <h1 className="display">{currentQuest.title}</h1>
          <div className="qd-meta">
            {section.category} · {currentQuest.isBossQuest ? 'Chapter challenge' : currentQuest.difficulty}
            <Clock size={15}/> {currentQuest.estimatedTime}
            <span>{completed ? 'Completed' : '+' + currentQuest.xpReward + ' XP'}</span>
          </div>
        </div>
      </header>

      {active && <QuestGuide progress={userProgress} format="code" attempted={canCheck}
        retry={!changed && !!failed} ready={ready}
        onPractice={() => {
          setPanel('workspace')
          if (!canCheck && github) setDraft({...draft,method:'code'})
          focusPractice(canCheck ? '.qd-paper .study-primary' : '.qd-paper textarea')
        }}
        onHint={() => setHelpModalObjectiveId(failed?.id ?? null)}
      />}

      {completed && (
        <div className="qd-row qd-success">
          <QuestReward before={initialProgress.current} after={userProgress}/>
          {next && next.id !== selectedQuestId
            ? <button className="study-primary" onClick={() => setSelectedQuestId(next.id)}>Continue to {next.title} <ArrowRight size={16}/></button>
            : <button className="study-primary" onClick={() => setCurrentPage('Questline')}>Explore learning paths</button>}
        </div>
      )}

      <div className="qd-switch qd-mobile">
        <button aria-pressed={panel === 'instructions'} onClick={() => setPanel('instructions')}>Instructions</button>
        <button aria-pressed={panel === 'workspace'} onClick={() => setPanel('workspace')}>{completed ? 'Review' : 'Workspace'}</button>
      </div>

      <div className="qd-grid">
        <section className="qd-brief" data-visible={panel === 'instructions'}>
          <h2 className="display">Your task</h2>
          <p className="mt-2">{currentQuest.description}</p>
          <div className="qd-row mt-6">
            <h3>Objectives</h3>
            <span className="text-sm">{changed ? 'Last check · ' : ''}{passed} of {objectives.length} verified</span>
          </div>
          <ol>
            {objectives.map((obj,i) => {
              const verdict = obj.check?.verdict
              return (
                <li key={obj.id} data-result={verdict}>
                  <span className="qd-step">{verdict === 'pass' ? <CheckCircle2 size={18}/> : i+1}</span>
                  <div>
                    <p>{obj.description}</p>
                    <div className="qd-tools">
                      {verdict && <span>{verdict === 'pass' ? 'Passed' : verdict === 'fail' ? 'Try again' : 'Unverified'}</span>}
                      <button className="qd-link" onClick={() => setHelpModalObjectiveId(obj.id)}>
                        <Lightbulb size={15}/> {obj.hint ? 'Hint & mentor' : 'Ask mentor'}
                      </button>
                    </div>
                    {obj.check?.warnings?.map(message => <p key={message}>{message}</p>)}
                    {obj.check?.ruleResults && Object.keys(obj.check.ruleResults).length > 0 && (
                      <details>
                        <summary>Check details</summary>
                        {Object.entries(obj.check.ruleResults).map(([rule, ok]) => {
                          const evidence = obj.check?.evidence?.find(e => e.kind === 'rule' && e.ruleId === rule)
                          return <div key={rule} className="my-2">{ok ? 'Passed' : 'Review'} · {rule}
                            {evidence?.kind === 'rule' && <>
                              {evidence.lineNumber && <span> · line {evidence.lineNumber}</span>}
                              {evidence.snippet && <pre>{evidence.snippet}</pre>}
                            </>}
                          </div>
                        })}
                      </details>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
          <a className="qd-link" href={section.category === 'React' ? 'https://react.dev/learn' :
            'https://developer.mozilla.org/en-US/docs/Web/' + section.category} target="_blank" rel="noreferrer">
            {section.category} reference <ExternalLink size={14}/>
          </a>
          <button className="qd-mobile study-primary mt-5" onClick={() => {
            setPanel('workspace')
            window.scrollTo(0,0)
          }}>{completed ? 'Review solution' : 'Open workspace'} <ArrowRight size={16}/></button>
        </section>

        <section className="qd-paper" data-visible={panel === 'workspace'}>
          {completed ? <>
            <h2 className="display">Your solution</h2>
            {activeSubmission?.sourceCode && <pre>{activeSubmission.sourceCode}</pre>}
            {activeSubmission?.url && safeGitHubRepoUrl(activeSubmission.url) &&
              <a className="qd-link" href={safeGitHubRepoUrl(activeSubmission.url) ?? undefined} target="_blank" rel="noreferrer">View repository <ExternalLink size={14}/></a>}
            {!activeSubmission?.sourceCode && !activeSubmission?.url && <p>No saved solution for this quest.</p>}
          </> : !active ? <>
            <p>Finish your current quest to unlock this one.</p>
            <button className="study-primary mt-4" onClick={() => setCurrentPage('Questline')}>View learning paths</button>
          </> : <>
            <div className="qd-row mb-4">
              <div className="qd-switch">
                <button aria-pressed={!github} onClick={() => setDraft({...draft,method:'code'})}>Code editor</button>
                <button aria-pressed={github} onClick={() => setDraft({...draft,method:'github'})}>GitHub</button>
              </div>
              {!github && <select aria-label="Code language" value={language} onChange={e => setDraft({...draft,language:e.target.value})}>
                {['HTML','CSS','JavaScript','React'].map(lang => <option key={lang}>{lang}</option>)}
              </select>}
            </div>
            {!github ? <CodeEditor
              language={language === 'HTML' ? 'html' : language === 'CSS' ? 'css' : 'javascript'}
              value={code} onChange={value => setDraft(prev => ({...prev, code:value}))}
              placeholder={'Write or paste your ' + language + ' here'}
            /> : <p>GitHub checks use sample HTML and award no XP. To check your own work, paste it into the code editor.</p>}
            <details open={github || !!url} className="mt-3">
              <summary>{github ? 'Repository URL' : 'Attach a GitHub link (optional)'}</summary>
              <input aria-label="GitHub repository URL" type="url" placeholder="https://github.com/owner/repo"
                value={url} onChange={e => setDraft({...draft,url:e.target.value})}/>
              {!!url.trim() && !urlCheck.isValid && <p role="alert">{urlCheck.message}</p>}
            </details>
            <div role="status" className="qd-feedback">
              {completionError || error || (github && result && !changed ? 'Sample only. Switch to Code editor and check your own work to earn XP.' : changed ? 'Your work has changed. Check it again to update your results.'
                : ready ? result.overallVerdict === 'pass' ? 'All checks passed. Complete the quest to collect your XP.'
                  : 'Some objectives need manual review. You can still complete the quest.'
                : failed ? <>
                    <p>Try again · {failed.description}</p>
                    {reason?.kind === 'rule' && <p className="mt-1 text-sm">{reason.snippet}</p>}
                    <button className="qd-link" onClick={() => setHelpModalObjectiveId(failed.id)}>Get help with this objective <ArrowRight size={14}/></button>
                  </> : result ? 'Check your solution again to update your results.' : null)}
            </div>
            <div className="qd-row mt-4">
              <span className="text-sm">{saveStatus}</span>
              {ready ? <button className="study-primary" disabled={isCompleting} onClick={() => { completeActiveQuest(); window.scrollTo(0,0) }}>
                Complete quest · +{currentQuest.xpReward} XP
              </button> : <button className="study-primary" disabled={!canCheck || busy} onClick={checkSolution}>
                {busy ? 'Checking…' : github ? 'Check sample' : 'Check solution'}
              </button>}
            </div>
          </>}
        </section>
      </div>

      {help && <dialog ref={dialog} aria-labelledby="qd-help-title" className="qd-paper" onClose={() => setHelpModalObjectiveId(null)}>
        <div className="qd-row">
          <h2 id="qd-help-title" className="display">Objective guide</h2>
          <button aria-label="Close guide" onClick={() => dialog.current?.close()}><X size={20}/></button>
        </div>
        <h3 className="my-4">{help.description}</h3>
        {help.hint && <>
          <p>{help.hint.explanation}</p>
          {help.hint.code && <pre>{help.hint.code}</pre>}
          {help.hint.commonMistake && <p><strong>Watch for</strong> · {help.hint.commonMistake}</p>}
        </>}
        <div className="qd-row mt-6">
          <h3>Ask AI mentor</h3>
          <span className="text-sm">{Math.max(0,(userProgress.stats.mentorWeeklyLimit || 15) - (userProgress.stats.mentorQuestionsUsed || 0))} credits left</span>
        </div>
        {quickMentorError && <p role="alert">{quickMentorError}</p>}
        {quickMentorState === 'answered' ? <>
          <p role="status" className="whitespace-pre-wrap my-3">{quickMentorAnswer}</p>
          <button className="qd-link" onClick={() => { setQuickMentorInput(''); setQuickMentorState('idle') }}>Ask another question</button>
        </> : <>
          <textarea aria-label="Question for mentor" placeholder="What part of this objective is unclear?" value={quickMentorInput} maxLength={1500}
            onChange={e => setQuickMentorInput(e.target.value)} disabled={quickMentorState === 'typing'}/>
          <button className="study-primary" disabled={!quickMentorInput.trim() || quickMentorState === 'typing'} onClick={handleAskQuickMentor}>
            {quickMentorState === 'typing' ? 'Thinking…' : 'Ask mentor'}
          </button>
        </>}
      </dialog>}
    </article>
  )
}

export default QuestDetail
