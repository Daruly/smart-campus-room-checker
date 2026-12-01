// canBook: pure function implementing all acceptance criteria (AC1-AC5).
// All times are integer minutes after midnight.
//
// Returns { ok: boolean, rule: string|null, reason: string|null }
//   - ok === true  -> room is available for the requested interval
//   - ok === false -> reason describes WHICH rule failed (AC6) as a readable string
// `existing` is an array of [start, end] tuples and is NOT mutated (AC5).

const MAX_DURATION = 120

export function canBook(start, end, now, blocked, existing) {
  // AC3: room blocked short-circuits everything else.
  if (blocked) {
    return {
      ok: false,
      rule: 'room_blocked',
      reason: 'This room is currently blocked and cannot be booked.',
    }
  }

  // AC1a: times must be integers.
  if (!Number.isInteger(start) || !Number.isInteger(end)) {
    return {
      ok: false,
      rule: 'invalid_time',
      reason: 'Start and end times must be whole minutes.',
    }
  }

  // AC1b: 0 <= start < end <= 1440
  if (start < 0 || end > 1440) {
    return {
      ok: false,
      rule: 'out_of_range',
      reason: 'Times must be between 00:00 and 24:00 (0-1440 minutes).',
    }
  }
  if (start >= end) {
    return {
      ok: false,
      rule: 'order',
      reason: 'Start time must be earlier than end time.',
    }
  }

  // AC1c: start must be strictly after now.
  if (start <= now) {
    return {
      ok: false,
      rule: 'in_the_past',
      reason: `Start time must be strictly after the current time (${String(Math.floor(now / 60)).padStart(2, '0')}:${String(now % 60).padStart(2, '0')}).`,
    }
  }

  // AC2: duration must not exceed 120 minutes (exactly 120 is allowed).
  const duration = end - start
  if (duration > MAX_DURATION) {
    // Issue #1: say how far over the limit the request is and which end time meets the limit.
    // The advice covers the duration rule only; overlaps are reported once the length fits (review TEST-2).
    const excess = duration - MAX_DURATION
    const latestEnd = start + MAX_DURATION
    const latestEndText = `${String(Math.floor(latestEnd / 60)).padStart(2, '0')}:${String(latestEnd % 60).padStart(2, '0')}`
    return {
      ok: false,
      rule: 'too_long',
      reason: `Duration is ${duration} minutes, which is over the ${MAX_DURATION}-minute limit. To fit the limit, shorten the booking by ${excess} minute${excess === 1 ? '' : 's'} (end at ${latestEndText} or earlier).`,
    }
  }

  // AC4: reject overlap with any existing booking. Touching at an
  // endpoint does NOT overlap, so we use strict < (not <=).
  for (const [bStart, bEnd] of existing) {
    if (start < bEnd && end > bStart) {
      const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
      return {
        ok: false,
        rule: 'conflict',
        reason: `Overlaps an existing booking (${fmt(bStart)}-${fmt(bEnd)}).`,
      }
    }
  }

  return { ok: true, rule: null, reason: null }
}
