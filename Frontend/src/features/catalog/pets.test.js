import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fieldErrors, formatAge, petsQuery, toPetRequest } from './pets.js'

test('formatAge declines years and months in Russian', () => {
  assert.equal(formatAge(0), 'меньше месяца')
  assert.equal(formatAge(3), '3 месяца')
  assert.equal(formatAge(11), '11 месяцев')
  assert.equal(formatAge(12), '1 год')
  assert.equal(formatAge(21), '1 год 9 месяцев')
  assert.equal(formatAge(11 * 12 + 1), '11 лет 1 месяц')
  assert.equal(formatAge(22 * 12), '22 года')
})

test('petsQuery skips empty filters and maps age range to months', () => {
  assert.equal(petsQuery({ species: '', city: '', age: '', q: '  ' }), '')
  const params = new URLSearchParams(petsQuery({ species: 'cat', city: 'Москва', age: 'young', q: ' барс ' }))
  assert.deepEqual(Object.fromEntries(params), {
    species: 'cat', city: 'Москва', minAgeMonths: '12', maxAgeMonths: '47', q: 'барс',
  })
})

test('toPetRequest combines age and splits photo lines', () => {
  const request = toPetRequest({
    name: ' Барсик ', species: 'cat', years: '1', months: '6', description: 'Ласковый ',
    photos: 'https://a.ru/1.jpg\n\n  /seed/2.jpg  \n', shelterId: 'id-1',
  })
  assert.deepEqual(request, {
    name: 'Барсик', species: 'cat', ageMonths: 18, description: 'Ласковый',
    photos: ['https://a.ru/1.jpg', '/seed/2.jpg'], shelterId: 'id-1',
  })
  assert.equal(toPetRequest({ ...request, years: '', months: '', photos: '' }).ageMonths, 0)
})

test('fieldErrors groups indexed keys and sends unknown keys to the form', () => {
  assert.deepEqual(fieldErrors({ name: ['Пусто'], 'photos[1]': ['Не URL'], photos: ['Мало'], $: ['Сбой'] }), {
    name: 'Пусто', photos: 'Не URL Мало', form: 'Сбой',
  })
})
