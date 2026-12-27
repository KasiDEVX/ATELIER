/** Profile and reward celebrations use the same level thresholds. */
export function getRank(level: number): string {
  if (level < 5) return 'Novice'
  if (level < 10) return 'Apprentice'
  if (level < 20) return 'Journeyman'
  if (level < 30) return 'Expert'
  if (level < 50) return 'Master'
  return 'Grandmaster'
}
