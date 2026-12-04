import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isUuid } from '../../src/lib/ids'

test('accepts canonical UUIDs', () => {
  assert.equal(isUuid('0caa32ef-0fa0-4fbd-bde0-158ae863834b'), true)
  assert.equal(isUuid('0CAA32EF-0FA0-4FBD-BDE0-158AE863834B'), true)
  assert.equal(isUuid('00000000-0000-0000-0000-000000000000'), true)
})

test('rejects malformed or non-UUID ids', () => {
  // The last group is 7 hex digits instead of 12: Postgres would throw.
  assert.equal(isUuid('0e9ee8de-a728-4dfb-94cc-581f96bab9cef'), false)
  assert.equal(isUuid('not-a-uuid'), false)
  assert.equal(isUuid(''), false)
  assert.equal(isUuid('0caa32ef0fa04fbdbde0158ae863834b'), false)
  assert.equal(isUuid('0caa32ef-0fa0-4fbd-bde0-158ae863834g'), false)
  assert.equal(isUuid(null), false)
  assert.equal(isUuid(undefined), false)
})
