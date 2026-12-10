import { site } from './site'
import { POLL_MS, visibleMinutes } from './totalsCore.ts'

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
