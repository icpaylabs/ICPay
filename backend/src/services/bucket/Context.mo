import Map "mo:core/Map";
import BlobStore "../../blob/BlobStore";
import RemoteBlobStore "../../blob/RemoteBlobStore";
import Types "../../types";
import TransferService "../TransferService";
import ProPerkService "../ProPerkService";
import UserStorage "../../storage/UserStorage";
import BucketStorage "../../storage/BucketStorage";
import RateLimitStorage "../../storage/RateLimitStorage";

module {
  public type UploadSessionStore = {
    var map: Map.Map<Text, Types.FileUploadSession>;
    var directMap: Map.Map<Text, Types.DirectUploadSession>;
  };

  public func createUploadSessionStore() : UploadSessionStore {
    {
      var map = Map.empty<Text, Types.FileUploadSession>();
      var directMap = Map.empty<Text, Types.DirectUploadSession>();
    }
  };

  public type BucketService = {
    users: UserStorage.UserMap;
    store: BucketStorage.BucketStore;
    names: BucketStorage.NameIndex;
    blobs: BlobStore.Service;
    remoteBlobActor: ?RemoteBlobStore.Actor;
    transfers: TransferService.TransferService;
    nextId: () -> Text;
    createLimits: RateLimitStorage.RateLimitMap;
    uploadLimits: RateLimitStorage.RateLimitMap;
    renewLimits: RateLimitStorage.RateLimitMap;
    manageLimits: RateLimitStorage.RateLimitMap;
    apiKeyLimits: RateLimitStorage.RateLimitMap;
    uploadSessions: UploadSessionStore;
    var proPerks: ?ProPerkService.ProPerkService;
    var cyclesPerIcp: Nat;
    var cyclesRateUpdatedAt: Int;
    var onCyclesRateUpdate: ?(Nat -> ());
    var marginPercent: Nat;
    var nanoCyclesMonth: Nat;
    var subnetMultiplierBps: Nat;
    var firstPeriodUploadBps: Nat;
    var monthlyUploadBps: Nat;
    var tiers: [Nat];
    var onPricingUpdate: ?((Nat, Nat) -> ());
    var onPricingConfigUpdate: ?((Nat, Nat, Nat, Nat, Nat, [Nat]) -> ());
    var uploadUsage: Map.Map<Types.BucketId, Types.BucketUploadUsage>;
    var coupons: Map.Map<Text, Types.BucketCoupon>;
    var couponClaims: Map.Map<Text, Bool>;
    var couponPeriods: Map.Map<Text, Types.BucketCouponPeriod>;
  };

  public func setProPerks(service: BucketService, pro: ProPerkService.ProPerkService) {
    service.proPerks := ?pro;
  };

  public func setPricingPersistence(
    service: BucketService,
    marginPercent: Nat,
    nanoCyclesMonth: Nat,
    onUpdate: (Nat, Nat) -> (),
  ) {
    service.marginPercent := marginPercent;
    if (nanoCyclesMonth > 0) {
      service.nanoCyclesMonth := nanoCyclesMonth;
    };
    service.onPricingUpdate := ?onUpdate;
  };

  public func setPricingConfigPersistence(
    service: BucketService,
    subnetBps: Nat,
    firstUploadBps: Nat,
    monthlyUploadBps: Nat,
    tiers: [Nat],
    onUpdate: (Nat, Nat, Nat, Nat, Nat, [Nat]) -> (),
  ) {
    if (subnetBps >= 10_000) { service.subnetMultiplierBps := subnetBps };
    if (firstUploadBps > 0) { service.firstPeriodUploadBps := firstUploadBps };
    if (monthlyUploadBps > 0) { service.monthlyUploadBps := monthlyUploadBps };
    if (tiers.size() > 0) { service.tiers := tiers };
    service.onPricingConfigUpdate := ?onUpdate;
  };

  public func setUploadUsageStore(
    service: BucketService,
    uploadUsage: Map.Map<Types.BucketId, Types.BucketUploadUsage>,
  ) {
    service.uploadUsage := uploadUsage;
  };

  public func setCouponStore(
    service: BucketService,
    coupons: Map.Map<Text, Types.BucketCoupon>,
    couponClaims: Map.Map<Text, Bool>,
    couponPeriods: Map.Map<Text, Types.BucketCouponPeriod>,
  ) {
    service.coupons := coupons;
    service.couponClaims := couponClaims;
    service.couponPeriods := couponPeriods;
  };

  public func setCyclesRatePersistence(
    service: BucketService,
    initialRate: Nat,
    onUpdate: Nat -> (),
  ) {
    if (initialRate > 0) {
      service.cyclesPerIcp := initialRate;
    };
    service.onCyclesRateUpdate := ?onUpdate;
  };

  public func create(
    users: UserStorage.UserMap,
    store: BucketStorage.BucketStore,
    names: BucketStorage.NameIndex,
    blobs: BlobStore.Service,
    remoteBlobActor: ?RemoteBlobStore.Actor,
    transfers: TransferService.TransferService,
    nextId: () -> Text,
    createLimits: RateLimitStorage.RateLimitMap,
    uploadLimits: RateLimitStorage.RateLimitMap,
    renewLimits: RateLimitStorage.RateLimitMap,
    manageLimits: RateLimitStorage.RateLimitMap,
    apiKeyLimits: RateLimitStorage.RateLimitMap,
    uploadSessions: UploadSessionStore,
  ) : BucketService {
    {
      users;
      store;
      names;
      blobs;
      remoteBlobActor;
      transfers;
      nextId;
      createLimits;
      uploadLimits;
      renewLimits;
      manageLimits;
      apiKeyLimits;
      uploadSessions;
      var proPerks = null;
      var cyclesPerIcp = 1_000_000_000_000;
      var cyclesRateUpdatedAt = 0;
      var onCyclesRateUpdate = null;
      var marginPercent = 500;
      var nanoCyclesMonth = 150_000_000_000;
      var subnetMultiplierBps = 10_000;
      var firstPeriodUploadBps = 15_000;
      var monthlyUploadBps = 5_000;
      var tiers = [0, 1, 5, 10, 25, 50, 100, 250, 500];
      var onPricingUpdate = null;
      var onPricingConfigUpdate = null;
      var uploadUsage = Map.empty<Types.BucketId, Types.BucketUploadUsage>();
      var coupons = Map.empty<Text, Types.BucketCoupon>();
      var couponClaims = Map.empty<Text, Bool>();
      var couponPeriods = Map.empty<Text, Types.BucketCouponPeriod>();
    }
  };
};
