# icBucket — Architecture, Product & Technical Flow Specification

> **Document:** `docs/bucket/architectureandabout.md`  
> **Product:** icBucket (On-Chain Cloud Object Storage)  
> **Status:** Official Technical Architecture Specification  
> **Author:** ICPay Engineering & Protocol Architecture  
> **Date:** October 2026  

---

## 1. About icBucket (Product Overview)

### 1.1 What is icBucket?
**icBucket** is decentralized, high-performance, S3-compatible cloud object storage running **100% on-chain** on the Internet Computer (IC). It allows developers, Web3 dApps, AI agents, and enterprises to store files, images, videos, documents, and datasets with **zero corporate credit card requirements**, **zero surprise bandwidth egress fees**, and **immutable on-chain data custody**.

Each bucket is a self-contained, encrypted storage container with dedicated access control, scoped API keys, automatic lifecycle leases, and dual-layer global web delivery (direct on-chain HTTP gateway + edge CDN acceleration).

---

### 1.2 The Problem icBucket Solves

| Traditional Cloud (AWS S3 / Google Cloud) | Decentralized P2P (IPFS / Filecoin) | icBucket (ICPay Cloud Storage) |
| :--- | :--- | :--- |
| **Predatory Egress Fees:** Charges up to $0.09/GB every time an asset is viewed or downloaded. Viral spikes cause catastrophic invoices. | **Unreliable Availability:** Files require third-party pinning services. When subscriptions lapse or nodes drop, files disappear (dead CIDs). | **Zero Egress Fees:** HTTP query bandwidth on boundary nodes is **completely free**. No surprise bills, ever. |
| **Centralized Censorship:** Accounts can be suspended, frozen, or deplatformed overnight with no recourse. | **Slow HTTP Gateways:** Public IPFS gateways suffer from high latency, frequent rate limits, and 504 timeouts. | **Native HTTP Fast Delivery:** Canisters natively serve HTTP requests via boundary nodes with sub-second latency. |
| **Credit Card / Fiat KYC:** Autonomous AI agents and DAOs cannot acquire corporate credit cards to pay cloud bills. | **Complex Token Staking:** Requires complex staking, gas fee calculations, or external oracle bridges. | **1-Click On-Chain Payment:** Funded directly via Internet Identity and ICP subaccount balances in 1 click. |
| **No Smart Contract Native Access:** Canisters cannot natively read off-chain S3 URLs without trust assumptions. | **Unencrypted Public Blobs:** Data is public by default unless custom encryption layers are written manually. | **Encrypted At-Rest & Canister-Native:** Deterministic at-rest encryption; readable by other canisters. |

---

## 2. System Architecture & Topology

icBucket is implemented using a **split-canister modular architecture** to guarantee high throughput, prevent wasm memory exhaustion during upgrades, and enforce strict separation between data access control and raw binary storage.

```mermaid
flowchart TD
    subgraph ClientLayer["Clients & SDKs"]
        Browser["Web Browser (icpay.app/bucket)"]
        SDK["icBucket SDK (TS / Python / Go)"]
        Agent["Autonomous AI Agent / Canister"]
    end

    subgraph Gateways["Edge Delivery & Routing"]
        CDN["Edge CDN (cdn.icpay.app/cloud/...)"]
        Boundary["IC Boundary Nodes (*.raw.icp0.io)"]
    end

    subgraph BackendCanister["ICPay Backend Canister (6vbhm-...-cai)"]
        API["API Layer (Bucket.mo / CloudHttp.mo)"]
        Service["Services (Upload, Serve, Lifecycle, Billing, Auth)"]
        Repo["Repositories (BucketRepository, UserRepository)"]
        Store["Stable Metadata Storage (BucketStore: names, paths, keys)"]
    end

    subgraph BlobCanister["Dedicated Blob Store Canister"]
        RemoteBlob["RemoteBlobStore Actor"]
        StableMemory["500 GiB Stable Memory (Encrypted Chunks)"]
    end

    Browser --> CDN
    CDN --> Boundary
    SDK --> Boundary
    Agent --> Boundary
    Boundary --> API
    API --> Service
    Service --> Repo
    Repo --> Store
    Service --> RemoteBlob
    RemoteBlob --> StableMemory
```

### 2.1 The Two Canister Tiers
1. **ICPay Core Backend Canister (`6vbhm-nqaaa-aaaan-q6muq-cai`):**
   * Manages bucket registration, naming index, and ownership.
   * Enforces 30-day lease timing, capacity quotas, and billing.
   * Handles API key generation, hashing, and authorization.
   * Manages upload sessions, chunk assembly, and encryption key derivation.
   * Implements the `http_request` composite query gateway for fast browser downloads.
