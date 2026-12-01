# AI-Driven Software Engineering - Practice #14 (Practice work #13: Team Workflow and Collaboration)

**Student:** Aidaruly Ali - **Project:** Smart Campus Room Availability Checker (fictional data) - **Date:** 2026-12-01, updated 2026-12-02 after the human review
**AI tool:** Claude Code (Claude desktop app), model Claude Opus 5.5 (`claude-opus-5-5`); review roles run as Claude Code sub-agents.
**Repository:** https://github.com/Daruly/smart-campus-room-checker (public)

## 1. Repository and commit references (Task #01)

| Item | Value |
|------|-------|
| Repository | `Daruly/smart-campus-room-checker` |
| Baseline commit (tag `baseline`) | `a18ff1d` - imports the final Smart Campus code from Assignment #03 (React + Vite UI, `canBook.js`, node:test suite, Python reference with 24 unittest cases), README and `.gitignore` |
| Feature branch | `fix/duration-feedback` |
| Feature commits | `9b39491` test (#2, red by design) - `0905085` fix (#1) - `a710ec8` tests after AI review (#2) - `23a7417` message wording + README after AI review (#1) - `42d0b00` tests after human review (#2) - `fa66e45` comment cleanup after human review (#1) |
| Final commit of the PR branch | `fa66e45` (`fa66e45f7b25674a4b1081ce3bf613c75653df95`); the human review was done on `23a7417` (`23a74176d5d7a090651af2089956d928f6fbdd85`); baseline full id `a18ff1ddde11fd4da6b92e0f11563d07d13d077e` |
| Pull request | [#3](https://github.com/Daruly/smart-campus-room-checker/pull/3) into `main` |
| Documentation branch / PR | `docs/practice-report` / [#5](https://github.com/Daruly/smart-campus-room-checker/pull/5) |

`.gitignore` excludes `node_modules/`, `dist/`, Python caches, `.env*`, `*.pem`, `*.key` and the local `submission/` folder. A secret scan of all tracked files found no credentials (AI security review, SEC findings below).

Setup and tests (README):
```bash
cd prototype/final && npm ci && npm run dev          # UI at http://localhost:5173
node --test "prototype/tests/*.test.mjs"             # from the repository root
cd python && python -m unittest -v test_booking
```

## 2. Issues (Task #02)

| Issue | Title | Owner | Labels | Acceptance criteria | Status |
|-------|-------|-------|--------|---------------------|--------|
| [#1](https://github.com/Daruly/smart-campus-room-checker/issues/1) | Improve feedback for invalid duration > 120 minutes | Daruly (author) | enhancement, validation, priority: medium, status: in progress | AC-1.1 ... AC-1.5: decision unchanged; message names duration, limit and an action; 0/120 unchanged; overlap/blocked/adjacent unchanged; only the message changes | Open, closed by PR #3 on merge |
| [#2](https://github.com/Daruly/smart-campus-room-checker/issues/2) | Add regression test for a 121-minute request | Daruly (author) | test, priority: medium, status: in progress | AC-2.1 ... AC-2.5: 0 -> order; 120 -> Available; 121 -> too_long + actionable text; others unchanged; red before / green after | Open, closed by PR #3 on merge |

Both issues reference each other ("Related: #1/#2") and are linked from PR #3 with `Closes #1`, `Closes #2`. The issue list with labels serves as the board (screenshot `gh-01-issue-list.png`).

## 3. Branch and implementation (Task #03)

Only `canBook.js` (the `too_long` message and its comment), a new test file and the README test section changed. Booking rules, their order and the fictional data (`NOW = 09:00`, booking 10:00-11:00) are untouched; nothing was pushed to `main` after the baseline.

| | Message for 12:00-14:01 (121 minutes) |
|--|--|
| Before | Duration is 121 minutes; the maximum is 120 minutes. |
| After, first version (`0905085`) | Duration is 121 minutes, which is over the 120-minute limit. Shorten the booking by 1 minute: end at 14:00 or earlier. |
| After, final (`23a7417`, wording corrected after AI review TEST-2; unchanged by the human review) | Duration is 121 minutes, which is over the 120-minute limit. To fit the limit, shorten the booking by 1 minute (end at 14:00 or earlier). |

<div class="grid2">
<figure><img src="evidence/screenshots/before-121-minutes.png"><figcaption>Before (main @ a18ff1d)</figcaption></figure>
<figure><img src="evidence/screenshots/after-121-minutes.png"><figcaption>After, final (fix/duration-feedback @ 23a7417)</figcaption></figure>
</div>

## 4. Tests (Task #04)

Commands: `node --test "prototype/tests/*.test.mjs"` (Node 24.15.0) and `python -m unittest -v test_booking` (Python 3.12). Raw logs: `docs/evidence/01-baseline-tests.txt`, `02-regression-red.txt`, `03-regression-green.txt`, `04-ai-review-verification.txt`, `05-after-review-green.txt`, `06-after-human-review.txt`.

| Run | JavaScript | Python | Result |
|-----|-----------|--------|--------|
| Baseline on `main` (`a18ff1d`) | 15/15 pass | 24/24 pass | OK |
| New regression test, before the fix (`9b39491`) | 20/22 pass, 2 fail (the two message assertions) | - | RED as intended (AC-2.5) |
| After the fix (`0905085`) | 22/22 pass | 24/24 pass | GREEN; `vite build` OK |
| After the AI-review changes (`23a7417`) | 29/29 pass | 24/24 pass | GREEN; `vite build` OK |
| Mutant check: `existing.sort()` added before the overlap loop | new file alone: 13 pass, 1 fail | - | mutation caught (TEST-3) |
| Reviewer check: old message restored on `23a7417` | 25/29 pass, 4 fail (the message tests) | - | message regressions caught |
| After the human review (`fa66e45`) | 32/32 pass (also in Windows `cmd.exe`) | 24/24 pass | GREEN; `vite build` OK |
| Mutant check: overlap `end > bStart` changed to `end >= bStart` | 30/32 pass, 2 fail (one in each suite) | - | mutation caught |

**Expected vs observed (final code).** The observed column for T01-T15 was generated by calling `canBook` on commit `23a7417` (`docs/evidence/test-table.md`), and for T16-T18 on `fa66e45` (`06-after-human-review.txt`). `canBook` logic is identical in both commits; only a comment changed. The automated suites assert the same cases.

| ID | Case | Expected | Observed (final, 23a7417) | Criteria | Result |
|----|------|----------|---------------------------|----------|--------|
| T01 | Zero length 12:00-12:00 (0 min) | Unavailable, rule order | Unavailable, order | AC-2.1, AC1 | PASS |
| T02 | Exactly 120 min 12:00-14:00 | Available | Available | AC-2.2, AC2 | PASS |
| T03 | 121 min 12:00-14:01 | Unavailable, too_long; names 121, the 120-minute limit, shorten by 1 minute, 14:00 | Unavailable, too_long: "Duration is 121 minutes, which is over the 120-minute limit. To fit the limit, shorten the booking by 1 minute (end at 14:00 or earlier)." | AC-1.1, AC-1.2, AC-2.3 | PASS |
| T04 | 125 min 12:00-14:05 | Unavailable, too_long; shorten by 5 minutes (plural) | Unavailable, too_long: "Duration is 125 minutes, which is over the 120-minute limit. To fit the limit, shorten the booking by 5 minutes (end at 14:00 or earlier)." | AC-2.3 | PASS |
| T05 | Overlap 10:30-11:30 | Unavailable, conflict | Unavailable, conflict | AC-1.4, AC3 (overlap) | PASS |
| T06 | Blocked room 11:00-12:00 | Unavailable, room_blocked | Unavailable, room_blocked | AC-1.4, AC4 (blocked) | PASS |
| T07 | Adjacent 11:00-12:00 (touches 10:00-11:00) | Available | Available | AC-1.4, AC3 | PASS |
| T08 | Starts now 09:00-10:00 | Unavailable, in_the_past | Unavailable, in_the_past | AC1 | PASS |
| T09 | Blocked + 121 min | Unavailable, room_blocked (blocked wins) | Unavailable, room_blocked | AC-2.4 | PASS |
| T10 | 121+ min that also overlaps 10:30-14:01 | Unavailable, too_long; advice scoped to the limit | Unavailable, too_long: "Duration is 211 minutes, which is over the 120-minute limit. To fit the limit, shorten the booking by 91 minutes (end at 12:30 or earlier)." | AC-2.4, TEST-2 | PASS |
| T11 | In the past + too long 08:20-11:40 | Unavailable, in_the_past | Unavailable, in_the_past | AC-2.4 | PASS |
| T12 | Near midnight 21:59-24:00 (121 min) | Unavailable, ... end at 23:59 or earlier | Unavailable, too_long: "Duration is 121 minutes, which is over the 120-minute limit. To fit the limit, shorten the booking by 1 minute (end at 23:59 or earlier)." | AC-2.3 | PASS |
| T13 | 22:00-24:00 (120 min, end = 1440) | Available | Available | AC2, AC1 | PASS |
| T14 | One-digit hour, now 00:00, 00:01-03:20 | Unavailable, ... end at 02:01 or earlier | Unavailable, too_long: "Duration is 199 minutes, which is over the 120-minute limit. To fit the limit, shorten the booking by 79 minutes (end at 02:01 or earlier)." | AC-2.3 | PASS |
| T15 | Frozen bookings on ok / conflict / too_long paths | No mutation, no exception | no exception; bookings unchanged | AC-1.4, AC5 | PASS |
| T16 | Adjacent before 09:30-10:00 (ends when 10:00-11:00 starts) | Available | Available | AC-1.4, AC3 (human review) | PASS |
| T17 | Out of range + too long 22:00-24:01 | Unavailable, out_of_range (no "24:00" advice) | Unavailable, out_of_range | AC1, AC-2.4 (human review) | PASS |
| T18 | Blocked + overlap 10:30-11:30 | Unavailable, room_blocked | Unavailable, room_blocked | AC-2.4 (human review) | PASS |


## 5. Pull request (Task #05)

[PR #3](https://github.com/Daruly/smart-campus-room-checker/pull/3) "fix: clearer feedback for durations over 120 minutes (#1, #2)" describes the problem, a table of changed files, the test table, red/green log links, before/after screenshots and risks, and contains a review-gate checklist. The author did not approve it. After the human review the description was updated: it now states the README requirement change (Node 18+ to 22+) explicitly, adds the post-review test run and the 25/29 check, and links the human review in the review gate.

## 6. Human code review (Task #06)

The practice requires an independent human reviewer, and the author must not approve his own pull request. Teammate Tulebayeva Tomiris reviewed PR #3. Nothing in this section is simulated; where the evidence is weaker than a normal GitHub approval, the report says so.

### Reviewer: Tulebayeva Tomiris (GitHub `ttaermy`), background in data analytics

- **Preparation:** she received [`docs/review-guide.md`](review-guide.md) and a questionnaire ([`docs/review-questionnaire.md`](review-questionnaire.md)) with the project context, the full diff and 16 open questions on correctness, tests, requirements, code, security and analytics. The questions do not contain answers.
- **What she checked, as stated in her review:** she cloned the branch, ran `node --test "prototype/tests/*.test.mjs"` on Node 22 (29/29), restored the old message (25/29) and recomputed several messages by hand (11:00-13:05, 21:40-24:00, 00:00-02:01).
- **Decision:** **Approve** with 3 non-blocking line comments, on commit `23a7417`.
- **How it was posted:** she could not sign in to her own GitHub account. The review was therefore posted from the author's account `Daruly` (2026-12-02 00:02, UTC+5), with a note at the top that names her and gives the reason. GitHub records it as a *comment* by the author, not as an independent approval. Once she regained access, she also approved from her own account (see "Approval from the reviewer's own account" below).
- **Link:** https://github.com/Daruly/smart-campus-room-checker/pull/3#pullrequestreview-6138021454 (screenshot `gh-10-human-review.png`).

| # | File:line (at `23a7417`) | Reviewer comment (short) | Author answer (in the thread) | Result |
|---|--------------------------|--------------------------|-------------------------------|--------|
| 1 | `durationFeedback.test.mjs:41` | The combined-case table has only touching on the right. Touching on the left is covered in `canBook.test.mjs`, but add `[570, 600, ...]` so the table stands on its own (optional). | Accepted. Also added two cases from her answer to Q4: out_of_range before too_long (1320-1441) and blocked plus overlap. | `42d0b00`; T16-T18; the `end >= bStart` mutant now fails in both suites |
| 2 | `README.md:28` | Node 18+ becomes 22+ only for the test glob. Either list the files explicitly, or state the requirement change in the PR (AC-1.5). "20/22" belongs to the early test version; the old message now gives 25/29. | Kept Node 22+ (Node 18 and 20 are end-of-life; the quoted glob is expanded by Node and works in `cmd.exe`, verified). Stated the change and the 25/29 check in the PR description. | PR description updated; `06-after-human-review.txt` |
| 3 | `canBook.js:59` | "(review TEST-2)" means nothing outside this PR. Extract `formatHHMM` separately, not here (AC-1.5). | Comment cleaned. `formatHHMM` and the other proposals moved to Issue #6. | `fa66e45`; [#6](https://github.com/Daruly/smart-campus-room-checker/issues/6) |

**Other points from her review** (not changed in this PR, recorded in [Issue #6](https://github.com/Daruly/smart-campus-room-checker/issues/6)):
- **Analytics.** `reason` is text for people and changes, so reports must not parse it. `rule` is a good category, but it records only the first failing rule: a too-long request that also overlaps is counted as too_long only. She proposed a structured `details` field.
- **Owner decisions,** because they change what users see: overlap-aware advice (nearest free slot), 12/24-hour display via `Intl.DateTimeFormat`, and shorter, action-first wording.
- **"Or split into two bookings" from Issue #1.** She judged this optional and advised against it, because two consecutive bookings would bypass the 120-minute limit.

**Verification of the human review.** The author checked her claims the same way as the AI review (`06-after-human-review.txt`):
- 25/29 with the old message: confirmed.
- Her hand-calculated messages: identical to the code output.
- 1320-1441 gives `out_of_range`: confirmed.

Two statements in her first draft were inaccurate, and she corrected them before posting:
- Touching on the left *was* already tested: `multiple bookings gap 660-720` fails on the `end >= bStart` mutant.
- The quoted glob also works in `cmd.exe` (32/32).

<figure><img class="tall" src="evidence/screenshots/gh-10-human-review.png"><figcaption>Review text, three line comments and the author's answers in PR #3</figcaption></figure>

### Approval from the reviewer's own account

After the fixes were pushed, Tomiris regained access to her GitHub account. `ttaermy` was added as a repository collaborator; she accepted the invitation at 00:28 on 2026-12-02 (UTC+5).

- **Decision:** at 00:37 she submitted **Approve** on the final commit `fa66e45`, which includes the fixes for her comments. The approval itself has no text.
- **What GitHub shows:** PR #3 is *Approved* (review decision `APPROVED`, author association `COLLABORATOR`). Its status is mergeable.
- **Link:** https://github.com/Daruly/smart-campus-room-checker/pull/3#pullrequestreview-6138618129 (screenshots `gh-11-approval.png` and `gh-12-pr-reviewers.png`).

<div class="grid2">
<figure><img src="evidence/screenshots/gh-11-approval.png"><figcaption>"ttaermy approved these changes" on fa66e45 (2026-12-02 00:37, UTC+5)</figcaption></figure>
<figure><img src="evidence/screenshots/gh-12-pr-reviewers.png"><figcaption>PR #3 sidebar: reviewer ttaermy approved; linked issues #1 and #2</figcaption></figure>
</div>

## 7. AI-agent review (Task #07)

- **Tool:** Claude Code (Claude desktop app), model Claude Opus 5.5 (`claude-opus-5-5`). Three sub-agents were started in parallel, one per perspective.
- **Mode:** read-only. The agents were told not to edit files, switch branches or use the network. They could only read the diff (`git diff main..fix/duration-feedback` at `0905085`), read files and run the existing tests or node one-liners. The test reviewer built its mutants as copies in the scratchpad and deleted them afterwards.
- **Roles:** security, performance, tests (practice slide 12).
- **Rule:** no AI claim is accepted without independent verification. Commands and outputs are in [`evidence/04-ai-review-verification.txt`](evidence/04-ai-review-verification.txt) and [`evidence/05-after-review-green.txt`](evidence/05-after-review-green.txt).
- **Classification:** *confirmed* = reproduced by the author; *unverified* = plausible but not reproduced here; *unsupported* = contradicted by evidence.

The log was posted to PR #3 as a comment, followed by an author update that lists the commits answering it. Full log: [`docs/ai-review-log.md`](ai-review-log.md).

### Findings

| ID | Severity | File:line (at `0905085`) | Claim (short) | How the author verified it | Class | Decision |
|----|----------|--------------------------|---------------|----------------------------|-------|----------|
| SEC-1 | info | `canBook.js:59-65`, `App.jsx:172` | The message contains only computed numbers; React renders `reason` as escaped text, so there is no XSS path | `grep` found no `dangerouslySetInnerHTML`, `innerHTML` or `eval(`; `App.jsx:172` renders `{... : result.reason}` as a text child | confirmed | No change needed. Keep `reason` a text child. |
| SEC-2 | info | commit metadata | All commits carry the author's personal e-mail, and the repository is public | `git log --format=%ae` shows the address on every commit; `gh repo view` returns `PUBLIC` | confirmed | Not fixed in this PR. Rewriting history means force-pushing `main`, which is the owner's decision. Recommended: GitHub noreply address for future commits (Issue #4). |
| PERF-1 | low | `canBook.js:51,61,73`, `App.jsx:21` | Four copies of the minutes-to-`HH:MM` formatter | `grep padStart` lists exactly these four lines | confirmed | **Rejected for this PR** (scope: #1 allows only the message change); moved to follow-up **Issue #4**. |
| PERF-2 | info | `canBook.js:57-66` | The over-limit path is about +100 ns per call (about 5x relatively), negligible next to a React render | Not re-measured; the extra work is two `padStart` calls and one template string, inside the rejected branch only | unverified | No action either way: no memoization is needed. |
| PERF-3 | info | `durationFeedback.test.mjs` | The new file repeats checks that exist in `canBook.test.mjs` | `grep` shows 720-840, 720-841, 630-690 and 660-720 in both files | confirmed | **Rejected:** the duplication is deliberate. The issue #2 suite stays self-contained and maps one-to-one to AC-2.x. |
| PERF-4 | low (outside the role) | `README.md:27,48` | "Node.js 18+" is wrong: glob arguments for `node --test` need Node 21+ | Could not run Node 18 or 20 locally (only 24 is installed); the Node 20 docs page fetched did not include the CLI section | unverified | **Corrected:** README now requires Node 22+ (current LTS), which is safe whether or not the exact version boundary is right. |
| TEST-1 | medium | `durationFeedback.test.mjs:36-45` | Rule order (too_long vs conflict, in_the_past vs too_long) is not pinned; a reordered `canBook` passes | Ran `canBook(630,841)` -> `too_long` and `canBook(500,700)` -> `in_the_past`; the old assertions check only `.ok` or a single rule | confirmed | **Accepted:** a table of 7 combined cases asserting the full `{ok, rule}` (`a710ec8`). |
| TEST-2 | medium | `canBook.js:60-65` | The advice "end at HH:MM or earlier" can name a slot that is still rejected because of an overlap | `canBook(630,841)` advises "end at 12:30"; `canBook(630,750)` -> `conflict` | confirmed | **Corrected:** the reviewer offered two options (keep the advice limited to the excess, or check bookings). Checking bookings would change logic outside #1. The message now reads "To fit the limit, shorten ... (end at 12:30 or earlier)", and a test pins that the suggested end always satisfies the duration rule (`a710ec8`, `23a7417`). The sub-claim "85,680 of 303,810 suggestions are still rejected" was not recomputed and is not relied on (unverified). |
| TEST-3 | low | `durationFeedback.test.mjs:47-52` | The non-mutation test is vacuous: `too_long` returns before `existing` is read | `canBook.js` returns at line 62, and the loop starts at line 71. Mutant `existing.sort(...)` passed the old version of the file | confirmed | **Accepted:** deep-frozen fixtures on the ok, conflict and too_long paths. The same mutant now fails 1 test (`05-after-review-green.txt`). |
| TEST-4 | low | `durationFeedback.test.mjs:27` | The suggested end is checked only for 14:00: no midnight, end = 1440 or one-digit hour | Ran 1319-1440 -> "23:59 or earlier"; 1320-1440 -> Available; now=0, 1-200 -> "02:01 or earlier" | confirmed | **Accepted:** three boundary assertions added. |
| TEST-5 | low | `README.md:12`, `canBook.test.mjs:3,7-9`, `test_booking.py:4` | Stale parts: README table lacks the new file; v1 files referenced but missing; AC labels reversed; weak AC6 test | `CANBOOK=v1 node --test ...` -> `ERR_MODULE_NOT_FOUND`; `python/booking_v1.py` does not exist | confirmed | **Partly accepted:** README table updated (`23a7417`). The rest is outside #1/#2 and moved to **Issue #4**. |

**Totals:** 11 findings (2 medium, 5 low, 4 info): 9 confirmed, 2 unverified, 0 unsupported. Decisions: 3 accepted (TEST-1, TEST-3, TEST-4), 2 corrected (TEST-2, PERF-4), 1 partly accepted (TEST-5), 2 rejected for this PR (PERF-1 deferred, PERF-3 kept by design), 3 no action (SEC-1, SEC-2 owner decision, PERF-2).

### Result after the changes
`node --test "prototype/tests/*.test.mjs"` passes 29/29. Python passes 24/24 (unchanged). `vite build` OK. Diff against `main`: 3 files (`README.md`, `canBook.js`, `durationFeedback.test.mjs`). Booking decisions are unchanged: the test reviewer compared old and new `canBook` on every start and end from -1 to 1441, blocked and open, and found 0 differences in `ok`/`rule`. The author did not repeat that sweep; the combined-case table and the existing suites cover the same rules.


## 8. Background-agent task (Task #08)

Full brief: [`docs/background-agent-task.md`](background-agent-task.md). Summary:
- **Scope:** create `prototype/tests/durationFeedback.test.mjs` and fix the README test command only; every other file is read-only.
- **Commands:** git status/diff/log/switch/add/commit and the two test commands; no package installs.
- **Sandbox:** disposable container (Node 24, Python 3.12), repository-scoped token without admin rights, network limited to github.com, no secrets mounted, no hosting or Pages access, 15-minute limit.
- **Forbidden:** secrets, production access, deployment, pushing to or merging into `main`, self-approval, editing `canBook.js` or data to make a test pass.
- **Required output:** branch `test/issue-2-duration-regression`, diff, raw first and final test logs, PR description with "Refs #2".
- **Human gate and rollback:** author re-runs tests, a teammate reviews and approves, checks pass, a human merges; before merge close the PR, after merge `git revert` through a new PR; revoke the token if the agent oversteps.

## 9. Resolve and merge (Task #09)

Review decision checklist (practice slide 29) for PR #3:

| Gate | Status |
|------|--------|
| Issue is clear and linked to the PR | Yes: `Closes #1`, `Closes #2` |
| Diff is focused; no secrets or unrelated changes | Yes: 3 files; secret scan clean (SEC-1/SEC-2) |
| Required tests pass and evidence is visible | Yes: JS 32/32, Python 24/24, build OK; logs linked in the PR |
| Reviewer questions are answered | Yes: all 3 human line comments are answered in their threads (fixes `42d0b00`, `fa66e45`); the AI review was answered earlier |
| Human reviewer approves before merge | Yes: Tomiris approved from her own account on the final commit `fa66e45` (review decision `APPROVED`); her detailed review is in section 6 |

**Decision: APPROVED, ready to merge.** All gates are met. At the time of writing PR #3 is not merged yet. The author merges it with "Squash and merge", which closes issues #1 and #2, and then merges PR #5 with this report.

## 10. Evidence matrix

| Issue | Branch | Commits | Pull request | Reviewer | Test result | Merge status |
|-------|--------|---------|--------------|----------|-------------|--------------|
| [#1](https://github.com/Daruly/smart-campus-room-checker/issues/1) message | `fix/duration-feedback` | `0905085`, `23a7417`, `fa66e45` | [#3](https://github.com/Daruly/smart-campus-room-checker/pull/3) | AI: security, performance, tests (11 findings triaged). Human: Tomiris (review with 3 comments, all answered, posted via the author's account; then Approve from her own account on `fa66e45`) | JS 32/32, Python 24/24, build OK | **Approved**; merge by the author pending; issue closes on merge |
| [#2](https://github.com/Daruly/smart-campus-room-checker/issues/2) regression test | `fix/duration-feedback` | `9b39491` (red), `a710ec8`, `42d0b00` | [#3](https://github.com/Daruly/smart-campus-room-checker/pull/3) | same as above | red 20/22 -> 22/22 -> 29/29 -> 32/32 | **Approved**; merge by the author pending; issue closes on merge |
| [#4](https://github.com/Daruly/smart-campus-room-checker/issues/4) follow-up (AI review) | - (not started) | - | - | - | - | open, planned |
| [#6](https://github.com/Daruly/smart-campus-room-checker/issues/6) follow-up (human review) | - (not started) | - | - | - | - | open, planned; three items are owner decisions |
| docs | `docs/practice-report` | `e570436`, `60a68b0`, `b21c5da` and the post-review update | [#5](https://github.com/Daruly/smart-campus-room-checker/pull/5) | author's report, no separate code review | - | merged after PR #3 |

Baseline: `a18ff1d` (tag `baseline`) on `main`; `main` has received no other commits. Screenshots in `docs/evidence/screenshots/`:
- `gh-01-issue-list.png`, `gh-02-issue-1.png`, `gh-03-issue-2.png`, `gh-08-issue-4-followup.png`: issue tracking
- `gh-04-pr-conversation.png`, `gh-09-pr-author-update.png`: PR conversation (description, AI review, author update)
- `gh-10-human-review.png`: the human review, its line comments and the author's answers
- `gh-11-approval.png`, `gh-12-pr-reviewers.png`: approval from the reviewer's own account and the PR reviewers panel
- `gh-05-pr-files.png`, `gh-06-pr-commits.png`, `gh-07-branches.png`: diff, commits, branches
- `before-121-minutes.png`, `after-121-minutes.png`: the validation message

<div class="grid2">
<figure><img src="evidence/screenshots/gh-01-issue-list.png"><figcaption>Issue list with owners, labels and linked PR</figcaption></figure>
<figure><img src="evidence/screenshots/gh-06-pr-commits.png"><figcaption>PR #3 commits</figcaption></figure>
</div>

## 11. Reflection

The change itself was tiny: one sentence of feedback. The workflow around it caught real problems.

1. **The issue fixed the scope before any code was written.** Writing "decision unchanged, message only" as AC-1.1 and AC-1.5 kept the fix to one branch of `canBook.js`. A refactor of all the time formatting would have been tempting, and it is now a separate decision rather than a hidden side effect.
2. **The red test proved the test works.** The new suite failed on exactly the two message assertions before the fix and passed after it. A test that passes in both states would prove nothing.
3. **Separate review perspectives found different things.** The security reviewer found no XSS path. It did point out that commit metadata exposes the author's personal e-mail in a public repository, which nobody had thought about. The performance reviewer measured the cost of the change instead of guessing, found a fourth copy of the time formatter, and noticed that the README promised Node 18 while the new test command needs glob support. The test reviewer used mutants to show that two of my own tests were weaker than they looked: the rule order was not pinned, and the non-mutation check could never fail. It also showed that the new advice could suggest a slot that is still taken, which led to clearer wording.
4. **Verification mattered.** Every AI claim was checked with grep, a test run, `gh` or the Node documentation before it was accepted. One claim could not be checked locally and is marked unverified instead of being reported as fact.
5. **The gate stopped an unsafe merge.** Every automated check passed, but until a teammate reviewed the PR it stayed open with NO MERGE. Skipping that step was the easiest way to "finish", and the workflow made it visible instead of silent.
6. **The human review found things the AI review did not.** Tomiris looked at the result as a data analyst. `reason` cannot be used in reports, and `rule` hides every rule after the first one, so a too-long request that also overlaps is never counted as a conflict. She also flagged two smaller things. The README requirement change went beyond "message only" (AC-1.5) and had to be visible in the PR. A code comment that points to an internal review ID would mean nothing later. Her claims were verified like the AI's: most were confirmed, and two inaccurate statements were corrected before she posted.
7. **Account access is part of the workflow.** At first the reviewer could not sign in, so her review had to be posted from the author's account. GitHub cannot tell that apart from a self-review. The gate became verifiable only when she regained access, was added as a collaborator and approved from her own account.

Next time: find the reviewers and check that they can sign in to GitHub before opening the PR, and set the commit e-mail to the GitHub noreply address before the first public push.
