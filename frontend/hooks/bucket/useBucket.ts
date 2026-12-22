"use client"

import { useCallback } from "react"
import useSWR, { preload } from "swr"
import useSWRImmutable from "swr/immutable"
import { useSWRConfig } from "swr"
import type { Identity } from "@icp-sdk/core/agent"
import { IDB_CONFIG } from "@/constant/idb/config"
import { SWR_CONFIG } from "@/constant/swr/config"
import { useAuth } from "@/components/auth/auth-provider"
import { usePersistedSWR } from "@/hooks/cache/usePersistedSWR"
import { useIndexedPersistedSWR } from "@/hooks/cache/useIndexedPersistedSWR"
import { useEffectivePrincipal } from "@/lib/auth/lastPrincipal"
import { FILES_PAGE_SIZE } from "@/lib/bucket/bucket"
import {
  bucketAllFilesKey,
  bucketCycleKey,
  bucketFilesKey,
  bucketListKey,
  bucketPriceKey,
  bucketPricingTableKey,
  bucketRenewQuoteKey,
  bucketSearchKey,
  bucketStatsKey,
  isBucketCacheKey,
} from "@/lib/bucket/cacheKeys"
import { CAPACITY_TIERS_GB } from "@/lib/bucket/bucket"
import {
  buildEstimatedPricingTiers,
  buildEstimatedYearlyPricingTiers,
  buildPricingTier,
  buildYearlyPricingTier,
  calculatePriceE8s,
  calculateYearlyPriceE8s,
  type BucketPricingTier,
} from "@/lib/bucket/pricing"
import {
  getBucketCycleStatus,
  getBucketPrice,
  getBucketYearlyPrice,
  getBucketPricingConfig,
  getBucketUploadQuota,
  getBucketStats,
  getRenewQuote,
  listBuckets,
  listFiles,
  listFolder,
  searchFiles,
} from "@/services/bucket/bucket"
import type { BucketBillingPeriod, FileListPage, FilePublic } from "@/services/bucket/types"
import { apiListFolderPrefix } from "@/lib/bucket/folderPath"

export const BUCKET_QUERY = SWR_CONFIG.query

const bucketListCacheKey = (principal: string) => `icpay:bucket:list:${principal}`
const bucketStatsCacheKey = (principal: string, bucketId: string) =>
  `icpay:bucket:stats:${principal}:${bucketId}`
const bucketFilesCacheKey = (principal: string, bucketId: string, prefix: string, page: number) =>
  `icpay:bucket:files:${principal}:${bucketId}:${prefix}:${page}`

export function useInvalidateBucketCache() {
  const { mutate } = useSWRConfig()
  const { identity } = useAuth()

  return useCallback(async () => {
    if (!identity) return
    await mutate((key) => isBucketCacheKey(key, identity))
  }, [identity, mutate])
}

export function useBucketList() {
  const { identity, isLoading: authLoading } = useAuth()
  const { principal } = useEffectivePrincipal()

  const { resolved, error, isInitialLoading, isValidating, mutate } = usePersistedSWR(
    bucketListKey(identity),
    () => listBuckets(identity),
    {
      ...BUCKET_QUERY,
      keepPreviousData: true,
      dedupingInterval: SWR_CONFIG.dedupe.standardMs,
      cacheKey: principal ? bucketListCacheKey(principal) : null,
      maxAgeMs: IDB_CONFIG.ttl.defaultMs,
      authPending: authLoading,
    }
  )

  return {
    buckets: resolved ?? [],
    error,
    isLoading: isInitialLoading,
    isValidating,
    refresh: mutate,
  }
}

export function useBucketStats(bucketId: string | null) {
  const { identity, isLoading: authLoading } = useAuth()
  const { principal } = useEffectivePrincipal()

  const { resolved, error, isInitialLoading, isValidating, mutate } = usePersistedSWR(
    bucketId ? bucketStatsKey(identity, bucketId) : null,
    () => getBucketStats(identity!, bucketId!),
    {
      ...BUCKET_QUERY,
      keepPreviousData: true,
      dedupingInterval: SWR_CONFIG.dedupe.standardMs,
      cacheKey: bucketId && principal ? bucketStatsCacheKey(principal, bucketId) : null,
      maxAgeMs: IDB_CONFIG.ttl.mediumMs,
      authPending: authLoading,
    }
  )

  return { stats: resolved ?? null, error, isLoading: isInitialLoading, isValidating, refresh: mutate }
}

