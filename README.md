# Smart Campus Room Availability Checker

Small teaching project for the KBTU *AI-Driven Software Engineering* practice
(Practice #13/#14: Git, issue tracking and code review).

It answers one question: **can this room be booked for this interval?**
All data is fictional (one room, fixed "now" = 09:00, one existing booking 10:00-11:00).

| Path | What it is |
|------|------------|
| `prototype/final/` | React + Vite UI. `src/canBook.js` holds the booking rules, `src/App.jsx` the form |
| `prototype/tests/canBook.test.mjs` | Node built-in test runner suite for `canBook.js` |
| `prototype/tests/durationFeedback.test.mjs` | Regression suite for the duration boundary and its message (issues #1, #2) |
| `python/booking.py` | Reference implementation of the same rules |
| `python/test_booking.py` | `unittest` suite (24 cases) |

## Acceptance criteria (shared)

- AC1: start time is in the future.
- AC2: duration is > 0 and <= 120 minutes.
- AC3: overlapping bookings are unavailable.
- AC4: blocked room is unavailable.
- AC5: result is clear; bookings remain unchanged.
- AC6: invalid inputs show understandable feedback.

## Requirements

- Node.js 22+ (tested with Node 24; the quoted glob in the test command needs a Node version with `--test` glob support)
- Python 3.10+ (tested with Python 3.12)

## Setup

```bash
cd prototype/final
npm ci
```

## Run the UI

```bash
cd prototype/final
npm run dev        # http://localhost:5173
```

## Run the tests

```bash
# JavaScript rules (from the repository root)
node --test "prototype/tests/*.test.mjs"

# Python reference implementation
cd python
python -m unittest -v test_booking
```

## Workflow

- `main` is protected by convention: changes arrive only through pull requests.
- Every change starts with an issue; branches are named `fix/...`, `docs/...`.
- A pull request needs passing tests and an approving review from a human teammate before merge.
