"use client"

import useSWR from "swr"
import { SWR_CONFIG } from "@/constant/swr/config"
import { useAuth } from "@/components/auth/auth-provider"
import { fetchIcpayStats, type IcpayStats } from "@/services/icpay/icpay"

export function useIcpayStats(): { stats: IcpayStats | undefined; isLoading: boolean } {
  const { identity } = useAuth()

  const { data, isLoading } = useSWR("icpay-stats", () => fetchIcpayStats(identity), {
    ...SWR_CONFIG.defaults,
    dedupingInterval: SWR_CONFIG.dedupe.fiveMinuteMs,
    refreshInterval: SWR_CONFIG.refresh.fiveMinuteMs,
    revalidateIfStale: false,
    keepPreviousData: true,
    shouldRetryOnError: false,
  })

  return { stats: data, isLoading }
}
