import Map "mo:core/Map";
import Blob "mo:core/Blob";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Nat64 "mo:core/Nat64";
import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import List "mo:core/List";
import Time "mo:core/Time";
import Region "mo:core/Region";

// Dedicated storage canister for ICPay Cloud file bytes and direct HTTP gateway serving.
// Operates as an independent Data Plane canister holding gigabytes of user storage,
// keeping the main financial wallet canister untouched and 100% safe.
persistent actor class BlobStore(initAuthorized: Principal) {
  public type HeaderField = (Text, Text);

  public type HttpRequest = {
    method: Text;
    url: Text;
    headers: [HeaderField];
    body: Blob;
  };

  public type StreamToken = {
    blobId: Text;
    offset: Nat;
  };

  public type StreamingCallbackHttpResponse = {
    body: Blob;
    token: ?StreamToken;
  };

  public type StreamingStrategy = {
    #Callback: {
      callback: shared query StreamToken -> async StreamingCallbackHttpResponse;
      token: StreamToken;
    };
  };

  public type HttpResponse = {
    status_code: Nat16;
    headers: [HeaderField];
    body: Blob;
    streaming_strategy: ?StreamingStrategy;
  };

  public type UploadSession = {
    caller: Principal;
    totalChunks: Nat;
    totalBytes: Nat;
    contentType: Text;
    chunks: Map.Map<Nat, Blob>;
    createdAt: Int;
  };

  public type ChunkedBlob = {
    totalBytes: Nat;
    chunkSize: Nat;
    chunks: Map.Map<Nat, Blob>;
  };

  public type RegionBlob = {
    offset: Nat64;
    size: Nat;
  };

  public type SessionPolicy = {
    encKey: ?Blob;
    isPrivate: Bool;
    ext: Text;
  };

  let PAGE_BYTES: Nat64 = 65_536;
  let GROW_FAILED: Nat64 = 0xFFFF_FFFF_FFFF_FFFF;
  let CHUNK_SIZE: Nat = 1_500_000; // 1.5 MB streaming chunk
  let MAX_CHUNK_WRITES: Nat = 2;
  let SESSION_TTL_NS: Int = 86_400_000_000_000; // 24 hours
  let EMPTY_BLOB: Blob = Text.encodeUtf8("");
  let CORS_HEADERS: [HeaderField] = [
    ("Access-Control-Allow-Origin", "*"),
    ("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS"),
    ("Access-Control-Allow-Headers", "*"),
    ("Access-Control-Expose-Headers", "ETag, Content-Length, Content-Type, Content-Range, Accept-Ranges"),
    ("X-Content-Type-Options", "nosniff"),
  ];
  let NOT_FOUND_HEADERS: [HeaderField] = Array.concat(CORS_HEADERS, [
    ("Content-Type", "text/plain; charset=utf-8"),
  ]);

  var authorized = initAuthorized;
  // Kept for upgrade compatibility with existing single-blob and chunked records.
  let blobs = Map.empty<Text, Blob>();
  let chunkedBlobs = Map.empty<Text, ChunkedBlob>();
  let contentTypes = Map.empty<Text, Text>();
  let sessions = Map.empty<Text, UploadSession>();
  let sessionPolicies = Map.empty<Text, SessionPolicy>();
  let sessionChunkWrites = Map.empty<Text, Map.Map<Nat, Nat>>();
  let privateBlobs = Map.empty<Text, Bool>();
  var capacityLimitBytes: Nat = 400_000_000_000; // 400 GB maximum per canister
  var totalStoredBytes: Nat = 0;
  var totalStoredCount: Nat = 0;
  let dataRegion = Region.new();
  var regionWriteOffset: Nat64 = 0;
  let regionBlobs = Map.empty<Text, RegionBlob>();

  func ensureRegionCapacity(endOffset: Nat64) : Bool {
    let currentBytes = Region.size(dataRegion) * PAGE_BYTES;
    if (endOffset <= currentBytes) return true;
    let neededBytes = endOffset - currentBytes;
    let pages = (neededBytes + PAGE_BYTES - 1) / PAGE_BYTES;
    Region.grow(dataRegion, pages) != GROW_FAILED
  };

  func writeSingleToRegion(data: Blob) : ?RegionBlob {
    let size = data.size();
    let offset = regionWriteOffset;
    let endOffset = offset + Nat.toNat64(size);
    if (not ensureRegionCapacity(endOffset)) return null;
    if (size > 0) {
      Region.storeBlob(dataRegion, offset, data);
    };
    regionWriteOffset := endOffset;
    ?{ offset; size }
  };

  func writeChunksToRegion(chunks: Map.Map<Nat, Blob>, totalChunks: Nat, totalBytes: Nat) : ?RegionBlob {
    let startOffset = regionWriteOffset;
    let endOffset = startOffset + Nat.toNat64(totalBytes);
    if (not ensureRegionCapacity(endOffset)) return null;
    var cursor = startOffset;
    var idx: Nat = 0;
    while (idx < totalChunks) {
      switch (chunks.get(idx)) {
        case (null) return null;
        case (?c) {
          if (c.size() > 0) {
            Region.storeBlob(dataRegion, cursor, c);
            cursor += Nat.toNat64(c.size());
          };
        };
      };
      idx += 1;
    };
    regionWriteOffset := endOffset;
    ?{ offset = startOffset; size = totalBytes }
  };

  func isPrivateAccessAllowed(caller: Principal, id: Text) : Bool {
    switch (privateBlobs.get(id)) {
      case (?true) Principal.equal(caller, authorized);
      case (_) true;
    }
  };

  func startsWithBytes(chunk: Blob, expected: [Nat8], offset: Nat) : Bool {
    if (chunk.size() < offset + expected.size()) return false;
    let arr = Blob.toArray(chunk);
    var i = 0;
    while (i < expected.size()) {
      if (arr[offset + i] != expected[i]) return false;
      i += 1;
    };
    true
  };

  func validateMagicHeader(ext: Text, chunk0: Blob, totalSize: Nat) : Bool {
    if (totalSize == 0) return false;
    switch (Text.toLower(ext)) {
      case ("webp") { startsWithBytes(chunk0, [0x52, 0x49, 0x46, 0x46], 0) and startsWithBytes(chunk0, [0x57, 0x45, 0x42, 0x50], 8) };
      case ("png") { startsWithBytes(chunk0, [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A], 0) };
      case ("jpg") { startsWithBytes(chunk0, [0xFF, 0xD8, 0xFF], 0) };
      case ("jpeg") { startsWithBytes(chunk0, [0xFF, 0xD8, 0xFF], 0) };
      case ("gif") {
        if (chunk0.size() < 6) false
        else {
          let b = Blob.toArray(chunk0);
          b[0] == 0x47 and b[1] == 0x49 and b[2] == 0x46 and b[3] == 0x38 and (b[4] == 0x37 or b[4] == 0x39) and b[5] == 0x61
        }
      };
      case ("zip") {
        if (chunk0.size() < 4) false
        else {
          let b = Blob.toArray(chunk0);
          b[0] == 0x50 and b[1] == 0x4B and (b[2] == 0x03 or b[2] == 0x05 or b[2] == 0x07) and (b[3] == 0x04 or b[3] == 0x06 or b[3] == 0x08)
        }
      };
      case ("gz") { startsWithBytes(chunk0, [0x1F, 0x8B], 0) };
      case ("pdf") { startsWithBytes(chunk0, [0x25, 0x50, 0x44, 0x46, 0x2D], 0) };
      case (_) { totalSize > 0 };
    }
  };

  // Encrypt chunks sequentially into dataRegion using the exact DJB2 + XOR scheme BucketCrypto expects.
  func writeEncryptedChunksToRegion(
    chunks: Map.Map<Nat, Blob>,
    totalChunks: Nat,
    totalBytes: Nat,
    keyBlob: Blob,
  ) : ?(RegionBlob, Text) {
    let startOffset = regionWriteOffset;
    let endOffset = startOffset + Nat.toNat64(totalBytes);
    if (not ensureRegionCapacity(endOffset)) return null;
    let key = Blob.toArray(keyBlob);
    let keyLen = key.size();
    var hash : Nat64 = 5381;
    var cursor = startOffset;
    var keyIdx : Nat = 0;
    var idx : Nat = 0;
    while (idx < totalChunks) {
      switch (chunks.get(idx)) {
        case (null) return null;
        case (?c) {
          let buf = Blob.toVarArray(c);
          let n = buf.size();
          var j = 0;
          if (keyLen == 0) {
            while (j < n) {
              hash := hash *% 33 +% Nat8.toNat64(buf[j]);
              j += 1;
            };
            if (n > 0) {
              Region.storeBlob(dataRegion, cursor, c);
              cursor += Nat.toNat64(n);
            };
          } else {
            while (j < n) {
              let plain = buf[j];
              hash := hash *% 33 +% Nat8.toNat64(plain);
              buf[j] := plain ^ key[keyIdx];
              keyIdx += 1;
              if (keyIdx == keyLen) {
                keyIdx := 0;
              };
              j += 1;
            };
            if (n > 0) {
              Region.storeBlob(dataRegion, cursor, VarArray.toBlob(buf));
              cursor += Nat.toNat64(n);
            };
          };
        };
      };
      idx += 1;
    };
    regionWriteOffset := endOffset;
    let fingerprint = "fp:" # Nat64.toText(hash) # ":" # Nat.toText(totalBytes);
    ?({ offset = startOffset; size = totalBytes }, fingerprint)
  };

  func readRegionRange(rb: RegionBlob, start: Nat, end: Nat) : Blob {
    if (start >= rb.size or end <= start) return EMPTY_BLOB;
    let actualEnd = if (end > rb.size) rb.size else end;
    let len = Nat.sub(actualEnd, start);
    Region.loadBlob(dataRegion, rb.offset + Nat.toNat64(start), len)
  };

  func assertWriter(caller: Principal) {
    if (not Principal.equal(caller, authorized)) {
      assert false;
    };
  };

  func canAccessSession(caller: Principal, session: UploadSession) : Bool {
    Principal.equal(caller, authorized) or Principal.equal(caller, session.caller)
  };

  func existingBlobSize(id: Text) : ?Nat {
    switch (regionBlobs.get(id)) {
      case (?rb) ?rb.size;
      case (null) {
        switch (chunkedBlobs.get(id)) {
          case (?cb) ?cb.totalBytes;
          case (null) {
            switch (blobs.get(id)) {
              case (?b) ?b.size();
              case (null) null;
            }
          };
        }
      };
    }
  };

  func hasCapacityFor(id: Text, newBytes: Nat) : Bool {
    let oldBytes = switch (existingBlobSize(id)) {
      case (?n) n;
      case (null) 0;
    };
    let nextTotal = if (totalStoredBytes >= oldBytes) {
      (totalStoredBytes - oldBytes) + newBytes
    } else {
      newBytes
    };
    nextTotal <= capacityLimitBytes
  };

  func removeExistingAccounting(id: Text) : Bool {
    var existed = false;
    switch (regionBlobs.get(id)) {
      case (?rb) {
        existed := true;
        if (totalStoredBytes >= rb.size) {
          totalStoredBytes -= rb.size;
        };
        regionBlobs.remove(id);
      };
      case (null) {};
    };
    switch (chunkedBlobs.get(id)) {
      case (?cb) {
        existed := true;
        if (totalStoredBytes >= cb.totalBytes) {
          totalStoredBytes -= cb.totalBytes;
        };
        chunkedBlobs.remove(id);
      };
      case (null) {};
    };
    switch (blobs.get(id)) {
      case (?old) {
        existed := true;
        if (totalStoredBytes >= old.size()) {
          totalStoredBytes -= old.size();
        };
        blobs.remove(id);
      };
      case (null) {};
    };
    existed
  };

  func recordBlob(id: Text, data: Blob, contentType: ?Text) {
    assert hasCapacityFor(id, data.size());
    let rb = switch (writeSingleToRegion(data)) {
      case (?r) r;
      case (null) { assert false; { offset = 0 : Nat64; size = 0 } };
    };
    let existed = removeExistingAccounting(id);
    if (not existed) {
      totalStoredCount += 1;
    };
    totalStoredBytes += data.size();
    regionBlobs.add(id, rb);
    switch (contentType) {
      case (?ct) { contentTypes.add(id, ct) };
      case (null) {};
    };
  };

  func recordRegionBlob(id: Text, rb: RegionBlob, contentType: Text) : Bool {
    if (not hasCapacityFor(id, rb.size)) return false;
    let existed = removeExistingAccounting(id);
    if (not existed) {
      totalStoredCount += 1;
    };
    totalStoredBytes += rb.size;
    regionBlobs.add(id, rb);
    contentTypes.add(id, contentType);
    true
  };

  // Direct put (used by backend inter-canister calls and single-shot uploads)
  public shared ({ caller }) func putBlob(id: Text, data: Blob) : async () {
    assertWriter(caller);
    recordBlob(id, data, null);
  };

  public shared ({ caller }) func putBlobWithMeta(id: Text, data: Blob, contentType: Text) : async () {
    assertWriter(caller);
    recordBlob(id, data, ?contentType);
  };

  func assembleChunkedBlob(cb: ChunkedBlob) : Blob {
    let buffer = VarArray.repeat<Nat8>(0, cb.totalBytes);
    var destOffset: Nat = 0;
    var i: Nat = 0;
    while (destOffset < cb.totalBytes) {
      switch (cb.chunks.get(i)) {
        case (null) {
          destOffset := cb.totalBytes;
        };
        case (?c) {
          let src = Blob.toVarArray(c);
          let len = src.size();
          var j = 0;
          while (j < len and (destOffset + j) < cb.totalBytes) {
            buffer[destOffset + j] := src[j];
            j += 1;
          };
          destOffset += len;
          i += 1;
        };
      };
    };
    VarArray.toBlob(buffer)
  };

  func readChunkedRange(cb: ChunkedBlob, start: Nat, end: Nat) : Blob {
    if (start >= cb.totalBytes or end <= start) return EMPTY_BLOB;
    let actualEnd = if (end > cb.totalBytes) cb.totalBytes else end;
    let firstIdx = start / cb.chunkSize;
    let offsetInFirst = start % cb.chunkSize;
    let wantLen = actualEnd - start;

    switch (cb.chunks.get(firstIdx)) {
      case (null) EMPTY_BLOB;
      case (?firstChunk) {
        let firstLen = firstChunk.size();
        if (offsetInFirst == 0 and wantLen == firstLen) {
          return firstChunk;
        };
        if (offsetInFirst + wantLen <= firstLen) {
          return blobSlice(firstChunk, offsetInFirst, offsetInFirst + wantLen);
        };
        let out = VarArray.repeat<Nat8>(0, wantLen);
        var copied: Nat = 0;
        var idx = firstIdx;
        var localStart = offsetInFirst;
        while (copied < wantLen) {
          switch (cb.chunks.get(idx)) {
            case (null) {
              copied := wantLen;
            };
            case (?c) {
              let src = Blob.toVarArray(c);
              var j = localStart;
              while (j < src.size() and copied < wantLen) {
                out[copied] := src[j];
                copied += 1;
                j += 1;
              };
              idx += 1;
              localStart := 0;
            };
          };
        };
        VarArray.toBlob(out)
      };
    }
  };

  public shared query ({ caller }) func getBlob(id: Text) : async ?Blob {
    if (not isPrivateAccessAllowed(caller, id)) return null;
    switch (regionBlobs.get(id)) {
      case (?rb) ?readRegionRange(rb, 0, rb.size);
      case (null) {
        switch (chunkedBlobs.get(id)) {
          case (?cb) ?assembleChunkedBlob(cb);
          case (null) blobs.get(id);
        }
      };
    }
  };

  public shared query ({ caller }) func getBlobSlice(id: Text, offset: Nat, limit: Nat) : async ?Blob {
    if (not isPrivateAccessAllowed(caller, id)) return null;
    let capped = if (limit > 2_000_000) { 2_000_000 } else { limit };
    switch (regionBlobs.get(id)) {
      case (?rb) ?readRegionRange(rb, offset, offset + capped);
      case (null) {
        switch (chunkedBlobs.get(id)) {
          case (?cb) ?readChunkedRange(cb, offset, offset + capped);
          case (null) {
            switch (blobs.get(id)) {
              case (null) null;
              case (?data) ?blobSlice(data, offset, offset + capped);
            }
          };
        }
      };
    }
  };

  public shared composite query ({ caller }) func fetchBlob(id: Text) : async ?Blob {
    if (not isPrivateAccessAllowed(caller, id)) return null;
    switch (regionBlobs.get(id)) {
      case (?rb) ?readRegionRange(rb, 0, rb.size);
      case (null) {
        switch (chunkedBlobs.get(id)) {
          case (?cb) ?assembleChunkedBlob(cb);
          case (null) blobs.get(id);
        }
      };
    }
  };

  public shared composite query ({ caller }) func fetchBlobSlice(id: Text, offset: Nat, limit: Nat) : async ?Blob {
    if (not isPrivateAccessAllowed(caller, id)) return null;
    let capped = if (limit > 2_000_000) { 2_000_000 } else { limit };
    switch (regionBlobs.get(id)) {
      case (?rb) ?readRegionRange(rb, offset, offset + capped);
      case (null) {
        switch (chunkedBlobs.get(id)) {
          case (?cb) ?readChunkedRange(cb, offset, offset + capped);
          case (null) {
            switch (blobs.get(id)) {
              case (null) null;
              case (?data) ?blobSlice(data, offset, offset + capped);
            }
          };
        }
      };
    }
  };

  public shared query ({ caller }) func getBlobChunk(id: Text, chunkIndex: Nat) : async ?Blob {
    if (not isPrivateAccessAllowed(caller, id)) return null;
    switch (regionBlobs.get(id)) {
      case (?rb) {
        let start = chunkIndex * CHUNK_SIZE;
        if (start >= rb.size) null else ?readRegionRange(rb, start, start + CHUNK_SIZE)
      };
      case (null) {
        switch (chunkedBlobs.get(id)) {
          case (?cb) cb.chunks.get(chunkIndex);
          case (null) {
            switch (blobs.get(id)) {
              case (null) null;
              case (?data) {
                let start = chunkIndex * CHUNK_SIZE;
                if (start >= data.size()) null else ?blobSlice(data, start, start + CHUNK_SIZE)
              };
            }
          };
        }
      };
    }
  };

  public shared query ({ caller }) func getContentType(id: Text) : async ?Text {
    if (not isPrivateAccessAllowed(caller, id)) return null;
    contentTypes.get(id)
  };

  public shared ({ caller }) func deleteBlob(id: Text) : async Bool {
    assertWriter(caller);
    contentTypes.remove(id);
    privateBlobs.remove(id);
    let existed = removeExistingAccounting(id);
    if (existed and totalStoredCount > 0) {
      totalStoredCount -= 1;
    };
    existed
  };

  func pruneExpiredSessions() {
    let now = Time.now();
    let expired = List.empty<Text>();
    for ((sid, session) in sessions.entries()) {
      if (now - session.createdAt > SESSION_TTL_NS) {
        List.add(expired, sid);
      };
    };
    for (sid in expired.values()) {
      sessions.remove(sid);
      sessionPolicies.remove(sid);
      sessionChunkWrites.remove(sid);
    };
  };

  public shared ({ caller }) func setBlobsPrivate(blobIds: [Text], isPrivate: Bool) : async () {
    assertWriter(caller);
    for (id in blobIds.vals()) {
      if (isPrivate) {
        privateBlobs.add(id, true);
      } else {
        privateBlobs.remove(id);
      };
    };
  };

  // Chunk upload protocol (restricted to authorized writer)
  public shared ({ caller }) func beginSession(
    uploadId: Text,
    totalBytes: Nat,
    totalChunks: Nat,
    contentType: Text,
  ) : async Bool {
    assertWriter(caller);
    initSession(uploadId, caller, totalBytes, totalChunks, contentType)
  };

  public shared ({ caller }) func authorizeUpload(
    uploadId: Text,
    userPrincipal: Principal,
    totalBytes: Nat,
    totalChunks: Nat,
    contentType: Text,
  ) : async Bool {
    assertWriter(caller);
    initSession(uploadId, userPrincipal, totalBytes, totalChunks, contentType)
  };

  public shared ({ caller }) func authorizeUploadWithPolicy(
    uploadId: Text,
    userPrincipal: Principal,
    totalBytes: Nat,
    totalChunks: Nat,
    contentType: Text,
    encKey: ?Blob,
    isPrivate: Bool,
    ext: Text,
  ) : async Bool {
    assertWriter(caller);
    let ok = initSession(uploadId, userPrincipal, totalBytes, totalChunks, contentType);
    if (ok) {
      sessionPolicies.add(uploadId, { encKey; isPrivate; ext });
    };
    ok
  };

  func initSession(
    uploadId: Text,
    owner: Principal,
    totalBytes: Nat,
    totalChunks: Nat,
    contentType: Text,
  ) : Bool {
    pruneExpiredSessions();
    if (uploadId.size() == 0 or uploadId.size() > 128) return false;
    if (contentType.size() > 128) return false;
    if (totalChunks == 0 or totalChunks > 500) return false;
    if (totalBytes == 0 or totalBytes > totalChunks * CHUNK_SIZE) return false;
    if (totalStoredBytes + totalBytes > capacityLimitBytes) return false;
    switch (sessions.get(uploadId)) {
      case (?_) return false;
      case (null) {};
    };
    let session: UploadSession = {
      caller = owner;
      totalChunks = totalChunks;
      totalBytes = totalBytes;
      contentType = contentType;
      chunks = Map.empty<Nat, Blob>();
      createdAt = Time.now();
    };
    sessions.add(uploadId, session);
    true
  };

  public shared ({ caller }) func putChunk(
    uploadId: Text,
    chunkIndex: Nat,
    chunkData: Blob,
  ) : async Bool {
    if (Principal.isAnonymous(caller)) return false;
    if (uploadId.size() == 0 or uploadId.size() > 128) return false;
    switch (sessions.get(uploadId)) {
      case (null) false;
      case (?session) {
        if (not canAccessSession(caller, session)) return false;
        if (chunkIndex >= session.totalChunks) return false;
        if (chunkData.size() == 0 or chunkData.size() > CHUNK_SIZE or chunkData.size() > session.totalBytes) return false;
        let writesMap = switch (sessionChunkWrites.get(uploadId)) {
          case (?m) m;
          case (null) {
            let m = Map.empty<Nat, Nat>();
            sessionChunkWrites.add(uploadId, m);
            m
          };
        };
        let prevWrites = switch (writesMap.get(chunkIndex)) { case (?n) n; case (null) 0 };
        if (prevWrites >= MAX_CHUNK_WRITES) return false;
        writesMap.add(chunkIndex, prevWrites + 1);
        session.chunks.add(chunkIndex, chunkData);
        true
      };
    }
  };

  let COMMIT_FAIL = { ok = false; fingerprint = "" };

  func doCommitSession(
    caller: Principal,
    uploadId: Text,
    targetBlobId: Text,
  ) : { ok: Bool; fingerprint: Text } {
    switch (sessions.get(uploadId)) {
      case (null) COMMIT_FAIL;
      case (?session) {
        if (not canAccessSession(caller, session)) return COMMIT_FAIL;
        if (session.chunks.size() < session.totalChunks) return COMMIT_FAIL;
        if (session.totalBytes == 0) return COMMIT_FAIL;

        var actualBytes: Nat = 0;
        var idx: Nat = 0;
        while (idx < session.totalChunks) {
          switch (session.chunks.get(idx)) {
            case (null) return COMMIT_FAIL;
            case (?c) { actualBytes += c.size() };
          };
          idx += 1;
        };
        if (actualBytes != session.totalBytes) return COMMIT_FAIL;
        if (not hasCapacityFor(targetBlobId, session.totalBytes)) return COMMIT_FAIL;

        let defaultPolicy : SessionPolicy = { encKey = null; isPrivate = false; ext = "" };
        let policy = switch (sessionPolicies.get(uploadId)) {
          case (?p) p;
          case (null) defaultPolicy;
        };
        switch (session.chunks.get(0)) {
          case (null) return COMMIT_FAIL;
          case (?chunk0) {
            if (policy.ext.size() > 0 and not validateMagicHeader(policy.ext, chunk0, session.totalBytes)) {
              return COMMIT_FAIL;
            };
          };
        };

        let (rb, fingerprint) = switch (policy.encKey) {
          case (?keyBlob) {
            switch (writeEncryptedChunksToRegion(session.chunks, session.totalChunks, session.totalBytes, keyBlob)) {
              case (?pair) pair;
              case (null) return COMMIT_FAIL;
            }
          };
          case (null) {
            let written = switch (writeChunksToRegion(session.chunks, session.totalChunks, session.totalBytes)) {
              case (?r) r;
              case (null) return COMMIT_FAIL;
            };
            (written, "direct-raw")
          };
        };

        let ok = recordRegionBlob(targetBlobId, rb, session.contentType);
        if (not ok) return COMMIT_FAIL;
        if (policy.isPrivate) {
          privateBlobs.add(targetBlobId, true);
        } else {
          privateBlobs.remove(targetBlobId);
        };
        sessions.remove(uploadId);
        sessionPolicies.remove(uploadId);
        sessionChunkWrites.remove(uploadId);
        { ok = true; fingerprint }
      };
    }
  };

  public shared ({ caller }) func commitSession(
    uploadId: Text,
    targetBlobId: Text,
  ) : async Bool {
    assertWriter(caller);
    doCommitSession(caller, uploadId, targetBlobId).ok
  };

  public shared ({ caller }) func commitSessionVerified(
    uploadId: Text,
    targetBlobId: Text,
  ) : async { ok: Bool; fingerprint: Text } {
    assertWriter(caller);
    doCommitSession(caller, uploadId, targetBlobId)
  };

  public shared ({ caller }) func cancelSession(uploadId: Text) : async Bool {
    switch (sessions.get(uploadId)) {
      case (null) false;
      case (?session) {
        if (not canAccessSession(caller, session)) return false;
        sessions.remove(uploadId);
        sessionPolicies.remove(uploadId);
        sessionChunkWrites.remove(uploadId);
        true
      };
    }
  };

  func getHeader(headers: [HeaderField], targetKey: Text) : ?Text {
    let lowerTarget = Text.toLower(targetKey);
    var i: Nat = 0;
    while (i < headers.size()) {
      let (key, value) = headers[i];
      if (Text.toLower(key) == lowerTarget) {
        return ?value;
      };
      i += 1;
    };
    null
  };

  func parseRangeHeader(headerOpt: ?Text, totalSize: Nat) : (Nat, Nat, Bool) {
    if (totalSize == 0) return (0, 0, false);
    switch (headerOpt) {
      case (null) (0, totalSize, false);
      case (?header) {
        switch (Text.stripStart(header, #text "bytes=")) {
          case (null) (0, totalSize, false);
          case (?spec) {
            let parts = Text.split(spec, #char '-');
            switch (parts.next()) {
              case (null) (0, totalSize, false);
              case (?startStr) {
                switch (Nat.fromText(Text.trim(startStr, #char ' '))) {
                  case (null) (0, totalSize, false);
                  case (?start) {
                    if (start >= totalSize) return (0, totalSize, false);
                    let endExclusive = switch (parts.next()) {
                      case (null) totalSize;
                      case (?endStr) {
                        let cleanEnd = Text.trim(endStr, #char ' ');
                        if (cleanEnd == "") {
                          totalSize
                        } else {
                          switch (Nat.fromText(cleanEnd)) {
                            case (null) totalSize;
                            case (?endIncl) {
                              let candidate = endIncl + 1;
                              if (candidate > totalSize) totalSize else candidate
                            };
                          }
                        }
                      };
                    };
                    if (endExclusive <= start) {
                      (0, totalSize, false)
                    } else {
                      (start, endExclusive, true)
                    }
                  };
                }
              };
            }
          };
        }
      };
    }
  };

  func blobSlice(data: Blob, start: Nat, end: Nat) : Blob {
    let total = data.size();
    if (start >= total) return EMPTY_BLOB;
    let actualEnd = if (end > total) total else end;
    if (actualEnd <= start) return EMPTY_BLOB;
    let len = actualEnd - start;
    let src = Blob.toVarArray(data);
    let dest = VarArray.repeat<Nat8>(0, len);
    var i = 0;
    while (i < len) {
      dest[i] := src[start + i];
      i += 1;
    };
    VarArray.toBlob(dest)
  };

  func readPayloadRange(blobId: Text, start: Nat, end: Nat) : Blob {
    switch (regionBlobs.get(blobId)) {
      case (?rb) readRegionRange(rb, start, end);
      case (null) {
        switch (chunkedBlobs.get(blobId)) {
          case (?cb) readChunkedRange(cb, start, end);
          case (null) {
            switch (blobs.get(blobId)) {
              case (?data) blobSlice(data, start, end);
              case (null) EMPTY_BLOB;
            }
          };
        }
      };
    }
  };

  // Direct HTTP Gateway: enables public streaming directly from this canister
  public shared query func http_request(request: HttpRequest) : async HttpResponse {
    if (request.method == "OPTIONS") {
      return {
        status_code = 204;
        headers = CORS_HEADERS;
        body = EMPTY_BLOB;
        streaming_strategy = null;
      };
    };

    let rawPath = stripQuery(request.url);
    let blobId = cleanBlobId(rawPath);

    if (privateBlobs.get(blobId) == ?true) {
      return {
        status_code = 403;
        headers = NOT_FOUND_HEADERS;
        body = Text.encodeUtf8("Forbidden");
        streaming_strategy = null;
      };
    };

    switch (existingBlobSize(blobId)) {
      case (null) {
        {
          status_code = 404;
          headers = NOT_FOUND_HEADERS;
          body = EMPTY_BLOB;
          streaming_strategy = null;
        }
      };
      case (?totalSize) {
        let etag = "\"" # blobId # "\"";
        let mime = switch (contentTypes.get(blobId)) {
          case (?m) m;
          case (null) "application/octet-stream";
        };

        let clientEtag = getHeader(request.headers, "if-none-match");
        let isMatch = switch (clientEtag) {
          case (?match) {
            match == etag or match == blobId or match == "*" or Text.contains(match, #text blobId)
          };
          case (null) false;
        };

        if (isMatch) {
          return {
            status_code = 304;
            headers = Array.concat(CORS_HEADERS, [
              ("ETag", etag),
              ("Cache-Control", "public, max-age=31536000, immutable"),
              ("CDN-Cache-Control", "public, max-age=31536000, immutable"),
            ]);
            body = EMPTY_BLOB;
            streaming_strategy = null;
          };
        };

        let rangeHeader = getHeader(request.headers, "range");
        let (startOffset, endOffset, isRange) = parseRangeHeader(rangeHeader, totalSize);

        let initialEnd = if (startOffset + CHUNK_SIZE > endOffset) { endOffset } else { startOffset + CHUNK_SIZE };
        let bodyChunk = readPayloadRange(blobId, startOffset, initialEnd);

        var responseHeaders: [HeaderField] = Array.concat(CORS_HEADERS, [
          ("Content-Type", mime),
          ("ETag", etag),
          ("Cache-Control", "public, max-age=31536000, immutable"),
          ("CDN-Cache-Control", "public, max-age=31536000, immutable"),
          ("Accept-Ranges", "bytes"),
        ]);

        let statusCode: Nat16 = if (isRange) {
          responseHeaders := Array.concat(responseHeaders, [
            ("Content-Range", "bytes " # Nat.toText(startOffset) # "-" # Nat.toText(endOffset - 1) # "/" # Nat.toText(totalSize)),
            ("Content-Length", Nat.toText(endOffset - startOffset)),
          ]);
          206
        } else {
          responseHeaders := Array.concat(responseHeaders, [
            ("Content-Length", Nat.toText(totalSize)),
          ]);
          200
        };

        if (request.method == "HEAD") {
          return {
            status_code = statusCode;
            headers = responseHeaders;
            body = EMPTY_BLOB;
            streaming_strategy = null;
          };
        };

        let tokenBlobId = if (isRange and endOffset < totalSize) {
          blobId # "?end=" # Nat.toText(endOffset)
        } else {
          blobId
        };

        let strategy: ?StreamingStrategy = if (initialEnd >= endOffset) {
          null
        } else {
          ?#Callback({
            callback = http_streaming;
            token = { blobId = tokenBlobId; offset = initialEnd };
          })
        };

        {
          status_code = statusCode;
          headers = responseHeaders;
          body = bodyChunk;
          streaming_strategy = strategy;
        }
      };
    }
  };

  func parseStreamTokenId(rawId: Text) : (Text, ?Nat) {
    let parts = Text.split(rawId, #text "?end=");
    switch (parts.next()) {
      case (null) (rawId, null);
      case (?id) {
        switch (parts.next()) {
          case (null) (id, null);
          case (?endStr) (id, Nat.fromText(endStr));
        }
      };
    }
  };

  public shared query func http_streaming(token: StreamToken) : async StreamingCallbackHttpResponse {
    let (realBlobId, rangeEndOpt) = parseStreamTokenId(token.blobId);
    if (privateBlobs.get(realBlobId) == ?true) {
      return { body = EMPTY_BLOB; token = null };
    };
    switch (existingBlobSize(realBlobId)) {
      case (null) {
        { body = EMPTY_BLOB; token = null }
      };
      case (?total) {
        let limit = switch (rangeEndOpt) {
          case (?endVal) if (endVal < total) endVal else total;
          case (null) total;
        };
        let nextOffset = if (token.offset + CHUNK_SIZE > limit) limit else token.offset + CHUNK_SIZE;
        let chunk = readPayloadRange(realBlobId, token.offset, nextOffset);
        let nextToken = if (nextOffset >= limit) {
          null
        } else {
          ?{ blobId = token.blobId; offset = nextOffset }
        };
        { body = chunk; token = nextToken }
      };
    }
  };

  func stripQuery(url: Text) : Text {
    switch (Text.split(url, #char '?').next()) {
      case (?first) first;
      case (null) url;
    }
  };

  func cleanBlobId(path: Text) : Text {
    var p = path;
    switch (Text.stripStart(p, #text "/")) {
      case (?rest) { p := rest };
      case (null) {};
    };
    switch (Text.stripStart(p, #text "files/")) {
      case (?rest) { p := rest };
      case (null) {};
    };
    p
  };

  public shared query func stats() : async { count: Nat; bytes: Nat } {
    { count = totalStoredCount; bytes = totalStoredBytes }
  };

  public shared query func getCapacityLimit() : async Nat {
    capacityLimitBytes
  };

  public shared ({ caller }) func setCapacityLimit(newLimit: Nat) : async () {
    assertWriter(caller);
    capacityLimitBytes := newLimit;
  };

  public shared ({ caller }) func setAuthorized(principal: Principal) : async () {
    if (not Principal.isController(caller)) {
      assertWriter(caller);
    };
    authorized := principal;
  };

  system func inspect({ caller : Principal; arg : Blob }) : Bool {
    if (arg.size() > 2_000_000) return false;
    not Principal.isAnonymous(caller)
  };
};
