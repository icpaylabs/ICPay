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
} as const
