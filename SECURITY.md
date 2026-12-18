# ICPay Security Policy & Architecture Review

ICPay is a non-password, Internet Identity-authenticated custodial wallet and decentralized cloud infrastructure suite on the Internet Computer (ICP). Because ICPay canisters hold real mainnet funds and user data, every canister enforces strict caller isolation, ingress message inspection, input bounds, and cycle-drain protections.

---

## Overall Security Rating: **9.0 / 10**

| Domain | Rating | Status |
|---|---|---|
| **Authentication & Custody Isolation** | **9.5 / 10** | Internet Identity only; caller-derived subaccounts; pinned derivation origin (`https://63dke-waaaa-aaaan-q6mvq-cai.icp0.io`). |
| **Ingress & Cycle-Drain Protection** | **9.0 / 10** | `inspect_message` guards reject anonymous ingress and oversized payloads before consensus cycles are spent. |
| **Storage & Upload Pipeline (`icBucket`)** | **9.0 / 10** | Writer-restricted session commits, chunk/byte bounds, slice caps, and stable-memory isolation (`icp_blob_store`). |
| **Ledger & Payment Verification** | **9.0 / 10** | Full ICP ledger `Transfer` block verification, recipient `AccountIdentifier` matching, replay protection, and pre-await debiting. |
| **Input & Memory Bounds** | **9.0 / 10** | Explicit length and collection caps across Motoko and Rust canisters to prevent heap/stable-memory exhaustion. |

---

## Core Security Invariants

1. **Zero Stored Secrets**: ICPay never stores private keys, seed phrases, `.pem` files, or passwords. Authentication relies exclusively on **Internet Identity**.
2. **Caller-Derived Subaccounts**: `icp_wallet_backend` (`6vbhm-nqaaa-aaaan-q6muq-cai`) derives each user's ledger subaccount strictly from `caller`. Endpoints never accept a principal parameter in place of `caller`.
3. **Pinned Derivation Origin**: `NEXT_PUBLIC_DERIVATION_ORIGIN` is permanently pinned to `https://63dke-waaaa-aaaan-q6mvq-cai.icp0.io` so user principals remain deterministic and recoverable.
4. **Pre-Consensus `inspect_message` Filtering**: Anonymous update calls and oversized payloads are rejected at the boundary (`canister_inspect_message`) before consuming consensus cycles.
5. **Isolated Microservice Canisters**: Blob storage (`icp_blob_store`), notifications (`icpay_notifier`), scheduled jobs (`iccron`), trading (`icpay_trade`), and canister management (`cnsmangment`) run in separate canisters so auxiliary workloads cannot exhaust custodial wallet memory or cycles.

---

## Canister-by-Canister Security Review

| Canister | Mainnet Status | Key Protections Verified | Rating |
|---|---|---|---|
| **`icp_wallet_backend`** (`6vbhm-nqaaa-aaaan-q6muq-cai`) | Hardened & Live | `inspect_message` rejects anonymous ingress; `DepositService.canSync` enforces user registration + rate limits before ledger calls; strict bounds on settings (`32`/`16`), social URLs (`500`), file tags (`20 × 64`), file metadata (`4096`), and live invite secrets (`128`). | **9.0 / 10** |
| **`icp_blob_store`** (`fly6t-piaaa-aaaan-q6oga-cai`) | Hardened & Live | `inspect_message` rejects anonymous callers and payloads `> 2 MB`; `commitSession` / `commitSessionVerified` restricted to authorized writers (`assertWriter`); `totalChunks ≤ 500`, `chunkData ≤ totalBytes`, and slice reads capped at `2 MB`. | **9.0 / 10** |
| **`icpay_notifier`** (`2hvuh-xiaaa-aaaan-q6uua-cai`) | Hardened & Live | `runDailySweep` is private with an active sweep mutex; `inspect_message` caps args at `16 KiB` and blocks anonymous callers (except public `submitEarlyAccess`, which enforces strict input caps); `registerEmail` validates email + `bucketId`, rate-limits (`5 / 60s`), and verifies bucket existence on `icp_wallet_backend` before sending Resend emails. | **9.0 / 10** |
| **`iccron`** (`w2fxo-5qaaa-aaaan-q6zxq-cai`) | Hardened & Live | `u128` checked math (`100..=1,000,000` credits) prevents integer truncation; `buy_credits` and `buy_pack` verify real ICP ledger `Transfer` blocks, treasury `AccountIdentifier` recipient, and `e8s` amount; `Call::bounded_wait` prevents hung cross-canister calls; `inspect_message` (`64 KiB` cap, non-anonymous except API-key-authenticated `http_request_update`); bounded job/key inputs. | **9.0 / 10** |
| **`cnsmangment`** | Hardened & Live | `inspect_message` (`16 KiB` cap, non-anonymous); `batch_sync_canisters` capped at `≤ 50` entries; `name` (`≤ 64`) and `description` (`≤ 256`) bounded. | **9.0 / 10** |
| **`icpay_trade`** | Hardened (Ready to Deploy) | `execute_swap` debits trading balance **before** inter-canister calls (`transfer_fee`, `resolve_pool`) and refunds on failure, eliminating TOCTOU double-spend and un-debited cycle drain; `inspect_message` (`16 KiB` cap, non-anonymous). | **9.0 / 10** |
| **`icpay_academy`** | Hardened (Pre-Launch) | Full `QueryBlocksResponse` decoding with `Transfer` recipient + `e8s` verification (no anonymous ledger bypass); `get_treasury_balance` restricted to admins; `complete_lesson` validates course membership; `inspect_message` enabled. | **8.5 / 10** |

---

## Verification & Test Coverage

All canister test suites and static checks pass against the hardened codebase:

- **Motoko Backend (`backend:test`)**: 61 passed, 0 failed
- **`iccron` (`cron:test`)**: 13 passed, 0 failed
- **`icpay_trade` (`trade:test`)**: 17 passed, 0 failed
- **`cnsmangment` (`cns:test`)**: `cargo check` passed
- **`icpay_academy` (`academy:test`)**: `cargo check` passed
- **Mainnet Ingress Check**: Verified `icp_wallet_backend` and `icpay_notifier` reject anonymous update calls at `canister_inspect_message` with zero consensus cycle execution.

---

## Reporting a Vulnerability

If you discover a security issue or cycle-draining vector in ICPay:

1. **Do not** run high-volume loops or exploit mainnet canisters.
2. **Do not** open a public GitHub issue with exploit details.
3. Contact the maintainers privately via [https://icpay.app](https://icpay.app) or GitHub private security advisory (`icpaylabs/ICPay`) with reproduction steps and affected canister/method names.
