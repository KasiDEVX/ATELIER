import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquareText, Sparkles, Send, ShieldAlert, Bot } from 'lucide-react'

const lift = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
}

interface Message {
  id: string
  sender: 'user' | 'mentor'
  text: string
}

export function Mentor() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', sender: 'mentor', text: "Welcome to the Atelier Mentor space. I'm your AI Guide. How can I assist you on your path to mastering interface accessibility?" }
  ])
  const [inputVal, setInputVal] = useState('')

  const handleSend = () => {
    if (!inputVal.trim()) return
    const newMsg: Message = { id: Date.now().toString(), sender: 'user', text: inputVal }
    setMessages(prev => [...prev, newMsg])
    setInputVal('')

    // Simulate mentor response
    setTimeout(() => {
      const responses = [
        "That's an important point. Ensure your input elements have associated label elements. This is the cornerstone of form accessibility.",
        "When managing keyboard navigation, consider tab indices. Elements should focus in the reading order, and focus indicators must remain highly visible.",
        "ARIA attributes should be used when native HTML elements are insufficient. Rule 1 of ARIA is: use semantic elements first whenever possible."
      ]
      const randResp = responses[Math.floor(Math.random() * responses.length)]
      setMessages(prev => [...prev, { id: Date.now().toString() + '-mentor', sender: 'mentor', text: randResp }])
    }, 1000)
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
        <div className="surface-2 rounded-2xl p-6 flex flex-col justify-between gap-6">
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
        <div className="surface-2 gold-edge rounded-2xl p-6 flex flex-col h-[420px] justify-between">
          {/* Message view */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4 scrollbar-thin">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-xl p-4 text-xs leading-relaxed border ${
                    msg.sender === 'user'
                      ? 'bg-[var(--color-accent-06)] border-[var(--color-accent-soft)] text-[var(--color-ink)]'
                      : 'bg-[var(--color-paper-3)] border-[var(--color-rule)] text-[var(--color-ink-2)]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* Chat input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Ask a question about interface accessibility..."
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="flex-1 bg-[var(--color-paper-3)] border border-[var(--color-rule)] rounded-lg px-4 py-2 text-xs text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
            />
            <button
              type="button"
              onClick={handleSend}
              className="btn btn-primary h-9 w-9 rounded-lg flex items-center justify-center p-0 shrink-0 cursor-pointer"
            >
              <Send size={13} />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
