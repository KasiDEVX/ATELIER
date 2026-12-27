/** Never trust a saved URL or a value that bypassed the text field. */
const repoPattern = /^https:\/\/(?:www\.)?github\.com\/([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/([A-Za-z0-9_.-]{1,100})\/?$/i
export const MAX_SOURCE_CHARS = 100_000
export function safeGitHubRepoUrl(input: unknown): string | null {
  if (typeof input !== 'string' || input.length > 256) return null
  const match = repoPattern.exec(input.trim())
  if (!match || match[2] === '.' || match[2] === '..') return null
  const [, owner, repo] = match
  if (!/[A-Za-z0-9]/.test(repo)) return null
  return 'https://github.com/' + owner + '/' + repo
}
