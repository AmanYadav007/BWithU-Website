import { site } from './site'
import { POLL_MS, visibleLive, visibleMinutes } from './totalsCore.ts'

export { POLL_MS }

/** Public, read-only endpoint on the app server: {"total_minutes": int, "live_calls": int}. VITE_TOTALS_URL is for local tests. */
export const TOTALS_URL: string = import.meta.env.VITE_TOTALS_URL || `${site.app}bwithu/public/totals`

export async function fetchMinutes(signal?: AbortSignal): Promise<number | null> {
  try {
    const r = await fetch(TOTALS_URL, { signal, headers: { Accept: 'application/json' } })
    if (!r.ok) return null
    return visibleMinutes(await r.json())
  } catch {
    return null
  }
}

/** Minutes and live callers in one request. Null when the fetch fails or the minutes are below the threshold (live is then not shown either). */
export async function fetchTotals(signal?: AbortSignal): Promise<{ minutes: number; live: number | null } | null> {
  try {
    const r = await fetch(TOTALS_URL, { signal, headers: { Accept: 'application/json' } })
    if (!r.ok) return null
    const data = await r.json()
    const minutes = visibleMinutes(data)
    return minutes === null ? null : { minutes, live: visibleLive(data) }
  } catch {
    return null
  }
}
