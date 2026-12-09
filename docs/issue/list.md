# ICPay Issue List

Tracked open bugs and roadmap issues in `icpaylabs/ICPay` to address next.

---

## Bugs (Console & Runtime)

1. **#94 — Gate Vercel Analytics script on non-Vercel hosts (`icpay.cloud`)**
   - File: `frontend/app/layout.tsx`
   - Problem: `<Analytics />` requests `/_vercel/insights/script.js` on `icpay.cloud`, which returns `index.html` (`text/html`) and triggers an `X-Content-Type-Options: nosniff` MIME error.
   - Fix: Only render `<Analytics />` on Vercel / non-IC hosts.

2. **#95 — Validate canister principal before querying `ic-api.internetcomputer.org`**
   - Files: `frontend/services/cycles/topUp.ts`, `frontend/services/canister/controlledCanisters.ts`
   - Problem: Non-canister strings (`1795273082803024223-1784`, `Lead`) are sent to `https://ic-api.internetcomputer.org/api/v3/canisters/<id>`, returning HTTP `422`.
   - Fix: Validate candidate IDs with `Principal.fromText(id)` before making the request.

3. **#96 — Prevent Recharts `0x0` `ResponsiveContainer` width/height warning**
   - Problem: Console warns `The width(0) and height(0) of chart should be greater than 0` when a chart mounts inside a zero-sized or unmeasured container.
   - Fix: Add `minWidth={0}` / explicit container height or defer rendering until dimensions are non-zero.

---

## Roadmap Queue

4. **#85** — `feat(governance): transfer controller to SNS/NNS canister` (Phase 7)
5. **#86** — `build(backend): reproducible Docker builds and published module hash verification` (Phase 7)
6. **#87** — `security: third-party audit, SECURITY.md private disclosure, and incident policy` (Phase 7)
7. **#88** — `feat(merchants): merchant accounts with business verification badges` (Phase 8)
8. **#89** — `feat(merchants): signed expiring payment requests, checkout page, and webhook API` (Phase 8)
9. **#90** — `feat(merchants): first-class refunds, settlement reports, and CSV export` (Phase 8)
10. **#91** — `feat(shopping): merchant directory, product listings, order history, and optional escrow` (Phase 9)
11. **#92** — `perf(backend): replace linear transaction list scans with ID-keyed map` (Continuous Engineering)