2. **Dedicated Blob Store Canister (`BLOB_STORE_CANISTER_ID`):**
   * Acts as pure binary storage for encrypted payloads.
   * Utilizes 64-bit Stable Memory (supporting up to 500 GiB of persistent data per canister).
   * Isolated from the main actor so main canister upgrades remain instantaneous and lightweight without serializing gigabytes of binary data.

---

### 2.2 Strict Layered Code Hierarchy
As enforced by repository guidelines, code follows a strict 4-layer unidirectional pipeline:

$$\text{API (Endpoints)} \longrightarrow \text{Services (Business Logic)} \longrightarrow \text{Repositories (Data Access)} \longrightarrow \text{Storage (Stable State)}$$

| Layer | Files | Responsibility |
| :--- | :--- | :--- |
| **API Layer** | `src/api/v1/Bucket.mo`, `src/api/v1/CloudHttp.mo` | Protocol endpoints, Candid interface, HTTP entry (`http_request`). |
| **Service Layer** | `src/services/bucket/` (`Upload`, `Serve`, `Lifecycle`, `Billing`, `Auth`, `Stats`, `Keys`) | Upload session handling, encryption, chunk reassembly, lease calculation, rate limiting. |
| **Repository Layer**| `src/repositories/BucketRepository.mo` | CRUD operations, query helpers, path index resolution, ownership lookups. |
| **Storage Layer** | `src/storage/BucketStorage.mo`, `src/types.mo` | Stable memory variables: `buckets`, `files`, `pathIndex`, `folders`, `apiKeys`. |

---

## 3. End-to-End Technical Flows

---

### 3.1 File Upload & Ingestion Flow (Chunked + Encrypted)

Uploading files occurs via a multi-part chunked upload protocol that supports files of arbitrary size while adhering to the IC's per-message ingress limit (2 MB safe limit).

```mermaid
sequenceDiagram
    autonumber
    actor Client as Client / SDK
    participant API as Bucket API (Backend)
    participant Svc as Upload Service
    participant Crypto as BucketCrypto
    participant BlobStore as Remote Blob Store
    participant Storage as BucketStorage

    Client->>API: beginFileUpload(bucketId, path, totalSize, mimeType)
    API->>Svc: Validate quota, lease status & rate limits
    Svc->>Svc: Calculate chunkCount = ceil(totalSize / 2MB)
    Svc-->>Client: Return uploadId & expected chunk count

    loop For each chunk (0 .. chunkCount - 1)
        Client->>API: uploadFileChunkIndexed(uploadId, chunkIndex, chunkBytes)
        API->>Svc: Validate chunk bounds & store in UploadSession.parts
    end

    Client->>API: completeFileUpload(uploadId, expectedSha256)
    API->>Svc: Assemble all chunks
    Svc->>Crypto: deriveKey(ownerPrincipal, bucketId)
    Svc->>Crypto: encrypt(assembledBytes, key)
    Svc->>BlobStore: remoteBlobActor.storeBlob(fileId, encryptedBlob)
    Svc->>Storage: Store file metadata (path, size, checksum, mime, tags)
    Svc->>Svc: Purge upload session from transient memory
    Svc-->>Client: Return FileUploadResult (fileId, path, cdnUrl)
```

#### Step-by-Step Upload Details:
1. **Session Initialization (`beginFileUpload`):**
   * Client sends file metadata (`bucketId`, `path`, `totalSize`, `mimeType`).
   * Canister checks if bucket is `#ACTIVE` and not expired (`canWrite`).
   * Canister checks remaining quota: `bucket.usedBytes + totalSize <= bucket.capacityBytes`.
   * A unique `uploadId` is created with a strict TTL (`Config.BUCKET_UPLOAD_SESSION_TTL_NS = 2 hours`).
2. **Chunk Ingestion (`uploadFileChunkIndexed`):**
   * Chunks are sent in 2 MB payloads (`Config.BUCKET_UPLOAD_CHUNK_BYTES`).
   * Chunks can be sent sequentially or concurrently.
   * Stored in a transient session map `parts: Map<Nat, Blob>`.
3. **Integrity & Encryption Assembly (`completeFileUpload`):**
   * All chunks are validated and stitched in order.
   * A deterministic AES/stream encryption key is derived:  
     $$K = \text{BucketCrypto.deriveKey}(\text{bucket.owner}, \text{bucket.id})$$
   * The binary is encrypted at rest before hitting disk.
   * SHA-256 hash or fast checksum fingerprint is validated against the client's payload.
