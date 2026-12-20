import Debug "mo:core/Debug";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Map "mo:core/Map";
import Text "mo:core/Text";
import UserStorage "../../src/storage/UserStorage";
import TxStorage "../../src/storage/TransactionStorage";
import RateLimitStorage "../../src/storage/RateLimitStorage";
import LedgerStorage "../../src/storage/LedgerStorage";
import BucketStorage "../../src/storage/BucketStorage";
import BucketService "../../src/services/BucketService";
import Coupons "../../src/services/bucket/Coupons";
import TransferService "../../src/services/TransferService";
import LedgerService "../../src/services/LedgerService";
import BillingService "../../src/services/BillingService";
import Types "../../src/types";
import BlobHarness "./BlobHarness";

let users = UserStorage.createUserMap();
let usernames = UserStorage.createUsernameMap();
let usersById = UserStorage.createUserIdMap();
let txs = TxStorage.createTxList();
let txsByUser = TxStorage.createTxByUser();
let ledgerRegistry = LedgerStorage.createLedgerRegistry();
let ledger = LedgerService.create(Principal.fromText("aaaaa-aa"), ledgerRegistry);
let store = BucketStorage.empty();
let names = Map.empty<Text, Text>();
let coupons = Map.empty<Text, Types.BucketCoupon>();
let couponClaims = Map.empty<Text, Bool>();
let couponPeriods = Map.empty<Text, Types.BucketCouponPeriod>();

let userA = Principal.fromText("2vxsx-fae");
let userB = Principal.fromText("aaaaa-aa");
let now = Time.now();
let hourNs : Int = 3_600_000_000_000;

var uidCounter = 0;
func nextUid() : Text {
  uidCounter += 1;
  now.toText() # "-" # Int.toText(uidCounter);
};

let depositSubaccounts = UserStorage.createDepositSubaccountIndex();
let depositAccountIds = UserStorage.createDepositAccountIdIndex();

let transfers = TransferService.create(
  users, usernames, txs, txsByUser,
  ledger, nextUid,
  RateLimitStorage.createRateLimitMap(),
  depositSubaccounts, depositAccountIds,
);

let buckets = BucketService.create(
  users, store, names, BlobHarness.local(), null, transfers, nextUid,
  RateLimitStorage.createRateLimitMap(),
  RateLimitStorage.createRateLimitMap(),
  RateLimitStorage.createRateLimitMap(),
  RateLimitStorage.createRateLimitMap(),
  RateLimitStorage.createRateLimitMap(),
  BucketService.createUploadSessionStore(),
);
BucketService.setCouponStore(buckets, coupons, couponClaims, couponPeriods);

