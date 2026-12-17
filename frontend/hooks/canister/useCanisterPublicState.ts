"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { useIndexedPersistedSWR } from "@/hooks/cache/useIndexedPersistedSWR"
import {
  fetchPublicCanisterState,
  type PublicCanisterState,
} from "@/services/canister/publicState"

export function useCanisterPublicState(
  canisterId: string | null | undefined,
  enabled = true
) {
  const { identity } = useAuth()
  const cleanId = canisterId?.trim() || ""
  const active = Boolean(enabled && cleanId)

  const { resolved, error, isInitialLoading, isValidating, mutate } =
    useIndexedPersistedSWR<PublicCanisterState>(
      active ? (["canister-public-candid", cleanId] as const) : null,
      () => fetchPublicCanisterState(cleanId, identity),
      {
        cacheKey: active ? `icpay:canister-candid:${cleanId}` : null,
        maxAgeMs: 15 * 60_000,
        revalidateOnFocus: false,
        dedupingInterval: 120_000,
      }
    )

  return {
    data: resolved,
    error,
    isLoading: isInitialLoading,
    isValidating,
    mutate,
  }
}
