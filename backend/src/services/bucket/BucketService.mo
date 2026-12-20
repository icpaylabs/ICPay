import Context "Context";
import Stats "Stats";
import Lifecycle "Lifecycle";
import Upload "Upload";
import Serve "Serve";
import Files "Files";
import Keys "Keys";
import Coupons "Coupons";

module {
  public type UploadSessionStore = Context.UploadSessionStore;
  public type BucketService = Context.BucketService;

  public let createUploadSessionStore = Context.createUploadSessionStore;
  public let create = Context.create;
  public let setProPerks = Context.setProPerks;
  public let setPricingPersistence = Context.setPricingPersistence;
  public let setPricingConfigPersistence = Context.setPricingConfigPersistence;
  public let setUploadUsageStore = Context.setUploadUsageStore;
  public let setCouponStore = Context.setCouponStore;
  public let setCyclesRatePersistence = Context.setCyclesRatePersistence;
  public let refreshCyclesRate = Lifecycle.refreshCyclesRate;

  public let getCycleStatus = Stats.getCycleStatus;
  public let getCloudStats = Stats.getCloudStats;

  public let resolveBucketId = Lifecycle.resolveBucketId;
  public let getPrice = Lifecycle.getPrice;
  public let getYearlyPrice = Lifecycle.getYearlyPrice;
  public let getBucketPricing = Lifecycle.getBucketPricing;
  public let setBucketPricing = Lifecycle.setBucketPricing;
  public let setBucketPricingConfig = Lifecycle.setBucketPricingConfig;
  public let createBucket = Lifecycle.createBucket;
  public let createBucketWithPeriod = Lifecycle.createBucketWithPeriod;
  public let createBucketWithCoupon = Lifecycle.createBucketWithCoupon;
  public let getBucket = Lifecycle.getBucket;
  public let getBucketStats = Lifecycle.getBucketStats;
  public let getRenewQuote = Lifecycle.getRenewQuote;
  public let getRenewQuoteWithPeriod = Lifecycle.getRenewQuoteWithPeriod;
  public let listBuckets = Lifecycle.listBuckets;
  public let renewBucket = Lifecycle.renewBucket;
  public let renewBucketWithPeriod = Lifecycle.renewBucketWithPeriod;
  public let renewBucketWithCoupon = Lifecycle.renewBucketWithCoupon;
  public let updateBucket = Lifecycle.updateBucket;
  public let deleteBucket = Lifecycle.deleteBucket;

  public let uploadFile = Upload.uploadFile;
  public let beginFileUpload = Upload.beginFileUpload;
  public let uploadFileChunkLegacy = Upload.uploadFileChunkLegacy;
  public let uploadFileChunkIndexed = Upload.uploadFileChunkIndexed;
  public let uploadFileChunkIndexedWithKey = Upload.uploadFileChunkIndexedWithKey;
  public let uploadFileChunk = Upload.uploadFileChunk;
  public let completeFileUpload = Upload.completeFileUpload;
  public let getUpload = Upload.getUpload;
  public let cancelUpload = Upload.cancelUpload;
  public let beginDirectUpload = Upload.beginDirectUpload;
  public let completeDirectUpload = Upload.completeDirectUpload;
  public let cancelDirectUpload = Upload.cancelDirectUpload;
  public let getBucketUploadQuota = Upload.getBucketUploadQuota;

  public let downloadFile = Serve.downloadFile;
  public let servePublicFile = Serve.servePublicFile;
  public let servePublicFileChunk = Serve.servePublicFileChunk;
  public let servePublicFileChunkFromStored = Serve.servePublicFileChunkFromStored;
  public let getPublicFileUrl = Serve.getPublicFileUrl;
  public let deleteFile = Serve.deleteFile;
  public let listFiles = Serve.listFiles;
  public let isStoredEncrypted = Serve.isStoredEncrypted;

  public let getFile = Files.getFile;
  public let fileExists = Files.fileExists;
  public let updateFile = Files.updateFile;
  public let moveFile = Files.moveFile;
  public let copyFile = Files.copyFile;
  public let listFolder = Files.listFolder;
  public let searchFiles = Files.searchFiles;
  public let createFolder = Files.createFolder;
  public let deleteFolder = Files.deleteFolder;
  public let setFileTags = Files.setFileTags;
  public let addFileTags = Files.addFileTags;
  public let removeFileTags = Files.removeFileTags;
  public let getFileMetadata = Files.getFileMetadata;
  public let setFileMetadata = Files.setFileMetadata;
  public let bulkDeleteFiles = Files.bulkDeleteFiles;
  public let bulkMoveFiles = Files.bulkMoveFiles;
  public let bulkCopyFiles = Files.bulkCopyFiles;

  public let createApiKey = Keys.createApiKey;
  public let getApiKey = Keys.getApiKey;
  public let updateApiKey = Keys.updateApiKey;
  public let regenerateApiKey = Keys.regenerateApiKey;

  public let createCoupon = Coupons.createCoupon;
  public let updateCoupon = Coupons.updateCoupon;
  public let disableCoupon = Coupons.disableCoupon;
  public let listCoupons = Coupons.listCoupons;
  public let validateCoupon = Coupons.validateCoupon;
};
