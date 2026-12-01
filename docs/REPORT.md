# AI-Driven Software Engineering - Practice #14 (Practice work #13: Team Workflow and Collaboration)

**Student:** Aidaruly Ali - **Project:** Smart Campus Room Availability Checker (fictional data) - **Date:** 2026-12-01
**AI tool:** Claude Code (Claude desktop app), model Claude Opus 5.5 (`claude-opus-5-5`); review roles run as Claude Code sub-agents.
**Repository:** https://github.com/Daruly/smart-campus-room-checker (public)

## 1. Repository and commit references (Task #01)

| Item | Value |
|------|-------|
| Repository | `Daruly/smart-campus-room-checker` |
| Baseline commit (tag `baseline`) | `a18ff1d` - imports the final Smart Campus code from Assignment #03 (React + Vite UI, `canBook.js`, node:test suite, Python reference with 24 unittest cases), README and `.gitignore` |
| Feature branch | `fix/duration-feedback` |
| Feature commits | {{FEATURE_COMMITS}} |
| Final commit of the PR branch | {{FINAL_COMMIT}} |
| Pull request | [#3](https://github.com/Daruly/smart-campus-room-checker/pull/3) into `main` |
| Documentation branch / PR | `docs/practice-report` / {{DOCS_PR}} |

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

Only `canBook.js` (the `too_long` message), a new test file and one README line changed. Booking rules, their order and the fictional data (`NOW = 09:00`, booking 10:00-11:00) are untouched; nothing was pushed to `main` after the baseline.

| | Message for 12:00-14:01 (121 minutes) |
|--|--|
| Before | Duration is 121 minutes; the maximum is 120 minutes. |
| After | Duration is 121 minutes, which is over the 120-minute limit. Shorten the booking by 1 minute: end at 14:00 or earlier. |

<div class="grid2">
<figure><img src="evidence/screenshots/before-121-minutes.png"><figcaption>Before (main @ a18ff1d)</figcaption></figure>
<figure><img src="evidence/screenshots/after-121-minutes.png"><figcaption>After (fix/duration-feedback)</figcaption></figure>
</div>

## 4. Tests (Task #04)

Commands: `node --test "prototype/tests/*.test.mjs"` (Node 24.15.0) and `python -m unittest -v test_booking` (Python 3.12). Raw logs: `docs/evidence/01-baseline-tests.txt`, `02-regression-red.txt`, `03-regression-green.txt`{{EXTRA_LOGS}}.

| Run | JavaScript | Python | Result |
|-----|-----------|--------|--------|
| Baseline on `main` (`a18ff1d`) | 15/15 pass | 24/24 pass | OK |
| New regression test, before the fix (`9b39491`) | 20/22 pass, 2 fail (the two message assertions) | - | RED as intended (AC-2.5) |
| After the fix (`0905085`) | 22/22 pass | 24/24 pass | GREEN; `vite build` OK |
{{EXTRA_RUNS}}

{{TEST_TABLE}}

## 5. Pull request (Task #05)

[PR #3](https://github.com/Daruly/smart-campus-room-checker/pull/3) "fix: clearer feedback for durations over 120 minutes (#1, #2)" describes the problem, a table of changed files, the test table, red/green log links, before/after screenshots and risks, and contains a review-gate checklist. The author did not approve it.

## 6. Human code review (Task #06)

**Status at the time of writing: PENDING.** The practice requires an independent human reviewer, and the author must not approve his own pull request. No teammate review has happened yet, so this report does **not** claim one. Nothing in this section is simulated.

What is prepared for the reviewer:
- [`docs/review-guide.md`](review-guide.md): a 10-minute checklist covering correctness, tests, security, maintainability and evidence, how to run the tests locally, and the rule to leave at least two substantive line comments and record Approve / Request changes / Comment with a justification.
- Two questions the author already expects a reviewer to raise (found by the AI review and the author, see section 7):
  1. The message shows a 24-hour end time ("14:00") while the browser time picker may show "02:00 PM".
  2. Should the duplicated `HH:MM` formatting be unified now or in a follow-up?

When the teammate reviews, the PR conversation shows the comments, the author's answers and the decision. Section 10 then needs updating: reviewer name, decision and screenshot.

## 7. AI-agent review (Task #07)

{{AI_REVIEW}}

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
| Required tests pass and evidence is visible | Yes: JS {{JS_FINAL}}, Python 24/24, logs linked in the PR |
| Reviewer questions are answered | AI review comments answered in the PR; human questions pending |
| Human reviewer approves before merge | **No: no teammate review yet** |

**Decision: NO MERGE.** Blocker: there is no human teammate approval. PR #3 stays open and issues #1 and #2 stay open; they close automatically when PR #3 is merged. Next steps: (1) a teammate reviews using `docs/review-guide.md`; (2) the author answers the comments and pushes fixes if needed; (3) tests re-run on the PR branch; (4) a human merges with "Squash and merge"; (5) the evidence matrix is updated with the merge commit. The same gate applies to the documentation PR.

## 10. Evidence matrix

{{EVIDENCE_MATRIX}}

## 11. Reflection

The change itself was tiny: one sentence of feedback. The workflow around it caught real problems.

1. **The issue fixed the scope before any code was written.** Writing "decision unchanged, message only" as AC-1.1 and AC-1.5 kept the fix to one branch of `canBook.js`. A refactor of all the time formatting would have been tempting, and it is now a separate decision rather than a hidden side effect.
2. **The red test proved the test works.** The new suite failed on exactly the two message assertions before the fix and passed after it. A test that passes in both states would prove nothing.
3. **Separate review perspectives found different things.** The security reviewer found no XSS path. It did point out that commit metadata exposes the author's personal e-mail in a public repository, which nobody had thought about. The performance reviewer measured the cost of the change instead of guessing, found a fourth copy of the time formatter, and noticed that the README promised Node 18 while the new test command needs glob support. The test reviewer {{TEST_REFLECTION}}
4. **Verification mattered.** Every AI claim was checked with grep, a test run, `gh` or the Node documentation before it was accepted. One claim could not be checked locally and is marked unverified instead of being reported as fact.
5. **The gate stopped an unsafe merge.** Every automated check passed, but the human-review gate is not met, so the PR is honestly left open with NO MERGE. Skipping that step was the easiest way to "finish", and the workflow made it visible instead of silent.

Next time: find the reviewer before opening the PR, and set the commit e-mail to the GitHub noreply address before the first public push.
