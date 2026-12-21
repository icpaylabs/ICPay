---
name: icpay-bucket
description: ICPay Cloud (icBucket) decentralized on-chain S3-compatible storage guide — Option 2 direct control/data plane architecture, canister map, scaling runbook (0-400GB+ multi-canister sharding), icp-cli operations, live XDR-pegged pricing, and cdn.icpay.cloud caching policies.
---

# ICPay Cloud Storage (icBucket) — Architecture & Scaling Guide

ICPay Cloud is an on-chain, S3-compatible decentralized storage platform powered by the Internet Computer (ICP).

---

## 1. System Architecture & Canister Map

```
┌──────────────────────────────────────────────────────────────┐
│                       Clients / Users                        │
│   (Web Dashboard · S3/NPM/Py SDKs · CLI · Public Visitors)   │
└───────┬──────────────────────────┬───────────────────┬───────┘
        │ metadata / auth / quota  │ chunks (1 MiB)    │ CDN GET
        ▼                          │                   ▼
┌──────────────────────────────┐   │   ┌──────────────────────────────┐
│ 1. Control Plane:            │   │   │ Edge CDN (`cdn.icpay.cloud`) │
│    `icp_wallet_backend`      │   │   │  -> *.raw.icp0.io/cloud/*    │
│    6vbhm-nqaaa-aaaan-q6muq-cai   │   └──────────────┬───────────────┘
│ - Custody, XDR pricing, APIs │                  │
│ - Leases, StoredFile meta    │                  │
│ - 0 upload payload bytes     │                  │
└──────────────┬───────────────┘                  │
               │ auth policy / lifecycle          │
    ┌──────────┴──────────┐                       │
    ▼                     ▼                       ▼
┌──────────────────────────────┐   ┌──────────────────────────────┐
│ 2. Data Plane:               │   │ 3. Notifier:                 │
│    `icp_blob_store`          │   │    `icpay_notifier`          │
│    fly6t-piaaa-aaaan-q6oga-cai   │   │    2hvuh-xiaaa-aaaan-q6uua-cai
│ - Region stable storage      │   │ - Daily autonomous sweep     │
│ - Private XOR + magic checks │   │ - Resend lifecycle alerts    │
│ - Max 400 GB stable memory   │   │ - T-3d, Expired, Frozen      │
└──────────────────────────────┘   └──────────────────────────────┘
```

### Unified Direct Upload Flow (Public & Private)
1. **Authorize (`icp_wallet_backend`):** Client calls `beginDirectUpload`. Control plane checks owner/API key, rate limit, extension, lease, and quota, then registers `authorizeUploadWithPolicy(uploadId, caller, totalBytes, totalChunks, contentType, encKey?, isPrivate, ext)` on `icp_blob_store`.
2. **Stream (`icp_blob_store`):** Client sends `1 MiB` (`BLOB_STORE_CHUNK_BYTES = 1_048_576`) chunks directly to `icp_blob_store.putChunk`—zero file payload bytes pass through `icp_wallet_backend`.
3. **Commit (`icp_wallet_backend` → `icp_blob_store`):** Client calls `completeDirectUpload`. `icp_blob_store.commitSessionVerified` checks byte totals + magic headers, encrypts Private uploads in place into `dataRegion` (`fp:<hash>:<size>`), gates `privateBlobs` (`403` on raw HTTP), and control plane records `StoredFile`.
*(Legacy `uploadFile` and `beginFileUpload` remain intact for backwards-compatible third-party scripts.)*

---

## 2. Canister Directory & Deployment Roles

| Canister Name | Mainnet Canister ID | Path | Role |
|---|---|---|---|
| `icp_wallet_backend` | `6vbhm-nqaaa-aaaan-q6muq-cai` | `backend/src/` | Control Plane: Custody, Billing, Registry, `StoredFile` Metadata |
| `icp_blob_store` | `fly6t-piaaa-aaaan-q6oga-cai` | `backend/blob_store/` | Data Plane: `mo:core/Region` Storage (`400 GiB`), Private XOR, HTTP Gateway |
| `icpay_notifier` | `2hvuh-xiaaa-aaaan-q6uua-cai` | `backend/notifier/` | Notifier Plane: Autonomous Daily Sweeps & Resend Alerts |
| `icpay-cdn` | Edge Proxy (`cdn.icpay.cloud`) | — | Public Edge Cache & Gateway: `https://cdn.icpay.cloud/cloud/{bucket}/{file}` |

---

## 3. Operations & Management Commands (`icp-cli` & `npm run ci`)

Always run `npm run ci` commands from the repo root, and direct `icp` commands from `backend/`:

### 1. Storage & Health Audits
```bash
# Live storage gauge & utilization
npm run ci blob:status

# Full control-plane, data-plane & notifier audit
npm run ci blob:audit

# Wallet cloud rollup
npm run ci bucket:stats

# Live pricing & admin config
npm run ci bucket:pricing
cd backend && icp canister call -e ic icp_wallet_backend setBucketPricingConfig '(opt (285 : nat), null, null, opt (10_000 : nat), opt (5_000 : nat), null)'
```

