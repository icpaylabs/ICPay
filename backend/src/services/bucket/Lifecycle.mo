import Principal "mo:core/Principal";
import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Types "../../types";
import Config "../../config/Config";
import AccountHelper "../../ledger/Account";
import Cmc "../../ledger/Cmc";
import BillingService "../BillingService";
import TransferService "../TransferService";
import RateLimitService "../RateLimitService";
import UserRepo "../../repositories/UserRepository";
import BucketRepo "../../repositories/BucketRepository";
import ProPerkService "../ProPerkService";
import Memo "../../utils/Memo";
import Context "Context";
import Auth "Auth";
import Limits "Limits";
import Stats "Stats";

module {
  private let RATE_CACHE_TTL_NS : Int = 3_600_000_000_000;
  private let MIN_CYCLES_PER_ICP : Nat = 100_000_000_000;

  public func refreshCyclesRate(service: Context.BucketService) : async Nat {
    let now = Time.now();
    if (service.cyclesRateUpdatedAt > 0 and now - service.cyclesRateUpdatedAt < RATE_CACHE_TTL_NS) {
      return service.cyclesPerIcp;
    };
    try {
      let cmc: Cmc.CmcService = actor (Config.CMC_CANISTER_ID);
      let res = await cmc.get_icp_xdr_conversion_rate();
      let rate = Nat64.toNat(res.data.xdr_permyriad_per_icp) * 100_000_000;
      if (rate >= MIN_CYCLES_PER_ICP) {
        service.cyclesPerIcp := rate;
        service.cyclesRateUpdatedAt := Time.now();
        switch (service.onCyclesRateUpdate) {
          case (?cb) cb(rate);
          case (null) ();
        };
      };
    } catch (_) {};
    service.cyclesPerIcp
  };

  public func resolveBucketId(service: Context.BucketService, segment: Text) : ?Types.BucketId {
    BucketRepo.resolveBucketId(service.store, service.names, segment)
  };

  public func getPrice(service: Context.BucketService, capacityGB: Nat) : Types.ApiResult<Nat> {
    switch (BillingService.capacityBytesFromGB(capacityGB)) {
      case (null) { #err("Invalid capacity — choose 1, 5, 10, 25, 50, 100, 250, or 500 GB") };
      case (?bytes) { #ok(BillingService.calculatePriceWithRate(bytes, service.cyclesPerIcp)) };
    }
  };

  public func getYearlyPrice(service: Context.BucketService, capacityGB: Nat) : Types.ApiResult<Nat> {
    switch (BillingService.capacityBytesFromGB(capacityGB)) {
      case (null) { #err("Invalid capacity — choose 1, 5, 10, 25, 50, 100, 250, or 500 GB") };
      case (?bytes) { #ok(BillingService.calculateYearlyPriceWithRate(bytes, service.cyclesPerIcp)) };
    }
  };

  public func createBucket(
    service: Context.BucketService,
    caller: Principal,
    name: Text,
    capacityGB: Nat,
    visibility: Types.BucketVisibility,
  ) : async Types.ApiResult<Types.BucketId> {
    await createBucketInternal(service, caller, name, capacityGB, visibility, #Monthly)
  };

  public func createBucketWithPeriod(
    service: Context.BucketService,
    caller: Principal,
    name: Text,
    capacityGB: Nat,
    visibility: Types.BucketVisibility,
    period: Types.BucketBillingPeriod,
  ) : async Types.ApiResult<Types.BucketId> {
    await createBucketInternal(service, caller, name, capacityGB, visibility, period)
  };

  private func createBucketInternal(
    service: Context.BucketService,
    caller: Principal,
    name: Text,
    capacityGB: Nat,
    visibility: Types.BucketVisibility,
    period: Types.BucketBillingPeriod,
  ) : async Types.ApiResult<Types.BucketId> {
    if (not RateLimitService.allow(service.createLimits, caller, Config.RATE_BUCKET_CREATE, Time.now())) {
      return #err(RateLimitService.message(Config.RATE_BUCKET_CREATE));
    };

    switch (BillingService.checkBeforeOperation()) {
      case (#err(e)) { return #err(e) };
      case (#ok()) {};
    };

    switch (Auth.validateBucketName(name)) {
      case (?err) { return #err(err) };
      case (null) {};
    };

    if (BucketRepo.bucketNameTaken(service.names, name)) {
      return #err("Bucket name already taken");
    };

    let capacityBytes = switch (BillingService.capacityBytesFromGB(capacityGB)) {
      case (null) { return #err("Invalid capacity — choose 1, 5, 10, 25, 50, 100, 250, or 500 GB") };
      case (?bytes) bytes;
    };

    switch (UserRepo.getByPrincipal(service.users, caller)) {
      case (null) { return #err("User not found") };
      case (?_) {};
    };

    let isFreePerk = switch (service.proPerks) {
      case (null) false;
      case (?pro) {
        if (ProPerkService.hasClaimed(pro, caller) and not ProPerkService.hasFulfilled(pro, caller)) {
          switch (ProPerkService.perkCapacityGB(pro, caller)) {
            case (?maxGb) {
              capacityGB == maxGb and period == #Yearly;
            };
            case (null) false;
          };
        } else {
          false;
        };
      };
    };

    if (not isFreePerk) {
      let cyclesPerIcp = await refreshCyclesRate(service);
      let price = BillingService.calculatePriceForPeriodWithRate(capacityBytes, period, cyclesPerIcp);
      let destination = AccountHelper.defaultAccount(Principal.fromText(Config.TREASURY));
      let memo = ?Memo.bucketCreate(name, capacityGB);

      switch (
        await TransferService.transferByAccountInternal(
          service.transfers,
          caller,
          Config.ICP_LEDGER_CANISTER_ID,
          destination,
          price,
          memo,
        )
      ) {
        case (#err(e)) { return #err(e) };
        case (#ok(_)) {};
      };
    };

    let now = Time.now();
    let bucketId = service.nextId();
    let expires = now + Stats.periodNs(period);
    let bucket : Types.Bucket = {
      id = bucketId;
      owner = caller;
      var name = name;
      capacity = capacityBytes;
      var storageUsed = 0;
      var visibility = visibility;
      var status = #ACTIVE;
      var expiresAt = expires;
      createdAt = now;
    };
    BucketRepo.save(service.store, service.names, bucket);
    if (isFreePerk) {
      switch (service.proPerks) {
        case (?pro) ProPerkService.recordFulfilled(pro, caller, bucketId);
        case (null) ();
      };
    };
    #ok(bucketId)
  };

  public func getBucket(
    service: Context.BucketService,
    caller: Principal,
    id: Types.BucketId,
  ) : Types.ApiResult<Types.BucketPublic> {
    switch (Auth.requireBucket(service, id)) {
      case (#err(e)) { #err(e) };
      case (#ok(bucket)) {
        if (not Auth.canRead(bucket, caller)) {
          return #err("Bucket not found");
        };
        Auth.refreshBucketStatus(service.store, service.names, bucket);
        #ok(BucketRepo.toPublic(bucket))
      };
    }
  };

  public func getBucketStats(
    service: Context.BucketService,
    caller: Principal,
    id: Types.BucketId,
  ) : Types.ApiResult<Types.BucketStats> {
    switch (Auth.requireBucket(service, id)) {
      case (#err(e)) { #err(e) };
      case (#ok(bucket)) {
        if (not Auth.canRead(bucket, caller)) {
          return #err("Bucket not found");
        };
        Auth.refreshBucketStatus(service.store, service.names, bucket);
        #ok(Stats.buildStatsWithRate(service.store, bucket, service.cyclesPerIcp))
      };
    }
  };

  public func getRenewQuote(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
  ) : Types.ApiResult<Types.BucketRenewQuote> {
    getRenewQuoteInternal(service, caller, bucketId, #Monthly)
  };

  public func getRenewQuoteWithPeriod(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
    period: Types.BucketBillingPeriod,
  ) : Types.ApiResult<Types.BucketRenewQuote> {
    getRenewQuoteInternal(service, caller, bucketId, period)
  };

  private func getRenewQuoteInternal(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
    period: Types.BucketBillingPeriod,
  ) : Types.ApiResult<Types.BucketRenewQuote> {
    switch (Auth.requireBucket(service, bucketId)) {
      case (#err(e)) { #err(e) };
      case (#ok(bucket)) {
        if (bucket.owner != caller) {
          return #err("Permission denied");
        };
        Auth.refreshBucketStatus(service.store, service.names, bucket);
        let now = Time.now();
        let price = BillingService.calculatePriceForPeriodWithRate(bucket.capacity, period, service.cyclesPerIcp);
        #ok({
          bucketId = bucket.id;
          priceE8s = price;
          currentExpiresAt = bucket.expiresAt;
          newExpiresAt = Stats.nextExpiresAtWithPeriod(now, bucket.expiresAt, period);
          status = bucket.status;
        })
      };
    }
  };

  public func listBuckets(service: Context.BucketService, caller: Principal) : [Types.BucketPublic] {
    let buckets = BucketRepo.getByOwner(service.store, caller);
    Array.map<Types.Bucket, Types.BucketPublic>(buckets, func(b) {
      Auth.refreshBucketStatus(service.store, service.names, b);
      BucketRepo.toPublic(b)
    })
  };

  public func renewBucket(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
  ) : async Types.ApiResult<Types.BucketRenewResult> {
    await renewBucketInternal(service, caller, bucketId, #Monthly)
  };

  public func renewBucketWithPeriod(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
    period: Types.BucketBillingPeriod,
  ) : async Types.ApiResult<Types.BucketRenewResult> {
    await renewBucketInternal(service, caller, bucketId, period)
  };

  private func renewBucketInternal(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
    period: Types.BucketBillingPeriod,
  ) : async Types.ApiResult<Types.BucketRenewResult> {
    if (not RateLimitService.allow(service.renewLimits, caller, Config.RATE_BUCKET_RENEW, Time.now())) {
      return #err(RateLimitService.message(Config.RATE_BUCKET_RENEW));
    };

    let bucket = switch (Auth.requireBucket(service, bucketId)) {
      case (#err(e)) { return #err(e) };
      case (#ok(b)) b;
    };

    if (bucket.owner != caller) {
      return #err("Permission denied");
    };

    Auth.refreshBucketStatus(service.store, service.names, bucket);
    if (Auth.isTombstoned(bucket, Time.now())) {
      return #err("Bucket tombstoned — files were permanently purged");
    };

    let cyclesPerIcp = await refreshCyclesRate(service);
    let price = BillingService.calculatePriceForPeriodWithRate(bucket.capacity, period, cyclesPerIcp);
    let destination = AccountHelper.defaultAccount(Principal.fromText(Config.TREASURY));
    let memo = ?Memo.bucketRenew(bucket.name);

    switch (
      await TransferService.transferByAccountInternal(
        service.transfers,
        caller,
        Config.ICP_LEDGER_CANISTER_ID,
        destination,
        price,
        memo,
      )
    ) {
      case (#err(e)) { return #err(e) };
      case (#ok(_)) {};
    };

    let now = Time.now();
    let newExpires = Stats.nextExpiresAtWithPeriod(now, bucket.expiresAt, period);
    bucket.expiresAt := newExpires;
    bucket.status := #ACTIVE;
    BucketRepo.save(service.store, service.names, bucket);
    #ok({
      bucketId = bucket.id;
      priceE8s = price;
      expiresAt = newExpires;
      status = #ACTIVE;
    })
  };

  public func updateBucket(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
    name: ?Text,
    visibility: ?Types.BucketVisibility,
  ) : Types.ApiResult<Types.BucketPublic> {
    switch (Limits.allowManage(service, caller)) {
      case (?msg) { return #err(msg) };
      case (null) {};
    };
    switch (name, visibility) {
      case (null, null) { return #err("Nothing to update") };
      case (_, _) {};
    };
    switch (Auth.requireBucket(service, bucketId)) {
      case (#err(e)) { return #err(e) };
      case (#ok(bucket)) {
        if (bucket.owner != caller) {
          return #err("Permission denied");
        };
        switch (name) {
          case (null) {};
          case (?n) {
            switch (Auth.validateBucketName(n)) {
              case (?err) { return #err(err) };
              case (null) {};
            };
            if (n != bucket.name and BucketRepo.bucketNameTaken(service.names, n)) {
              return #err("Bucket name already taken");
            };
            if (n != bucket.name) {
              service.names.remove(bucket.name);
              bucket.name := n;
            };
          };
        };
        switch (visibility) {
          case (null) {};
          case (?v) { bucket.visibility := v };
        };
        BucketRepo.save(service.store, service.names, bucket);
        #ok(BucketRepo.toPublic(bucket))
      };
    }
  };

  public func deleteBucket(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
  ) : async Types.ApiResult<()> {
    switch (Limits.allowManage(service, caller)) {
      case (?msg) { return #err(msg) };
      case (null) {};
    };
    switch (Auth.requireBucket(service, bucketId)) {
      case (#err(e)) { return #err(e) };
      case (#ok(bucket)) {
        if (bucket.owner != caller) {
          return #err("Permission denied");
        };
        let fileCount = BucketRepo.countFilesByBucket(service.store, bucket.id);
        if (fileCount > 0) {
          return #err("Bucket is not empty — delete all files first");
        };
        await BucketRepo.purgeBucket(service.store, service.blobs, service.names, bucket.id);
        #ok()
      };
    }
  };
};
