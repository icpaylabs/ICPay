"use client"

import { Suspense, useEffect, useMemo, useState, useSyncExternalStore } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { TransferForm } from "@/components/transfer/transfer-form"
import { SendSuccess } from "@/components/wallet/send-success"
import { AppPage } from "@/components/layout/dashboard/app-page"
import { useAuth } from "@/components/auth/auth-provider"
import { useRefreshWallet, useLiveBalance, useTokenHoldings } from "@/hooks/wallet/useWalletData"
import { useCustomLedgerIds } from "@/hooks/wallet/useCustomLedgerIds"
import { transfer, type TransferMode } from "@/services/transfer/transfer"
import { ICP_LEDGER_ID, type TokenHolding } from "@/services/tokens"
import { ICP_FEE } from "@/lib/wallet/utils"

const SEND_ASSET_STORAGE_KEY = "icpay:send-asset"
const SEND_ASSET_EVENT = "icpay:send-asset-change"

function getStoredSendAsset(): string {
  if (typeof window === "undefined") return ICP_LEDGER_ID
  try {
    return window.sessionStorage.getItem(SEND_ASSET_STORAGE_KEY) || ICP_LEDGER_ID
  } catch {
    return ICP_LEDGER_ID
  }
}

function setStoredSendAsset(canisterId: string) {
  if (typeof window === "undefined") return
  try {
    window.sessionStorage.setItem(SEND_ASSET_STORAGE_KEY, canisterId)
    window.dispatchEvent(new Event(SEND_ASSET_EVENT))
  } catch {
    // Ignore storage errors
  }
}

function subscribeSendAsset(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {}
  window.addEventListener(SEND_ASSET_EVENT, callback)
  return () => window.removeEventListener(SEND_ASSET_EVENT, callback)
}

type Sent = {
  amount: bigint
  recipient: string
  blockIndex: bigint
  memo?: string
  symbol: string
  decimals: number
}

function TransferPageContent() {
  const t = useTranslations("transfer")
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialTo = searchParams.get("to") ?? undefined
  const initialToken = searchParams.get("token")
  const { identity } = useAuth()
  const principal = identity?.getPrincipal().toText()
  const { ids: customIds } = useCustomLedgerIds(principal)
  const { holdings } = useTokenHoldings(customIds)
  const refreshWallet = useRefreshWallet()
  const liveBalance = useLiveBalance()
  const storedLedgerId = useSyncExternalStore(
    subscribeSendAsset,
    getStoredSendAsset,
    () => ICP_LEDGER_ID
  )
  const selectedLedgerId = initialToken || storedLedgerId
  const [sent, setSent] = useState<Sent | null>(null)

  useEffect(() => {
    if (initialToken) {
      setStoredSendAsset(initialToken)
    }
  }, [initialToken])

  const tokens = useMemo<TokenHolding[]>(() => {
    const hasIcp = holdings.some((h) => h.ledgerId === ICP_LEDGER_ID)
    const fallbackIcp: TokenHolding = {
      ledgerId: ICP_LEDGER_ID,
      balance: liveBalance ?? 0n,
      symbol: "ICP",
      name: "Internet Computer",
      decimals: 8,
      fee: ICP_FEE,
    }
    const list = hasIcp ? [...holdings] : [fallbackIcp, ...holdings]
    return list.sort((a, b) => {
      if (a.ledgerId === ICP_LEDGER_ID) return -1
      if (b.ledgerId === ICP_LEDGER_ID) return 1
      if (a.balance > 0n && b.balance === 0n) return -1
      if (a.balance === 0n && b.balance > 0n) return 1
      return a.symbol.localeCompare(b.symbol)
    })
  }, [holdings, liveBalance])

  const selectedToken = useMemo(
    () => tokens.find((tok) => tok.ledgerId === selectedLedgerId) ?? tokens[0],
    [tokens, selectedLedgerId]
  )

  const balance =
    selectedToken.ledgerId === ICP_LEDGER_ID
      ? (holdings.find((h) => h.ledgerId === ICP_LEDGER_ID)?.balance ?? liveBalance)
      : selectedToken.balance

  const handleTransfer = async (
    mode: TransferMode,
    to: string,
    amount: bigint,
    memo?: string,
    subaccount?: Uint8Array
  ): Promise<string | null> => {
    const result = await transfer(
      identity,
      selectedToken.ledgerId,
      mode,
      to,
      amount,
      memo,
      subaccount
    )
    if ("err" in result) return result.err

    refreshWallet()
    setSent({
      amount,
      recipient: mode === "username" && !to.startsWith("@") ? `@${to}` : to,
      blockIndex: result.ok.blockIndex,
      memo,
      symbol: selectedToken.symbol,
      decimals: selectedToken.decimals,
    })
    return null
  }

  return (
    <AppPage title={sent ? undefined : t("title")} description={sent ? undefined : t("subtitle")}>
      <div className="mx-auto w-full max-w-md">
        {sent ? (
          <SendSuccess
            amount={sent.amount}
            recipient={sent.recipient}
            blockIndex={sent.blockIndex}
            memo={sent.memo}
            symbol={sent.symbol}
            decimals={sent.decimals}
            onDone={() => setSent(null)}
          />
        ) : (
          <TransferForm
            onTransfer={handleTransfer}
            tokens={tokens}
            selectedToken={selectedToken}
            onSelectToken={(token) => {
              setStoredSendAsset(token.ledgerId)
              if (initialToken) {
                router.replace("/transfer", { scroll: false })
              }
            }}
            balance={balance}
            initialTo={initialTo}
          />
        )}
      </div>
    </AppPage>
  )
}

export function TransferView() {
  return (
    <Suspense fallback={null}>
      <TransferPageContent />
    </Suspense>
  )
}
