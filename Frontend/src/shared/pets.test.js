import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatAge } from './pets.js'

test('formatAge declines years and months in Russian', () => {
  assert.equal(formatAge(0), 'меньше месяца')
  assert.equal(formatAge(3), '3 месяца')
  assert.equal(formatAge(11), '11 месяцев')
  assert.equal(formatAge(12), '1 год')
  assert.equal(formatAge(21), '1 год 9 месяцев')
  assert.equal(formatAge(11 * 12 + 1), '11 лет 1 месяц')
  assert.equal(formatAge(22 * 12), '22 года')
})
