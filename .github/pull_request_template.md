## Description
<!-- Provide a brief summary of what changes are introduced and WHY. -->

Closes #(issue)

## Type of Change
- [ ] Feat (`feat:`)
- [ ] Fix (`fix:`)
- [ ] Refactor (`refactor:`)
- [ ] Performance (`perf:`)
- [ ] Docs (`docs:`)
- [ ] Chore / CI (`chore:` / `ci:`)

## Changes
-

## Invariants Checklist
- [ ] Authentication: Uses Internet Identity only. No private keys, seed phrases, or passwords committed.
- [ ] Pinned Origin: `NEXT_PUBLIC_DERIVATION_ORIGIN` is untouched.
- [ ] Quality: Zero runtime comments in frontend UI files (`@/components/ui/*`, `globals.css` semantic tokens only).
- [ ] Verified statically: `tsc --noEmit` and tests pass without errors.
- [ ] ESLint baseline: Error count does not exceed baseline (<= 5).

## Verification
- [ ] `npm run typecheck` (`tsc --noEmit`)
- [ ] `npx tsx --test test/**/*.ts`
- [ ] `node language/check.mjs` (if i18n keys touched)
- [ ] `bash scripts/check-did-sync.sh` (if Candid interfaces touched)
