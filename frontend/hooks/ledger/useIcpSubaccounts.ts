"use client"

import useSWR from "swr"
import { SWR_CONFIG } from "@/constant/swr/config"
import { useAuth } from "@/components/auth/auth-provider"
import { useDepositAddress } from "@/hooks/wallet/useWalletData"
import { fetchIcpCustodialSubaccounts } from "@/services/ledger/subaccounts"

export function useIcpSubaccounts() {
  const { identity } = useAuth()
  const { data: deposit } = useDepositAddress()

  const ownerText =
    deposit && typeof deposit.address.owner?.toText === "function"
      ? deposit.address.owner.toText()
      : deposit
        ? String(deposit.address.owner)
        : ""

  const { data, isLoading } = useSWR(
    deposit && identity
      ? (["icp-subaccounts", identity.getPrincipal().toText(), ownerText] as const)
      : null,
    () => fetchIcpCustodialSubaccounts(identity, deposit!.address.owner),
    SWR_CONFIG.query
  )

  return { subaccounts: data ?? [], isLoading }
}
