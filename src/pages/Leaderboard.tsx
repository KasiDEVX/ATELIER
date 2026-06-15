import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Trophy, Crown, ArrowLeft } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { LeaderboardEntry, LeaderboardCategory } from '../types/leaderboard'
import { UserProgress } from '../data/userProgress'
import { avatars } from '../data/avatars'

interface LeaderboardProps {
  userProgress: UserProgress;
  performanceMode?: 'auto' | 'high-performance';
  onBack?: () => void;
}

const appleEase: [number, number, number, number] = [0.16, 1, 0.3, 1];

const lift = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: appleEase } },
}

const listReveal = {
  hidden: { opacity: 0, y: 15 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.05,
      duration: 0.7,
      ease: appleEase
    }
  })
}

export function Leaderboard({ userProgress, performanceMode = 'auto', onBack }: LeaderboardProps) {
  const reducedMotion = useReducedMotion()
  const disableHeavyFx = performanceMode === 'high-performance' || reducedMotion
  
  const [category, setCategory] = useState<LeaderboardCategory>('weekly')
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [currentUserEntry, setCurrentUserEntry] = useState<LeaderboardEntry | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true;
    
    async function fetchLeaderboard() {
      setIsLoading(true);
      try {
        let sortColumn = 'weekly_xp';
        if (category === 'momentum') sortColumn = 'momentum';
        if (category === 'allTime') sortColumn = 'total_xp';

        const { data, error } = await supabase
          .from('leaderboard_view')
          .select('*')
          .order(sortColumn, { ascending: false })
          .limit(50);

        if (error) throw error;
        
        if (isMounted && data) {
          setEntries(data as LeaderboardEntry[]);
          const found = data.find(e => e.player_tag === userProgress.playerTag);
          if (found) {
            setCurrentUserEntry(found as LeaderboardEntry);
          } else {
            const { data: userData, error: userError } = await supabase
              .from('leaderboard_view')
              .select('*')
              .eq('player_tag', userProgress.playerTag)
              .single();
              
            if (!userError && userData) {
              setCurrentUserEntry(userData as LeaderboardEntry);
            }
          }
        }
      } catch (err) {
        console.error("Failed to fetch leaderboard", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    fetchLeaderboard();
    return () => { isMounted = false; }
  }, [category, userProgress.playerTag]);

  const getRankValue = (entry: LeaderboardEntry) => {
    if (category === 'momentum') return entry.rank_momentum;
    if (category === 'allTime') return entry.rank_total_xp;
    return entry.rank_weekly_xp;
  }

  const getScoreValue = (entry: LeaderboardEntry) => {
    if (category === 'momentum') return entry.momentum;
    if (category === 'allTime') return entry.total_xp;
    return entry.weekly_xp;
  }

  const getScoreLabel = () => {
    if (category === 'momentum') return 'Momentum';
    if (category === 'allTime') return 'Total XP';
    return 'Weekly XP';
  }

  const getChampionLabel = () => {
    if (category === 'allTime') return 'Forge Champion';
    if (category === 'momentum') return 'Momentum Leader';
    return 'Weekly Champion';
  }

  const getAvatarChar = (name: string | null) => {
    return name ? name.substring(0, 2).toUpperCase() : '?';
  }

  const top3 = entries.slice(0, 3);
  const listEntries = entries.slice(3);

  return (
    <motion.div initial="hidden" animate="show" className="space-y-6 relative">
      {/* Header */}
      <motion.div variants={lift} className="surface-2 gold-edge rounded-2xl p-6 sm:p-10 relative overflow-hidden">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            {onBack && (
              <button
                onClick={onBack}
                className="group flex items-center gap-2 text-[var(--color-ink-3)] hover:text-[var(--color-accent)] transition-colors mb-6 text-sm font-semibold"
              >
                <div className="bg-[var(--color-paper)] border border-[var(--color-rule-2)] group-hover:border-[var(--color-accent-20)] p-1.5 rounded-lg transition-colors">
                  <ArrowLeft size={16} />
                </div>
                Return to Dashboard
              </button>
            )}
            <span className="kicker">Competitive Rank</span>
            <h1 className="type-hero display leading-[1.04] text-[var(--color-ink)] mt-2">
              Global <span className="display-accent">Leaderboard</span>
            </h1>
            <p className="mt-4 max-w-[56ch] text-[15px] leading-[1.7] text-[var(--color-ink-2)] font-light">
              Compete with students globally. Gain XP by completing lessons, verifying accessible structures, and optimizing responsive pages.
            </p>
          </div>
          <Trophy size={48} className="text-[var(--color-accent)] opacity-80 shrink-0 hidden md:block" />
        </div>
      </motion.div>

      {/* TABS */}
      <motion.div variants={lift} className="flex gap-2">
        {(['weekly', 'momentum', 'allTime'] as LeaderboardCategory[]).map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              category === cat 
                ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)] shadow-md' 
                : 'bg-[var(--color-paper-2)] text-[var(--color-ink-3)] hover:text-[var(--color-ink)] hover:bg-[var(--color-paper-3)]'
            }`}
          >
            {cat === 'weekly' && 'Weekly XP'}
            {cat === 'momentum' && 'Momentum'}
            {cat === 'allTime' && 'All Time'}
          </button>
        ))}
      </motion.div>

      {/* Main Board */}
      <motion.div variants={lift} className="surface-2 rounded-2xl overflow-hidden min-h-[500px] relative">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-[var(--color-accent)] animate-pulse">Loading rankings...</div>
          </div>
        ) : (
          <>
            {/* Top 3 Podium */}
            {entries.length > 0 ? (
              <div className="px-6 sm:px-10">
                <div className="grid grid-cols-3 gap-4 mb-8 pt-12">
                  {/* Second Place */}
                  {top3[1] && (
                    <motion.div variants={disableHeavyFx ? {} : listReveal} custom={1} initial="hidden" animate="show" className="flex flex-col items-center justify-end mt-12 relative group">
                      <div className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-opacity bg-[var(--color-paper)] border border-[var(--color-rule-2)] px-3 py-1.5 rounded-lg shadow-xl text-xs font-semibold whitespace-nowrap z-20">
                        {getScoreValue(top3[1]).toLocaleString()} {getScoreLabel()}
                      </div>
                      <div className={`grid size-16 place-items-center rounded-2xl surface-2 border-2 border-slate-300 shadow-[0_0_20px_rgba(203,213,225,0.1)] mb-4 z-10 ${!disableHeavyFx ? 'hover:scale-105 transition-transform duration-500 ease-out' : ''}`}>
                        <span className="mono text-2xl text-slate-300 font-bold">{getAvatarChar(top3[1].display_name)}</span>
                      </div>
                      <div className="w-full bg-slate-800/40 border-t-2 border-slate-400 rounded-t-xl pt-4 pb-6 flex flex-col items-center">
                        <span className="text-xl font-display font-bold text-slate-300">#2</span>
                        <span className="text-sm font-semibold text-[var(--color-ink)] mt-2 line-clamp-1 px-2">{top3[1].display_name}</span>
                        <span className="text-[10px] mono text-[var(--color-ink-3)] mt-1">LVL {top3[1].level}</span>
                      </div>
                    </motion.div>
                  )}

                  {/* First Place */}
                  {top3[0] && (
                    <motion.div variants={disableHeavyFx ? {} : listReveal} custom={0} initial="hidden" animate="show" className="flex flex-col items-center justify-end relative z-10 group">
                      <div className="absolute -top-20 flex flex-col items-center">
                        <div className="bg-[var(--color-accent-10)] border border-[var(--color-accent-20)] px-3 py-1 rounded-full flex items-center gap-1.5 mb-4 shadow-lg shadow-[var(--color-accent-10)]">
                          <Crown size={12} className="text-[var(--color-accent)]" />
                          <span className="text-[10px] font-bold text-[var(--color-accent)] uppercase tracking-wider">{getChampionLabel()}</span>
                        </div>
                      </div>
                      <div className={`grid size-20 place-items-center rounded-2xl gold-fill border-2 border-[#FFE270] mb-4 z-10 transform scale-110 ${!disableHeavyFx ? 'gold-glow-animated hover:scale-125 transition-transform duration-500 ease-out' : 'shadow-[0_0_30px_rgba(255,193,7,0.2)]'}`}>
                        <span className="mono text-3xl text-amber-900 font-bold">{getAvatarChar(top3[0].display_name)}</span>
                      </div>
                      <div className="w-full bg-amber-500/10 border-t-2 border-amber-400 rounded-t-xl pt-4 pb-8 flex flex-col items-center relative">
                        <span className="text-2xl font-display font-bold text-amber-400">#1</span>
                        <span className="text-base font-bold text-[var(--color-ink)] mt-2 line-clamp-1 px-2">{top3[0].display_name}</span>
                        <span className="text-xs font-bold text-[var(--color-accent)] mt-1">{getScoreValue(top3[0]).toLocaleString()} <span className="text-[10px] text-amber-500/60 uppercase">{getScoreLabel()}</span></span>
                      </div>
                    </motion.div>
                  )}

                  {/* Third Place */}
                  {top3[2] && (
                    <motion.div variants={disableHeavyFx ? {} : listReveal} custom={2} initial="hidden" animate="show" className="flex flex-col items-center justify-end mt-16 relative group">
                      <div className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-opacity bg-[var(--color-paper)] border border-[var(--color-rule-2)] px-3 py-1.5 rounded-lg shadow-xl text-xs font-semibold whitespace-nowrap z-20">
                        {getScoreValue(top3[2]).toLocaleString()} {getScoreLabel()}
                      </div>
                      <div className={`grid size-14 place-items-center rounded-2xl surface-2 border-2 border-amber-700/50 shadow-[0_0_15px_rgba(180,83,9,0.1)] mb-4 z-10 ${!disableHeavyFx ? 'hover:scale-105 transition-transform duration-500 ease-out' : ''}`}>
                        <span className="mono text-xl text-amber-700/80 font-bold">{getAvatarChar(top3[2].display_name)}</span>
                      </div>
                      <div className="w-full bg-amber-900/20 border-t-2 border-amber-700/40 rounded-t-xl pt-4 pb-4 flex flex-col items-center">
                        <span className="text-lg font-display font-bold text-amber-600/80">#3</span>
                        <span className="text-sm font-semibold text-[var(--color-ink)] mt-2 line-clamp-1 px-2">{top3[2].display_name}</span>
                        <span className="text-[10px] mono text-[var(--color-ink-3)] mt-1">LVL {top3[2].level}</span>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* List (Rank 4+) */}
                {listEntries.length > 0 && (
                  <div className="space-y-1 pb-10">
                    {listEntries.map((entry, index) => (
                      <motion.div
                        key={entry.user_id}
                        variants={disableHeavyFx ? {} : listReveal}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, margin: "0px 0px -50px 0px" }}
                        custom={index % 20}
                        className={`flex items-center justify-between p-3 rounded-lg transition-all ${
                          entry.player_tag === userProgress.playerTag
                            ? 'gold-edge bg-[var(--color-paper)] relative z-10'
                            : 'hover:bg-[var(--color-paper-2)] border border-transparent hover:border-[var(--color-accent-soft)] hover:shadow-[inset_0_0_15px_rgba(var(--color-accent-rgb),0.05)]'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <span className={`w-8 text-right font-mono text-sm font-bold ${
                            entry.player_tag === userProgress.playerTag ? 'text-[var(--color-accent)]' : 'text-[var(--color-ink-3)]'
                          }`}>
                            #{getRankValue(entry)}
                          </span>
                          <div className={`grid size-10 place-items-center rounded-lg ${
                            entry.player_tag === userProgress.playerTag ? 'gold-fill' : 'surface-3'
                          }`}>
                            <span className={`mono text-sm font-bold ${
                              entry.player_tag === userProgress.playerTag ? 'text-amber-900' : 'text-[var(--color-ink-2)]'
                            }`}>{getAvatarChar(entry.display_name)}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className={`font-semibold ${
                              entry.player_tag === userProgress.playerTag ? 'text-[var(--color-accent-3)]' : 'text-[var(--color-ink)]'
                            }`}>{entry.display_name}</span>
                            <span className="text-[10px] text-[var(--color-ink-3)] uppercase tracking-wider">Level {entry.level}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <span className={`font-mono text-sm ${
                            entry.player_tag === userProgress.playerTag ? 'text-[var(--color-accent)] font-bold' : 'text-[var(--color-ink-2)]'
                          }`}>
                            {getScoreValue(entry).toLocaleString()} <span className="text-[10px] uppercase opacity-70 ml-0.5">XP</span>
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 text-[var(--color-ink-3)]">
                No players on the leaderboard yet.
              </div>
            )}
          </>
        )}
      </motion.div>

      {/* Sticky User Card */}
      {!isLoading && currentUserEntry && (
        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, ease: appleEase, duration: 0.8 }}
          className={`sticky bottom-6 left-0 right-0 max-w-2xl mx-auto gold-edge rounded-xl shadow-2xl z-50 p-4 flex items-center justify-between ${disableHeavyFx ? 'bg-[var(--color-paper)]' : 'glass'}`}
        >
          <div className="flex items-center gap-4">
            <span className="w-12 text-center text-[10px] font-semibold text-[var(--color-ink-3)] uppercase tracking-widest">
              You
            </span>
            <div className="grid size-12 place-items-center rounded-lg gold-fill">
              <span className="mono text-lg font-bold text-amber-900">{getAvatarChar(currentUserEntry.display_name)}</span>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-[var(--color-accent-3)] text-lg">#{getRankValue(currentUserEntry)}</span>
              <span className="text-xs text-[var(--color-ink-2)]">Level {currentUserEntry.level}</span>
            </div>
          </div>
          <div className="text-right">
             <div className="font-mono text-xl font-bold text-[var(--color-accent)]">
               {getScoreValue(currentUserEntry).toLocaleString()} <span className="text-xs uppercase opacity-70">XP</span>
             </div>
             <div className="text-[10px] text-[var(--color-ink-3)] mt-0.5 uppercase tracking-wider">{getScoreLabel()}</div>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
