export const IDB_CONFIG = {
  dbName: "icpay-cache",
  storeName: "kv",
  version: 1,
  maxEntries: 50,
  maxValueChars: 512_000,
  ttl: {
    bucketFilesMs: 10 * 60_000,
    transactionsMs: 10 * 60_000,
    channelsMs: 5 * 60_000,
    canisterPublicStateMs: 15 * 60_000,
  },
} as const
