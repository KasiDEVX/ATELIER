/** Optional local clips, generated/exported separately. No runtime API calls. */
function localClips(): Record<string, string> {
  try {
    return import.meta.glob<string>(
      ['../assets/sounds/correct.mp3', '../assets/sounds/incorrect.mp3', '../assets/sounds/quest-complete.mp3', '../assets/sounds/achievement.mp3', '../assets/sounds/rank-up.mp3'],
      { eager: true, query: '?url', import: 'default' },
    )
  } catch {
    // Non-Vite test/SSR tooling may not provide import.meta.glob.
    return {}
  }
}
export const soundAssetUrls = localClips()
