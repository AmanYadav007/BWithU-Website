import assert from 'node:assert/strict'
import { test } from 'node:test'

import { handoffFace, isPlainClick } from './handoff.ts'

const APP = 'https://app.bwithu.live/'

test('call links to the app get the hand-off, with their face', () => {
  assert.equal(handoffFace('https://app.bwithu.live/?face=aiko', APP), 'aiko')
  assert.equal(handoffFace('https://app.bwithu.live/?face=zara', APP), 'zara')
})

test('other app pages and other sites do not', () => {
  assert.equal(handoffFace('https://app.bwithu.live/#/feedback', APP), null)
  assert.equal(handoffFace('https://app.bwithu.live/ui/privacy.html', APP), null)
  assert.equal(handoffFace('https://app.bwithu.live/', APP), null)
  assert.equal(handoffFace('https://example.com/?face=aiko', APP), null)
  assert.equal(handoffFace('https://app.bwithu.live/?face=leo', APP), null)
  assert.equal(handoffFace('not a url', APP), null)
})

test('works against a local app too', () => {
  assert.equal(handoffFace('http://localhost:5311/?face=maya', 'http://localhost:5311/'), 'maya')
})

test('only a plain click is taken over', () => {
  const base = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false }
  assert.equal(isPlainClick(base), true)
  assert.equal(isPlainClick({ ...base, metaKey: true }), false)
  assert.equal(isPlainClick({ ...base, button: 1 }), false)
})
