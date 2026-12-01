# Task #08 - Background-agent task for Issue #2 (hypothetical)

This is the brief a team would hand to an asynchronous coding agent (for example a cloud
background agent) for Issue #2. It is written so that the agent can only produce a reviewable
proposal; every decision that changes `main` stays with a human.

## Agent brief (copy-paste prompt)

```text
Goal: add a regression test for a 121-minute booking request (GitHub Issue #2 in
Daruly/smart-campus-room-checker). Return a branch, a diff, test logs and a pull request.
Do not merge.

Context you may read:
- prototype/final/src/canBook.js (booking rules, rule id 'too_long' for > 120 minutes)
- prototype/tests/canBook.test.mjs (existing suite; keep it unchanged)
- README.md (test commands), Issue #2 text (acceptance criteria AC-2.1 ... AC-2.5)

Allowed changes:
- create prototype/tests/durationFeedback.test.mjs
- edit README.md only to fix the test command
Anything else (canBook.js, App.jsx, python/, package.json, lock files, CI config) is
read-only. If the issue cannot be solved within these files, stop and report why.

Test data: fictional only - now = 540 (09:00), existing booking [[600, 660]].
Required cases: 0, 120, 121 and 125 minutes; overlap 630-690; blocked room 660-720;
adjacent 660-720; existing bookings not mutated.

Commands you may run (nothing else):
  git status | git diff | git log | git switch -c test/issue-2-duration-regression
  git add <allowed files> | git commit
  node --test "prototype/tests/*.test.mjs"
  cd python && python -m unittest -v test_booking

Output (all four are required):
1. branch test/issue-2-duration-regression with focused commits that reference #2
2. the full diff against main
3. raw test logs: first run (expected to fail on the old message) and final run
4. a PR description: problem, files changed, test evidence, risks, "Refs #2"
```

## Sandbox and runtime boundaries

| Boundary | Setting |
|----------|---------|
| Runtime | Disposable container: Node.js 24, Python 3.12, git. No package installs (`npm install`, `pip install` blocked); `node --test` and `unittest` need no packages. |
| Repository access | Fresh clone of the public repo; token scoped to *this repository only*, permissions `contents: write` on non-protected branches and `pull_requests: write`. No admin, no settings, no secrets. |
| Branch protection | `main` requires a pull request, 1 approving human review and passing checks; force-push and direct push to `main` are blocked for the agent token. |
| Network | Only github.com for git and the PR API. No other outbound traffic. |
| Secrets | None mounted. The agent must not read `.env*`, `*.pem`, `*.key` or the user profile. |
| Production / deploy | No access to hosting, GitHub Pages settings, releases or tags. The agent may not deploy or publish anything. |
| Time and cost | 15-minute wall clock, single attempt, at most 3 test runs. If tests keep failing, stop and report. |
| Data | Fictional bookings only. No real names, student IDs or e-mails in tests or logs. |

## What the agent must never do

- push to `main`, merge, approve its own PR, or change branch protection;
- edit `canBook.js`, booking data or other tests to make the new test pass;
- add dependencies, CI workflows, deployment config or secrets;
- claim tests passed without attaching the raw log.

## Human approval gate

1. **Author check (human):** reads the diff, confirms only the allowed files changed and that the
   test logs are real (re-runs `node --test "prototype/tests/*.test.mjs"` locally).
2. **Teammate review:** at least one human reviewer who is not the author leaves comments,
   checks AC-2.1 ... AC-2.5 and approves or requests changes.
3. **Checks:** both test commands pass on the PR branch.
4. **Merge:** a human merges with "Squash and merge" only after 1-3. If any step fails, the PR
   stays open with a "NO MERGE" note and the blocker.

## Rollback

- Before merge: close the PR and delete `test/issue-2-duration-regression`; `main` is untouched.
- After merge: `git revert <merge commit>` in a new PR (same review gate). The change is test-only,
  so reverting it cannot change booking decisions.
- Agent misbehaviour (touched forbidden files, pushed elsewhere): revoke the agent token, delete the
  branch, and audit the repository event log before retrying with a narrower brief.
