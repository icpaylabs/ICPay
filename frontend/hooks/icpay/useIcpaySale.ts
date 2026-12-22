"use client"

import useSWR from "swr"
import { SWR_CONFIG } from "@/constant/swr/config"
import { getIcpaySale, type IcpaySaleQuote } from "@/services/icpay/sale"

export function useIcpaySale(): {
  sale: IcpaySaleQuote | undefined
  rate: bigint | undefined
  isLoading: boolean
  refresh: () => Promise<IcpaySaleQuote | undefined>
} {
  const { data: sale, isLoading, mutate } = useSWR("icpay-sale", getIcpaySale, {
    ...SWR_CONFIG.defaults,
    keepPreviousData: true,
    dedupingInterval: SWR_CONFIG.dedupe.halfMinuteMs,
    refreshInterval: SWR_CONFIG.refresh.minuteMs,
    revalidateIfStale: false,
    shouldRetryOnError: false,
  })

  return {
    sale,
    rate: sale?.rate,
    isLoading,
    refresh: mutate,
  }
}
