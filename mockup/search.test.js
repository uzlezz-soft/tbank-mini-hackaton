const test = require('node:test')
const assert = require('node:assert/strict')
const matchingPets = require('./search.js')

const pets = [
  { id: 0, name: 'Чип', breed: 'Вельш-корги' },
  { id: 1, name: 'Дымка', breed: 'Британская короткошёрстная' }
]
const liked = new Set([0])

test('Поиск по части клички и породы без учёта регистра и ё', () => {
  assert.deepEqual(matchingPets(pets, ' ШЕРСТ  дым ', liked, false), [pets[1]])
  assert.deepEqual(matchingPets(pets, 'корги', liked, false), [pets[0]])
})

test('Фильтр по лайкам работает вместе с поиском и учитывает снятие лайка', () => {
  assert.deepEqual(matchingPets(pets, '', liked, true), [pets[0]])
  assert.deepEqual(matchingPets(pets, 'Дымка', liked, true), [])
  assert.deepEqual(matchingPets(pets, '', new Set(), true), [])
})
