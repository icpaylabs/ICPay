import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Map "mo:core/Map";
import List "mo:core/List";
import Types "../../types";
import BillingService "../BillingService";
import Context "Context";

module {
  private let MAX_PAID_DISCOUNT_PCT : Nat = 80;

  public func normalizeCode(raw: Text) : ?Text {
    let trimmed = Text.trim(raw, #char ' ');
    let upper = Text.toUpper(trimmed);
    let len = upper.size();
    if (len < 3 or len > 32) return null;
    for (c in upper.chars()) {
      let ok = (c >= 'A' and c <= 'Z')
        or (c >= '0' and c <= '9')
        or c == '-'
        or c == '_';
      if (not ok) return null;
    };
    ?upper
  };

  public func computeStatus(coupon: Types.BucketCoupon, now: Int) : Types.BucketCouponStatus {
    if (not coupon.active or now >= coupon.expiresAt) {
      #EXPIRED
    } else if (coupon.usedCount >= coupon.maxUses) {
      #USED
    } else if (now < coupon.startsAt) {
      #SCHEDULED
    } else {
      #UNUSED
    }
  };

  public func effectivePeriod(
    service: Context.BucketService,
    coupon: Types.BucketCoupon,
  ) : Types.BucketCouponPeriod {
    switch (Map.get(service.couponPeriods, Text.compare, coupon.code)) {
      case (?p) p;
      case (null) if (coupon.discountPct > MAX_PAID_DISCOUNT_PCT) #Monthly else #Any;
    }
  };

  public func toPublic(
    service: Context.BucketService,
    coupon: Types.BucketCoupon,
    now: Int,
  ) : Types.BucketCouponPublic {
    {
      code = coupon.code;
      discountPct = coupon.discountPct;
      maxCapacityBytes = coupon.maxCapacityBytes;
      maxUses = coupon.maxUses;
      usedCount = coupon.usedCount;
      startsAt = coupon.startsAt;
      expiresAt = coupon.expiresAt;
      active = coupon.active;
      status = computeStatus(coupon, now);
      allowedPeriod = effectivePeriod(service, coupon);
    }
  };

  func claimKey(caller: Principal, code: Text) : Text {
    Principal.toText(caller) # ":" # code
  };

  func validateBounds(
    discountPct: Nat,
    maxCapacityBytes: ?Nat,
    maxUses: Nat,
    startsAt: Int,
    expiresAt: Int,
  ) : ?Text {
    if (discountPct == 0 or discountPct > 100) {
      return ?"Discount must be between 1 and 100%";
    };
    if (discountPct > MAX_PAID_DISCOUNT_PCT) {
      switch (maxCapacityBytes) {
        case (?cap) {
          if (cap == 0 or cap > BillingService.NANO_CAPACITY_BYTES) {
            return ?"Discounts over 80% are only allowed for Nano (20 MB) coupons";
          };
        };
        case (null) {
          return ?"Discounts over 80% require a Nano (20 MB) capacity limit";
        };
      };
    };
    if (maxUses == 0) {
      return ?"maxUses must be at least 1";
    };
    if (expiresAt <= startsAt) {
      return ?"Expiry date must be after start date";
    };
    null
  };

  public func applyDiscount(priceE8s: Nat, discountPct: Nat) : Nat {
    if (discountPct >= 100) return 0;
    if (discountPct == 0) return priceE8s;
    let remaining = Nat.sub(100, discountPct);
    (priceE8s * remaining) / 100
  };

  public func createCoupon(
    service: Context.BucketService,
    caller: Principal,
    input: Types.BucketCouponCreateInput,
  ) : Types.ApiResult<Types.BucketCouponPublic> {
    if (not Principal.isController(caller)) {
      return #err("Not authorized");
    };
    let code = switch (normalizeCode(input.code)) {
      case (null) { return #err("Invalid coupon code — use 3-32 letters, digits, hyphens, or underscores") };
      case (?c) c;
    };
    switch (Map.get(service.coupons, Text.compare, code)) {
      case (?_) { return #err("Coupon code already exists") };
      case (null) {};
    };
    let now = Time.now();
    let startsAt = switch (input.startsAt) {
      case (?s) s;
      case (null) now;
    };
    if (input.expiresAt <= now) {
      return #err("Expiry date must be in the future");
    };
    switch (validateBounds(input.discountPct, input.maxCapacityBytes, input.maxUses, startsAt, input.expiresAt)) {
      case (?err) { return #err(err) };
      case (null) {};
    };
    let coupon : Types.BucketCoupon = {
      code;
      var discountPct = input.discountPct;
      var maxCapacityBytes = input.maxCapacityBytes;
      var maxUses = input.maxUses;
      var usedCount = 0;
      var startsAt = startsAt;
      var expiresAt = input.expiresAt;
      createdAt = now;
      var active = true;
    };
    Map.add(service.coupons, Text.compare, code, coupon);
    let period : Types.BucketCouponPeriod = switch (input.allowedPeriod) {
      case (?p) p;
      case (null) if (input.discountPct > MAX_PAID_DISCOUNT_PCT) #Monthly else #Any;
    };
    Map.add(service.couponPeriods, Text.compare, code, period);
    #ok(toPublic(service, coupon, now))
  };

  public func updateCoupon(
    service: Context.BucketService,
    caller: Principal,
    rawCode: Text,
    patch: Types.BucketCouponUpdateInput,
  ) : Types.ApiResult<Types.BucketCouponPublic> {
    if (not Principal.isController(caller)) {
      return #err("Not authorized");
    };
    let code = switch (normalizeCode(rawCode)) {
      case (null) { return #err("Invalid coupon code") };
      case (?c) c;
    };
    let coupon = switch (Map.get(service.coupons, Text.compare, code)) {
      case (null) { return #err("Coupon not found") };
      case (?c) c;
    };
    let nextDiscount = switch (patch.discountPct) { case (?d) d; case (null) coupon.discountPct };
    let nextCap = switch (patch.maxCapacityBytes) { case (?cap) cap; case (null) coupon.maxCapacityBytes };
    let nextMaxUses = switch (patch.maxUses) { case (?m) m; case (null) coupon.maxUses };
    let nextStarts = switch (patch.startsAt) { case (?s) s; case (null) coupon.startsAt };
    let nextExpires = switch (patch.expiresAt) { case (?e) e; case (null) coupon.expiresAt };
    let nextActive = switch (patch.active) { case (?a) a; case (null) coupon.active };

    if (nextMaxUses < coupon.usedCount) {
      return #err("maxUses cannot be less than usedCount");
    };
    switch (validateBounds(nextDiscount, nextCap, nextMaxUses, nextStarts, nextExpires)) {
      case (?err) { return #err(err) };
      case (null) {};
    };

    coupon.discountPct := nextDiscount;
    coupon.maxCapacityBytes := nextCap;
    coupon.maxUses := nextMaxUses;
    coupon.startsAt := nextStarts;
    coupon.expiresAt := nextExpires;
    coupon.active := nextActive;
    switch (patch.allowedPeriod) {
      case (?p) { Map.add(service.couponPeriods, Text.compare, code, p) };
      case (null) {};
    };
    #ok(toPublic(service, coupon, Time.now()))
  };

  public func disableCoupon(
    service: Context.BucketService,
    caller: Principal,
    rawCode: Text,
  ) : Types.ApiResult<Types.BucketCouponPublic> {
    updateCoupon(service, caller, rawCode, {
      discountPct = null;
      maxCapacityBytes = null;
      maxUses = null;
      startsAt = null;
      expiresAt = null;
      active = ?false;
      allowedPeriod = null;
    })
  };

  public func listCoupons(
    service: Context.BucketService,
    caller: Principal,
  ) : Types.ApiResult<[Types.BucketCouponPublic]> {
    if (not Principal.isController(caller)) {
      return #err("Not authorized");
    };
    let now = Time.now();
    let out = List.empty<Types.BucketCouponPublic>();
    for ((_, coupon) in service.coupons.entries()) {
      List.add(out, toPublic(service, coupon, now));
    };
    #ok(List.toArray(out))
  };

  public func resolveRedeemable(
    service: Context.BucketService,
    caller: Principal,
    rawCode: Text,
    capacityBytes: Nat,
    period: ?Types.BucketBillingPeriod,
  ) : Types.ApiResult<Types.BucketCoupon> {
    let code = switch (normalizeCode(rawCode)) {
      case (null) { return #err("Invalid coupon code") };
      case (?c) c;
    };
    let coupon = switch (Map.get(service.coupons, Text.compare, code)) {
      case (null) { return #err("Coupon not found") };
      case (?c) c;
    };
    let now = Time.now();
    switch (computeStatus(coupon, now)) {
      case (#EXPIRED) { return #err("Coupon has expired") };
      case (#USED) { return #err("Coupon usage limit reached") };
      case (#SCHEDULED) { return #err("Coupon is not active yet") };
      case (#UNUSED) {};
    };
    switch (coupon.maxCapacityBytes) {
      case (?cap) {
        if (capacityBytes > cap) {
          return #err("Coupon is only valid for Nano (20 MB) plan");
        };
      };
      case (null) {};
    };
    switch (period) {
      case (?requested) {
        switch (effectivePeriod(service, coupon), requested) {
          case (#Monthly, #Yearly) {
            return #err("This coupon is valid for Monthly (30-day) plans only");
          };
          case (#Yearly, #Monthly) {
            return #err("This coupon is valid for Annual (365-day) plans only");
          };
          case _ {};
        };
      };
      case (null) {};
    };
    let key = claimKey(caller, code);
    switch (Map.get(service.couponClaims, Text.compare, key)) {
      case (?_) { return #err("You have already used this coupon") };
      case (null) {};
    };
    #ok(coupon)
  };

  public func validateCoupon(
    service: Context.BucketService,
    caller: Principal,
    rawCode: Text,
    capacityGB: Nat,
  ) : Types.ApiResult<Types.BucketCouponPublic> {
    let capacityBytes = switch (BillingService.capacityBytesFromGB(capacityGB)) {
      case (null) { return #err("Invalid capacity — choose Nano (20 MB) or 1, 5, 10, 25, 50, 100, 250, or 500 GB") };
      case (?b) b;
    };
    switch (resolveRedeemable(service, caller, rawCode, capacityBytes, null)) {
      case (#err(e)) { #err(e) };
      case (#ok(c)) { #ok(toPublic(service, c, Time.now())) };
    }
  };

  public func recordRedemption(
    service: Context.BucketService,
    caller: Principal,
    coupon: Types.BucketCoupon,
  ) {
    coupon.usedCount += 1;
    Map.add(service.couponClaims, Text.compare, claimKey(caller, coupon.code), true);
  };
};