export function useBucketFiles(bucketId: string | null, prefix: string, page: number) {
  const { identity, isLoading: authLoading } = useAuth()
  const { principal } = useEffectivePrincipal()
  const apiPrefix = apiListFolderPrefix(prefix)

  const { resolved, error, isInitialLoading, mutate } = usePersistedSWR(
    bucketId ? bucketFilesKey(identity, bucketId, apiPrefix, page) : null,
    () => listFolder(identity!, bucketId!, apiPrefix, page, FILES_PAGE_SIZE),
    {
      ...BUCKET_QUERY,
      keepPreviousData: true,
      dedupingInterval: SWR_CONFIG.dedupe.standardMs,
      cacheKey:
        bucketId && principal && page <= 1
          ? bucketFilesCacheKey(principal, bucketId, apiPrefix, page)
          : null,
      maxAgeMs: IDB_CONFIG.ttl.mediumMs,
      authPending: authLoading,
    }
  )

  const total = resolved ? Number(resolved.total) : 0
  const pageSize = resolved ? Number(resolved.pageSize) : FILES_PAGE_SIZE
  const totalPages = pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1

  return {
    files: resolved?.items ?? [],
    folders: resolved?.folders ?? [],
    total,
    page: resolved ? Number(resolved.page) : page,
    pageSize,
    totalPages,
    error,
    isLoading: isInitialLoading,
    refresh: mutate,
  }
}

export function useBucketAllFiles(bucketId: string | null) {
  const { identity, isLoading: authLoading } = useAuth()
  const { principal } = useEffectivePrincipal()

  const { resolved, error, isInitialLoading, mutate } = useIndexedPersistedSWR<FilePublic[]>(
    bucketId ? bucketAllFilesKey(identity, bucketId) : null,
    async () => {
      if (!identity || !bucketId) return []
      const firstPage = await listFiles(identity, bucketId, 0, 50)
      const items: FilePublic[] = firstPage?.items ? [...firstPage.items] : []
      const total = firstPage?.total ? Number(firstPage.total) : 0
      const pageSize = firstPage?.pageSize ? Number(firstPage.pageSize) : 50
      if (total <= items.length || pageSize <= 0) {
        return items
      }
      const totalPages = Math.ceil(total / pageSize)
      const maxPagesToFetch = Math.min(totalPages, 20)
      const remainingPromises: Promise<FileListPage>[] = []
      for (let p = 1; p < maxPagesToFetch; p++) {
        remainingPromises.push(listFiles(identity, bucketId, p, pageSize))
      }
      const remainingPages = await Promise.all(remainingPromises)
      for (const page of remainingPages) {
        if (page?.items) {
          items.push(...page.items)
        }
      }
      return items
    },
    {
      ...BUCKET_QUERY,
      keepPreviousData: true,
      dedupingInterval: SWR_CONFIG.dedupe.shortMs,
      cacheKey: bucketId && principal ? `icpay:bucket:allfiles:${principal}:${bucketId}` : null,
      maxAgeMs: IDB_CONFIG.ttl.bucketFilesMs,
      authPending: authLoading,
    }
  )

  return {
    allFiles: resolved ?? [],
    isLoading: isInitialLoading,
    error,
    refresh: mutate,
  }
}

export function useBucketSearch(
  bucketId: string | null,
  searchQuery: string,
  page: number
) {
  const { identity } = useAuth()
  const trimmed = searchQuery.trim()

  const { data, error, isLoading, mutate } = useSWR(
    bucketId && trimmed ? bucketSearchKey(identity, bucketId, trimmed, page) : null,
    () => searchFiles(identity!, bucketId!, trimmed, page, FILES_PAGE_SIZE),
    { ...BUCKET_QUERY, keepPreviousData: true, dedupingInterval: SWR_CONFIG.dedupe.standardMs }
  )

  const total = data ? Number(data.total) : 0
  const pageSize = data ? Number(data.pageSize) : FILES_PAGE_SIZE
  const totalPages = pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1
  const initialLoad = isLoading && data === undefined

  return {
    files: data?.items ?? [],
    total,
    page: data ? Number(data.page) : page,
    pageSize,
    totalPages,
    error,
    isLoading: initialLoad,
    refresh: mutate,
  }
}

