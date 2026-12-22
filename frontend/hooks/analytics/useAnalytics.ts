"use client"

import useSWR from "swr"
import { SWR_CONFIG } from "@/constant/swr/config"
import { useAuth } from "@/components/auth/auth-provider"
import { getUserAnalytics, type AnalyticsData } from "@/services/analytics/analytics"

export function useAnalytics(enabled: boolean): {
  data: AnalyticsData | undefined
  error: Error | undefined
  isLoading: boolean
  refresh: () => void
} {
  const { identity } = useAuth()

  const { data, error, isLoading, mutate } = useSWR(
    enabled && identity ? (["user-analytics", identity.getPrincipal().toText()] as const) : null,
    () => getUserAnalytics(identity),
    {
      ...SWR_CONFIG.defaults,
      dedupingInterval: SWR_CONFIG.dedupe.minuteMs,
      shouldRetryOnError: false,
    },
  )

  return { data, error, isLoading, refresh: mutate }
}
