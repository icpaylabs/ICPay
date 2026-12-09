# Phase 7 — Decentralizing Custody & Full SNS DAO Plan

Reference specification for GitHub Milestone **Phase 7 — Decentralizing Custody** (Issues `#85`, `#86`, `#87`) and [docs/roadmap/roadmap.md](../roadmap/roadmap.md).

---

## 1. Objective

Today, `icp_wallet_backend` (`6vbhm-nqaaa-aaaan-q6muq-cai`) is controlled by a single developer principal. That means one key can run `npm run ci backend:deploy` and upgrade the canister code immediately. Phase 7 removes single-key upgrade risk by combining:

1. **Verifiable Builds (`#86`):** Anyone can rebuild a release commit inside a pinned Docker container and verify that the resulting SHA-256 Wasm hash matches the live canister module hash.
2. **Audit & Disclosure (`#87`):** Independent security review, private vulnerability reporting (`SECURITY.md`), and a published incident policy.
3. **Decentralized Controller (`#85`):** Removing the personal developer key from canister controllers and handing upgrade authority to an Orbit multisig or full Internet Computer **SNS (Service Nervous System)** DAO.

---

## 2. Scope: Canisters Covered

| Canister | Mainnet ID | Upgrade Authority Target |
|---|---|---|
| `icp_wallet_backend` | `6vbhm-nqaaa-aaaan-q6muq-cai` | SNS Root (sole controller) |
| `icpay_trade` | `gomfy-saaaa-aaaan-q6onq-cai` | SNS Root (sole controller) |
| `icp_blob_store` | `fly6t-piaaa-aaaan-q6oga-cai` | SNS Root (sole controller) |
| `iccron` | `w2fxo-5qaaa-aaaan-q6zxq-cai` | SNS Root (sole controller) |
| `cnsmangment` | `6jtj7-4qaaa-aaaan-q6tta-cai` | SNS Root (sole controller) |
| `icpay_notifier` | `2hvuh-xiaaa-aaaan-q6uua-cai` | SNS Root (sole controller) |
| `icp_wallet_frontend` | `63dke-waaaa-aaaan-q6mvq-cai` | Stateless asset canister (may remain team-managed or move to SNS later) |

Note: Cycles top-ups (`npm run ci cycles:topup`) do **not** require controller rights. Any principal can top up cycles for any canister after controller handoff.

---

## 3. Part A — Reproducible Docker Builds & Module Hash Verification (`#86`)

Before handing upgrades to voters or multisig signers, voters must be able to verify that a proposed `.wasm` binary corresponds byte-for-byte to the public source repository.

### Implementation Plan
1. **Pinned Build Container:**
   - Add a `Dockerfile.reproducible` pinning the base Linux image by SHA-256 digest, exact `moc` / `mops` / `rustc` / `cargo` / `ic-wasm` versions, and `SOURCE_DATE_EPOCH=0`.
   - Lock all dependencies via `backend/mops.lock` and `backend/Cargo.lock`.
2. **Release Artifact & Hash Publishing:**
   - GitHub Actions runs the reproducible Docker build on every release tag (`vX.Y.Z`) and publishes `.wasm` / `.wasm.gz` artifacts plus `SHA256SUMS`.
   - Surface the expected module hash on `/transparency` alongside the live canister hash.
3. **Verification Flow:**
   ```bash
   docker build -f Dockerfile.reproducible -t icpay-verify .
   docker run --rm icpay-verify sha256sum /out/icp_wallet_backend.wasm.gz
   npm run ci backend:hash
   ```
   Both hashes must match identically before any governance upgrade proposal is approved.

---

## 4. Part B — Security Audit, `SECURITY.md`, & Incident Policy (`#87`)

### 1. Private Vulnerability Disclosure (`SECURITY.md`)
- Add `SECURITY.md` at the repository root and enable **GitHub Private Vulnerability Reporting** under Repository Settings -> Security.
- Provide a dedicated security contact (`security@icpay.app`) and safe-harbor terms so researchers report issues privately instead of opening public GitHub issues.

### 2. Incident Response Policy
- Document clear procedures for:
  - Severity classification and triage SLA.
  - What emergency actions exist (e.g., pausing high-risk flows vs. governance fast-track).
  - User communication channels (`icpay.app`, `icpay.cloud`, status notice, X, Discord).
  - Post-mortem and recovery steps.

### 3. Third-Party Security Audit
- Engage an ICP-experienced auditor to review `backend/src/` (Motoko) and `backend/rust/trade/` (Rust) before locking upgrades behind SNS governance.
- Priority audit focus areas:
  - Caller-only subaccount authorization (`msg.caller` never bypassed by parameters).
  - Async `await` reentrancy and state updates before/after inter-canister ledger and ICPSwap calls.
  - Upgrade safety and in-place migration memory bounds (`< 3.0 GiB` Wasm peak).
- Patch all findings, verify with reproducible builds (`#86`), and publish the final report on `/transparency`.

---

## 5. Part C — Controller Handoff: Multisig & Full SNS DAO (`#85`)

### Two-Stage Rollout (Recommended)

#### Stage 1: Transitional Multisig (Optional Intermediate Step)
- Deploy a **DFINITY Orbit** (or threshold multisig) canister controlled by 2-of-3 or 3-of-5 independent hardware-key principals.
- Set the multisig canister as the sole controller of `icp_wallet_backend` and remove the single developer principal.
- Benefit: Eliminates single-laptop key risk immediately while retaining fast operational agility during pre-SNS audits.

#### Stage 2: Full SNS DAO (Target End State)
1. **SNS Initialization & NNS Proposal:**
   - Prepare the SNS initialization configuration (`sns_init.yaml`): governance token parameters, voting periods, quorum/threshold rules, developer/treasury allocations, and decentralization swap parameters (if applicable).
   - Submit an **NNS CreateServiceNervousSystem Proposal** to deploy the SNS canisters (`SNS Root`, `SNS Governance`, `SNS Ledger`, `SNS Index`, `SNS Swap`).
2. **Registering Controlled Canisters:**
   - Add `icp_wallet_backend` and companion canisters under `SNS Root` as controlled dapp canisters.
   - Remove all personal developer and multisig principals from canister controllers so **SNS Root** is the sole controller.
3. **Post-SNS Upgrade Lifecycle:**
   - Direct `npm run ci backend:deploy` from a developer machine is permanently disabled by the IC.
   - Every backend release follows:
     1. Build `.wasm.gz` via the reproducible Docker build (`#86`).
     2. Submit an **SNS UpgradeSnsControlledCanister Proposal** containing the target canister ID, `.wasm.gz`, and expected SHA-256 module hash.
     3. Neuron holders verify the module hash and vote during the voting window.
     4. Upon approval, **SNS Root** executes the upgrade on-chain automatically.

---

## 6. Operational Checklist Before Removing Personal Controller

- [ ] `#86` Reproducible Docker build produces identical SHA-256 hash across macOS and Linux CI.
- [ ] `#87` `SECURITY.md`, GitHub Private Vulnerability Reporting, and Incident Policy are live.
- [ ] `#87` Third-party security audit completed and all high/critical findings resolved.
- [ ] All canisters have `>= 60` days of cycle runway and automated cycle monitoring (`npm run ci cycles:balance`).
- [ ] In-place upgrade tested on local replica / staging canister with production-like state.
- [ ] Emergency / governance proposal runbook tested end-to-end.
