import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addPhotos, removePhoto } from './gallery.js'

test('adding photos appends them and shows the first new one', () => {
  assert.deepEqual(addPhotos(['a'], 0, ['b', 'c'], false), { photos: ['a', 'b', 'c'], current: 1 })
  assert.deepEqual(addPhotos([], 0, ['a'], true), { photos: ['a'], current: 0 })
  assert.deepEqual(addPhotos(['a'], 0, [], false), { photos: ['a'], current: 0 })
})

test('replacing swaps only the shown photo', () => {
  assert.deepEqual(addPhotos(['a', 'b', 'c'], 1, ['x'], true), { photos: ['a', 'x', 'c'], current: 1 })
})

test('removing shows the previous photo and stops at the first', () => {
  assert.deepEqual(removePhoto(['a', 'b', 'c'], 2), { photos: ['a', 'b'], current: 1 })
  assert.deepEqual(removePhoto(['a', 'b'], 0), { photos: ['b'], current: 0 })
})
