"use client"

import { IDB_CONFIG } from "@/constant/idb/config"
import { SWR_CONFIG } from "@/constant/swr/config"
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
        maxAgeMs: IDB_CONFIG.ttl.canisterPublicStateMs,
        ...SWR_CONFIG.publicState,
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