// 1. Nano (20 MB) & GB XDR-pegged dynamic pricing (0.15 XDR Nano, 60% markup GB, 0.01 ICP rounding)
assert BillingService.capacityBytesFromGB(0) == ?20_000_000;
assert BillingService.calculatePrice(20_000_000) == 15_000_000;
assert BillingService.calculateYearlyPrice(20_000_000) == 150_000_000;
assert BillingService.calculatePriceWithRate(20_000_000, 3_000_000_000_000) == 5_000_000;
assert BillingService.calculatePriceWithRate(20_000_000, 15_000_000_000_000) == 1_000_000;
assert BillingService.calculatePriceWithRate(1_000_000_000, 1_000_000_000_000) == 460_000_000;
assert BillingService.calculatePriceWithRate(1_000_000_000, 3_000_000_000_000) == 154_000_000;
assert BillingService.calculatePriceWithRate(1_000_000_000, 15_000_000_000_000) == 31_000_000;
switch (BucketService.getPrice(buckets, 0)) {
  case (#ok(p)) assert p == 15_000_000;
  case (#err(_)) assert false;
};
switch (BucketService.getYearlyPrice(buckets, 0)) {
  case (#ok(p)) assert p == 150_000_000;
  case (#err(_)) assert false;
};
Debug.print("PASS: Pure XDR/Cycles dynamic pricing across 1T, 3T, and 15T CMC rates");

// 2. Code normalization & discount math
assert Coupons.normalizeCode("  nano100  ") == ?"NANO100";
assert Coupons.normalizeCode("ab") == null;
assert Coupons.normalizeCode("BAD CODE!") == null;
assert Coupons.applyDiscount(10_000_000, 100) == 0;
assert Coupons.applyDiscount(100_000_000, 30) == 70_000_000;
assert Coupons.applyDiscount(50_000_000, 0) == 50_000_000;
Debug.print("PASS: Coupon code normalization and discount math");

// 3. Status transitions: #SCHEDULED, #UNUSED, #USED, #EXPIRED
let nanoCoupon : Types.BucketCoupon = {
  code = "NANO100";
  var discountPct = 100;
  var maxCapacityBytes = ?20_000_000;
  var maxUses = 1;
  var usedCount = 0;
  var startsAt = now - hourNs;
  var expiresAt = now + hourNs;
  createdAt = now - hourNs;
  var active = true;
};
Map.add(coupons, Text.compare, "NANO100", nanoCoupon);
assert Coupons.computeStatus(nanoCoupon, now) == #UNUSED;

let scheduledCoupon : Types.BucketCoupon = {
  code = "FUTURE30";
  var discountPct = 30;
  var maxCapacityBytes = null;
  var maxUses = 10;
  var usedCount = 0;
  var startsAt = now + hourNs;
  var expiresAt = now + hourNs * 2;
  createdAt = now;
  var active = true;
};
Map.add(coupons, Text.compare, "FUTURE30", scheduledCoupon);
assert Coupons.computeStatus(scheduledCoupon, now) == #SCHEDULED;

let expiredCoupon : Types.BucketCoupon = {
  code = "OLD20";
  var discountPct = 20;
  var maxCapacityBytes = null;
  var maxUses = 10;
  var usedCount = 0;
  var startsAt = now - hourNs * 2;
  var expiresAt = now - hourNs;
  createdAt = now - hourNs * 2;
  var active = true;
};
Map.add(coupons, Text.compare, "OLD20", expiredCoupon);
assert Coupons.computeStatus(expiredCoupon, now) == #EXPIRED;
Debug.print("PASS: Coupon statuses (#UNUSED, #SCHEDULED, #EXPIRED)");

// 4. Validation guards: tier restriction, schedule, expiry, single redemption
switch (Coupons.validateCoupon(buckets, userA, "nano100", 0)) {
  case (#ok(pub)) {
    assert pub.code == "NANO100";
    assert pub.discountPct == 100;
    assert pub.status == #UNUSED;
    assert pub.allowedPeriod == #Monthly;
  };
  case (#err(_)) assert false;
};

// Period guard: >80% coupon defaults to #Monthly and rejects #Yearly
switch (Coupons.resolveRedeemable(buckets, userA, "NANO100", 20_000_000, ?#Yearly)) {
  case (#err(e)) assert e == "This coupon is valid for Monthly (30-day) plans only";
  case (#ok(_)) assert false;
};
switch (Coupons.resolveRedeemable(buckets, userA, "NANO100", 20_000_000, ?#Monthly)) {
  case (#ok(_)) {};
  case (#err(_)) assert false;
};

// <=80% coupon defaults to #Any and works on both Monthly and Yearly
let promo25 : Types.BucketCoupon = {
  code = "PROMO25";
  var discountPct = 25;
  var maxCapacityBytes = null;
  var maxUses = 10;
  var usedCount = 0;
  var startsAt = now - hourNs;
  var expiresAt = now + hourNs;
  createdAt = now - hourNs;
  var active = true;
};
Map.add(coupons, Text.compare, "PROMO25", promo25);
switch (Coupons.resolveRedeemable(buckets, userA, "PROMO25", 1_000_000_000, ?#Monthly)) {
  case (#ok(_)) {};
  case (#err(_)) assert false;
};
switch (Coupons.resolveRedeemable(buckets, userA, "PROMO25", 1_000_000_000, ?#Yearly)) {
  case (#ok(_)) {};
  case (#err(_)) assert false;
};

// Explicit #Yearly-only coupon rejects #Monthly and allows #Yearly
Map.add(couponPeriods, Text.compare, "PROMO25", #Yearly);
switch (Coupons.resolveRedeemable(buckets, userA, "PROMO25", 1_000_000_000, ?#Monthly)) {
  case (#err(e)) assert e == "This coupon is valid for Annual (365-day) plans only";
  case (#ok(_)) assert false;
};
switch (Coupons.resolveRedeemable(buckets, userA, "PROMO25", 1_000_000_000, ?#Yearly)) {
  case (#ok(_)) {};
  case (#err(_)) assert false;
};

switch (Coupons.validateCoupon(buckets, userA, "NANO100", 1)) {
  case (#err(_)) {};
  case (#ok(_)) assert false;
};

switch (Coupons.validateCoupon(buckets, userA, "FUTURE30", 1)) {
  case (#err(_)) {};
  case (#ok(_)) assert false;
};

switch (Coupons.validateCoupon(buckets, userA, "OLD20", 1)) {
  case (#err(_)) {};
  case (#ok(_)) assert false;
};
Debug.print("PASS: Coupon tier, schedule, and expiry validation");

// 5. Redemption increments usedCount, blocks replay, and flips status to #USED
Coupons.recordRedemption(buckets, userA, nanoCoupon);
assert nanoCoupon.usedCount == 1;
assert Coupons.computeStatus(nanoCoupon, now) == #USED;

switch (Coupons.validateCoupon(buckets, userA, "NANO100", 0)) {
  case (#err(_)) {};
  case (#ok(_)) assert false;
};
switch (Coupons.validateCoupon(buckets, userB, "NANO100", 0)) {
  case (#err(_)) {};
  case (#ok(_)) assert false;
};
Debug.print("PASS: Redemption enforces maxUses and transitions to #USED");

// 6. Non-controller blocked from admin coupon mutations
switch (Coupons.createCoupon(buckets, userA, {
  code = "HACK99";
  discountPct = 50;
  maxCapacityBytes = null;
  maxUses = 10;
  startsAt = null;
  expiresAt = now + hourNs;
  allowedPeriod = null;
})) {
  case (#err(e)) assert e == "Not authorized";
  case (#ok(_)) assert false;
};
switch (Coupons.listCoupons(buckets, userA)) {
  case (#err(e)) assert e == "Not authorized";
  case (#ok(_)) assert false;
};
Debug.print("PASS: Non-controller rejected on admin coupon endpoints");

Debug.print("ALL BUCKET COUPON TESTS PASSED");
