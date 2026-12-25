import { useSyncExternalStore } from 'react'
import { POLL_MS, fetchTotals } from './totals'
import { nextTotals, type TotalsState } from './totalsCore.ts'

/** One fetch and one refresh timer for the whole page, however many places show the number. */
let state: TotalsState = { status: 'pending' }
const listeners = new Set<() => void>()
let timer = 0
let busy = false

async function tick() {
  window.clearTimeout(timer)
  if (busy) return
  if (!document.hidden) {
    busy = true
    state = nextTotals(state, await fetchTotals(AbortSignal.timeout(8000)))
    busy = false
    listeners.forEach((l) => l())
  }
  if (listeners.size) timer = window.setTimeout(tick, POLL_MS)
}

/** A tab opened in the background asks as soon as it is looked at. */
function onVisible() {
  if (!document.hidden && state.status === 'pending') tick()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (listeners.size === 1) {
    document.addEventListener('visibilitychange', onVisible)
    tick()
  }
  return () => {
    listeners.delete(listener)
    if (!listeners.size) {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }
}

export const useTotals = () => useSyncExternalStore(subscribe, () => state)
