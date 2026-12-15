# icBucket — Admin Operations Guide

Controller-only operations for managing **icBucket** (`icp_wallet_backend` + `icp_blob_store`) on mainnet (`ic`) or local replica (`--local`) **without redeploying canisters**.

- **Control Plane (`icp_wallet_backend`):** `6vbhm-nqaaa-aaaan-q6muq-cai`
- **Data Plane (`icp_blob_store`):** `fly6t-piaaa-aaaan-q6oga-cai`
- **Authorization:** All admin mutations enforce `Principal.isController(caller)` — only canister controllers can execute them.
- **Default Target:** All `npm run ci` commands target **mainnet** by default. Append `--local` to run against the local replica.

---

## 1. Live Pricing Management (`bucket:pricing`)

All bucket tiers (`Nano 20 MB`, `1–500 GB`) are pegged to **XDR / Cycles** and converted live to ICP via the IC Cycles Minting Canister (`get_icp_xdr_conversion_rate`), rounded up to `0.01 ICP`.

```bash
# View current live margin %, Nano XDR target, and cached CMC cyclesPerIcp
npm run ci bucket:pricing

# Change markup margin % on 1–500 GB tiers (default: 60%)
npm run ci bucket:pricing -- --margin=60

# Change Nano (20 MB) monthly target in XDR (default: 0.15 XDR ≈ $0.20/mo)
npm run ci bucket:pricing -- --nano-xdr=0.15

# Update both in one call
npm run ci bucket:pricing -- --margin=75 --nano-xdr=0.20

# Test on local replica
npm run ci bucket:pricing -- --margin=60 --nano-xdr=0.15 --local
```

### Pricing Reference & Safety Bounds
| Parameter | Default | Allowed Bounds | Notes |
|---|---|---|---|
| `marginPercent` | `60` | `0 – 300` (%) | Applied over `333.86B` cycles/GB/mo (`0.334 XDR` ≈ `$0.45/mo`) |
| `nanoCyclesMonth` | `0.15 XDR` (`150B` cycles) | `0.01 – 5.0 XDR` | Converted live via CMC `cyclesPerIcp`; yearly = `10 × monthly` |
| Rounding | `0.01 ICP` (`1_000_000 e8s`) | Fixed | Prevents over-rounding if ICP rises to `$20+` |

---

## 2. Coupon Campaign Management (`bucket:coupon`)

Manage promo codes for **Nano (`20 MB`) free trials (`100%` off)** and **`%` discounts (`1–80%` off)** across Create & Renew.

### Coupon Statuses
- `SCHEDULED` — `now < startsAt` (pre-scheduled campaign, not yet redeemable)
- `UNUSED` — active and redeemable (`startsAt <= now < expiresAt` and `usedCount < maxUses`)
- `USED` — redemption cap reached (`usedCount >= maxUses`)
- `EXPIRED` — past `expiresAt` or manually disabled (`active = false`)

### Commands
```bash
# List all coupons with live status, allowedPeriod, usedCount/maxUses, startsAt, expiresAt
npm run ci bucket:coupon -- list

# 1. Nano (20 MB) + Monthly (30d) ONLY — 100% off (not valid on Annual)
npm run ci bucket:coupon -- create NANO100 --discount=100 --nano-only --period=monthly --max-uses=100 --days=30

# 2. Nano (20 MB) + Monthly (30d) ONLY — partial discount (e.g. 50% off)
npm run ci bucket:coupon -- create NANO50 --discount=50 --nano-only --period=monthly --max-uses=100 --days=30

# 3. Monthly (30d) ONLY — any plan (20 MB to 500 GB)
npm run ci bucket:coupon -- create MONTH25 --discount=25 --period=monthly --max-uses=100 --days=30

# 4. Annual (365d) ONLY — any plan (20 MB to 500 GB)
npm run ci bucket:coupon -- create YEAR25 --discount=25 --period=yearly --max-uses=100 --days=30

# 5. Both Monthly & Annual — any plan (default for <=80% coupons)
npm run ci bucket:coupon -- create LAUNCH30 --discount=30 --period=any --max-uses=50 --days=14

# 6. Pre-schedule a future campaign with --starts (ISO-8601 UTC)
npm run ci bucket:coupon -- create WEEKEND40 --discount=40 --period=any --max-uses=200 --days=3 --starts=2026-12-20T00:00:00Z

# 7. Update an existing coupon live (period, expiry, maxUses, discount, tier, or pause/resume)
npm run ci bucket:coupon -- update LAUNCH30 --max-uses=200 --days=30 --discount=25 --period=monthly --active=true

# 8. Immediately disable a coupon (flips status to EXPIRED)
npm run ci bucket:coupon -- disable NANO100

# Tip: append --local to any command above to test on your local replica
```

### Period & Tier Matrix

| Goal | Flags |
|---|---|
| Free Nano trial (Monthly 30d only) | `--discount=100 --nano-only --period=monthly` |
| Discounted Nano (Monthly 30d only) | `--discount=50 --nano-only --period=monthly` |
| Monthly-only promo (any tier) | `--discount=25 --period=monthly` |
| Annual-only promo (any tier) | `--discount=25 --period=yearly` |
| Any billing period (any tier) | `--discount=30 --period=any` |
| Switch an existing coupon's period live | `update <CODE> --period=monthly\|yearly\|any` |

### Coupon Guardrails
- **100% discount lock:** Discounts `> 80%` require `--nano-only` (`maxCapacityBytes <= 20 MB`) and default to `--period=monthly` (`30d` only) so a `100%` code cannot be redeemed for a free year or `1–500 GB` tiers.
- **Period rules (`--period=monthly|yearly|any`):** Stored in a separate persistent map (100% upgrade-safe). Defaults to `monthly` for `> 80%` coupons and `any` for `<= 80%` coupons.
- **Anti-bot gate:** Redeeming a `0 ICP` (`100%`) coupon requires a registered ICPay username.
- **Per-user cap:** Each principal can redeem a given coupon code at most **once**.
- **Safe updates:** `update` enforces `maxUses >= usedCount` and `expiresAt > startsAt`.

---

## 3. Storage, Cycles & Sharding Audits

```bash
# Full icBucket storage, cycles, headroom, and sharding audit
npm run ci blob:audit

# Live icp_blob_store capacity gauge (file count, bytes, free space)
npm run ci blob:status

# Control-plane bucket rollup (active vs expired buckets, logical usage)
npm run ci bucket:stats

# Check canister cycles balance
npm run ci cycles:balance -- backend
npm run ci cycles:balance -- blob
```

### Direct `icp_blob_store` Admin Calls (`fly6t-piaaa-aaaan-q6oga-cai`)
```bash
# Check live stored count & bytes
cd backend && icp canister call -e ic icp_blob_store stats '()'

# Check current canister capacity cap (default: 400 GB)
cd backend && icp canister call -e ic icp_blob_store getCapacityLimit '()'

# Adjust capacity cap (in bytes, stay <= 400_000_000_000 per shard)
cd backend && icp canister call -e ic icp_blob_store setCapacityLimit '(400_000_000_000 : nat)'
```

---

## 4. Canister Upgrades (Manual Only)

Merging to `main` auto-deploys the frontend to Vercel, **never** canisters. Always deploy canisters manually:

```bash
# Upgrade Control Plane (icp_wallet_backend) — billing, coupons, metadata, HTTP gateway
npm run ci backend:deploy

# Upgrade Data Plane (icp_blob_store) — 400 GiB Region Stable Memory storage
npm run ci blob:deploy
```
