import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MIN_MINUTES_TO_SHOW, visibleMinutes } from './totalsCore.ts'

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
