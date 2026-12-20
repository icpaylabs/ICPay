import Principal "mo:core/Principal";
import Blob "mo:core/Blob";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Types "../../types";
import Config "../../config/Config";
import RateLimitService "../RateLimitService";
import BucketRepo "../../repositories/BucketRepository";
import FileValidator "../../utils/FileValidator";
import BucketCrypto "../../utils/BucketCrypto";
import FilePath "../../utils/FilePath";
import Context "Context";
import Auth "Auth";
import Limits "Limits";

module {
  func ensureUploadWindow(
    service: Context.BucketService,
    bucket: Types.Bucket,
    now: Int,
  ) : Types.BucketUploadUsage {
    let usage = switch (service.uploadUsage.get(bucket.id)) {
      case (?u) u;
      case (null) {
        let u : Types.BucketUploadUsage = {
          var periodStart = bucket.createdAt;
          var bytesUsed = 0;
          var isFirstPeriod = true;
        };
        service.uploadUsage.add(bucket.id, u);
        u
      };
    };
    if (now >= usage.periodStart + Config.BUCKET_PERIOD_NS) {
      let periods = (now - usage.periodStart) / Config.BUCKET_PERIOD_NS;
      usage.periodStart += periods * Config.BUCKET_PERIOD_NS;
      usage.bytesUsed := 0;
      usage.isFirstPeriod := false;
    };
    usage
  };

  func allowanceBytes(
    service: Context.BucketService,
    bucket: Types.Bucket,
    usage: Types.BucketUploadUsage,
  ) : Nat {
    let bps = if (usage.isFirstPeriod) service.firstPeriodUploadBps else service.monthlyUploadBps;
    (bucket.capacity * bps) / 10_000
  };

  func reserveUploadQuota(
    service: Context.BucketService,
    bucket: Types.Bucket,
    bytes: Nat,
  ) : ?Text {
    let usage = ensureUploadWindow(service, bucket, Time.now());
    let allowance = allowanceBytes(service, bucket, usage);
    if (usage.bytesUsed + bytes > allowance) {
      return ?"Monthly upload quota exceeded — resets at the end of your 30-day window";
    };
    usage.bytesUsed += bytes;
    null
  };

  func releaseUploadQuota(
    service: Context.BucketService,
    bucketId: Types.BucketId,
    bytes: Nat,
  ) {
    switch (service.uploadUsage.get(bucketId)) {
      case (null) {};
      case (?usage) {
        usage.bytesUsed := if (usage.bytesUsed >= bytes) {
          Nat.sub(usage.bytesUsed, bytes)
        } else { 0 };
      };
    };
  };

  public func getBucketUploadQuota(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
  ) : Types.ApiResult<Types.BucketUploadQuota> {
    switch (Auth.requireBucket(service, bucketId)) {
      case (#err(e)) { #err(e) };
      case (#ok(bucket)) {
        if (not Auth.canRead(bucket, caller)) {
          return #err("Bucket not found");
        };
        let usage = ensureUploadWindow(service, bucket, Time.now());
        let allowance = allowanceBytes(service, bucket, usage);
        #ok({
          periodStart = usage.periodStart;
          bytesUsed = usage.bytesUsed;
          bytesAllowance = allowance;
          resetsAt = usage.periodStart + Config.BUCKET_PERIOD_NS;
          isFirstPeriod = usage.isFirstPeriod;
        })
      };
    }
  };

  func uploadChunkCount(totalSize: Nat) : Nat {
    if (totalSize == 0) { 1 } else {
      (totalSize + Config.BUCKET_UPLOAD_MIN_CHUNK_BYTES - 1) / Config.BUCKET_UPLOAD_MIN_CHUNK_BYTES
    }
  };

  func assembleChunks(parts: Map.Map<Nat, Blob>, chunkCount: Nat) : [Blob] {
    Array.tabulate<Blob>(
      chunkCount,
      func(i) {
        switch (Map.get(parts, Nat.compare, i)) {
          case (?b) b;
          case (null) { assert(false); Blob.fromArray([]) };
        }
      },
    )
  };

  public func purgeStaleUploadSessions(service: Context.BucketService) {
    let cutoff = Time.now() - Config.BUCKET_UPLOAD_SESSION_TTL_NS;
    let next = Map.empty<Text, Types.FileUploadSession>();
    for ((id, session) in service.uploadSessions.map.entries()) {
      if (session.createdAt >= cutoff) {
        Map.add(next, Text.compare, id, session);
      };
    };
    service.uploadSessions.map := next;
  };

  func applyUploadChunk(
    session: Types.FileUploadSession,
    chunkIndex: Nat,
    data: Blob,
  ) : Types.ApiResult<Nat> {
    if (chunkIndex >= session.chunkCount) {
      return #err("Chunk index out of range");
    };
    if (data.size() == 0) {
      return #err("Empty chunk");
    };
    if (data.size() > Config.BUCKET_UPLOAD_CHUNK_BYTES) {
      return #err("Chunk too large");
    };
    switch (Map.get(session.chunkParts, Nat.compare, chunkIndex)) {
      case (?_) { return #err("Duplicate chunk") };
      case (null) {};
    };
    let next = session.received + data.size();
    if (next > session.totalSize) {
      return #err("Chunk exceeds declared file size");
    };
    Map.add(session.chunkParts, Nat.compare, chunkIndex, data);
    session.received := next;
    session.filled += 1;
    #ok(next)
  };

  func uploadChunksValidated(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
    path: Text,
    chunks: [Blob],
    fileSize: Nat,
    contentType: Text,
    apiKey: ?Text,
  ) : async Types.ApiResult<Types.FileId> {
    ignore contentType;
    let auth = switch (Auth.resolveWriteAuth(service, caller, bucketId, apiKey, #write)) {
      case (#err(e)) { return #err(e) };
      case (#ok(a)) a;
    };

    switch (Auth.validatePath(path)) {
      case (?err) { return #err(err) };
      case (null) {};
    };

    let normalized = switch (FileValidator.normalizeUploadFromParts(path, fileSize, chunks)) {
      case (null) {
        return #err("Invalid file format — file type not allowed or video blocked");
      };
      case (?ct) ct;
    };
    if (not FileValidator.validateFileSizeForPath(path, fileSize)) {
      return #err("File too large — max 10 MB");
    };

    let bucket = switch (Auth.requireBucket(service, bucketId)) {
      case (#err(e)) { return #err(e) };
      case (#ok(b)) b;
    };

    if (bucket.owner != auth.owner) {
      return #err("Permission denied");
    };
    if (not Auth.canWrite(bucket)) {
      return #err("Bucket expired — renew to enable uploads");
    };

    let existing = BucketRepo.getFileByPath(service.store, bucket.id, path);
    let oldSize = switch (existing) {
      case (null) 0;
      case (?f) f.size;
    };
    let baseUsed = if (bucket.storageUsed >= oldSize) {
      Nat.sub(bucket.storageUsed, oldSize)
    } else {
      0
    };
    let newUsed = baseUsed + fileSize;
    if (newUsed > bucket.capacity) {
      return #err("Storage limit reached");
    };
    switch (reserveUploadQuota(service, bucket, fileSize)) {
      case (?err) { return #err(err) };
      case (null) {};
    };

    switch (existing) {
      case (null) {};
      case (?f) {
        ignore await BucketRepo.removeFile(service.store, service.blobs, f.id);
      };
    };

    let fileId = service.nextId();
    let key = BucketCrypto.deriveKey(bucket.owner, bucket.id);
    let sealed = BucketCrypto.sealFromChunks(chunks, key);
    let file : Types.StoredFile = {
      id = fileId;
      bucketId = bucket.id;
      path = path;
      name = FilePath.fileName(path);
      size = fileSize;
      contentType = normalized;
      checksum = sealed.fingerprint;
      createdAt = Time.now();
      updatedAt = null;
      metadata = null;
      tags = [];
    };

    await BucketRepo.saveFile(service.store, service.blobs, file, sealed.ciphertext);
    BucketRepo.updateUsage(service.store, service.names, bucket.id, newUsed);
    #ok(fileId)
  };

  func uploadFileValidated(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
    path: Text,
    data: Blob,
    contentType: Text,
    apiKey: ?Text,
  ) : async Types.ApiResult<Types.FileId> {
    await uploadChunksValidated(
      service, caller, bucketId, path, [data], data.size(), contentType, apiKey,
    )
  };

  public func uploadFile(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
    path: Text,
    data: Blob,
    contentType: Text,
    apiKey: ?Text,
  ) : async Types.ApiResult<Types.FileId> {
    if (data.size() > Config.BUCKET_UPLOAD_SINGLE_MAX) {
      return #err("File too large for single upload — use chunked upload");
    };
    let auth = switch (Auth.resolveWriteAuth(service, caller, bucketId, apiKey, #write)) {
      case (#err(e)) { return #err(e) };
      case (#ok(a)) a;
    };
    if (not RateLimitService.allow(service.uploadLimits, auth.ratePrincipal, Config.RATE_BUCKET_UPLOAD, Time.now())) {
      return #err(RateLimitService.message(Config.RATE_BUCKET_UPLOAD));
    };
    await uploadFileValidated(service, caller, bucketId, path, data, contentType, apiKey)
  };

  public func beginFileUpload(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
    path: Text,
    contentType: Text,
    totalSize: Nat,
    apiKey: ?Text,
  ) : async Types.ApiResult<Text> {
    purgeStaleUploadSessions(service);

    let auth = switch (Auth.resolveWriteAuth(service, caller, bucketId, apiKey, #write)) {
      case (#err(e)) { return #err(e) };
      case (#ok(a)) a;
    };

    if (not RateLimitService.allow(service.uploadLimits, auth.ratePrincipal, Config.RATE_BUCKET_UPLOAD, Time.now())) {
      return #err(RateLimitService.message(Config.RATE_BUCKET_UPLOAD));
    };

    switch (Auth.validatePath(path)) {
      case (?err) { return #err(err) };
      case (null) {};
    };

    if (not FileValidator.validatePathExtension(path)) {
      return #err("Invalid file format — file type not allowed or video blocked");
    };
    if (not FileValidator.validateFileSizeForPath(path, totalSize)) {
      return #err("File too large — max 10 MB (25 MB for MP4 video)");
    };

    let bucket = switch (Auth.requireBucket(service, bucketId)) {
      case (#err(e)) { return #err(e) };
      case (#ok(b)) b;
    };
    if (bucket.owner != auth.owner) {
      return #err("Permission denied");
    };
    if (not Auth.canWrite(bucket)) {
      return #err("Bucket expired — renew to enable uploads");
    };

    let existing = BucketRepo.getFileByPath(service.store, bucket.id, path);
    let oldSize = switch (existing) { case (null) 0; case (?f) f.size };
    let baseUsed = if (bucket.storageUsed >= oldSize) {
      Nat.sub(bucket.storageUsed, oldSize)
    } else { 0 };
    if (baseUsed + totalSize > bucket.capacity) {
      return #err("Storage limit reached");
    };
    switch (reserveUploadQuota(service, bucket, totalSize)) {
      case (?err) { return #err(err) };
      case (null) {};
    };

    let uploadId = service.nextId();
    let chunkCount = uploadChunkCount(totalSize);
    let session : Types.FileUploadSession = {
      owner = auth.owner;
      bucketId = bucket.id;
      path = path;
      contentType = contentType;
      totalSize = totalSize;
      chunkCount = chunkCount;
      var received = 0;
      var filled = 0;
      var chunkParts = Map.empty<Nat, Blob>();
      createdAt = Time.now();
    };
    Map.add(service.uploadSessions.map, Text.compare, uploadId, session);
    #ok(uploadId)
  };

  public func uploadFileChunkLegacy(
    service: Context.BucketService,
    caller: Principal,
    uploadId: Text,
    data: Blob,
  ) : async Types.ApiResult<Nat> {
    purgeStaleUploadSessions(service);

    switch (Limits.allowUploadChunk(service, caller)) {
      case (?msg) { return #err(msg) };
      case (null) {};
    };

    switch (Map.get(service.uploadSessions.map, Text.compare, uploadId)) {
      case (null) { return #err("Upload session not found or expired") };
      case (?session) {
        if (session.owner != caller) {
          return #err("Permission denied");
        };
        if (session.filled >= session.chunkCount) {
          return #err("Upload already complete");
        };
        applyUploadChunk(session, session.filled, data)
      };
    }
  };

  func resolveSessionWriteAuth(
    service: Context.BucketService,
    caller: Principal,
    session: Types.FileUploadSession,
    apiKey: ?Text,
  ) : { #err: Text; #ok: Principal } {
    let auth = switch (Auth.resolveWriteAuth(service, caller, session.bucketId, apiKey, #write)) {
      case (#err(e)) { return #err(e) };
      case (#ok(a)) a;
    };
    if (session.owner != auth.owner) {
      return #err("Permission denied");
    };
    #ok(auth.owner)
  };

  public func uploadFileChunkIndexed(
    service: Context.BucketService,
    caller: Principal,
    uploadId: Text,
    chunkIndex: Nat,
    data: Blob,
  ) : async Types.ApiResult<Nat> {
    await uploadFileChunkIndexedWithKey(service, caller, uploadId, chunkIndex, data, null)
  };

  public func uploadFileChunkIndexedWithKey(
    service: Context.BucketService,
    caller: Principal,
    uploadId: Text,
    chunkIndex: Nat,
    data: Blob,
    apiKey: ?Text,
  ) : async Types.ApiResult<Nat> {
    purgeStaleUploadSessions(service);

    switch (Map.get(service.uploadSessions.map, Text.compare, uploadId)) {
      case (null) { return #err("Upload session not found or expired") };
      case (?session) {
        let authOwner = switch (resolveSessionWriteAuth(service, caller, session, apiKey)) {
          case (#err(e)) { return #err(e) };
          case (#ok(o)) o;
        };
        switch (Limits.allowUploadChunk(service, authOwner)) {
          case (?msg) { return #err(msg) };
          case (null) {};
        };
        applyUploadChunk(session, chunkIndex, data)
      };
    }
  };

  /** @deprecated use uploadFileChunkLegacy or uploadFileChunkIndexed */
  public func uploadFileChunk(
    service: Context.BucketService,
    caller: Principal,
    uploadId: Text,
    chunkIndex: Nat,
    data: Blob,
  ) : async Types.ApiResult<Nat> {
    await uploadFileChunkIndexed(service, caller, uploadId, chunkIndex, data)
  };

  public func completeFileUpload(
    service: Context.BucketService,
    caller: Principal,
    uploadId: Text,
    apiKey: ?Text,
  ) : async Types.ApiResult<Types.FileId> {
    purgeStaleUploadSessions(service);

    switch (Map.get(service.uploadSessions.map, Text.compare, uploadId)) {
      case (null) { return #err("Upload session not found or expired") };
      case (?session) {
        let authOwner = switch (resolveSessionWriteAuth(service, caller, session, apiKey)) {
          case (#err(e)) { return #err(e) };
          case (#ok(o)) o;
        };
        if (session.received != session.totalSize or session.filled != session.chunkCount) {
          return #err("Upload incomplete");
        };
        Map.remove(service.uploadSessions.map, Text.compare, uploadId);
        let chunks = assembleChunks(session.chunkParts, session.chunkCount);
        await uploadChunksValidated(
          service,
          authOwner,
          session.bucketId,
          session.path,
          chunks,
          session.totalSize,
          session.contentType,
          apiKey,
        )
      };
    }
  };

  public func getUpload(
    service: Context.BucketService,
    caller: Principal,
    uploadId: Text,
  ) : Types.ApiResult<Types.UploadStatusPublic> {
    purgeStaleUploadSessions(service);
    switch (Map.get(service.uploadSessions.map, Text.compare, uploadId)) {
      case (null) { #err("Upload session not found or expired") };
      case (?session) {
        if (session.owner != caller) {
          return #err("Access denied");
        };
        let status = if (session.filled >= session.chunkCount and session.received >= session.totalSize) {
          "ready"
        } else {
          "active"
        };
        #ok({
          uploadId = uploadId;
          bucketId = session.bucketId;
          path = session.path;
          totalSize = session.totalSize;
          uploadedSize = session.received;
          chunkSize = Config.BUCKET_UPLOAD_MIN_CHUNK_BYTES;
          status = status;
          createdAt = session.createdAt;
        })
      };
    }
  };

  public func cancelUpload(
    service: Context.BucketService,
    caller: Principal,
    uploadId: Text,
  ) : Types.ApiResult<()> {
    purgeStaleUploadSessions(service);
    switch (Map.get(service.uploadSessions.map, Text.compare, uploadId)) {
      case (null) { #err("Upload session not found or expired") };
      case (?session) {
        if (session.owner != caller) {
          return #err("Access denied");
        };
        Map.remove(service.uploadSessions.map, Text.compare, uploadId);
        #ok()
      };
    }
  };

  func purgeStaleDirectSessions(service: Context.BucketService) {
    let cutoff = Time.now() - Config.BUCKET_UPLOAD_SESSION_TTL_NS;
    let next = Map.empty<Text, Types.DirectUploadSession>();
    for ((id, session) in service.uploadSessions.directMap.entries()) {
      if (session.createdAt >= cutoff) {
        Map.add(next, Text.compare, id, session);
      } else {
        releaseUploadQuota(service, session.bucketId, session.totalSize);
      };
    };
    service.uploadSessions.directMap := next;
  };

  public func beginDirectUpload(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
    path: Text,
    contentType: Text,
    totalSize: Nat,
    apiKey: ?Text,
  ) : async Types.ApiResult<Types.DirectUploadInit> {
    purgeStaleDirectSessions(service);
    let remote = switch (service.remoteBlobActor) {
      case (null) { return #err("Direct upload unavailable") };
      case (?r) r;
    };
    let auth = switch (Auth.resolveWriteAuth(service, caller, bucketId, apiKey, #write)) {
      case (#err(e)) { return #err(e) };
      case (#ok(a)) a;
    };
    switch (Limits.allowMutate(service, auth.ratePrincipal)) {
      case (?msg) { return #err(msg) };
      case (null) {};
    };
    switch (Auth.validatePath(path)) {
      case (?err) { return #err(err) };
      case (null) {};
    };
    let ext = FileValidator.pathExtension(path);
    let normalized = switch (FileValidator.mimeFromExtension(ext)) {
      case (null) { return #err("Invalid file format — file type not allowed or video blocked") };
      case (?ct) ct;
    };
    ignore contentType;
    if (totalSize == 0) {
      return #err("File is empty — 0-byte uploads are not allowed");
    };
    if (not FileValidator.validateFileSizeForPath(path, totalSize)) {
      return #err("File too large — max 10 MB");
    };
    let bucket = switch (Auth.requireBucket(service, bucketId)) {
      case (#err(e)) { return #err(e) };
      case (#ok(b)) b;
    };
    if (bucket.owner != auth.owner) {
      return #err("Permission denied");
    };
    if (not Auth.canWrite(bucket)) {
      return #err("Bucket expired — renew to enable uploads");
    };
    let existing = BucketRepo.getFileByPath(service.store, bucket.id, path);
    let oldSize = switch (existing) {
      case (null) 0;
      case (?f) f.size;
    };
    let baseUsed = if (bucket.storageUsed >= oldSize) { Nat.sub(bucket.storageUsed, oldSize) } else { 0 };
    if (baseUsed + totalSize > bucket.capacity) {
      return #err("Storage limit reached");
    };
    switch (reserveUploadQuota(service, bucket, totalSize)) {
      case (?err) { return #err(err) };
      case (null) {};
    };
    let isPrivate = bucket.visibility == #Private;
    let encKey : ?Blob = if (isPrivate) {
      ?Blob.fromArray(BucketCrypto.deriveKey(bucket.owner, bucket.id))
    } else {
      null
    };
    let chunkSize = Config.BLOB_STORE_CHUNK_BYTES;
    let totalChunks = Nat.sub(totalSize + chunkSize, 1) / chunkSize;
    let uploadId = "dir-" # service.nextId();
    let authorized = await remote.authorizeUploadWithPolicy(
      uploadId, caller, totalSize, totalChunks, normalized, encKey, isPrivate, ext,
    );
    if (not authorized) {
      releaseUploadQuota(service, bucket.id, totalSize);
      return #err("Blob store rejected upload session");
    };
    Map.add(service.uploadSessions.directMap, Text.compare, uploadId, {
      owner = auth.owner;
      caller = caller;
      bucketId = bucket.id;
      path = path;
      contentType = normalized;
      totalSize = totalSize;
      chunkCount = totalChunks;
      createdAt = Time.now();
    });
    #ok({
      uploadId = uploadId;
      blobStoreId = Config.BLOB_STORE_CANISTER_ID;
      chunkSize = chunkSize;
    })
  };

  public func completeDirectUpload(
    service: Context.BucketService,
    caller: Principal,
    uploadId: Text,
    apiKey: ?Text,
  ) : async Types.ApiResult<Types.FileId> {
    purgeStaleDirectSessions(service);
    let remote = switch (service.remoteBlobActor) {
      case (null) { return #err("Direct upload unavailable") };
      case (?r) r;
    };
    let session = switch (Map.get(service.uploadSessions.directMap, Text.compare, uploadId)) {
      case (null) { return #err("Direct upload session not found or expired") };
      case (?s) s;
    };
    let auth = switch (Auth.resolveWriteAuth(service, caller, session.bucketId, apiKey, #write)) {
      case (#err(e)) { return #err(e) };
      case (#ok(a)) a;
    };
    if (session.owner != auth.owner or session.caller != caller) {
      return #err("Permission denied");
    };
    let bucket = switch (Auth.requireBucket(service, session.bucketId)) {
      case (#err(e)) { return #err(e) };
      case (#ok(b)) b;
    };
    if (not Auth.canWrite(bucket)) {
      return #err("Bucket expired — renew to enable uploads");
    };
    let existing = BucketRepo.getFileByPath(service.store, bucket.id, session.path);
    let oldSize = switch (existing) {
      case (null) 0;
      case (?f) f.size;
    };
    let baseUsed = if (bucket.storageUsed >= oldSize) { Nat.sub(bucket.storageUsed, oldSize) } else { 0 };
    let newUsed = baseUsed + session.totalSize;
    if (newUsed > bucket.capacity) {
      return #err("Storage limit reached");
    };
    Map.remove(service.uploadSessions.directMap, Text.compare, uploadId);
    let fileId = service.nextId();
    let committed = await remote.commitSessionVerified(uploadId, fileId);
    if (not committed.ok) {
      ignore await remote.cancelSession(uploadId);
      return #err("Direct upload invalid, incomplete, or expired");
    };
    switch (existing) {
      case (null) {};
      case (?f) {
        ignore await BucketRepo.removeFile(service.store, service.blobs, f.id);
      };
    };
    let file : Types.StoredFile = {
      id = fileId;
      bucketId = bucket.id;
      path = session.path;
      name = FilePath.fileName(session.path);
      size = session.totalSize;
      contentType = session.contentType;
      checksum = committed.fingerprint;
      createdAt = Time.now();
      updatedAt = null;
      metadata = null;
      tags = [];
    };
    BucketRepo.saveFileMeta(service.store, file);
    BucketRepo.updateUsage(service.store, service.names, bucket.id, newUsed);
    #ok(fileId)
  };

  public func cancelDirectUpload(
    service: Context.BucketService,
    caller: Principal,
    uploadId: Text,
  ) : async Types.ApiResult<()> {
    purgeStaleDirectSessions(service);
    switch (Map.get(service.uploadSessions.directMap, Text.compare, uploadId)) {
      case (null) { #err("Direct upload session not found or expired") };
      case (?session) {
        if (session.caller != caller and session.owner != caller) {
          return #err("Access denied");
        };
        Map.remove(service.uploadSessions.directMap, Text.compare, uploadId);
        releaseUploadQuota(service, session.bucketId, session.totalSize);
        switch (service.remoteBlobActor) {
          case (?remote) { ignore await remote.cancelSession(uploadId) };
          case (null) {};
        };
        #ok()
      };
    }
  };
};
