import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, X } from 'lucide-react'

interface LevelUpModalProps {
  isOpen: boolean
  level: number
  onClose: () => void
}

export function LevelUpModal({ isOpen, level, onClose }: LevelUpModalProps) {
  // Convert level to Roman numerals
  const toRoman = (num: number): string => {
    const lookup: Record<string, number> = { M: 1000, CM: 900, D: 500, CD: 400, C: 100, XC: 90, L: 50, XL: 40, X: 10, IX: 9, V: 5, IV: 4, I: 1 }
    let temp = num
    let roman = ''
    for (const i in lookup) {
      while (temp >= lookup[i]) {
        roman += i
        temp -= lookup[i]
      }
    }
    return roman || 'I'
  }

  const romanLevel = toRoman(level)

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="surface-2 gold-edge relative z-10 w-full max-w-md overflow-hidden rounded-2xl p-8 shadow-2xl text-center"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-[var(--color-ink-3)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X size={16} />
            </button>

            {/* Trophy Icon with gentle float animation */}
            <div className="flex justify-center mb-6">
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="grid size-16 place-items-center rounded-2xl gold-fill shadow-lg"
              >
                <Trophy size={28} strokeWidth={1.8} />
              </motion.div>
            </div>

            <span className="kicker">Ascension achieved</span>
            <h2 className="type-2xl display text-[var(--color-ink)] mt-2">
              Level <span className="gold-text">{romanLevel}</span>
            </h2>
            <p className="mt-4 text-sm text-[var(--color-ink-2)] leading-relaxed">
              Your mastery in Interface Design and Accessibility has expanded. You have unlocked new challenges and advanced resources.
            </p>

            <button
              onClick={onClose}
              className="btn btn-primary w-full h-12 mt-8 font-semibold cursor-pointer"
            >
              Acknowledge Mastery
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
export default LevelUpModal
