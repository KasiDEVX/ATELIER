import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Send, ShieldAlert, Bot } from 'lucide-react'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { UserProgress } from '../data/userProgress'
import { getQuestById } from '../data/learningPath'

const lift = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
}

interface Message {
  id: string
  sender: 'user' | 'mentor'
  text: string
}

interface MentorProps {
  userProgress?: UserProgress;
  updateProfile?: (data: Partial<UserProgress>) => void;
}

export function Mentor({ userProgress, updateProfile }: MentorProps) {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', sender: 'mentor', text: "Welcome to the Atelier Mentor space. I'm your AI Guide. How can I assist you on your path to mastering interface accessibility?" }
  ])
  const [inputVal, setInputVal] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (!userProgress || !updateProfile) return null;

  const creditsUsed = userProgress.stats.mentorQuestionsUsed || 0;
  const creditsLimit = userProgress.stats.mentorWeeklyLimit || 15;
  const creditsRemaining = Math.max(0, creditsLimit - creditsUsed);
  const outOfCredits = creditsRemaining <= 0;

  const handleSend = async () => {
    if (!inputVal.trim() || isTyping || outOfCredits) return
    const userText = inputVal;
    const newMsg: Message = { id: Date.now().toString(), sender: 'user', text: userText }
    setMessages(prev => [...prev, newMsg])
    setInputVal('')
    setIsTyping(true)

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("API Key missing. Please set VITE_GEMINI_API_KEY in .env.local");
      }

      const genAI = new GoogleGenerativeAI(apiKey);
      const activeQuest = getQuestById(userProgress.activeQuest);
      let contextStr = "You are a specialized AI Mentor for the Atelier learning platform focusing on modern web standards, semantic HTML, and accessibility.\n";
      
      if (activeQuest) {
        contextStr += `Current Quest: ${activeQuest.title}\n`;
        contextStr += `Current Objectives:\n${activeQuest.objectives.map(o => '- ' + o.description).join('\n')}\n`;
        
        const activeSub = userProgress.submissions[activeQuest.id];
        if (activeSub && activeSub.validationResult && activeSub.validationResult.overallVerdict !== 'pass') {
          const failedObjectives = activeSub.validationResult.objectiveResults?.filter(o => o.verdict === 'fail' || o.passed === false) || [];
          if (failedObjectives.length > 0) {
            contextStr += `Failed Objectives:\n${failedObjectives.map(o => {
              const ruleFeedback = o.failedRules && o.failedRules.length > 0 
                ? ` (Failed rules: ${o.failedRules.join(', ')})`
                : '';
              return `- Objective ${o.objectiveId}: ${o.aiFeedback || 'Verification failed'}${ruleFeedback}`;
            }).join('\n')}\n`;
          }
        }
      }

      contextStr += "Keep your answers concise, encouraging, and focused on guiding the user to the answer rather than just giving code.\n";

      const model = genAI.getGenerativeModel({ 
        model: "gemini-2.5-flash",
        systemInstruction: contextStr
      });

      // Gemini requires the first history item to be 'user'. 
      // Our state 'messages' currently holds history prior to this send.
      // We drop the hardcoded initial mentor greeting (id: '1') to ensure 
      // we don't start with a 'model' role.
      const history = messages
        .filter(m => m.id !== '1')
        .map(m => ({
          role: m.sender === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }]
        }));

      const chat = model.startChat({ history });
      const result = await chat.sendMessage(userText);
      const response = await result.response;
      const text = response.text();

      setMessages(prev => [...prev, { id: Date.now().toString() + '-mentor', sender: 'mentor', text }]);

      // SUCCESS: Only consume credit on a successful API response
      updateProfile({
        stats: {
          ...userProgress.stats,
          mentorQuestionsUsed: creditsUsed + 1,
          lastMentorQuestionDate: new Date().toISOString()
        }
      });
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [...prev, { id: Date.now().toString() + '-error', sender: 'mentor', text: `Connection error: ${err.message}` }]);
    } finally {
      setIsTyping(false);
    }
  }

  return (
    <motion.div initial="hidden" animate="show" className="space-y-6">
      {/* Header */}
      <motion.div variants={lift} className="surface-2 gold-edge rounded-2xl p-6 sm:p-10 relative overflow-hidden">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <span className="kicker">Interactive Workspace</span>
            <h1 className="type-hero display leading-[1.04] text-[var(--color-ink)] mt-2">
              AI <span className="display-accent">Mentor</span>
            </h1>
            <p className="mt-4 max-w-[56ch] text-[15px] leading-[1.7] text-[var(--color-ink-2)] font-light">
              Your intelligent guide. Discuss concepts, ask details, and receive guidance on semantic HTML layouts and accessibility structures.
            </p>
          </div>
          <Bot size={48} className="text-[var(--color-accent)] opacity-80 shrink-0 hidden md:block" />
        </div>
      </motion.div>

      {/* Split chat page */}
      <motion.div variants={lift} className="grid gap-6 md:grid-cols-[1fr_2fr]">
        {/* Mentor profile */}
        <div className="surface-2 rounded-2xl p-6 flex flex-col justify-between gap-6 h-fit">
          <div>
            <span className="kicker">Expert Profile</span>
            <h4 className="display text-base font-medium text-[var(--color-ink)] mt-1.5">Focus Disciplines</h4>
            <div className="mt-4 space-y-2">
              <div className="surface-3 px-3 py-2 rounded-lg border border-[var(--color-rule)] text-xs text-[var(--color-ink-2)]">
                ✓ Document Outline & Landmark roles
              </div>
              <div className="surface-3 px-3 py-2 rounded-lg border border-[var(--color-rule)] text-xs text-[var(--color-ink-2)]">
                ✓ WCAG AA & AAA standard rules
              </div>
              <div className="surface-3 px-3 py-2 rounded-lg border border-[var(--color-rule)] text-xs text-[var(--color-ink-2)]">
                ✓ Keyboard flow & focus highlights
              </div>
            </div>
          </div>

          <div className="border-t border-[var(--color-rule)] pt-5 text-xs text-[var(--color-ink-3)] leading-relaxed flex gap-2">
            <ShieldAlert size={14} className="shrink-0 mt-0.5" />
            <span>Atelier Mentor is trained specifically on modern web standards and design system compliance.</span>
          </div>
        </div>

        {/* Chat box */}
        <div className="surface-2 gold-edge rounded-2xl p-6 flex flex-col h-[500px] justify-between relative">
          
          {/* Header & Badges */}
          <div className="flex justify-between items-center mb-4 pb-4 border-b border-[var(--color-rule)]">
            <span className="mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink-3)]">Live Session</span>
            <span className={`mono text-[10px] uppercase tracking-[0.1em] px-2.5 py-1 rounded-md font-bold ${outOfCredits ? 'bg-red-500/10 text-red-400' : 'bg-[var(--color-accent-10)] text-[var(--color-accent)]'}`}>
              Mentor Credits Remaining: {creditsRemaining} / {creditsLimit} This Week
            </span>
          </div>

          {/* Message view */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4 scrollbar-thin">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl p-4 text-xs leading-relaxed border ${
                    msg.sender === 'user'
                      ? 'bg-[var(--color-accent-06)] border-[var(--color-accent-soft)] text-[var(--color-ink)]'
                      : msg.sender === 'mentor' && msg.id.includes('-error')
                        ? 'bg-red-500/10 border-red-500/20 text-red-400'
                        : 'bg-[var(--color-paper-3)] border-[var(--color-rule)] text-[var(--color-ink-2)]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-xl p-4 border bg-[var(--color-paper-3)] border-[var(--color-rule)] flex gap-1">
                  <span className="animate-bounce inline-block size-1.5 bg-[var(--color-ink-3)] rounded-full [animation-delay:-0.3s]"></span>
                  <span className="animate-bounce inline-block size-1.5 bg-[var(--color-ink-3)] rounded-full [animation-delay:-0.15s]"></span>
                  <span className="animate-bounce inline-block size-1.5 bg-[var(--color-ink-3)] rounded-full"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat input */}
          <div className="flex flex-col gap-3">
            {outOfCredits && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs text-center leading-relaxed">
                You've used all mentor credits for this week. Quest hints and resources are still available. Credits reset every Monday.
              </div>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder={outOfCredits ? "Credits exhausted..." : "Ask a question about interface accessibility..."}
                disabled={isTyping || outOfCredits}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                className="flex-1 bg-[var(--color-paper-3)] border border-[var(--color-rule)] rounded-lg px-4 py-2 text-xs text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)] disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <button
                type="button"
                onClick={handleSend}
                disabled={isTyping || outOfCredits || !inputVal.trim()}
                className="btn btn-primary h-9 w-9 rounded-lg flex items-center justify-center p-0 shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={13} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
