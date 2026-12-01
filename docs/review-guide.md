# Reviewer guide for PR #3 (human teammate, about 10 minutes)

PR: https://github.com/Daruly/smart-campus-room-checker/pull/3 - linked issues #1 and #2.
The author (Ali) must not approve his own PR. The reviewer has to be another student.

## 1. Read
- Issues #1 and #2 (acceptance criteria AC-1.x and AC-2.x).
- "Files changed" tab: 3 files - `canBook.js` (message only), the new test file and one README line.

## 2. Check (tick in your review comment)
- [ ] Correctness: 121 minutes is still Unavailable; 120 is still Available; only the text changed.
- [ ] Tests: the new suite covers 0 / 120 / 121 / 125 minutes, overlap, blocked room, adjacent interval and non-mutation.
- [ ] Security: no secrets, no new dependencies, the message is rendered as text (React escapes it).
- [ ] Maintainability: small diff, readable names, README test command works.
- [ ] Evidence: the red/green logs and before/after screenshots in the PR match what you see.

Optional local run:
```bash
git clone https://github.com/Daruly/smart-campus-room-checker && cd smart-campus-room-checker
git switch fix/duration-feedback
node --test "prototype/tests/*.test.mjs"
cd python && python -m unittest -v test_booking
```

## 3. Comment
Leave **at least two substantive comments or questions** on specific lines (for example on the
message wording, the 24-hour time in the message versus the 12-hour time picker, or a missing edge case).

## 4. Decide
Submit the review as **Approve**, **Request changes** or **Comment**, with a one-line justification.
The author answers every comment and, if needed, pushes a fix before merging.
