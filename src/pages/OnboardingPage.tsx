import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowLeft, ArrowRight, Box, Calculator, Check, Circle, Clock3, Code2, Flag,
  Hexagon, Layers, Monitor, Moon, Octagon, Sparkles, Sprout, Square, Sun, Terminal, Triangle,
} from 'lucide-react'
import { AtelierFox } from '../components/AtelierFox'
import { useTheme } from '../contexts/ThemeContext'
import { getPathSections, pathLabels, type PathId } from '../data/learningPath'
import type { UserProgress } from '../data/userProgress'
import './OnboardingPage.css'

const paths = {
  frontend: {
    icon: Monitor, detail: 'Build websites with HTML, CSS and JavaScript.',
    firstTask: 'Build an HTML page with a title, a heading, a paragraph and an image.',
    question: 'Which tag creates a link?', choices: ['<p>', '<a>', '<img>'], correct: 1,
    clue: 'Think of an anchor.', explanation: 'The anchor tag <a> lets you link to another page.',
  },
  c: {
    icon: Terminal, detail: 'Trace C programs and predict their output.',
    firstTask: 'Read a short C program and work out what it prints after division and remainder operations.',
    question: 'What is 5 / 2 in C with two integers?', choices: ['2', '2.5', '3'], correct: 0,
    clue: 'Integer division drops the fractional part.', explanation: 'Integer division drops the .5, leaving 2.',
  },
  cpp: {
    icon: Code2, detail: 'Follow data through C++ programs.',
    firstTask: 'Follow two inputs through a short C++ program and predict what appears on screen.',
    question: 'What does std::cout << 2 + 3 print?', choices: ['23', '2 + 3', '5'], correct: 2,
    clue: 'Add the two numbers before printing.', explanation: 'C++ calculates the sum before sending it to the output.',
  },
  aptitude: {
    icon: Calculator, detail: 'Practice interview math and reasoning.',
    firstTask: 'Solve five questions about ratios, discounts and percentage changes.',
    question: 'What is 10% of 80?', choices: ['8', '10', '18'], correct: 0,
    clue: 'Divide 80 by ten.', explanation: 'Ten percent means one tenth. One tenth of 80 is 8.',
  },
}

const levels = [
  { id: 'beginner', icon: Sprout, title: 'I’m new to this', tip: 'Start with one objective. Open a hint whenever you need it.' },
  { id: 'familiar', icon: Layers, title: 'I know the basics', tip: 'Try the first task from memory, then check your work.' },
  { id: 'confident', icon: Flag, title: 'I use it often', tip: 'Try the quest without hints. Use the checks to spot gaps.' },
]

const emblems = [
  { id: 'the-architect', title: 'Architect', icon: Hexagon },
  { id: 'the-sentinel', title: 'Sentinel', icon: Triangle },
  { id: 'the-scholar', title: 'Scholar', icon: Circle },
  { id: 'the-artisan', title: 'Artisan', icon: Square },
  { id: 'the-explorer', title: 'Explorer', icon: Octagon },
  { id: 'the-forger', title: 'Forger', icon: Box },
]
const goals = [5, 10, 15, 30]
const steps = ['Learning path', 'Experience', 'Daily goal', 'Profile', 'First quest']

interface OnboardingPageProps {
  completeOnboarding: (data: Partial<UserProgress>) => void
}

