const test = require('node:test')
const assert = require('node:assert/strict')
const { hasContact, totals, responsesFor } = require('./model.js')

test('Достаточно любого одного поля, пустые строки не подходят', () => {
  const values = ['Анна', '+375', '@anna', 'anna@example.com']
  for (const i of values.keys()) {
    assert.ok(hasContact(values.map((value, j) => i === j ? value : '')))
  }
  assert.equal(hasContact([' ', '', '\t', '']), false)
})

test('Отчёт учитывает все траты в копейках, включая перерасход', () => {
  assert.deepEqual(totals(1050, []), { raised: 1050, spent: 0, balance: 1050 })
  assert.deepEqual(totals(1050, [{amount: 950}, {amount: 125}]),
    { raised: 1050, spent: 1075, balance: -25 })
})

test('Волонтёр видит все отклики на своих питомцев и ни одного на чужих', () => {
  const responses = [{petId: 2, id: 3}, {petId: 1, id: 2}, {petId: 2, id: 1}]
  assert.deepEqual(responsesFor(responses, [{id: 2}]), [responses[0], responses[2]])
  assert.deepEqual(responsesFor(responses, []), [])
})

test('Фильтр по питомцу сохраняет все его отклики и исключает чужих питомцев', () => {
  const pets = [{id: 0}, {id: 1}, {id: 2}]
  const entries = [{petId: 0}, {petId: 1}, {petId: 0}, {petId: 3}]
  assert.deepEqual(responsesFor(entries, pets, 0), [entries[0], entries[2]])
  assert.deepEqual(responsesFor(entries, pets, 2), [])
  assert.deepEqual(responsesFor(entries, pets, 3), [])
  assert.deepEqual(responsesFor(entries, pets, null), entries.slice(0, 3))
})
