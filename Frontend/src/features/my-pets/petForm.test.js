import { test } from 'node:test'
import assert from 'node:assert/strict'
import { emptyPet, toPetForm, toPetRequest } from './petForm.js'

test('toPetRequest combines age, splits lists and nulls empty optional fields', () => {
  const request = toPetRequest({
    ...emptyPet, name: ' Барсик ', years: '1', months: '6', description: 'Ласковый ',
    traits: 'Спокойный, , любопытный ', care: '', breed: '  ', weightKg: '', photos: ['/api/photos/1'], shelterId: 's1',
  })
  assert.deepEqual(request, {
    name: 'Барсик', species: 'cat', sex: 'male', breed: null, ageMonths: 18, weightKg: null,
    description: 'Ласковый', traits: ['Спокойный', 'любопытный'], care: [], photos: ['/api/photos/1'], shelterId: 's1',
  })
  assert.equal(toPetRequest({ ...emptyPet, weightKg: '4.5' }).weightKg, 4.5)
  assert.equal(toPetRequest(emptyPet).ageMonths, 0)
  assert.equal(toPetRequest(emptyPet).shelterId, null)
})

test('toPetForm round-trips a saved pet back to the same request', () => {
  const pet = {
    name: 'Лада', species: 'dog', sex: 'female', breed: 'Овчарка', ageMonths: 37, weightKg: 24,
    description: 'Спокойная', traits: ['Верная'], care: ['Привита', 'Стерилизована'],
    photos: ['/seed/lada.jpg'], shelter: { id: 's2' },
  }
  const { shelter, ...fields } = pet
  assert.deepEqual(toPetRequest(toPetForm(pet)), { ...fields, shelterId: 's2' })
})