export function useBucketPrice(
  capacityGB: number | null,
  period: BucketBillingPeriod = "monthly"
) {
  const { identity } = useAuth()

  const { data, isLoading } = useSWR(
    capacityGB !== null ? bucketPriceKey(capacityGB, period) : null,
    async () => {
      if (period === "yearly") {
        return getBucketYearlyPrice(identity, capacityGB!)
      }
      return getBucketPrice(identity, capacityGB!)
    },
    { ...BUCKET_QUERY, dedupingInterval: SWR_CONFIG.dedupe.minuteMs }
  )

  const price =
    data && "ok" in data
      ? data.ok
      : capacityGB !== null
        ? period === "yearly"
          ? calculateYearlyPriceE8s(capacityGB)
          : calculatePriceE8s(capacityGB)
        : null
  const priceError = data && "err" in data ? data.err : null
  const fromCanister = Boolean(data && "ok" in data)

  return {
    price,
    priceError,
    fromCanister,
    isLoading: capacityGB !== null && isLoading && !data,
  }
}

export function useBucketPricingTiers(period: BucketBillingPeriod = "monthly") {
  const { identity } = useAuth()

  const { data, error, isLoading } = useSWRImmutable(
    bucketPricingTableKey(period),
    async (): Promise<BucketPricingTier[]> => {
      const cfg = await getBucketPricingConfig(identity)
      const activeTiers =
        "ok" in cfg && cfg.ok.tiers.length > 0 ? cfg.ok.tiers : [...CAPACITY_TIERS_GB]
      const rows = await Promise.all(
        activeTiers.map(async (gb) => {
          if (period === "yearly") {
            const res = await getBucketYearlyPrice(identity, gb)
            const priceE8s =
              "ok" in res ? res.ok : calculateYearlyPriceE8s(gb)
            return buildYearlyPricingTier(gb, priceE8s)
          }
          const res = await getBucketPrice(identity, gb)
          const priceE8s =
            "ok" in res ? res.ok : calculatePriceE8s(gb)
          return buildPricingTier(gb, priceE8s)
        })
      )
      return rows
    },
    {
      ...BUCKET_QUERY,
      dedupingInterval: SWR_CONFIG.dedupe.fiveMinuteMs,
      fallbackData:
        period === "yearly"
          ? buildEstimatedYearlyPricingTiers()
          : buildEstimatedPricingTiers(),
    }
  )

  return {
    tiers:
      data ??
      (period === "yearly"
        ? buildEstimatedYearlyPricingTiers()
        : buildEstimatedPricingTiers()),
    error,
    isLoading: isLoading && !data,
  }
}

export function useRenewQuote(
  bucketId: string | null,
  enabled: boolean,
  period: BucketBillingPeriod = "monthly"
) {
  const { identity } = useAuth()

  const { data, isLoading, mutate } = useSWR(
    enabled && bucketId
      ? bucketRenewQuoteKey(identity, bucketId, period)
      : null,
    () => getRenewQuote(identity!, bucketId!, period),
    { ...BUCKET_QUERY, dedupingInterval: SWR_CONFIG.dedupe.briefMs }
  )

  return { quote: data ?? null, isLoading: enabled && isLoading, refresh: mutate }
}

export function useBucketCycleStatus() {
  const { identity } = useAuth()

  const { data, isLoading } = useSWRImmutable(bucketCycleKey(identity), () =>
    getBucketCycleStatus(identity)
  )

  return { cycleStatus: data ?? null, isLoading }
}

export function useBucketUploadQuota(bucketId: string | null) {
  const { identity } = useAuth()

  const { data, error, isLoading, mutate } = useSWR(
    identity && bucketId
      ? (["bucket:upload-quota", identity.getPrincipal().toText(), bucketId] as const)
      : null,
    () => getBucketUploadQuota(identity, bucketId!),
    { ...BUCKET_QUERY, dedupingInterval: SWR_CONFIG.dedupe.standardMs }
  )

  return {
    quota: data && "ok" in data ? data.ok : null,
    quotaError: data && "err" in data ? data.err : error ? "Failed to load quota" : null,
    isLoading: Boolean(identity && bucketId) && isLoading && !data,
    refreshQuota: mutate,
  }
}

export function preloadBucketDetail(identity: Identity, bucketId: string) {
  const trimmed = bucketId.trim()
  if (!trimmed) return
  return Promise.allSettled([
    preload(bucketStatsKey(identity, trimmed), () => getBucketStats(identity, trimmed)),
    preload(bucketFilesKey(identity, trimmed, "", 0), () => listFolder(identity, trimmed, "", 0, FILES_PAGE_SIZE)),
  ]).catch(() => undefined)
}
