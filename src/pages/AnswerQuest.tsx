import { QuestGuide, QuestReward, focusPractice } from '../components/QuestGuide'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, CircleAlert, CircleX, Lightbulb, RotateCcw, BookOpen } from 'lucide-react'
import { getQuestById, getQuestPathId, pathLabels, type Quest } from '../data/learningPath'
import { useAuth } from '../contexts/AuthContext'
import type { UserProgress } from '../data/userProgress'
import { useQuestDraft } from '../hooks/useQuestDraft'
import { progressService } from '../services/progressService'
import { validateObjectiveAnswer } from '../services/validators/answerValidator'
import {
  encodeAptitudeAnswer, getAptitudeStudyAid, getAptitudeVariant, learnerAptitudeVariant,
  materializeAptitudeObjective, nextAptitudeVariant, restoreAptitudeVariant, type AptitudeVariant,
} from '../data/aptitudeVariants'
import { verifiedProgressClient, verifiedPaths, verifiedErrorMessage, VerifiedProgressError, type VerifiedPath, type VerifiedStatus } from '../lib/verifiedProgressClient'
import { practiceResponses } from '../lib/practiceVerification'
import { playSound } from '../lib/soundEffects'
import './AnswerQuest.css'

interface Props {
  quest: Quest
  progress: UserProgress
  submit: (input: { answers: Record<string, string> }) => void | Promise<void>
  complete: (practiceOnly?:boolean) => void | Promise<void>
  completionError?:string
  creditedQuestIds?:string[]
  claimCompletedQuest?:(id:string)=>Promise<boolean>
  isCompleting: boolean
  back: () => void
  onNext: () => void
  onOpenQuest?: (id:string)=>void
}

interface AnswerDraft {
  answers: Record<string, string>
  checked: Record<string, boolean>
  index: number
  variants?: Record<string, AptitudeVariant>
  hintLevels?: Record<string, number>
}

