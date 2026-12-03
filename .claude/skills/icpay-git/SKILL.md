---
name: icpay-git
description: Branch workflow, commit style, PRs and releases for ICPay — main is protected and auto-deploys to production, dev is the integration branch. Read before committing, branching, or merging.
---

# ICPay git workflow

```
main ──────────────── production, auto-deploys to icpay.app
 └── dev ──────────── integration, test here first
      ├── feature/*
      ├── fix/*
      └── chore/*
```

**`main` is protected.** No direct pushes, no force-push, no deletion. Every
change reaches it through a PR with both CI jobs green. This has been verified
by attempting a direct push and having GitHub reject it.

**Merging to `main` is a production deploy.** Vercel builds it automatically —
there is no separate deploy step, and no way to merge "just to see."

## Remotes

```bash
github  https://github.com/prasangaramanpokharel/ICPay.git (active primary)
origin  git@gitlab.com:prasangapokharel/icpay.git (GitLab secondary / mirrored)
```

Default commands (`git pull`, `git push`) target `github` (GitHub).

## Step 1: Issue-First Workflow (Issues & Projects)

Every bug fix or non-trivial feature starts in **GitHub Issues** before code changes:

1. **Create or claim the issue:**
   ```bash
   gh issue create --title "fix(trade): ..." --body "..." --label "bug,ready-for-agent"
   # Or claim an existing issue:
   gh issue edit <number> --add-assignee @me
   ```
   Use `.github/ISSUE_TEMPLATE/bug_report.md` or `feature_request.md` conventions and triage labels from `docs/agents/triage-labels.md` (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`).
2. **Track on GitHub Projects:**
   - Add the issue to the ICPay Project board (`gh project item-add <project-number> --owner <owner> --url <issue-url>`) and move its status: `Backlog` -> `In Progress` -> `In Review` -> `Done`.
3. **Link the PR to auto-close:**
   - Include `Closes #<number>` in the PR body (`.github/pull_request_template.md`) so merging `dev` -> `main` closes the issue and updates the Project card automatically.

## Identity, Commit Signing & Governance

- **Active GitHub CLI account:** `icpaylabs` (`gh auth switch --user icpaylabs`).
- **Repo-local git author & SSH signing:** `ICPay <contact@icpay.app>` with `gpg.format = ssh` and `commit.gpgsign = true` (stored in `~/.ssh/` and macOS Keychain — never inside the repo).
- **Governance files:** `.github/CODEOWNERS`, `.github/pull_request_template.md`, `.github/workflows/pr-quality.yml` (Conventional Commit PR titles), and `.github/dependabot.yml` (weekly grouped updates targeting `dev`).

## Insights & Security Hygiene

- Review GitHub **Insights** (Pulse, Contributors, Code frequency) to track velocity and PR throughput.
- Review **Security** (Dependabot + CodeQL alerts) and merge `dev`-targeted Dependabot PRs after CI passes — never push unverified dependency bumps directly to `main`.

## Daily work

```bash
git checkout dev && git pull github dev
git checkout -b feature/fiat-rates
# ... work ...
git push -u github feature/fiat-rates
# Create Pull Request on GitHub:
gh pr create --base dev --fill
```

`dev` allows direct pushes — it is the integration branch, and requiring a PR/MR to
reach it as well would double the ceremony for no safety gain. Branch off it for
anything non-trivial.

## Release

```bash
gh pr create --base main --head dev --title "release: v1.7.0" --fill
# merge once CI (backend + frontend) is green:
gh pr merge --merge --auto
# or manually after merge:
git checkout main && git pull github main
git tag v1.7.0 && git push github v1.7.0
```

Patch for fixes, minor for features, major for breaking changes. Tags are cut on
`main` after merge, never on `dev`.

**Merging does not ship the backend.** Run `npm run ci backend:deploy` as well,
or the UI is talking to the old canister.

## Hotfix

Branch from `main`, not `dev`, so the fix does not drag along untested work:

```bash
git checkout main && git pull origin main
git checkout -b hotfix/login
```

PR into `main`, then merge `main` back into `dev` so the two do not drift.

## Branch protection specifics

Rulesets (not legacy branch protection), created via
`gh api repos/prasangapokharel/ICPay/rulesets`.

| Rule | `main` | `dev` |
|---|---|---|
| deletion / force-push | blocked | blocked |
| required checks | `backend`, `frontend` | `backend`, `frontend` |
| pull request required | yes | no |
| required approvals | **0** | — |

**0 approvals is deliberate, not an oversight.** This is a solo repo and GitHub
forbids self-approval, so requiring 1 would make every PR unmergeable. Green CI
is the real gate — it cannot be self-approved away. `enforce_admins` is off, to
leave an escape hatch for a genuine production emergency.

## Commit style

Conventional Commits. The subject says *what changed*; the body says *why*.

```
fix(ci): top up cycles through the cycles ledger, not a wallet

cycles:topup wrapped `dfx canister deposit-cycles`, which needs a cycles
wallet canister -- this identity has none, so the command could never have
worked. The cycles ledger is the wallet-free path.
```

Never `update`, `changes`, `fix`, `final`. Types in use: `feat`, `fix`, `docs`,
`refactor`, `perf`, `chore`.

## Before committing

- **Only commit when asked.** Do not commit proactively.
- Stage files by name. Never `git add -A` or `git add .` — this repo has
  plaintext credentials in the environment and a `docs/` tree with unusual
  ignore rules.
- Never commit `.env`, `*.pem`, `*.key`, `identity.json`, or anything under
  `.config/dfx/`. The dfx identity **is** the key to the canister.
- Create new commits. Do not amend, do not rewrite history, do not force-push.
- Never use `--no-verify`.

## The `docs/` ignore trap

`.gitignore` has `docs/*` followed by explicit `!` re-includes. A new file under
`docs/` is **silently ignored** unless you add its own negation line. Check with
`git status --short` — if a new doc does not appear, that is why.

`.claude/` **is committed** — the agent map is meant to arrive with a fresh
clone. Only `.claude/settings.local.json` stays local, since it holds
per-machine permission grants.

## CI

Parity is maintained between GitLab CI (`.gitlab-ci.yml`) and GitHub Actions (`.github/workflows/ci.yml`).
Both run three jobs: `backend` (the Motoko test suite), `frontend` (typecheck,
eslint-against-baseline, build), and `deploy`.

The first two run on pushes to `main` and `dev`, and on every Merge Request / PR.

`deploy` fires the Vercel hook, and only on a green push to `main` — so a red
build never reaches icpay.app. Vercel's own git integration is disabled for
`main` and `dev` in `frontend/vercel.json`: on `main` it would deploy the same
commit twice, ignoring CI, and on `dev` it was building a URL nobody opens.
Feature branches still get previews, so a MR/PR still has one. CI still **never
deploys the backend** — see the ops skill for why.
