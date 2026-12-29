import Principal "mo:core/Principal";
import Map "mo:core/Map";
import List "mo:core/List";
import RateLimitStorage "../storage/RateLimitStorage";

module {
  public func size(limits: RateLimitStorage.RateLimitMap): Nat {
    limits.size();
  };

  public func get(limits: RateLimitStorage.RateLimitMap, key: Principal): ?RateLimitStorage.Window {
    limits.get(key);
  };

  // swap, not add: `add` only inserts absent keys, so reusing it to rewrite an
  // expired window would silently leave the stale counter in place.
  public func put(limits: RateLimitStorage.RateLimitMap, key: Principal, window: RateLimitStorage.Window) {
    ignore limits.swap(key, window);
  };

  // Bounded sweep starting from `cursor` so inserting a new caller stays O(1).
  public func pruneExpired(
    limits: RateLimitStorage.RateLimitMap,
    expiredBefore: Int,
    cursor: Principal,
    maxScan: Nat,
    maxDelete: Nat,
  ) {
    if (limits.size() == 0) { return };
    var scanned: Nat = 0;
    var deleteCount: Nat = 0;
    let toDelete = List.empty<Principal>();
    label scan for ((k, w) in limits.entriesFrom(cursor)) {
      if (scanned >= maxScan or deleteCount >= maxDelete) {
        break scan;
      };
      scanned += 1;
      if (w.windowStart <= expiredBefore) {
        List.add(toDelete, k);
        deleteCount += 1;
      };
    };
    for (k in toDelete.values()) {
      limits.remove(k);
    };
  };
};