export function OnboardingPage({ completeOnboarding }: OnboardingPageProps) {
  const { isDark, toggleTheme } = useTheme()
  const [step, setStep] = useState(0)
  const [path, setPath] = useState<PathId>()
  const [experience, setExperience] = useState<string>()
  const [goal, setGoal] = useState(10)
  const [name, setName] = useState('')
  const [tag, setTag] = useState<string>()
  const [suffix] = useState(() => Math.floor(Math.random() * 9000) + 1000)
  const [avatar, setAvatar] = useState(emblems[0].id)
  const [attempt, setAttempt] = useState<number>()
  const heading = useRef<HTMLHeadingElement>(null)
  const displayName = name.trim()
  const suggested = displayName.replace(/[^a-z0-9]/gi, '').slice(0, 19).toUpperCase() || 'PLAYER'
  const playerTag = tag ?? (displayName ? suggested + '-' + suffix : '')
  const level = levels.find(item => item.id === experience)
  const pathName = path ? pathLabels[path] : ''
  const subject = path && paths[path]
  const quest = path && getPathSections(path)[0].quests[0]
  const ready = !!path && !!level && displayName.length >= 3 && playerTag.length >= 3
  const final = step === steps.length - 1
  const canAdvance = step === 0 ? !!path : step < 3 ? !!level : ready
  const correct = !!subject && attempt === subject.correct
  const titles = [
    'What would you like to learn?',
    'How familiar is this subject?',
    'How much time can you set aside?',
    'What should we call you?',
    'Ready, ' + displayName.split(/\s+/)[0] + '?',
  ]
  const descriptions = [
    'Choose a path to start. You can switch anytime and keep your progress.',
    'We’ll use your experience in ' + pathName + ' to suggest a starting tip.',
    'Choose a daily goal that fits your routine. You can finish a quest over several days.',
    'Choose a nickname for your profile. Verified public rankings use a separate server-assigned alias.',
    pathName + ' · ' + goal + ' minutes a day',
  ]

  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [step])

  function advance(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!canAdvance) return
    if (!final) return setStep(step + 1)
    if (!ready || !level || !quest) return
    completeOnboarding({
      displayName, playerTag, avatarId: avatar, chosenPath: pathName, activeQuest: quest.id,
      dailyGoalMinutes: goal, experienceLevel: level.id,
    })
  }

  return (
    <main className="setup">
      <header className="setup-top">
        <span><img src="/favicon.png" alt="" width="34" height="34"/> Atelier</span>
        <button type="button" onClick={toggleTheme} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
          {isDark ? <Sun size={19}/> : <Moon size={19}/>}
        </button>
      </header>

      <form onSubmit={advance} className="setup-form">
        <div className="setup-progress">
          {step > 0 && <button type="button" aria-label="Back" onClick={() => setStep(step - 1)}><ArrowLeft size={21}/></button>}
          <div role="progressbar" aria-label="Setup progress" aria-valuenow={step + 1} aria-valuemin={0} aria-valuemax={steps.length}>
            <span style={{ width: (step + 1) / steps.length * 100 + '%' }}/>
          </div>
          <span>{step + 1} of {steps.length}</span>
        </div>

        <section key={step} className="setup-step">
          <div className="setup-question">
            <AtelierFox className="setup-fox" celebrating={final && (correct || attempt === undefined)} />
            <div>
              <div className="setup-label">{steps[step]}</div>
              <h1 id="setup-question" ref={heading} tabIndex={-1}>{titles[step]}</h1>
              <p>{descriptions[step]}</p>
            </div>
          </div>

          {step === 0 && <fieldset aria-labelledby="setup-question" className="setup-options setup-paths">
            {(Object.keys(paths) as PathId[]).map(id => {
              const {icon: Icon, detail} = paths[id]
              return <label className="setup-option" key={id}>
                <input type="radio" name="path" checked={path === id} onChange={() => {
                  setPath(id)
                  setExperience(undefined)
                  setAttempt(undefined)
                }}/>
                <Icon size={27} />
                <span><strong>{pathLabels[id]}</strong><small>{detail}</small></span>
                <Check className="setup-check" size={19}/>
              </label>
            })}
          </fieldset>}

          {step === 1 && <fieldset aria-labelledby="setup-question" className="setup-options">
            {levels.map(({id, title, icon: Icon}) => <label className="setup-option" key={id}>
              <input type="radio" name="experience" checked={experience === id} onChange={() => setExperience(id)} />
              <Icon size={25}/>
              <strong>{title}</strong>
              <Check className="setup-check" size={19}/>
            </label>)}
          </fieldset>}

          {step === 2 && <fieldset aria-labelledby="setup-question" className="setup-options setup-goals">
            {goals.map((minutes, index) => <label key={minutes} className="setup-option">
              <input type="radio" name="goal" checked={goal === minutes} onChange={() => setGoal(minutes)}/>
              <span className="setup-bars" aria-hidden="true">{goals.map((n, i) =>
                <i key={n} style={{height: 8 + i * 5}} data-filled={i <= index}/>)}</span>
              <strong>{minutes} min</strong>
              <Check className="setup-check" size={19}/>
            </label>)}
          </fieldset>}

          {step === 3 && <>
            <div className="setup-fields">
              <label>Display name
                <input value={name} onChange={e => setName(e.target.value)} maxLength={24} placeholder="Your nickname" autoComplete="nickname" aria-describedby="name-guide" />
                <small id="name-guide">Use at least 3 characters.</small>
              </label>
              <label>Player tag
                <input value={playerTag} onChange={e => setTag(e.target.value.replace(/[^a-z0-9-]/gi, '').toUpperCase())} maxLength={24} autoComplete="off" placeholder="Suggested from your name" aria-describedby="tag-guide" />
                <small id="tag-guide">Use 3–24 letters, numbers or hyphens.</small>
              </label>
            </div>
            <fieldset className="setup-options setup-avatars">
              <legend>Choose your emblem</legend>
              {emblems.map(({id, title, icon: Icon}) => <label className="setup-option" key={id}>
                <input type="radio" name="avatar" checked={avatar === id} onChange={() => setAvatar(id)} />
                <Icon size={21}/>{title}
              </label>)}
            </fieldset>
          </>}

          {final && subject && level && quest && <>
            <div className="setup-quest">
              <div><h2>{quest.title}</h2>
                <span><Clock3 size={16}/>{quest.estimatedTime} <Sparkles size={16}/>+{quest.xpReward} XP</span>
              </div>
              <p>{subject.firstTask}</p>
              <p>{level.tip}</p>
            </div>
            <div className="setup-practice">
              <div className="setup-label">Optional warm-up · No XP</div>
              <h2>{subject.question}</h2>
              <div className="setup-options" role="group" aria-label="Warm-up answers">
                {subject.choices.map((choice, i) =>
                  <button type="button" className="setup-option" key={choice} aria-pressed={attempt === i}
                    onClick={() => setAttempt(i)}>{choice}</button>)}
              </div>
              <div className="setup-feedback" role="status">
                {attempt !== undefined && (correct ? 'You got it! ' + subject.explanation : 'Try again. ' + subject.clue)}
              </div>
            </div>
          </>}
        </section>

        <footer className="setup-footer">
          <button type="submit" className="study-primary" disabled={!canAdvance}>
            {final ? 'Start first quest' : step === 3 ? 'Preview first quest' : 'Continue'} <ArrowRight size={18}/>
          </button>
        </footer>
      </form>
    </main>
  )
}

export default OnboardingPage
