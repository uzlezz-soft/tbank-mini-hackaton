import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initials, shortName } from './account.js'

test('shortName and initials read the "Фамилия Имя" format', () => {
  assert.equal(shortName('Ковалёва Анна'), 'Анна')
  assert.equal(initials('Ковалёва Анна'), 'АК')
})

test('a single word is used as is', () => {
  assert.equal(shortName('Анна'), 'Анна')
  assert.equal(initials('анна'), 'А')
})
