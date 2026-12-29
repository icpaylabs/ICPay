import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Config "../../config/Config";
import RateLimitService "../RateLimitService";
import Context "Context";

module {
  public func allowManage(service: Context.BucketService, caller: Principal) : ?Text {
    RateLimitService.check(service.manageLimits, caller, Config.RATE_BUCKET_MANAGE, Time.now());
  };

  public func allowUploadChunk(service: Context.BucketService, caller: Principal) : ?Text {
    RateLimitService.check(service.uploadLimits, caller, Config.RATE_BUCKET_UPLOAD, Time.now());
  };

  public func allowMutate(service: Context.BucketService, principal: Principal) : ?Text {
    RateLimitService.check(service.uploadLimits, principal, Config.RATE_BUCKET_MUTATE, Time.now());
  };
};
