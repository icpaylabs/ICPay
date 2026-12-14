# Changelog

## Unreleased

**ICP Ecosystem Explorer**
- Added the public ICP Ecosystem Explorer (`/ecosystem`) and GitHub PR/Issue project submission builder (`/ecosystem/submit`), plus a docs switcher.
- Added full i18n support across all 17 locales, 24-projects-per-page pagination, verified badge and direct website button on project cards, `ShineBorder` styling on the `On-Chain` button, and SEO metadata + JSON-LD structured data.
- Enforced strict `https://` validation and a max-9 limit with a live `0/9` counter for showcase image CDN URLs on the submission page.
- Migrated explorer images to `next/image`, clearing all `@next/next/no-img-element` lint warnings.

**ICBucket & CDN**
- Added **Direct Browser → `icp_blob_store` chunked uploads** (`beginDirectUpload` / `completeDirectUpload` / `cancelDirectUpload` + `authorizeUpload`) for Public buckets, cutting upload write cycle cost by ~50% and removing backend heap buffering while keeping Private buckets `BucketCrypto`-encrypted.
- Wired the **Xnet Chunking Bridge** in `RemoteBlobStore` (`beginSession` → `putChunk` → `commitSession` + `getBlobSlice`) so inter-canister blobs `> 1.5 MiB` bypass the ~2 MiB Xnet cap, and fixed `"direct-raw"` streaming in `Serve.mo` and `CloudHttp.mo`.
- Replaced hardcoded `CYCLES_PER_ICP` in `BillingService` with live **CMC (`get_icp_xdr_conversion_rate`)** pricing (1-hour cache + safe fallback).
- Switched the public CDN base URL from `cloud.icpay.app` to `https://cdn.icpay.cloud` across frontend utilities, copy/connect modals, docs, locales, mobile app, and `pkg/icbucket` SDKs (including `icpay-bucket`).
- Increased icBucket upload chunk concurrency to 6.

**Frontend, Mobile App & Build Optimization**
- Offloaded 49 heavy `frontend/public/images/` assets to `aimes` icBucket (`lib/icbucket/bucket.ts`), compressed remaining media `< 1 MB`, removed `public/downloads/` and 6 unused npm packages (`mermaid`, `date-fns`, `shiki`, `@tanstack/react-table`, `zod`, `@types/geojson`), shrinking `frontend/out/` by `26.7%` (`108.5 MB → 79.5 MB`) and `frontend/public/` by `83.4%` (`36.7 MB → 6.1 MB`).
- Added `preconnect` / `dns-prefetch` for `https://cdn.icpay.cloud`, fixed `onchain-shell.js` with `onchain-shell.test.ts`, and published 11 trending Dec 2026 blog posts.
- Polished mobile `app/` bucket screens, menu grid, settings drawer, and semantic theme tokens for production responsiveness.

**Wallet, Trade & icCron**
- Hid the wallet allocation ring on mobile viewports in `WalletBalanceCard` while preserving the two-column layout on laptop/desktop.
- Renamed the Settings mobile `Storage` section to `Products` and added `icCron` (`/cron`) alongside `Bucket` across all 17 locales.
- Removed the trailing icon from the `Next` button across all guided tours (`TourNextStep`) for a cleaner navigation bar.
- Added icCron & Canister guided tours, fixed icCron outcall consensus and 1970 `Last Run` date handling, and fixed trade/swap recovery, slippage/fee syncing, and direct principal token withdrawals.

## v1.4 — Public release

Everything a stranger needs in order to decide whether to trust ICPay with
real money, and the repository opened so they can check the answer.

**Legal and transparency**
- Terms of Service, Privacy Policy and a Security & Transparency page, on
  their own unguarded route group so they are readable signed-out and by a
  crawler. Every claim on them traces to code or to a mainnet call, not to
  a template.
- Transparency lists the backend canister, the frontend asset canister, the
  controller principal, the sale treasury and the ICP ledger, next to what
  the operator cannot do and what the controller can. It does not claim
  decentralisation ICPay does not have: one principal controls the canister
  and can upgrade it, and the page says so.
