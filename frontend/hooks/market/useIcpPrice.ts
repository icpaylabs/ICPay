"use client"

import { ICP_PRICE_CACHE } from "@/constant/market/config"
import { usePersistedSWR } from "@/hooks/cache/usePersistedSWR"
import type { IcpPrice } from "@/lib/market/icpPrice"
import { fetchIcpPrice } from "@/services/market/icpPrice"

export function useIcpPrice(
  opts?: { refreshInterval?: number }
): { price: IcpPrice | null; loading: boolean; refresh: () => Promise<void> } {
  const { resolved, isInitialLoading, mutate } = usePersistedSWR<IcpPrice>(
    ICP_PRICE_CACHE.swrKey,
    () => fetchIcpPrice(),
    {
      cacheKey: ICP_PRICE_CACHE.cacheKey,
      maxAgeMs: ICP_PRICE_CACHE.maxAgeMs,
      dedupingInterval: ICP_PRICE_CACHE.dedupingIntervalMs,
      revalidateOnFocus: false,
      revalidateIfStale: false,
      revalidateOnReconnect: false,
      keepPreviousData: true,
      shouldRetryOnError: false,
      ...(opts?.refreshInterval ? { refreshInterval: opts.refreshInterval } : {}),
    }
  )

  const refresh = async () => {
    await mutate()
  }

  return { price: resolved ?? null, loading: isInitialLoading, refresh }
}
