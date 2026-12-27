import { soundAssetUrls } from './soundAssetUrls'

export type SoundEvent = 'correct' | 'incorrect' | 'questComplete' | 'achievement' | 'rankUp'

const filenames: Record<SoundEvent, string> = {
  correct: 'correct.mp3',
  incorrect: 'incorrect.mp3',
  questComplete: 'quest-complete.mp3',
  achievement: 'achievement.mp3',
  rankUp: 'rank-up.mp3',
}

// Short answer ticks are quieter than sustained reward stingers. Keep the
// former fully audible without letting a rank-up overwhelm other feedback.
const volume: Record<SoundEvent, number> = {
  correct: 1.0,
  incorrect: 1.0,
  questComplete: 0.9,
  achievement: 0.85,
  rankUp: 0.65,
}

const STORAGE_KEY = 'atelier:sound-muted'
let mutedInMemory = false
let storageWriteFailed = false
const listeners = new Set<() => void>()
let active: HTMLAudioElement | undefined
const failed = new Set<string>()

export function getSoundMuted(): boolean {
  if (storageWriteFailed) return mutedInMemory
  try {
    const stored = globalThis.localStorage?.getItem(STORAGE_KEY)
    return stored === null || stored === undefined ? mutedInMemory : stored === 'true'
  } catch {
    return mutedInMemory
  }
}

function stopActive(): void {
  if (!active) return
  const audio = active
  active = undefined
  try { audio.pause() } catch { /* Audio should never block learning. */ }
}

export function setSoundMuted(muted: boolean): void {
  mutedInMemory = muted
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, String(muted))
    storageWriteFailed = false
  } catch {
    storageWriteFailed = true
  }
  if (muted) stopActive()
  listeners.forEach((listener) => listener())
}

export function subscribeSoundMute(listener: () => void): () => void {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      if (getSoundMuted()) stopActive()
      listener()
    }
  }
  globalThis.addEventListener?.('storage', onStorage)
  return () => {
    listeners.delete(listener)
    globalThis.removeEventListener?.('storage', onStorage)
  }
}

export const hasSoundAssets = Object.values(filenames).some(
  (name) => Boolean(soundAssetUrls['../assets/sounds/' + name]),
)

/** Call only from genuine feedback/reward events, never render or hydration. */
export function playSound(event: SoundEvent): void {
  try {
    if (getSoundMuted() || typeof Audio === 'undefined') return
    const url = soundAssetUrls['../assets/sounds/' + filenames[event]]
    if (!url || failed.has(url)) return

    // Do not stack several feedback clips or leave one running after mute.
    stopActive()
    const audio = new Audio(url)
    active = audio
    audio.volume = volume[event]
    audio.addEventListener('ended', () => {
      if (active === audio) active = undefined
    }, { once: true })
    audio.addEventListener('error', () => {
      failed.add(url)
      if (active === audio) active = undefined
    }, { once: true })
    void audio.play().catch(() => {
      // Policy/autoplay rejection is temporary: a future click can play again.
      if (active === audio) active = undefined
    })
  } catch { /* Unsupported, blocked, or missing audio is harmless. */ }
}
