import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseRoute } from './router.js'

test('parseRoute maps every screen and reads ids', () => {
  assert.deepEqual(parseRoute('/'), { page: 'match', id: null })
  assert.deepEqual(parseRoute('/pets/00000001-0000-0000-0000-000000000001'), { page: 'match', id: '00000001-0000-0000-0000-000000000001' })
  assert.deepEqual(parseRoute('/search'), { page: 'search', id: null })
  assert.deepEqual(parseRoute('/my-pets'), { page: 'mine', id: null })
  assert.deepEqual(parseRoute('/my-pets/new'), { page: 'editor', id: null })
  assert.deepEqual(parseRoute('/my-pets/abc/edit'), { page: 'editor', id: 'abc' })
  assert.deepEqual(parseRoute('/responses'), { page: 'responses', id: null })
  assert.deepEqual(parseRoute('/report'), { page: 'report', id: null })
  assert.deepEqual(parseRoute('/account'), { page: 'account', id: null })
  assert.deepEqual(parseRoute('/admin'), { page: 'admin', id: null })
})

test('parseRoute reports unknown paths', () => {
  assert.deepEqual(parseRoute('/pets'), { page: 'notFound', id: null })
  assert.deepEqual(parseRoute('/search/extra'), { page: 'notFound', id: null })
})