export function AnswerQuest({quest, progress, submit, complete, isCompleting, back, onNext, onOpenQuest, completionError, creditedQuestIds, claimCompletedQuest}: Props) {
  const {user,session,recoveryMode} = useAuth()
  const mounted=useRef(false)
  const operation=useRef(false)
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[])
  const token=session?.user.id===user?.id&&!recoveryMode?session?.access_token:undefined
  const tokenRef=useRef(token);tokenRef.current=token
  const initialProgress = useRef(progress)
  const [busy, setBusy] = useState(false)
  const [practiceOnlySaved,setPracticeOnlySaved]=useState(false)
  const protectedAlready=creditedQuestIds?.includes(quest.id)??false
  const [error, setError] = useState('')
  const prompt = useRef<HTMLHeadingElement>(null)
  const state = progressService.getQuestState(quest, progress)
  const active = state === 'active' && progress.activeQuest === quest.id
  const done = state === 'done'
  const [replaying, setReplaying] = useState(false)
  const result = progress.submissions?.[quest.id]?.validationResult
  const path = getQuestPathId(quest.id)
  const aptitude = path === 'aptitude'
  const rankedPath=path&&verifiedPaths.includes(path as VerifiedPath)?path as VerifiedPath:null
  const [rankStatus,setRankStatus]=useState<VerifiedStatus|null>(null)
  const [rankLoading,setRankLoading]=useState(false)
  const [rankUnavailable,setRankUnavailable]=useState(false)
  const [rankMessage,setRankMessage]=useState('')
  const [rankFailed,setRankFailed]=useState(false)
  const rankSequence=useRef(0)
  const lastRankCheck=useRef(0)
  const loadRankStatus=useCallback(async()=>{
    const seq=++rankSequence.current
    if(!rankedPath||!tokenRef.current){setRankLoading(false);return}
    lastRankCheck.current=Date.now()
    setRankLoading(true);setRankUnavailable(false)
    try{const next=await verifiedProgressClient.status(tokenRef.current);if(mounted.current&&rankSequence.current===seq)setRankStatus(next)}
    catch{if(mounted.current&&rankSequence.current===seq){setRankStatus(null);setRankUnavailable(true)}}
    finally{if(mounted.current&&rankSequence.current===seq)setRankLoading(false)}
  },[rankedPath])
  useEffect(()=>{
    if(active||done)void loadRankStatus()
    const focus=()=>{if((active||done)&&Date.now()-lastRankCheck.current>=20000)void loadRankStatus()}
    window.addEventListener('focus',focus)
    return()=>{rankSequence.current++;window.removeEventListener('focus',focus)}
  },[active,done,token,loadRankStatus])
  const rankAlready=!!rankStatus?.completedQuestIds.includes(quest.id)
  const rankLegacy=!!rankStatus?.legacyQuestIds.includes(quest.id)
  const rankNext=rankedPath?rankStatus?.nextQuestByPath[rankedPath]:undefined
  const rankCatchup=!!rankNext&&rankNext!==quest.id&&!rankAlready&&!rankLegacy
  const earlierQuest=rankCatchup&&rankNext?getQuestById(rankNext):undefined
  const canOpenEarlier=!!earlierQuest&&progressService.getQuestState(earlierQuest,progress)==='done'
  const rankEligible=(rankNext===quest.id||rankLegacy)&&!rankAlready
  const originals = quest.objectives
  const total = originals.length
  const submitted = result?.overallVerdict === 'pass' && originals.every(o =>
    result.objectiveResults.some(r => r.objectiveId === o.id && r.verdict === 'pass'))
  const [draft, setDraft, saveStatus] = useQuestDraft<AnswerDraft>(
    quest.id, { answers: {}, checked: {}, index: 0, variants: {}, hintLevels: {} }, active && !submitted
  )
  const answers = draft.answers ?? {}
  const checked = draft.checked ?? {}
  const variants = draft.variants ?? {}
  const index = originals[draft.index] ? draft.index : 0
  // A returning learner reviews the exact validated variant. Old static drafts
  // keep their old stem and answers; unanswered numerical questions get a
  // local, per-learner deterministic first variation.
  const savedPass = (id: string) => !replaying && result?.objectiveResults.find(r => r.objectiveId === id && r.verdict === 'pass')
  const reviewing = submitted || done
  const variantIndices = originals.map(original => {
    if (!aptitude) return 0
    if (!replaying && reviewing) {
      const saved = savedPass(original.id)
      return saved ? restoreAptitudeVariant(original, saved.answerVariant) : 0
    }
    if (Object.hasOwn(variants, original.id)) {
      return restoreAptitudeVariant(original, variants[original.id]) || learnerAptitudeVariant(original, user?.id)
    }
    if (typeof answers[original.id] === 'string' || Object.hasOwn(checked, original.id)) return 0
    return learnerAptitudeVariant(original, user?.id)
  })
  const questions = originals.map((original,i) => materializeAptitudeObjective(original,variantIndices[i]))
  const original = originals[index]
  const variantIndex = variantIndices[index]
  const {id, description, answer, hint} = questions[index]
  const aid = aptitude ? getAptitudeStudyAid(original) : undefined
  const notebook = aptitude ? [...new Map(originals.flatMap(o => {
    const item = getAptitudeStudyAid(o)
    return item ? [[item.topic,item] as const] : []
  })).values()] : []
  const hintLevel = Math.max(1, Math.min(3, Number(draft.hintLevels?.[id]) || 1))
  const invalidVariant = (o: Quest['objectives'][number]) =>
    Object.hasOwn(variants, o.id) && !restoreAptitudeVariant(o, variants[o.id])
  // Recheck local answers against the active deterministic question. Older
  // completions retain credit even if the quest gains practice items.
  const verdicts = questions.map((o, i) => {
    if (!replaying && (submitted || (done && savedPass(o.id)))) return true
    if (invalidVariant(originals[i])) return undefined
    if (checked[o.id] && typeof answers[o.id] === 'string') return validateObjectiveAnswer(o, answers[o.id]).passed
    return undefined
  })
  const correct = verdicts.filter(Boolean).length
  const passed = verdicts[index] === true
  const retry = verdicts[index] === false
  const dynamicRetry = retry && !!aid
  const locked = (!active && !done) || busy || passed || dynamicRetry
  const value = passed ? answer?.expected : invalidVariant(original) ? undefined : answers[id]
  const following = verdicts.findIndex((v, i) => i > index && !v)
  const remaining = following === -1 ? verdicts.findIndex(v => !v) : following
  const nextIndex = remaining === -1 ? (index + 1) % total : remaining
  const hasNext = !!progress.activeQuest && progress.activeQuest !== quest.id
  const parts = quest.description.split(/```(?:[a-zA-Z0-9+_-]+)?\n([\s\S]*?)```/g)

  function goToQuestion(next: number) {
    setDraft(previous => ({ ...previous, index: next }))
    requestAnimationFrame(() => prompt.current?.focus())
  }

  function change(value: string) {
    setError('');setRankFailed(false)
    const variant = getAptitudeVariant(original,variantIndex)
    setDraft(previous => {
      const nextVariants = {...previous.variants}
      if (variant) nextVariants[id] = variant
      else delete nextVariants[id]
      return {
        ...previous,
        variants: nextVariants,
        answers: { ...previous.answers, [id]: value },
        checked: { ...previous.checked, [id]: false },
      }
    })
  }

  function reroll() {
    if (!dynamicRetry || busy) return
    const next = getAptitudeVariant(original, nextAptitudeVariant(original, variantIndex))
    if (!next) return
    setError('');setRankFailed(false)
    setDraft(previous => {
      const newAnswers = {...previous.answers}
      const newChecked = {...previous.checked}
      delete newAnswers[id]
      delete newChecked[id]
      return {...previous, answers:newAnswers, checked:newChecked, variants:{...previous.variants,[id]:next}}
    })
    requestAnimationFrame(() => prompt.current?.focus())
  }

  async function sendVerifiedPractice():Promise<boolean>{
    if(!rankedPath||!tokenRef.current)return false
    const currentToken=tokenRef.current
    try{
      const responses=await practiceResponses(quest,rankedPath,variantIndices,answers)
      if(!mounted.current||!tokenRef.current)return false
      const result=await verifiedProgressClient.practice(currentToken,rankedPath,quest.id,responses)
      if(!mounted.current)return false
      rankSequence.current++
      setRankStatus(result);setRankLoading(false);setRankUnavailable(false)
      if(!result.passed){setError('The server could not verify these answers. Check them again or save practice progress only.');setRankFailed(true);return false}
      setRankFailed(false)
      setRankMessage(done?'Answers confirmed. Collect your quest XP.':'Answers confirmed. Complete the quest to earn XP.')
      return true
    }catch(e){
      if(!mounted.current)return false
      setRankFailed(true)
      setError(verifiedErrorMessage(e)+' Your answers are still saved.')
      if(e instanceof VerifiedProgressError&&[400,409].includes(e.status??0))void loadRankStatus()
      return false
    }
  }

  async function saveAnswers(practiceOnly=false) {
    if (!active || busy || submitted || operation.current) return
    if (aptitude && correct !== total) return
    operation.current=true
    setBusy(true)
    setError('')
    try {
      const allCorrect=questions.every((q,i)=>!invalidVariant(originals[i])&&typeof answers[q.id]==='string'&&validateObjectiveAnswer(q,answers[q.id]).passed)
      // On a fresh, eligible quest, the same locally checked answers are graded
      // by the server before saving the normal personal submission. Older
      // practice prerequisites cannot authorize a verified award.
      if(allCorrect&&rankedPath&&tokenRef.current&&!practiceOnly&&!rankAlready&&!rankCatchup){
        if(!await sendVerifiedPractice())return
      }
      if(!mounted.current||!progressService.isActiveAccount(user?.id))return
      setPracticeOnlySaved(practiceOnly||rankCatchup)
      await submit({ answers: Object.fromEntries(originals.map((o,i) => [
        o.id, encodeAptitudeAnswer(o,variantIndices[i],answers[o.id]),
      ])) })
      setDraft(previous => ({ ...previous, checked: { ...previous.checked, [id]: true } }))
    } catch {
      setError('Could not save your answers. Your work is still here. Please try again.')
    } finally {
      operation.current=false
      if(mounted.current)setBusy(false)
    }
  }

  async function verifyReplay(){
    if(!done||!replaying||correct!==total||!rankEligible||operation.current)return
    operation.current=true;setBusy(true);setError('')
    try{if(await sendVerifiedPractice()&&claimCompletedQuest&&await claimCompletedQuest(quest.id))setRankMessage("Quest XP collected.")}finally{operation.current=false;if(mounted.current)setBusy(false)}
  }

  function checkAnswer() {
    if (locked || !value?.trim() || retry) return
    const wasCorrect = validateObjectiveAnswer(questions[index],value).passed
    playSound(wasCorrect ? 'correct' : 'incorrect')
    // Local feedback and its draft must not depend on the ranking network.
    setDraft(previous => ({ ...previous, checked: { ...previous.checked, [id]: true } }))
    if (!aptitude && total === 1 && !done && !rankUnavailable) void saveAnswers()
  }

  return (
    <article className="mx-auto max-w-6xl space-y-6">
      <header className="space-y-3">
        <button type="button" onClick={back} className="inline-flex gap-2 items-center cursor-pointer hover:underline">
          <ArrowLeft size={16} /> Learning paths
        </button>
        <p className="text-sm text-[var(--color-ink-2)]">
          {path && pathLabels[path]} · {quest.isBossQuest ? 'Chapter challenge' : quest.difficulty} · {quest.estimatedTime}
          {!done && <span className="text-[var(--color-accent)]"> · +{quest.xpReward} XP</span>}
        </p>
        <h1 className="display text-4xl sm:text-5xl">{quest.title}</h1>
      </header>
      {rankedPath&&(active||done)&&token&&<section className="surface-2 rounded-xl border border-[var(--color-rule)] p-4 space-y-2" aria-label="Verified quest status">
        <p className="font-semibold text-sm">{rankMessage|| (protectedAlready?'XP recorded':rankAlready?'Answers confirmed':rankLoading?'Checking verified eligibility…':rankLegacy?'Previous quest credit recorded':rankEligible?'Ready to earn XP':rankCatchup?'Earlier quest required':rankUnavailable?'XP validation unavailable':'Personal practice')}</p>
        {rankEligible&&<p className="text-sm text-[var(--color-ink-2)]">{done?(rankLegacy?'This quest already counts toward your score. Replay for practice if you like.':'Re-answer this completed quest to collect pending XP.'):'Submit your answers, then complete the quest to collect XP. Hints and number variations still work.'}</p>}
        {rankCatchup&&<p className="text-sm text-[var(--color-ink-2)]">Your earlier personal progress is preserved. The next quest required for XP is {rankNext}. Continue practicing without XP, or complete the earlier quests in order.</p>}
        {canOpenEarlier&&onOpenQuest&&rankNext&&<button type="button" className="btn btn-ghost" onClick={()=>onOpenQuest(rankNext)}>Complete earlier quest: {earlierQuest?.title}</button>}
        {rankUnavailable&&<button type="button" className="btn btn-ghost" onClick={()=>void loadRankStatus()}>Retry XP status</button>}
        {done&&!protectedAlready&&rankAlready&&claimCompletedQuest&&<button type="button" className="study-primary" disabled={busy} onClick={()=>{setBusy(true);void claimCompletedQuest(quest.id).finally(()=>{if(mounted.current)setBusy(false)})}}>Collect pending XP</button>}
        {rankAlready&&!rankMessage&&<p className="text-sm text-[var(--color-ink-2)]">A quest's XP can only be awarded once.</p>}
      </section>}
      {active && <QuestGuide progress={progress} format={answer?.kind === 'choice' ? 'choice' : 'output'}
        checked={passed && !submitted} attempted={!!value?.trim() || passed} ready={submitted} retry={retry}
        onPractice={() => focusPractice(value?.trim() || passed ? '.answer-area .study-primary' : '.answer-area :is(input,textarea)')}
        onHint={() => {
          const details = document.querySelector<HTMLDetailsElement>('.answer-area details')
          if (details) details.open = true
          focusPractice(details ? '.answer-area summary' : '.answer-area :is(input,textarea)')
        }}
      />}
      {!active && (
        <section className="surface-2 p-5 rounded-xl flex flex-wrap gap-4 items-center justify-between">
          {done ? <QuestReward before={initialProgress.current} after={progress}/> : <div role="status">
            <h2 className="font-medium">Quest locked</h2>
            <p className="text-sm text-[var(--color-ink-2)]">
              Finish your current quest to unlock this one.
            </p>
          </div>}
          {done && <button className="text-sm underline py-2" onClick={() => {
            setDraft({answers:{}, checked:{}, index:0, variants:{}, hintLevels:{}})
            setReplaying(!replaying)
          }}>{replaying ? 'Show saved answers' : rankEligible&&!protectedAlready ? 'Recheck to collect XP' : 'Practice again · No XP'}</button>}
          <button type="button" onClick={onNext} className="study-primary">
            {hasNext ? (done ? 'Next quest' : 'Current quest') : 'Learning paths'} <ArrowRight size={16} />
          </button>
        </section>
      )}
      <div className={aptitude ? 'grid gap-6 items-start md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]' : 'grid gap-6 items-start xl:grid-cols-2'}>
        <section className="space-y-4 min-w-0">
          {parts.map((part, i) => i % 2 === 1 ? (
            <pre key={i} className="mono overflow-x-auto rounded-xl border border-[var(--color-rule)] p-4 surface-2 text-sm leading-6" tabIndex={0}><code>{part.trimEnd()}</code></pre>
          ) : part.trim() && <p key={i} className="whitespace-pre-wrap text-[var(--color-ink-2)] leading-relaxed">{part.trim()}</p>)}
          {total > 1 && (
            <nav aria-label="Questions" className="space-y-3">
              <p role="status" className="text-sm">{correct} of {total} correct</p>
              <div className="flex flex-wrap gap-2">
                {questions.map((o,i) => (
                  <button key={o.id} type="button" disabled={busy} onClick={() => goToQuestion(i)}
                    aria-label={'Question ' + (i+1) + (verdicts[i] ? ', correct' : verdicts[i] === false ? ', retry' : '')}
                    aria-current={index === i ? 'step' : undefined}
                    className={`cursor-pointer grid place-items-center size-11 rounded-lg border ${index === i ? 'border-[var(--color-accent)] bg-[var(--color-accent-10)]' : 'border-[var(--color-rule)]'}`}>
                    {verdicts[i] ? <CheckCircle2 size={18} className="text-[var(--color-success)]"/> : verdicts[i] === false && aptitude ?
                      <CircleX size={18} className="text-[var(--color-danger)]"/> : i+1}
                  </button>
                ))}
              </div>
            </nav>
          )}
          {notebook.length > 0 && (
            <details className="aptitude-notebook">
              <summary><BookOpen size={16}/> Formula notebook <span>{notebook.length}</span></summary>
              <div className="aptitude-notebook-items">
                {notebook.map(item => <div key={item.topic}>
                  <p className="aptitude-aid-topic">{item.topic}</p>
                  <p className="aptitude-formula">{item.formula}</p>
                  <p className="aptitude-aid-copy">{item.shortcut}</p>
                </div>)}
              </div>
            </details>
          )}
        </section>
        <section className="answer-area surface-2 rounded-2xl p-5 sm:p-7 min-w-0 space-y-5">
          <div key={id} className="space-y-4">
            <div className="flex items-start justify-between flex-wrap gap-2">
              <h2 ref={prompt} tabIndex={-1} className="display text-2xl scroll-mt-28">
                {total > 1 ? 'Question ' + (index+1) + ' of ' + total : 'Your answer'}
              </h2>
              {variantIndex > 0 && <span className="aptitude-variant-tag"><RotateCcw size={13}/> Number variation</span>}
            </div>
            <p id="answer-prompt" className="leading-relaxed whitespace-pre-wrap">{description}</p>
            {aid && (
              <details className="aptitude-question-formula">
                <summary><BookOpen size={17}/> Formula for this question <span>{aid.topic}</span></summary>
                <div>
                  <p className="aptitude-formula">{aid.formula}</p>
                  <p>{aid.shortcut}</p>
                </div>
              </details>
            )}
            {answer?.kind === 'choice' ? (
              <div role="radiogroup" aria-labelledby="answer-prompt" className="grid gap-3 sm:grid-cols-2">
                {answer.choices?.map(choice => (
                  <label key={choice} className={`flex items-start gap-3 rounded-lg border p-3 focus-within:ring-2 focus-within:ring-[var(--color-accent)] ${locked ? '' : 'cursor-pointer hover:border-[var(--color-accent)]'} ${value === choice && passed ? 'aptitude-option-correct' : value === choice && retry && aptitude ? 'aptitude-option-wrong' : value === choice ? 'border-[var(--color-accent)] bg-[var(--color-accent-08)]' : 'border-[var(--color-rule)]'}`}>
                    <input type="radio" name={id} value={choice} checked={value === choice} disabled={locked} onChange={() => change(choice)}
                      className="mt-1 accent-[var(--color-accent)] shrink-0" />
                    <span className="min-w-0 break-words flex-1">{choice}</span>
                    {value === choice && passed && <CheckCircle2 size={17} className="text-[var(--color-success)] shrink-0" aria-hidden="true"/>}
                    {value === choice && retry && aptitude && <CircleX size={17} className="text-[var(--color-danger)] shrink-0" aria-hidden="true"/>}
                  </label>
                ))}
              </div>
            ) : (
              <textarea rows={3} value={value ?? ''} disabled={locked} onChange={e => change(e.target.value)}
                aria-labelledby="answer-prompt" spellCheck={false} autoCapitalize="off" autoCorrect="off"
                className="w-full mono rounded-lg p-3 border border-[var(--color-rule)] bg-[var(--color-paper)] focus:outline-[var(--color-accent)]"
                placeholder={aptitude ? 'Enter your answer' : 'Enter the program output'} />
            )}
            {aid && !passed ? (
              <details className="aptitude-hints">
                <summary><Lightbulb size={16}/> Show method hints <span>Hint {hintLevel}/3</span></summary>
                <div className="aptitude-hint-body">
                  <p className="aptitude-aid-topic">1 · Concept</p>
                  <p>{aid.concept}</p>
                  {hintLevel >= 2 && <div>
                    <p className="aptitude-aid-topic">2 · Formula & shortcut</p>
                    <p className="aptitude-formula">{aid.formula}</p>
                    <p>{aid.shortcut}</p>
                  </div>}
                  {hintLevel >= 3 && <div>
                    <p className="aptitude-aid-topic">3 · Worked example (different numbers)</p>
                    <p>{aid.example}</p>
                  </div>}
                  {hintLevel < 3 && <button type="button" className="aptitude-hint-next" onClick={() =>
                    setDraft(previous => ({...previous,hintLevels:{...previous.hintLevels,[id]:hintLevel+1}}))}>
                    {hintLevel === 1 ? 'Reveal formula & shortcut' : 'Reveal worked example'} <ArrowRight size={14}/>
                  </button>}
                </div>
              </details>
            ) : hint && !passed && (
              <details className="text-sm text-[var(--color-ink-2)] leading-relaxed space-y-2">
                <summary className="cursor-pointer text-[var(--color-accent)]">{aptitude ? 'Show method hint' : 'Show hint'}</summary>
                <p>{hint.explanation}</p>
                {hint.code && <pre className="overflow-x-auto whitespace-pre-wrap"><code>{hint.code}</code></pre>}
              </details>
            )}
          </div>
          <div role="status" className="empty:hidden">
            {passed ? (
              <div className="space-y-2">
                <p className="flex items-center gap-2 font-medium"><CheckCircle2 className="text-[var(--color-success)]" size={18}/> Correct</p>
                <p className="text-sm leading-relaxed text-[var(--color-ink-2)]">{answer?.explanation}</p>
              </div>
            ) : retry && (
              <div className="space-y-2">
                <p className="flex items-center gap-2 font-medium">
                  {aptitude ? <CircleX className="text-[var(--color-danger)]" size={18}/> : <CircleAlert className="text-[var(--color-accent)]" size={18}/>}
                  {aptitude ? 'Incorrect · Try again' : 'Try again'}
                </p>
                <p className="text-sm leading-relaxed text-[var(--color-ink-2)]">
                  {dynamicRetry ? answer?.explanation : aptitude ? 'Choose another option. You can open the method hint above.' : hint?.commonMistake || 'Check your spacing and letter case.'}
                </p>
                {dynamicRetry && <p className="text-sm text-[var(--color-ink-2)]">Try the same skill with new numbers. Your other correct answers stay saved.</p>}
              </div>
            )}
          </div>
          {error && <p role="alert">{error}</p>}
          <div className="flex flex-wrap gap-3 items-center justify-between">
            {active && submitted ? (
              <button type="button" onClick={() => { void complete(practiceOnlySaved); window.scrollTo(0, 0) }} disabled={isCompleting} className="study-primary">
                {isCompleting ? 'Completing.' : practiceOnlySaved?'Complete quest (practice only, no XP)':'Complete quest +'+quest.xpReward+' XP'}
              </button>
            ) : active && correct === total ? (
              <button type="button" onClick={()=>void saveAnswers()} disabled={busy} className="study-primary">
                {busy ? 'Submitting.' : 'Submit all answers'}
              </button>
            ) : done&&replaying&&correct===total&&rankEligible ? (
              <button type="button" onClick={()=>void verifyReplay()} disabled={busy} className="study-primary">{busy?'Verifying…':'Collect pending XP'}</button>
            ) : passed && total > 1 ? (
              <button type="button" onClick={() => goToQuestion(nextIndex)} className="study-primary">
                {remaining < 0 && nextIndex === 0 ? 'Review from start' : 'Next question'} <ArrowRight size={16}/>
              </button>
            ) : dynamicRetry && (active || done) ? (
              <button type="button" onClick={reroll} className="study-primary">
                <RotateCcw size={16}/> Try a new variation
              </button>
            ) : !passed && (active || done) && (
              <button type="button" disabled={busy || !value?.trim() || retry} onClick={checkAnswer} className="study-primary">
                {busy ? 'Checking.' : 'Check answer'}
              </button>
            )}
            {active&&submitted&&completionError&&<button type="button" disabled={isCompleting} onClick={()=>void complete(true)} className="btn btn-ghost">Complete practice only (no XP)</button>}
            {active&&correct===total&&(rankFailed||rankUnavailable)&&!submitted&&<button type="button" disabled={busy} onClick={()=>void saveAnswers(true)} className="btn btn-ghost">Save practice only (no XP)</button>}
            {active&&rankFailed&&correct===total&&!submitted&&<button type="button" disabled={busy} onClick={()=>{setDraft(previous=>({...previous,checked:{}}));setRankFailed(false);setError('')}} className="text-sm underline">Edit checked answers</button>}
            {active && !submitted && <span className="text-sm text-[var(--color-ink-2)]">{saveStatus}</span>}
          </div>
        </section>
      </div>
      {completionError&&<p role="alert" className="text-sm text-[var(--color-ink)] border border-[var(--color-rule)] p-3 rounded-xl">{completionError}</p>}
      <p className="text-sm text-[var(--color-ink-3)]">
        {!aptitude && 'No code runs in this exercise. '}Your browser gives immediate feedback. XP is awarded only after the server accepts quest completion.
      </p>
    </article>
  )
}