4. **Permanent Storage:**
   * Encrypted bytes are written to the blob store canister.
   * Metadata is indexed in `BucketStore.files` and `BucketStore.pathIndex`.
   * The upload session is cleaned up, reclaiming canister memory.

---

### 3.2 File Read & Delivery Flow (Zero-Cost Streaming)

Files are delivered over standard HTTPS via the Internet Computer HTTP Gateway standard.

```mermaid
sequenceDiagram
    autonumber
    actor Browser as Browser / CDN
    participant Gateway as IC Boundary Node
    participant HttpAPI as CloudHttp.mo
    participant Svc as Serve.mo
    participant Crypto as BucketCrypto
    participant BlobStore as Remote Blob Store

    Browser->>Gateway: GET /cloud/{bucketName}/{filePath}
    Gateway->>HttpAPI: http_request(HttpRequest) [Composite Query]
    HttpAPI->>Svc: resolveBucketId(bucketName) + getFileByPath(path)
    Svc->>Svc: Verify visibility (#Public vs #Private owner check)
    Svc->>BlobStore: fetchBlob(file.id)
    Svc->>Crypto: decryptStoredFile(encryptedBlob, key, checksum)
    
    alt File Size <= 2 MB
        Svc-->>HttpAPI: Complete body Blob + headers (Content-Type, Cache-Control)
        HttpAPI-->>Gateway: HttpResponse (200 OK, full body)
        Gateway-->>Browser: Fast Response
    else File Size > 2 MB
        Svc-->>HttpAPI: First chunk + StreamingToken(bucketId, path, chunkIndex: 1)
        HttpAPI-->>Gateway: HttpResponse (200 OK, stream token)
        Gateway->>HttpAPI: http_request_streaming_callback(token)
        HttpAPI-->>Gateway: Next chunk + next token (repeats until complete)
        Gateway-->>Browser: Continuous streamed download
    end
```

#### Step-by-Step Read Details:
1. **Composite Query Execution:** `http_request` is annotated as `composite query`. It runs across canisters without going through consensus blocks, returning in **~100–300 milliseconds** and burning **0 cycles**.
2. **Visibility Verification:**
   * If `#Public`: Anyone can read without authentication.
   * If `#Private`: Requires signed headers or valid scoped API key.
3. **Decryption on-the-Fly:** The canister retrieves the encrypted bytes, applies `BucketCrypto.open`, validates checksum integrity, and returns the plaintext asset.
4. **Streaming Callback:** Files exceeding single-message query bounds return an initial slice and a `StreamingCallbackToken`. The boundary node repeatedly calls `http_request_streaming_callback` until the entire file is received.

---

### 3.3 Dual URL Delivery Architecture

Every file in an icBucket is accessible through two distinct, redundant URL schemes:

```text
┌────────────────────────────────────────────────────────────────────────┐
│                          1. Edge CDN URL                               │
│        https://cdn.icpay.app/cloud/{bucketName}/{filePath}             │
│   • Global CDN edge caching (Cloudflare)                               │
│   • Sub-50ms latency for repeat requests                               │
│   • Custom brand domain                                                │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
                                   ▼ Fallback / Trustless
┌────────────────────────────────────────────────────────────────────────┐
│                       2. Direct On-Chain URL                           │
│        https://{canisterId}.raw.icp0.io/{bucketName}/{filePath}        │
│   • Directly reaches the Internet Computer canister replica            │
│   • 100% decentralized, zero reliance on external web servers          │
│   • Raw query interface for Web3 purists & dApps                       │
└────────────────────────────────────────────────────────────────────────┘
```

* **In the Frontend:** The file preview pane (`BucketFilePreviewPane`) provides a dual-action menu enabling developers to copy either link with one click.

---

### 3.4 API Key & Scoped Access Control Flow

For programmatic integrations (Node.js SDK, Python pipelines, CLI backups, GitHub Actions):

1. **Key Generation:**
   * User generates an API key from the dashboard.
   * Canister produces a high-entropy secret token: `icb_live_...`
   * Only the **SHA-256 hash** of the key is stored on-chain (`store.keyHashIndex`). Plaintext is never stored.
2. **Permission Scopes:**
   * `#Read`: Can query files and list directories.
   * `#Write`: Can initiate and complete uploads.
   * `#Admin`: Can configure visibility, delete files, or adjust bucket properties.
3. **Authentication Resolution:**
   * The SDK attaches the key in the request: `Authorization: Bearer icb_live_...` or `X-Bucket-Key: icb_live_...`.
   * Canister hashes the incoming string, verifies identity and expiration, and extracts the authorized Principal.

---

### 3.5 Bucket Lifecycle, Leases & Status Ladder

Buckets operate on renewable 30-day capacity leases.

