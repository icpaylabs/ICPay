"use client"

import { useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { Icon } from "@/components/ui/icon"
import { CheckGlassOutlineIcon } from "@thesvg/ui-react"
import { AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { useAuth } from "@/components/auth/auth-provider"
import { useTradingBalance } from "@/hooks/trade/useTrade"
import { useRefreshWallet } from "@/hooks/wallet/useWalletData"
import { playSuccessChime, primeSuccessChime } from "@/lib/ui/successChime"
import { formatTokenAmount } from "@/lib/wallet/utils"
import { withdrawFromTrade } from "@/services/trade/trade"

export function TradeRecoveryCard({
  ledgerId,
  symbol,
  decimals,
  fee = 0n,
  pendingSwapHint = false,
}: {
  ledgerId: string
  symbol: string
  decimals: number
  fee?: bigint
  pendingSwapHint?: boolean
}) {
  const t = useTranslations("trade")
  const { identity } = useAuth()
  const refreshWallet = useRefreshWallet()
  const { balance, isLoading, refresh } = useTradingBalance(ledgerId, Boolean(identity))
  const [withdrawing, setWithdrawing] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [recoveredAmount, setRecoveredAmount] = useState<bigint | null>(null)
  const chimed = useRef(false)

  useEffect(() => {
    if (recoveredAmount !== null && !chimed.current) {
      chimed.current = true
      playSuccessChime()
    }
  }, [recoveredAmount])

  const withdrawable = balance > fee

  if (isLoading && !pendingSwapHint && recoveredAmount === null) return null
  if (!withdrawable && !pendingSwapHint && recoveredAmount === null) return null

  const handleWithdraw = async () => {
    if (!identity || !withdrawable || withdrawing) return
    primeSuccessChime()
    const amountToWithdraw = balance
    setWithdrawing(true)
    setErr(null)
    try {
      const res = await withdrawFromTrade(identity, ledgerId, amountToWithdraw)
      if ("err" in res) {
        setErr(res.err)
        return
      }
      setRecoveredAmount(amountToWithdraw)
      await Promise.all([refresh(), refreshWallet()])
    } finally {
      setWithdrawing(false)
    }
  }

  if (recoveredAmount !== null) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-success/40 bg-success/10 p-3.5 text-xs">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success/15">
          <span className="flex size-6 items-center justify-center rounded-full bg-success text-success-foreground shadow-xs">
            <Icon icon={CheckGlassOutlineIcon} className="size-4 text-success-foreground" strokeWidth={3} />
          </span>
        </div>
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="font-semibold text-foreground">
            {formatTokenAmount(recoveredAmount, decimals)} {symbol}
          </p>
          <p className="text-muted-foreground">{t("recoverSuccess", { symbol })}</p>
        </div>
      </div>
    )
  }

  if (withdrawable) {
    return (
      <div className="space-y-2.5 rounded-xl border border-warning/40 bg-warning/5 p-3.5 text-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <p className="text-muted-foreground">Trading account</p>
            <p className="font-mono text-sm font-semibold text-foreground tabular-nums">
              {formatTokenAmount(balance, decimals)} {symbol}
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            className="h-9 shrink-0 px-3.5 font-semibold"
            disabled={withdrawing}
            onClick={handleWithdraw}
          >
            {withdrawing && <Spinner data-icon="inline-start" />}
            {withdrawing ? t("withdrawingTrade") : "Withdraw"}
          </Button>
        </div>

        {err && <p className="text-xs font-medium text-destructive">{err}</p>}
      </div>
    )
  }

  return (
    <div className="space-y-1 rounded-xl border border-warning/40 bg-warning/5 p-3.5 text-xs">
      <AlertTitle className="text-xs font-semibold text-foreground">
        {t("pendingSwapTitle")}
      </AlertTitle>
      <AlertDescription className="text-xs leading-relaxed text-muted-foreground">
        {t("pendingSwapBody")}
      </AlertDescription>
    </div>
  )
}
