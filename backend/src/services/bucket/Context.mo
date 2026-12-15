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
  };

  public func setProPerks(service: BucketService, pro: ProPerkService.ProPerkService) {
    service.proPerks := ?pro;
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
    }
  };
};
