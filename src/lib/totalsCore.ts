/** The stat stays hidden below this many minutes, so a young number never shows. Change it here only. */
export const MIN_MINUTES_TO_SHOW = 500
/** Refresh rarely: the number moves slowly and the endpoint is public. */
export const POLL_MS = 3 * 60_000

/** The real number of minutes, or null when the fetch fails, the reply is not a sane number, or it is below the threshold. */
export function visibleMinutes(data: unknown, min = MIN_MINUTES_TO_SHOW): number | null {
  const n = (data as { total_minutes?: unknown } | null)?.total_minutes
  if (typeof n !== 'number' || !Number.isFinite(n) || n < min) return null
  return Math.floor(n)
}


/** People in a call right now, or null when there are none or the reply is not sane. Zero is never shown. */
export function visibleLive(data: unknown): number | null {
  const n = (data as { live_calls?: unknown } | null)?.live_calls
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 1) return null
  return Math.floor(n)
}