- Privacy states plainly that usernames, display names and transfer memos
  are permanent and world-readable, and that there is no deletion path —
  because there is not one, and promising otherwise would be a lie the
  chain would expose.
- Terms and Privacy are linked from the login screen before sign-in, and
  from the menu page after it.

**Open source**
- MIT licence, a README, a contributor guide and a security policy.
- Local agent tooling and dfx identity material are untracked and ignored.
  An exported identity is the key to the canister; it must never reach a
  public remote.

**UI**
- Send and Receive are both filled buttons on the dashboard.
- The Preferences section is gone from the menu page — it wrote settings
  nothing read.

**Fixes**
- An account holding bought handle aliases appears once in the ICPverse
  list rather than once per alias.
- Account stats are keyed by custodian and read off the query path, so a
  page load no longer costs an update call.
- The success chime plays on mobile and no longer fires while priming.

## v1.3 — Premium usernames

Short handles are the scarce inventory, so they are now sold instead of
given away.

**Paid usernames**
- Any available handle of 1-8 characters can be bought outright, priced on
  length alone: 1-3 chars 10 ICP, 4 chars 5 ICP, 5 chars 2 ICP, 6-8 chars
  1 ICP.
- The free claim is now 5-8 characters. Handles already claimed under the
  old 32-character ceiling keep resolving; only new claims are gated.
- Payment is a single ledger transfer to the sale treasury principal. The
  memo carries the handle, price and ISO date, packed to stay inside the
  ledger's 32-byte cap.
- The name is assigned only after the ledger confirms the payment, so a
  failed transfer never hands out a free handle.
- Two buyers cannot pay for one name: the ledger call is a commit point, so
  an in-flight lock plus a post-payment re-check guard the window. The lock
  is deliberately not persisted, so an upgrade cannot strand a name behind
  a lock nobody can release.
- A bought handle becomes the primary display name, but every handle the
  buyer has held keeps resolving to them — a handle is a payment address
  people memorise, and releasing one would let a stranger collect funds
  meant for the buyer.

**UI**
- Buy button on the dashboard, between Send and Receive.
- `/username` buy page: live availability check, tier and price breakdown
  with the network fee, insufficient-balance guard, and a pricing table.
- The profile card and the first-run username prompt now state the
  5-character free minimum and link to the buy page.

**Internal**
- `utils/DateTime.mo` derives a civil date from `Time.now()`, which
  `mo:core` does not provide.
- Price and length rules are mirrored client-side so the input can validate
  per keystroke without a canister call. The backend still enforces them.

## v1.2 — Username permanence and shareable receipts

**Usernames**
- The first claim is permanent on both paths that can set one. A username
  is a payment destination other people memorise, so reassigning it would
  let one account inherit another's inbound transfers.
- Uniqueness is now case-insensitive: `Alice` can no longer be registered
  alongside `alice` to impersonate it. The typed display form is still kept
  on the record.
- Controllers can reserve names (brands, impersonation bait) before anyone
  claims them. Authorization is the canister's own controller list, so it
  cannot drift and is revoked with a `dfx` controller change rather than an
  upgrade.

**Transfers**
- Memos are validated backend-side and rejected before the ledger call.
  Previously only the frontend capped them, so a direct caller could write
  a permanently failed transaction and burn a consensus round on a request
  that could never succeed. Measured in UTF-8 bytes, since the limit is a
  blob size.

**Sharing**
- Completed sends render a 1080x1350 receipt card from the block index the
  transfer already returns — nothing new is stored or queried on the
  canister. Shares through the native sheet where available, downloads
  otherwise.
- Tips offer the same receipt from the success toast, since a tip closes
  the drawer without reaching the send success screen.
- Four preset reaction memos in the tip drawer, each inside the 32-byte
  ledger memo limit.

**Fixes**
- `getTransactions` and `getTransactionDetail` were declared as update
  calls in the frontend IDL while the backend declares them queries. Every
  transaction view was paying full consensus (~6.6s) instead of a
  single-node query (~1s).
- `getExplorerUrl` built dashboard links from the internal transaction
  UUID, but that route indexes by ledger block index, so every link it
  returned was dead. Replaced with `explorerTxUrl()`.
- Removed `getProfile`, a byte-for-byte duplicate of `getUser`.
