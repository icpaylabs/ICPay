import Principal "mo:core/Principal";
import Blob "mo:core/Blob";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import BlobStore "BlobStore";

module {
  // Match icp_blob_store's 1.5 MB CHUNK_SIZE and stay safely under the ~2 MiB Xnet cap.
  private let XNET_CHUNK_SIZE : Nat = 1_500_000;

  public type Actor = actor {
    putBlob: shared (Text, Blob) -> async ();
    getBlob: shared query (Text) -> async ?Blob;
    getBlobSlice: shared query (Text, Nat, Nat) -> async ?Blob;
    fetchBlob: shared composite query (Text) -> async ?Blob;
    fetchBlobSlice: shared composite query (Text, Nat, Nat) -> async ?Blob;
    deleteBlob: shared (Text) -> async Bool;
    stats: shared query () -> async { count: Nat; bytes: Nat };
    beginSession: shared (Text, Nat, Nat, Text) -> async Bool;
    authorizeUpload: shared (Text, Principal, Nat, Nat, Text) -> async Bool;
    authorizeUploadWithPolicy: shared (Text, Principal, Nat, Nat, Text, ?Blob, Bool, Text) -> async Bool;
    putChunk: shared (Text, Nat, Blob) -> async Bool;
    commitSession: shared (Text, Text) -> async Bool;
    commitSessionVerified: shared (Text, Text) -> async { ok: Bool; fingerprint: Text };
    cancelSession: shared (Text) -> async Bool;
    setBlobsPrivate: shared ([Text], Bool) -> async ();
  };

  public func connect(canisterId: Principal) : Actor {
    actor (Principal.toText(canisterId)) : Actor
  };

  private func sliceBlob(bytes: [Nat8], start: Nat, len: Nat) : Blob {
    Blob.fromArray(Array.tabulate<Nat8>(len, func(i) { bytes[start + i] }))
  };

  private func putChunked(remote: Actor, id: Text, data: Blob) : async () {
    let totalBytes = data.size();
    let totalChunks = Nat.sub(totalBytes + XNET_CHUNK_SIZE, 1) / XNET_CHUNK_SIZE;
    let uploadId = "xnet-" # id # "-" # Int.toText(Time.now());
    let started = await remote.beginSession(uploadId, totalBytes, totalChunks, "application/octet-stream");
    if (not started) {
      Runtime.trap("RemoteBlobStore: beginSession failed");
    };
    let bytes = Blob.toArray(data);
    var idx : Nat = 0;
    while (idx < totalChunks) {
      let start = idx * XNET_CHUNK_SIZE;
      let remaining = Nat.sub(totalBytes, start);
      let len = if (remaining < XNET_CHUNK_SIZE) remaining else XNET_CHUNK_SIZE;
      let ok = await remote.putChunk(uploadId, idx, sliceBlob(bytes, start, len));
      if (not ok) {
        Runtime.trap("RemoteBlobStore: putChunk failed");
      };
      idx += 1;
    };
    let committed = await remote.commitSession(uploadId, id);
    if (not committed) {
      Runtime.trap("RemoteBlobStore: commitSession failed");
    };
  };

  private func getChunked(remote: Actor, id: Text) : async ?Blob {
    switch (await remote.getBlobSlice(id, 0, XNET_CHUNK_SIZE)) {
      case (null) { null };
      case (?first) {
        if (first.size() < XNET_CHUNK_SIZE) {
          return ?first;
        };
        let chunks = List.empty<Blob>();
        List.add(chunks, first);
        var offset : Nat = first.size();
        var done = false;
        while (not done) {
          switch (await remote.getBlobSlice(id, offset, XNET_CHUNK_SIZE)) {
            case (null) { done := true };
            case (?next) {
              if (next.size() == 0) {
                done := true;
              } else {
                List.add(chunks, next);
                offset += next.size();
                if (next.size() < XNET_CHUNK_SIZE) {
                  done := true;
                };
              };
            };
          };
        };
        let combined = VarArray.repeat<Nat8>(0, offset);
        var writePos : Nat = 0;
        for (chunk in chunks.values()) {
          let arr = Blob.toArray(chunk);
          for (b in arr.values()) {
            combined[writePos] := b;
            writePos += 1;
          };
        };
        ?Blob.fromArray(Array.tabulate<Nat8>(offset, func(i) { combined[i] }))
      };
    }
  };

  public func service(canisterId: Principal) : BlobStore.Service {
    let remote = actor (Principal.toText(canisterId)) : Actor;
    {
      put = func(id: Text, data: Blob) : async () {
        if (data.size() <= XNET_CHUNK_SIZE) {
          await remote.putBlob(id, data);
        } else {
          await putChunked(remote, id, data);
        };
      };
      get = func(id: Text) : async ?Blob {
        await getChunked(remote, id)
      };
      delete = func(id: Text) : async () { ignore await remote.deleteBlob(id) };
    }
  };
};
