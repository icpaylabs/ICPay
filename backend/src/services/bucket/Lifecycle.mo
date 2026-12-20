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
import Coupons "Coupons";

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

  public func getBucketPricing(service: Context.BucketService) : Types.BucketPricingInfo {
    {
      marginPercent = service.marginPercent;
      nanoCyclesMonth = service.nanoCyclesMonth;
      cyclesPerIcp = service.cyclesPerIcp;
      subnetMultiplierBps = service.subnetMultiplierBps;
      firstPeriodUploadBps = service.firstPeriodUploadBps;
      monthlyUploadBps = service.monthlyUploadBps;
      tiers = service.tiers;
    }
  };

  public func setBucketPricing(
    service: Context.BucketService,
    caller: Principal,
    marginPercent: ?Nat,
    nanoCyclesMonth: ?Nat,
  ) : Types.ApiResult<Types.BucketPricingInfo> {
    setBucketPricingConfig(service, caller, marginPercent, nanoCyclesMonth, null, null, null, null)
  };

  public func setBucketPricingConfig(
    service: Context.BucketService,
    caller: Principal,
    marginPercent: ?Nat,
    nanoCyclesMonth: ?Nat,
    subnetMultiplierBps: ?Nat,
    firstPeriodUploadBps: ?Nat,
    monthlyUploadBps: ?Nat,
    tiers: ?[Nat],
  ) : Types.ApiResult<Types.BucketPricingInfo> {
    if (not Principal.isController(caller)) {
      return #err("Not authorized");
    };
    let nextMargin = switch (marginPercent) { case (?m) m; case (null) service.marginPercent };
    let nextNano = switch (nanoCyclesMonth) { case (?n) n; case (null) service.nanoCyclesMonth };
    let nextSubnet = switch (subnetMultiplierBps) { case (?s) s; case (null) service.subnetMultiplierBps };
    let nextFirstUpload = switch (firstPeriodUploadBps) { case (?f) f; case (null) service.firstPeriodUploadBps };
    let nextMonthlyUpload = switch (monthlyUploadBps) { case (?u) u; case (null) service.monthlyUploadBps };
    let nextTiers = switch (tiers) { case (?t) t; case (null) service.tiers };

    if (nextMargin > 1_000) {
      return #err("marginPercent must be between 0 and 1000");
    };
    if (nextNano < 10_000_000_000 or nextNano > 5_000_000_000_000) {
      return #err("nanoCyclesMonth must be between 0.01 XDR and 5.0 XDR");
    };
    if (nextSubnet < 10_000 or nextSubnet > 50_000) {
      return #err("subnetMultiplierBps must be between 10000 and 50000");
    };
    if (nextFirstUpload < 1_000 or nextFirstUpload > 100_000 or nextMonthlyUpload < 1_000 or nextMonthlyUpload > 100_000) {
      return #err("upload quota bps must be between 1000 and 100000");
    };
    if (nextTiers.size() == 0) {
      return #err("tiers cannot be empty");
    };
    if (not BillingService.isPricingSustainable(nextMargin, nextSubnet, nextFirstUpload, nextMonthlyUpload)) {
      return #err("Pricing violates sustainability guard: margin too low for configured upload allowance");
    };

    service.marginPercent := nextMargin;
    service.nanoCyclesMonth := nextNano;
    service.subnetMultiplierBps := nextSubnet;
    service.firstPeriodUploadBps := nextFirstUpload;
    service.monthlyUploadBps := nextMonthlyUpload;
    service.tiers := nextTiers;

    switch (service.onPricingUpdate) {
      case (?cb) cb(nextMargin, nextNano);
      case (null) ();
    };
    switch (service.onPricingConfigUpdate) {
      case (?cb) cb(nextMargin, nextNano, nextSubnet, nextFirstUpload, nextMonthlyUpload, nextTiers);
      case (null) ();
    };
    #ok(getBucketPricing(service))
  };

  public func getPrice(service: Context.BucketService, capacityGB: Nat) : Types.ApiResult<Nat> {
    switch (BillingService.capacityBytesFromGBWithTiers(capacityGB, service.tiers)) {
      case (null) { #err("Invalid capacity tier") };
      case (?bytes) {
        #ok(BillingService.calculatePriceWithConfig(
          bytes, service.cyclesPerIcp, service.marginPercent, service.nanoCyclesMonth, service.subnetMultiplierBps,
        ))
      };
    }
  };

  public func getYearlyPrice(service: Context.BucketService, capacityGB: Nat) : Types.ApiResult<Nat> {
    switch (BillingService.capacityBytesFromGBWithTiers(capacityGB, service.tiers)) {
      case (null) { #err("Invalid capacity tier") };
      case (?bytes) {
        #ok(BillingService.calculateYearlyPriceWithConfig(
          bytes, service.cyclesPerIcp, service.marginPercent, service.nanoCyclesMonth, service.subnetMultiplierBps,
        ))
      };
    }
  };

  public func createBucket(
    service: Context.BucketService,
    caller: Principal,
    name: Text,
    capacityGB: Nat,
    visibility: Types.BucketVisibility,
  ) : async Types.ApiResult<Types.BucketId> {
    await createBucketInternal(service, caller, name, capacityGB, visibility, #Monthly, null)
  };

  public func createBucketWithPeriod(
    service: Context.BucketService,
    caller: Principal,
    name: Text,
    capacityGB: Nat,
    visibility: Types.BucketVisibility,
    period: Types.BucketBillingPeriod,
  ) : async Types.ApiResult<Types.BucketId> {
    await createBucketInternal(service, caller, name, capacityGB, visibility, period, null)
  };

  public func createBucketWithCoupon(
    service: Context.BucketService,
    caller: Principal,
    name: Text,
    capacityGB: Nat,
    visibility: Types.BucketVisibility,
    period: Types.BucketBillingPeriod,
    couponCode: Text,
  ) : async Types.ApiResult<Types.BucketId> {
    await createBucketInternal(service, caller, name, capacityGB, visibility, period, ?couponCode)
  };

  private func createBucketInternal(
    service: Context.BucketService,
    caller: Principal,
    name: Text,
    capacityGB: Nat,
    visibility: Types.BucketVisibility,
    period: Types.BucketBillingPeriod,
    couponCode: ?Text,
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

    let capacityBytes = switch (BillingService.capacityBytesFromGBWithTiers(capacityGB, service.tiers)) {
      case (null) { return #err("Invalid capacity tier") };
      case (?bytes) bytes;
    };

    let user = switch (UserRepo.getByPrincipal(service.users, caller)) {
      case (null) { return #err("User not found") };
      case (?u) u;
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

    var appliedCoupon : ?Types.BucketCoupon = null;
    if (not isFreePerk) {
      let cyclesPerIcp = await refreshCyclesRate(service);
      let basePrice = BillingService.calculatePriceForPeriodWithConfig(
        capacityBytes,
        period,
        cyclesPerIcp,
        service.marginPercent,
        service.nanoCyclesMonth,
        service.subnetMultiplierBps,
      );
      let price = switch (couponCode) {
        case (null) basePrice;
        case (?rawCode) {
          switch (Coupons.resolveRedeemable(service, caller, rawCode, capacityBytes, ?period)) {
            case (#err(e)) { return #err(e) };
            case (#ok(c)) {
              appliedCoupon := ?c;
              Coupons.applyDiscount(basePrice, c.discountPct)
            };
          }
        };
      };

      if (price == 0) {
        switch (user.username) {
          case (null) { return #err("Claim a username first to redeem a 100% coupon") };
          case (?_) {};
        };
      } else {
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
    service.uploadUsage.add(bucketId, {
      var periodStart = now;
      var bytesUsed = 0;
      var isFirstPeriod = true;
    });
    switch (appliedCoupon) {
      case (?c) Coupons.recordRedemption(service, caller, c);
      case (null) ();
    };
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
        #ok(Stats.buildStatsWithConfig(
          service.store,
          bucket,
          service.cyclesPerIcp,
          service.marginPercent,
          service.nanoCyclesMonth,
          service.subnetMultiplierBps,
        ))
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
        let price = BillingService.calculatePriceForPeriodWithConfig(
          bucket.capacity,
          period,
          service.cyclesPerIcp,
          service.marginPercent,
          service.nanoCyclesMonth,
          service.subnetMultiplierBps,
        );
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
    await renewBucketInternal(service, caller, bucketId, #Monthly, null)
  };

  public func renewBucketWithPeriod(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
    period: Types.BucketBillingPeriod,
  ) : async Types.ApiResult<Types.BucketRenewResult> {
    await renewBucketInternal(service, caller, bucketId, period, null)
  };

  public func renewBucketWithCoupon(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
    period: Types.BucketBillingPeriod,
    couponCode: Text,
  ) : async Types.ApiResult<Types.BucketRenewResult> {
    await renewBucketInternal(service, caller, bucketId, period, ?couponCode)
  };

  private func renewBucketInternal(
    service: Context.BucketService,
    caller: Principal,
    bucketId: Types.BucketId,
    period: Types.BucketBillingPeriod,
    couponCode: ?Text,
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
    let basePrice = BillingService.calculatePriceForPeriodWithConfig(
      bucket.capacity,
      period,
      cyclesPerIcp,
      service.marginPercent,
      service.nanoCyclesMonth,
      service.subnetMultiplierBps,
    );
    var appliedCoupon : ?Types.BucketCoupon = null;
    let price = switch (couponCode) {
      case (null) basePrice;
      case (?rawCode) {
        switch (Coupons.resolveRedeemable(service, caller, rawCode, bucket.capacity, ?period)) {
          case (#err(e)) { return #err(e) };
          case (#ok(c)) {
            appliedCoupon := ?c;
            Coupons.applyDiscount(basePrice, c.discountPct)
          };
        }
      };
    };

    if (price == 0) {
      switch (UserRepo.getByPrincipal(service.users, caller)) {
        case (?u) {
          switch (u.username) {
            case (null) { return #err("Claim a username first to redeem a 100% coupon") };
            case (?_) {};
          };
        };
        case (null) { return #err("User not found") };
      };
    } else {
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
    };

    let now = Time.now();
    let newExpires = Stats.nextExpiresAtWithPeriod(now, bucket.expiresAt, period);
    bucket.expiresAt := newExpires;
    bucket.status := #ACTIVE;
    BucketRepo.save(service.store, service.names, bucket);
    service.uploadUsage.add(bucketId, {
      var periodStart = now;
      var bytesUsed = 0;
      var isFirstPeriod = true;
    });
    switch (appliedCoupon) {
      case (?c) Coupons.recordRedemption(service, caller, c);
      case (null) ();
    };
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
  ) : async Types.ApiResult<Types.BucketPublic> {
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
          case (?v) {
            if (bucket.visibility != v) {
              switch (service.remoteBlobActor) {
                case (null) {};
                case (?remote) {
                  let files = BucketRepo.getFilesByBucket(service.store, bucket.id);
                  if (files.size() > 0) {
                    let ids = Array.map<Types.StoredFile, Text>(files, func(f) { f.id });
                    await remote.setBlobsPrivate(ids, v == #Private);
                  };
                };
              };
              bucket.visibility := v;
            };
          };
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
        if (not Auth.isTombstoned(bucket, Time.now())) {
          let fileCount = BucketRepo.countFilesByBucket(service.store, bucket.id);
          if (fileCount > 0) {
            return #err("Bucket is not empty — delete all files first");
          };
        };
        await BucketRepo.purgeBucket(service.store, service.blobs, service.names, bucket.id);
        #ok()
      };
    }
  };
};
