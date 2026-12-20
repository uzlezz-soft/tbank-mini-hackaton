import { test } from 'node:test'
import assert from 'node:assert/strict'
import { barShares, todayUtc } from './report.js'

test('barShares scales amounts to the largest one', () => {
  assert.deepEqual(barShares([6200, 3100, 0]), [100, 50, 0])
})

test('barShares keeps all bars empty when nothing was spent', () => {
  assert.deepEqual(barShares([0, 0, 0]), [0, 0, 0])
  assert.deepEqual(barShares([]), [])
})

test('todayUtc uses the UTC date the backend compares against', () => {
  assert.equal(todayUtc(new Date('2026-12-20T23:30:00-03:00')), '2026-12-21')
})
