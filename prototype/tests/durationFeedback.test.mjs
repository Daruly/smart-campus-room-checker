// Regression tests for Issue #2: duration boundary and the over-limit message (Issue #1).
// Usage (from the repository root): node --test "prototype/tests/*.test.mjs"
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { canBook } from '../final/src/canBook.js'

const NOW = 540 // 09:00, same fictional "now" as the UI
const EXISTING = [[600, 660]] // 10:00-11:00, same fictional booking as the UI

test('0 minutes (720-720) -> Unavailable, start must be earlier (AC-2.1)', () => {
  const r = canBook(720, 720, NOW, false, EXISTING)
  assert.equal(r.ok, false)
  assert.equal(r.rule, 'order')
})

test('120 minutes (720-840) -> Available (AC-2.2)', () => {
  assert.deepEqual(canBook(720, 840, NOW, false, EXISTING), { ok: true, rule: null, reason: null })
})

test('121 minutes (720-841) -> Unavailable with actionable feedback (AC-2.3)', () => {
  const r = canBook(720, 841, NOW, false, EXISTING)
  assert.equal(r.ok, false)
  assert.equal(r.rule, 'too_long')
  assert.match(r.reason, /121 minutes/)
  assert.match(r.reason, /120-minute limit/)
  assert.match(r.reason, /shorten the booking by 1 minute\b/i)
  assert.match(r.reason, /14:00 or earlier/)
})

test('125 minutes (720-845) -> plural minutes in the suggestion (AC-2.3)', () => {
  const r = canBook(720, 845, NOW, false, EXISTING)
  assert.equal(r.rule, 'too_long')
  assert.match(r.reason, /shorten the booking by 5 minutes/i)
})

test('overlap, blocked room and adjacent interval keep their results (AC-2.4)', () => {
  assert.equal(canBook(630, 690, NOW, false, EXISTING).rule, 'conflict')
  assert.equal(canBook(660, 720, NOW, true, EXISTING).rule, 'room_blocked')
  assert.equal(canBook(660, 720, NOW, false, EXISTING).ok, true)
  assert.equal(canBook(540, 600, NOW, false, EXISTING).rule, 'in_the_past')
})

test('blocked room still wins over an over-limit duration (AC-2.4)', () => {
  assert.equal(canBook(720, 841, NOW, true, EXISTING).rule, 'room_blocked')
})

test('checking an over-limit request does not mutate existing bookings (AC-2.4)', () => {
  const bookings = [[900, 960], [600, 660]]
  const snapshot = JSON.stringify(bookings)
  canBook(720, 841, NOW, false, bookings)
  assert.equal(JSON.stringify(bookings), snapshot)
})
