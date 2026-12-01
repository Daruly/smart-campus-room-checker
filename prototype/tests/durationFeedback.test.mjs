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

// Review TEST-1: assert the full { ok, rule } so a change in rule order cannot pass silently.
const DECISIONS = [
  // [start, end, blocked, expected ok, expected rule, why]
  [630, 690, false, false, 'conflict', 'overlap'],
  [660, 720, true, false, 'room_blocked', 'blocked room'],
  [660, 720, false, true, null, 'adjacent interval'],
  [540, 600, false, false, 'in_the_past', 'starts now'],
  [720, 841, true, false, 'room_blocked', 'blocked wins over too long'],
  [630, 841, false, false, 'too_long', 'too long wins over overlap'],
  [500, 700, false, false, 'in_the_past', 'in the past wins over too long'],
  // Human review (PR #3): touching on the left, the 24:00 edge and blocked plus overlap.
  [570, 600, false, true, null, 'adjacent before (ends when the booking starts)'],
  [1320, 1441, false, false, 'out_of_range', 'out of range wins over too long (no 24:00 advice)'],
  [630, 690, true, false, 'room_blocked', 'blocked wins over overlap'],
]
for (const [start, end, blocked, ok, rule, why] of DECISIONS) {
  test(`${why}: ${start}-${end} -> ${rule ?? 'available'} (AC-2.4)`, () => {
    const r = canBook(start, end, NOW, blocked, EXISTING)
    assert.equal(r.ok, ok)
    assert.equal(r.rule, rule)
  })
}

// Review TEST-2: the advice is about the duration limit only (chosen behaviour, see PR #3).
test('suggested end always satisfies the duration rule (AC-2.3)', () => {
  for (let start = NOW + 1; start <= 1440 - 121; start++) {
    assert.notEqual(canBook(start, start + 120, NOW, false, []).rule, 'too_long')
  }
  assert.match(canBook(630, 841, NOW, false, EXISTING).reason, /to fit the limit, shorten the booking by 91 minutes/i)
})

// Review TEST-4: end-of-day and one-digit-hour formatting.
test('suggested end near midnight and with a one-digit hour (AC-2.3)', () => {
  assert.match(canBook(1319, 1440, NOW, false, EXISTING).reason, /23:59 or earlier/)
  assert.equal(canBook(1320, 1440, NOW, false, EXISTING).ok, true)
  assert.match(canBook(1, 200, 0, false, []).reason, /02:01 or earlier/)
})

// Review TEST-3: frozen fixtures make any mutation throw, on every result path.
test('existing bookings are not mutated on ok, conflict and too_long paths (AC-2.4)', () => {
  const bookings = Object.freeze([Object.freeze([900, 960]), Object.freeze([600, 660])])
  for (const [start, end] of [[660, 720], [630, 690], [720, 841]]) {
    assert.doesNotThrow(() => canBook(start, end, NOW, false, bookings))
  }
  assert.deepEqual(bookings, [[900, 960], [600, 660]])
})
