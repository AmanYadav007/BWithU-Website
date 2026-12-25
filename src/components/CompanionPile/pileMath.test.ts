import assert from 'node:assert/strict'
import { test } from 'node:test'
import { diameters, sizeFactors, spawnOrder } from './pileMath.ts'

const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length

test('size factors are stable and inside the range', () => {
  const f = sizeFactors(80, 0.4)
  assert.deepEqual(f, sizeFactors(80, 0.4))
  assert.ok(f.every((v) => v >= 0.8 && v <= 1.08))
})

test('circles shrink to fit small containers', () => {
  const f = sizeFactors(24, 0.4)
  const wide = mean(diameters(1168, 522, 116, 0.4, f))
  const narrow = mean(diameters(300, 522, 116, 0.4, f))
  assert.ok(wide > 100 && wide <= 120, String(wide))
  assert.ok(narrow > 50 && narrow < 62, String(narrow))
})

test('the same companion is never spawned twice in a row', () => {
  const ids = ['a', 'b', 'c', 'd', 'a', 'b', 'c', 'd']
  for (let n = 0; n < 200; n++) {
    const order = spawnOrder(ids, 24)
    assert.equal(order.length, 24)
    assert.ok(order.every((v, i) => i === 0 || ids[v] !== ids[order[i - 1]]))
  }
})
