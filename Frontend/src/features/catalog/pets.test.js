import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chips, contactsRequest, filtersFromQuery, filtersToQuery, noFilters, petsQuery, stepId } from './pets.js'

test('petsQuery skips empty filters, maps age range and leaves likes to the browser', () => {
  assert.equal(petsQuery({ ...noFilters, q: '  ', liked: '1' }), '')
  const params = new URLSearchParams(petsQuery({ species: 'cat', sex: 'female', city: 'Москва', age: 'young', q: ' рыжий кот ', liked: '' }))
  assert.deepEqual(Object.fromEntries(params), {
    species: 'cat', sex: 'female', city: 'Москва', minAgeMonths: '12', maxAgeMonths: '47', q: 'рыжий кот',
  })
})

test('filters survive a round trip through the address bar', () => {
  const filters = { ...noFilters, city: 'Казань', sex: 'male', liked: '1' }
  assert.equal(filtersToQuery(filters), '?city=%D0%9A%D0%B0%D0%B7%D0%B0%D0%BD%D1%8C&sex=male&liked=1')
  assert.deepEqual(filtersFromQuery(filtersToQuery(filters)), filters)
  assert.deepEqual(filtersFromQuery('?utm=x'), noFilters)
  assert.equal(filtersToQuery(noFilters), '')
})

test('chips name active filters and skip unknown values', () => {
  assert.deepEqual(chips({ ...noFilters, city: 'Москва', species: 'dog', age: 'baby', liked: '1', sex: 'nobody' }), [
    { key: 'city', label: 'Москва' },
    { key: 'species', label: 'Собаки' },
    { key: 'age', label: 'До года' },
    { key: 'liked', label: 'Понравившиеся мне', liked: true },
  ])
})

test('stepId wraps around both ends and starts from the first pet when current is gone', () => {
  const pets = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
  assert.equal(stepId(pets, 'c', 1), 'a')
  assert.equal(stepId(pets, 'a', -1), 'c')
  assert.equal(stepId(pets, 'gone', 1), 'b')
})

test('contactsRequest needs at least one contact and drops blank ones', () => {
  assert.equal(contactsRequest({ name: ' ', phone: '', telegram: '', email: '' }), null)
  assert.deepEqual(contactsRequest({ name: '', phone: '', telegram: ' @ivan ', email: '' }), {
    name: null, phone: null, telegram: '@ivan', email: null,
  })
})
