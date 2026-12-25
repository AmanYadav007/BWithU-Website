import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MIN_MINUTES_TO_SHOW, nextTotals, visibleLive, visibleMinutes } from './totalsCore.ts'

test('hidden below the threshold', () => {
  assert.equal(visibleMinutes({ total_minutes: MIN_MINUTES_TO_SHOW - 1 }), null)
  assert.equal(visibleMinutes({ total_minutes: 0 }), null)
})
test('shown at or above the threshold, whole number', () => {
  assert.equal(visibleMinutes({ total_minutes: MIN_MINUTES_TO_SHOW }), MIN_MINUTES_TO_SHOW)
  assert.equal(visibleMinutes({ total_minutes: 1234.9 }), 1234)
})
test('broken replies are hidden', () => {
  for (const bad of [null, undefined, {}, { total_minutes: '900' }, { total_minutes: NaN }, { total_minutes: Infinity }, 'x']) {
    assert.equal(visibleMinutes(bad), null)
  }
})
test('live callers: never zero, never broken', () => {
  assert.equal(visibleLive({ live_calls: 0 }), null)
  assert.equal(visibleLive({ live_calls: -2 }), null)
  assert.equal(visibleLive({ live_calls: '3' }), null)
  assert.equal(visibleLive(null), null)
  assert.equal(visibleLive({ live_calls: 1 }), 1)
  assert.equal(visibleLive({ live_calls: 4.7 }), 4)
})
test('state: a number is shown, a first failure hides, a failed refresh keeps the last good number', () => {
  const ready = nextTotals({ status: 'pending' }, { minutes: 715, live: null })
  assert.deepEqual(ready, { status: 'ready', minutes: 715, live: null })
  assert.deepEqual(nextTotals({ status: 'pending' }, null), { status: 'hidden' })
  assert.equal(nextTotals(ready, null), ready)
})