```mermaid
stateDiagram-v2
    [*] --> ACTIVE: Created & Funded (30 Days)
    ACTIVE --> ACTIVE: Renewed (Extends expiresAt +30d)
    ACTIVE --> EXPIRED: Day 31 (Lease Expired)
    
    state EXPIRED {
        [*] --> READ_ONLY: Grace Period (Days 31–37)
        READ_ONLY --> FROZEN: Day 38+ (Locked)
    }
    
    READ_ONLY --> ACTIVE: Renewed with ICP
    FROZEN --> ACTIVE: Reinstated + Penalty Fee
    FROZEN --> TOMBSTONE: Day 61+ (Memory Reclaimed)
    TOMBSTONE --> [*]
```

1. **`#ACTIVE` (Day 0 – 30):** Full read, write, update, and delete access.
2. **`#EXPIRED / READ_ONLY` (Grace Period, Days 31 – 37):**
   * Writes are rejected with `#BUCKET_EXPIRED_READ_ONLY`.
   * Reads remain online so live websites using images do not break immediately.
   * Warning banners and renewal notifications appear in the dashboard.
3. **`#FROZEN` (Days 38 – 60):**
   * Reads return HTTP 402 Payment Required.
   * Data remains securely preserved in stable memory.
   * Can be unlocked by paying the renewal fee.
4. **`#TOMBSTONE` (Day 61+):**
   * If abandoned, memory is reclaimed to preserve canister cycle health.

---

## 4. Cycle Economics & Cost Formulas

### 4.1 On-Chain Storage Pricing Engine
The Internet Computer application subnet burns cycles continuously for allocated memory:

$$\text{Cycle Burn} = 127,000 \text{ cycles / GiB / second}$$
$$\text{Cycles / Month (30.4 days)} \approx 333,860,000,000 \text{ cycles (333.86 Billion)}$$
$$\text{Annual Burn (1 GB)} \approx 4,005,072,000,000 \text{ cycles (4.005 Trillion)}$$

Because **1 Trillion Cycles = 1 XDR $\approx$ $1.33 USD**:
* **Raw Cost to ICPay:** **~$0.44 USD / GB / month** (or **~$5.33 USD / GB / year**).
* **Current Retail Price:** **0.50 ICP / month** ($\approx$ **$2.50 USD / month** at $5/ICP).
* **Gross Profit Margin:** **~78.7% to 82.2%**.
* **Query Read Bandwidth Cost:** **$0.00** (queries do not burn cycles from the canister).

---

## 5. Technical Specifications & Limits

| Parameter | Value | Enforcement Layer |
| :--- | :--- | :--- |
| **Max Single Upload Chunk Size** | `2,097,152 bytes (2 MB)` | `Config.BUCKET_UPLOAD_CHUNK_BYTES` |
| **Min Upload Chunk Size** | `262,144 bytes (256 KB)` | `Config.BUCKET_UPLOAD_MIN_CHUNK_BYTES` |
| **Upload Session Expiration (TTL)** | `7,200 seconds (2 hours)` | `Config.BUCKET_UPLOAD_SESSION_TTL_NS` |
| **Default Bucket Lease Period** | `30 days (2,592,000 seconds)` | `BillingService.mo` |
| **Bucket Name Pattern** | `^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$` | `FileValidator.mo` |
| **Max File Path Length** | `512 characters` | `FileValidator.mo` |
| **Supported Capacity Tiers** | `1, 5, 10, 25, 50, 100, 250, 500 GB`| `CAPACITY_GB_TIERS` |
| **Storage Memory Boundary** | `500 GiB Stable Memory per Canister` (4 GiB / 6 GiB Wasm Heap) | Official DFINITY NNS Protocol Limit |

---

## 6. Architecture Roadmap to a 10/10 System

1. **Multi-Canister Shard Router:**
   * Implement an automated bucket canister spawner that spins up a new blob store canister whenever a shard reaches 300–400 GB, scaling seamlessly beyond the 500 GiB per-canister boundary.
2. **Client-Side Zero-Knowledge Encryption:**
   * Offload encryption/decryption from the Motoko canister to the browser/SDK using WebCrypto AES-GCM-256 and WebAuthn credentials.
3. **Certified Asset Merkle Trees:**
   * Integrate IC Certified Assets headers (`ic-certificate`) so boundary node query responses are cryptographically provable against subnet state roots.
4. **Autonomous Subaccount Timer Renewals:**
   * Use native Motoko `Timer.setTimer` to automatically debit renewal fees from user ICP subaccounts without client intervention.

---
*End of Specification — `docs/bucket/architectureandabout.md`*
