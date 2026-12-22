export const SWR_CONFIG = {
  defaults: {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    errorRetryCount: 3,
    dedupingInterval: 2_000,
  },
  query: {
    revalidateOnFocus: false,
    revalidateIfStale: true,
    revalidateOnMount: true,
    errorRetryCount: 3,
  },
  publicState: {
    revalidateOnFocus: false,
    dedupingInterval: 120_000,
  },
  dedupe: {
    realtimeMs: 2_000,
    fastMs: 3_000,
    shortMs: 4_000,
    briefMs: 5_000,
    mediumMs: 10_000,
    standardMs: 15_000,
    halfMinuteMs: 30_000,
    minuteMs: 60_000,
    twoMinuteMs: 120_000,
    fiveMinuteMs: 300_000,
  },
  refresh: {
    pendingPollMs: 5_000,
    minuteMs: 60_000,
    fiveMinuteMs: 300_000,
  },
} as const
