import { motion } from 'framer-motion'
import { User, Settings, Shield, KeyRound, Bell } from 'lucide-react'

const lift = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
}

export function Profile() {
  return (
    <motion.div initial="hidden" animate="show" className="space-y-6">
      {/* Header */}
      <motion.div variants={lift} className="surface-2 gold-edge rounded-2xl p-6 sm:p-10 relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="grid size-20 place-items-center rounded-2xl gold-fill mono text-2xl font-semibold">
            AK
          </div>
          <div>
            <span className="kicker">Student Settings</span>
            <h1 className="type-hero display leading-[1.04] text-[var(--color-ink)] mt-1">
              Alex <span className="display-accent">Kim</span>
            </h1>
            <p className="mt-2 text-sm text-[var(--color-ink-3)] font-light">
              Level XIV Interface Architect · alex.kim@atelier.edu
            </p>
          </div>
        </div>
      </motion.div>

      {/* Grid of Settings */}
      <motion.div variants={lift} className="grid gap-6 md:grid-cols-[1fr_2fr]">
        {/* Navigation side panel */}
        <div className="surface-2 rounded-2xl p-6 flex flex-col gap-2">
          <button type="button" className="btn btn-ghost h-10 w-full justify-start rounded-xl text-xs px-4 hover:border-[var(--color-accent-soft)] hover:bg-[var(--color-accent-04)] nav-active cursor-pointer">
            <User size={14} className="mr-2" /> Personal Profile
          </button>
          <button type="button" className="btn btn-ghost h-10 w-full justify-start rounded-xl text-xs px-4 hover:border-[var(--color-accent-soft)] hover:bg-[var(--color-accent-04)] cursor-pointer">
            <KeyRound size={14} className="mr-2" /> Security & Auth
          </button>
          <button type="button" className="btn btn-ghost h-10 w-full justify-start rounded-xl text-xs px-4 hover:border-[var(--color-accent-soft)] hover:bg-[var(--color-accent-04)] cursor-pointer">
            <Bell size={14} className="mr-2" /> Notification Settings
          </button>
        </div>

        {/* Content Panel */}
        <div className="surface-2 gold-edge rounded-2xl p-6 sm:p-8 space-y-6">
          <h3 className="type-xl display border-b border-[var(--color-rule)] pb-3">Personal Profile</h3>
          
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink-3)] block mb-2">Display Name</label>
              <input
                type="text"
                defaultValue="Alex Kim"
                className="w-full bg-[var(--color-paper-3)] border border-[var(--color-rule)] rounded-lg px-4 py-2.5 text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
              />
            </div>
            <div>
              <label className="mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink-3)] block mb-2">GitHub Username</label>
              <input
                type="text"
                defaultValue="alexk_dev"
                className="w-full bg-[var(--color-paper-3)] border border-[var(--color-rule)] rounded-lg px-4 py-2.5 text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
              />
            </div>
          </div>

          <div className="pt-3">
            <button type="button" className="btn btn-primary h-11 px-5 cursor-pointer">
              Save Changes
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
