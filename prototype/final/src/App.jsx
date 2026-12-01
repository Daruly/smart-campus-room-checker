import { useMemo, useState } from 'react'
import { canBook } from './canBook.js'

// Hard-coded fictional scenario per the spec.
const ROOM_NAME = 'Room B-204'
const NOW = 540 // 09:00
const INITIAL_BOOKINGS = [[600, 660]] // 10:00-11:00

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

// The timeline renders 00:00 -> 24:00 as a percentage of 1440 minutes.
const DAY_MINUTES = 1440

// <input type="time"> cannot hold 24:00, so for the END field only we treat
// "00:00" as end-of-day (1440) per AC1's allowance of end = 1440.
const toEndMinutes = (hhmm) => (hhmm === '00:00' ? DAY_MINUTES : toMinutes(hhmm))
const toHHMM = (mins) =>
  `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`

const pct = (m) => `${(m / DAY_MINUTES) * 100}%`

export default function App() {
  const [blocked, setBlocked] = useState(false)
  // Existing bookings are treated as read-only (AC5). We never mutate this.
  const existing = useMemo(() => INITIAL_BOOKINGS, [])
  const [startTime, setStartTime] = useState('10:30')
  const [endTime, setEndTime] = useState('11:30')
  const [touched, setTouched] = useState(false)

  const startEmpty = startTime === ''
  const endEmpty = endTime === ''
  const missing = startEmpty || endEmpty

  const startMin = toMinutes(startTime)
  const endMin = toEndMinutes(endTime)

  // Run the pure rule function only when both fields are filled. Inputs may
  // still be invalid (e.g. start >= end); canBook maps those to a message.
  const result = missing
    ? null
    : canBook(startMin, endMin, NOW, blocked, existing)

  const showResult = touched || blocked
  // Manual review fix: Bolt's Fix 2 dropped the "start not after now" highlight; restored.
  const startInvalid = touched && (startEmpty || (!missing && startMin <= NOW && !blocked))
  const endInvalid = touched && endEmpty

  const onSubmit = (e) => {
    e.preventDefault()
    setTouched(true)
  }

  return (
    <div className="page">
      <main className="card" aria-labelledby="page-title">
        <header className="card__hero">
          <p className="card__eyebrow">Smart Campus</p>
          <h1 id="page-title" className="card__title">
            Room Availability Checker
          </h1>
          <p className="card__sub">
            Check whether a time slot is free for {ROOM_NAME}. This tool only
            checks availability — it does not create, save, or confirm bookings.
          </p>
        </header>

        <section className="card__body">
          <div
            className="roomchip"
            role="status"
            aria-live="polite"
          >
            <span
              className={`roomchip__dot ${blocked ? 'roomchip__dot--blocked' : ''}`}
            />
            {ROOM_NAME}
            {blocked ? ' — Blocked' : ' — Open'}
          </div>

          <div className="toggle">
            <div className="toggle__text">
              <span className="toggle__title">Simulate &quot;room blocked&quot; state</span>
              <span className="toggle__sub">
                Turn on to test how the checker behaves when the room is blocked.
              </span>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={blocked}
                onChange={(e) => setBlocked(e.target.checked)}
                aria-label="Toggle room blocked state"
              />
              <span className="switch__track" />
              <span className="switch__thumb" />
            </label>
          </div>

          <form onSubmit={onSubmit} noValidate>
            <div className="time-row">
              <div className="field">
                <label className="field__label" htmlFor="start">
                  Start time
                </label>
                <input
                  id="start"
                  className="input"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  aria-invalid={startInvalid}
                />
                <p className="hint">Must be after {toHHMM(NOW)} (the current time).</p>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="end">
                  End time
                </label>
                <input
                  id="end"
                  className="input"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  aria-invalid={endInvalid}
                />
                <p className="hint">Max 120 minutes. Use 00:00 for midnight (24:00).</p>
              </div>
            </div>

            <button className="btn" type="submit">
              Check availability
            </button>
          </form>

          {showResult && missing && (
            <div
              className="result result--bad"
              role="status"
              aria-live="polite"
            >
              <span className="result__icon" aria-hidden="true">!</span>
              <div>
                <div className="result__head">Enter times</div>
                <div className="result__why">
                  Please enter both a start time and an end time.
                </div>
              </div>
            </div>
          )}

          {showResult && !missing && (
            <div
              className={`result ${result.ok ? 'result--ok' : 'result--bad'}`}
              role="status"
              aria-live="polite"
            >
              <span className="result__icon" aria-hidden="true">
                {result.ok ? '\u2713' : '!'}
              </span>
              <div>
                <div className="result__head">
                  {result.ok ? 'Available' : 'Unavailable'}
                </div>
                <div className="result__why">
                  {result.ok
                    ? `${toHHMM(startMin)}–${toHHMM(endMin)} is free for ${ROOM_NAME}.`
                    : result.reason}
                </div>
              </div>
            </div>
          )}

          <div className="timeline" aria-hidden="true">
            <p className="timeline__title">Today in {ROOM_NAME}</p>
            <div className="timeline__bar">
              {existing.map(([s, e], i) => (
                <div
                  key={i}
                  className="timeline__block"
                  style={{ left: pct(s), width: pct(e - s) }}
                  title={`Booked ${toHHMM(s)}–${toHHMM(e)}`}
                >
                  {toHHMM(s)}–{toHHMM(e)}
                </div>
              ))}
              <div className="timeline__now" style={{ left: pct(NOW) }} />
            </div>
            <div className="timeline__legend">
              <span><span className="timeline__swatch" style={{ background: '#fbbf24' }} /> Existing booking</span>
              <span><span className="timeline__swatch" style={{ background: '#dc2626' }} /> Now ({toHHMM(NOW)})</span>
            </div>
          </div>

          <p className="foot">
            Rules: times are whole minutes after midnight; 0 ≤ start &lt; end ≤
            1440; start must be strictly after now; duration ≤ 120 min; no
            overlap with existing bookings (touching at an endpoint is allowed);
            a blocked room is always unavailable.
          </p>
        </section>
      </main>
    </div>
  )
}
