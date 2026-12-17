"use client"

import { useCallback, useEffect, useState } from "react"
import useSWR, { type Key, type MutatorCallback, type MutatorOptions, type SWRConfiguration, type SWRResponse } from "swr"
import { useHydrated } from "@/hooks/cache/useHydrated"
import { idbDelete, idbRead, idbReadSync, idbWrite } from "@/lib/cache/idbCache"

export type IndexedPersistedSWROptions<T> = SWRConfiguration<T> & {
  cacheKey: string | null
  maxAgeMs: number
  authPending?: boolean
  shouldPersist?: (data: T) => boolean
}

type SnapshotState<T> = {
  key: string
  data: T | undefined
}

export function useIndexedPersistedSWR<T>(
  swrKey: Key,
  fetcher: (() => Promise<T>) | null,
  options: IndexedPersistedSWROptions<T>
): SWRResponse<T> & { resolved: T | undefined; isInitialLoading: boolean } {
  const { cacheKey, maxAgeMs, authPending = false, shouldPersist, onSuccess, ...swrOpts } = options
  const hydrated = useHydrated()
  const [snapshot, setSnapshot] = useState<SnapshotState<T> | null>(null)

  const syncCached =
    hydrated && cacheKey && swrOpts.fallbackData === undefined
      ? idbReadSync<T>(cacheKey, maxAgeMs)
      : undefined

  const swr = useSWR<T>(swrKey, fetcher, {
    ...swrOpts,
    fallbackData: swrOpts.fallbackData ?? syncCached,
    onSuccess: (data, key, config) => {
      if (cacheKey && data !== undefined && (!shouldPersist || shouldPersist(data))) {
        void idbWrite(cacheKey, data)
      }
      onSuccess?.(data, key, config)
    },
  })

  useEffect(() => {
    if (!hydrated || !cacheKey || swr.data !== undefined || syncCached !== undefined) return
    let cancelled = false
    void idbRead<T>(cacheKey, maxAgeMs).then((cached) => {
      if (cancelled || cached === undefined) return
      setSnapshot({ key: cacheKey, data: cached })
    })
    return () => {
      cancelled = true
    }
  }, [hydrated, cacheKey, maxAgeMs, swr.data, syncCached])

  const mutateWithCache = useCallback(
    async (
      data?: T | Promise<T | undefined> | MutatorCallback<T>,
      opts?: boolean | MutatorOptions<T>
    ) => {
      const next = await swr.mutate(data, opts)
      if (cacheKey) {
        if (next !== undefined && (!shouldPersist || shouldPersist(next))) {
          void idbWrite(cacheKey, next)
        } else if (data === undefined && next === undefined) {
          void idbDelete(cacheKey)
        }
      }
      return next
    },
    [swr, cacheKey, shouldPersist]
  )

  const cachedForKey = hydrated && cacheKey && snapshot?.key === cacheKey ? snapshot.data : undefined
  const resolved = swr.data ?? syncCached ?? cachedForKey
  const isInitialLoading = (swr.isLoading || authPending) && resolved === undefined

  return {
    ...swr,
    mutate: mutateWithCache as SWRResponse<T>["mutate"],
    resolved,
    isInitialLoading,
  }
}
