import { test } from 'node:test'
import assert from 'node:assert/strict'
import { noFilters, petsQuery, stepId } from './pets.js'

test('petsQuery skips empty filters and maps age range to months', () => {
  assert.equal(petsQuery({ ...noFilters, q: '  ' }), '')
  const params = new URLSearchParams(petsQuery({ species: 'cat', sex: 'female', city: 'Москва', age: 'young', q: ' барс ' }))
  assert.deepEqual(Object.fromEntries(params), {
    species: 'cat', sex: 'female', city: 'Москва', minAgeMonths: '12', maxAgeMonths: '47', q: 'барс',
  })
})

test('stepId wraps around both ends and starts from the first pet when current is gone', () => {
  const pets = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
  assert.equal(stepId(pets, 'c', 1), 'a')
  assert.equal(stepId(pets, 'a', -1), 'c')
  assert.equal(stepId(pets, 'gone', 1), 'b')
})
