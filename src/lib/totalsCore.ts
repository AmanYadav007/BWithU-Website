/** The stat stays hidden below this many minutes, so a young number never shows. Change it here only. */
export const MIN_MINUTES_TO_SHOW = 500
export const POLL_MS = 30_000

/** The real number of minutes, or null when the fetch fails, the reply is not a sane number, or it is below the threshold. */
export function visibleMinutes(data: unknown, min = MIN_MINUTES_TO_SHOW): number | null {
  const n = (data as { total_minutes?: unknown } | null)?.total_minutes
  if (typeof n !== 'number' || !Number.isFinite(n) || n < min) return null
  return Math.floor(n)
}