### 2. Canister Upgrades & Status
```bash
# Safe in-place upgrade of icp_blob_store (preserves --max-stable-pages 6553600)
npm run ci blob:deploy

# Safe in-place upgrade of icp_wallet_backend
npm run ci backend:deploy

# Direct icp-cli status checks (run from backend/)
icp canister status -e ic icp_blob_store
icp canister status -e ic icp_wallet_backend
```

> **Rollout order:** Always deploy `icp_blob_store` before `icp_wallet_backend` when adding data-plane methods, then deploy frontend updates.

### 3. Notifier Plane Operations
```bash
npm run ci notifier:build
npm run ci notifier:deploy
npm run ci notifier:config
icp canister call -e ic icpay_notifier getStatus '()' --query   # from backend/
```

---

## 4. Scaling Runbook: Scaling Past 400 GB (Horizontal Sharding)

On the Internet Computer, a single `wasm32` Motoko canister has a configured `400 GiB` stable memory cap (`--max-stable-pages 6553600`).

### When to Scale
- **0 – 250 GB:** Safe on Shard 1 (`fly6t-piaaa-aaaan-q6oga-cai`). No action needed.
- **250 – 300 GB:** Prepare Shard 2 (`icp_blob_store_2`, ideally Rust `ic-stable-structures` on a separate subnet).
- **300 – 350 GB (75%–85% Capacity):** **Scale immediately.** Do not wait until `390+ GB`.

### Scaling Pattern (`Canister-per-subnet`)
1. Deploy `icp_blob_store_2` with `--args '(principal "6vbhm-nqaaa-aaaan-q6muq-cai")'`.
2. Add a multi-shard registry in `icp_wallet_backend` (`backend/src/services/bucket/`) that routes **new** writes to the active writable shard while keeping **reads** bound to each file's recorded shard ID.

---

## 5. Live Pricing Model & IC Cost Economics

### Subscription Tiers (`BillingService.mo` + Live Mainnet Config)
- **XDR-pegged dynamic pricing:** Monthly prices adjust via CMC `cyclesPerIcp` (`getBucketPricing`). Live mainnet config: `marginPercent = 285`, `nanoCyclesMonth = 150B` (`0.15 XDR`), `CYCLES_PER_GB_MONTH = 766.4B`, `firstPeriodUploadBps = 10_000` (`1.0x`), `monthlyUploadBps = 5_000` (`0.5x`), and `10x` monthly = Annual plan (2 months free).
- **Sustainability guard (`BillingService.isPricingSustainable`):** Enforces `revenue >= firstMonthCost` (storage + `firstPeriodUploadBps` ingress) and `ongoingCost * 10 <= revenue * 6` (40%+ worst-case ongoing margin).
- **Tiers:** `Nano` (`20 MB` / tier `0`), `1 GB`, `5 GB`, `10 GB`, `25 GB`, `50 GB`, `100 GB`, `250 GB`, `500 GB`.

| Plan | Sample Price (`cyclesPerIcp = 1.1481 T`) | Yearly (`10x`) | IC 13-Node Burn @ 10% Full (Mo 2+) | Margin @ 10% Full (Mo 2+) |
|---|---:|---:|---:|---:|
| **Nano (`20 MB`)** | `0.13 ICP` | `1.30 ICP` | `0.0013 ICP/mo` | **~99%** |
| **1 GB** | `2.57 ICP` | `25.70 ICP` | `0.067 ICP/mo` | **~97.4%** |
| **5 GB** | `12.85 ICP` | `128.50 ICP` | `0.334 ICP/mo` | **~97.4%** |
| **10 GB** | `25.69 ICP` | `256.90 ICP` | `0.668 ICP/mo` | **~97.4%** |
| **25 GB** | `64.23 ICP` | `642.30 ICP` | `1.669 ICP/mo` | **~97.4%** |
| **50 GB** | `128.47 ICP` | `1,284.70 ICP` | `3.338 ICP/mo` | **~97.4%** |

- **Official 13-Node IC Rates:** Storage = `317,500 cycles / GiB / s` (`~823B cycles/GiB/mo`, `766.4B cycles/decimal GB/30d`); Ingress = `2,000 cycles/byte` (`2.0T cycles/GB`) + `5M` base; Public `http_request` query reads = `0 cycles`. Guarantees **~6.7% margin in Month-1 worst-case** (100% fill + 100% upload quota) and **40%+ margin in ongoing months**.

---

## 6. Public vs. Private Security & `cdn.icpay.cloud` Rules

### Public Buckets
- Served globally via **`https://cdn.icpay.cloud/cloud/{bucket}/{file}`** (and raw IC gateway `https://6vbhm-nqaaa-aaaan-q6muq-cai.raw.icp0.io/cloud/{bucket}/{file}`).
- Edge Cache Policy: `s-maxage=60, stale-while-revalidate=300` so visibility flips to Private propagate within seconds.

### Private Buckets
- Unauthenticated HTTP requests strictly return **`403 Forbidden`** on both `CloudHttp.mo` (`icp_wallet_backend`) and raw `privateBlobs` requests on `icp_blob_store`.
- Cache Policy: `cache-control: private, no-store, no-cache` (never cached on shared CDNs).
- Stored encrypted in `dataRegion` (`fp:<hash>:<size>`) and accessible only via authenticated Internet Identity or a scoped `read` API key (`Serve.mo` / `CloudHttp.mo`).
