// Acceptance tests for the web prototype's canBook (same cases as test_booking.py).
// Usage: node --test tests/canBook.test.mjs            (final version)
//        CANBOOK=v1 node --test tests/canBook.test.mjs (Bolt v1 export)
import { test } from 'node:test'
import assert from 'node:assert/strict'

const target = process.env.CANBOOK === 'v1'
  ? '../v1_bolt_export/project/src/canBook.js'
  : '../final/src/canBook.js'
const { canBook } = await import(new URL(target, import.meta.url))

const NOW = 540
const EXISTING = [[600, 660]]
const ok = (...args) => canBook(...args).ok

test('Task4 touching 660-720 -> Available (AC4)', () => assert.equal(ok(660, 720, NOW, false, EXISTING), true))
test('Task4 overlap 630-690 -> Unavailable (AC4)', () => assert.equal(ok(630, 690, NOW, false, EXISTING), false))
test('Task4 blocked 660-720 -> Unavailable (AC3)', () => assert.equal(ok(660, 720, NOW, true, EXISTING), false))
test('Task4 exactly 120 720-840 -> Available (AC2)', () => assert.equal(ok(720, 840, NOW, false, EXISTING), true))
test('Task4 121 min 720-841 -> Unavailable (AC2)', () => assert.equal(ok(720, 841, NOW, false, EXISTING), false))
test('Task4 starts now 540-570 -> Unavailable (AC1)', () => assert.equal(ok(540, 570, NOW, false, EXISTING), false))
test('reversed 720-660 -> Unavailable (AC1)', () => assert.equal(ok(720, 660, NOW, false, EXISTING), false))
test('zero length 700-700 -> Unavailable (AC1)', () => assert.equal(ok(700, 700, NOW, false, EXISTING), false))
test('end of day 1380-1440 -> Available (AC1)', () => assert.equal(ok(1380, 1440, NOW, false, EXISTING), true))
test('past end of day 1380-1441 -> Unavailable (AC1)', () => assert.equal(ok(1380, 1441, NOW, false, EXISTING), false))
test('non-integer 660.5 -> Unavailable (AC1)', () => assert.equal(ok(660.5, 720, NOW, false, EXISTING), false))
test('multiple bookings gap 660-720 -> Available (AC4)', () =>
  assert.equal(ok(660, 720, NOW, false, [[600, 660], [720, 780], [900, 960]]), true))
test('multiple bookings overlap 850-910 -> Unavailable (AC4)', () =>
  assert.equal(ok(850, 910, NOW, false, [[600, 660], [720, 780], [900, 960]]), false))
test('existing bookings not mutated (AC5)', () => {
  const bookings = [[900, 960], [600, 660]]
  const snapshot = JSON.stringify(bookings)
  canBook(660, 720, NOW, false, bookings)
  canBook(630, 690, NOW, false, bookings)
  assert.equal(JSON.stringify(bookings), snapshot)
})
test('every rejection carries a readable reason (AC6)', () => {
  for (const args of [[540, 570], [630, 690], [720, 841], [720, 660]]) {
    const r = canBook(args[0], args[1], NOW, false, EXISTING)
    assert.equal(r.ok, false)
    assert.ok(typeof r.reason === 'string' && r.reason.length > 10)
  }
})
