export const IDB_CONFIG = {
  dbName: "icpay-cache",
  storeName: "kv",
  version: 1,
  maxEntries: 50,
  maxValueChars: 512_000,
  ttl: {
    shortMs: 2 * 60_000,
    mediumMs: 3 * 60_000,
    defaultMs: 5 * 60_000,
    longMs: 10 * 60_000,
    bucketFilesMs: 10 * 60_000,
    transactionsMs: 10 * 60_000,
    channelsMs: 5 * 60_000,
    canisterPublicStateMs: 15 * 60_000,
  },
} as const
