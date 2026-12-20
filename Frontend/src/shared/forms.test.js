import { test } from 'node:test'
import assert from 'node:assert/strict'
import { errorMessage, fieldErrors } from './forms.js'

test('fieldErrors groups indexed keys and sends unknown keys to the form', () => {
  assert.deepEqual(fieldErrors({ name: ['Пусто'], 'photos[1]': ['Не URL'], photos: ['Мало'], $: ['Сбой'] }, ['name', 'photos']), {
    name: 'Пусто', photos: 'Не URL Мало', form: 'Сбой',
  })
})

test('errorMessage falls back to a generic text for unknown statuses', () => {
  assert.equal(errorMessage(403), 'Это можно делать только автору.')
  assert.equal(errorMessage(502), 'Что-то пошло не так. Попробуйте ещё раз.')
})
