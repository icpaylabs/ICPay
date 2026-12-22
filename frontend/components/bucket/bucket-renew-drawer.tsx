"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent } from "@/components/ui/card"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Spinner } from "@/components/ui/spinner"
import { useAuth } from "@/components/auth/auth-provider"
import { useRenewQuote } from "@/hooks/bucket/useBucket"
import {
  couponPeriodError,
  validateBucketCoupon,
  type BucketCouponPublic,
} from "@/services/bucket/bucket"
import { formatAmount } from "@/lib/wallet/utils"
import { expiresAtToMs } from "@/lib/bucket/bucket"
import { cn } from "@/lib/ui/utils"
import type { BucketBillingPeriod } from "@/services/bucket/types"

const NANO_CAPACITY_BYTES = 20_000_000n
const BYTES_PER_GB = 1_073_741_824

export function BucketRenewDrawer({
  bucketId,
  capacityBytes,
  open,
  onOpenChange,
  onRenew,
}: {
  bucketId: string
  capacityBytes?: bigint
  open: boolean
  onOpenChange: (open: boolean) => void
  onRenew: (period: BucketBillingPeriod, couponCode?: string) => Promise<string | null>
}) {
  const { identity } = useAuth()
  const t = useTranslations("bucket")
  const tc = useTranslations("common")
  const [period, setPeriod] = useState<BucketBillingPeriod>("monthly")
  const { quote, isLoading } = useRenewQuote(bucketId, open, period)
  const [couponInput, setCouponInput] = useState("")
  const [appliedCoupon, setAppliedCoupon] = useState<BucketCouponPublic | null>(null)
  const [couponError, setCouponError] = useState<string | null>(null)
  const [checkingCoupon, setCheckingCoupon] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const capacityGB =
    capacityBytes === undefined
      ? 1
      : capacityBytes <= NANO_CAPACITY_BYTES
        ? 0
        : Math.max(1, Math.round(Number(capacityBytes) / BYTES_PER_GB))

  const discountPct = appliedCoupon ? Number(appliedCoupon.discountPct) : 0
  const finalPriceE8s = quote
    ? discountPct >= 100
      ? 0n
      : discountPct > 0
        ? (quote.priceE8s * BigInt(100 - discountPct)) / 100n
        : quote.priceE8s
    : null

  const handleSelectPeriod = (nextPeriod: BucketBillingPeriod) => {
    setPeriod(nextPeriod)
    if (appliedCoupon) {
      const periodErr = couponPeriodError(appliedCoupon, nextPeriod)
      if (periodErr) {
        setAppliedCoupon(null)
        setCouponError(periodErr)
      }
    }
  }

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase()
    if (!code) {
      setAppliedCoupon(null)
      setCouponError(null)
      return
    }
    setCheckingCoupon(true)
    setCouponError(null)
    const res = await validateBucketCoupon(identity, code, capacityGB)
    setCheckingCoupon(false)
    if ("err" in res) {
      setAppliedCoupon(null)
      setCouponError(res.err)
      return
    }
    const periodErr = couponPeriodError(res.ok, period)
    if (periodErr) {
      setAppliedCoupon(null)
      setCouponError(periodErr)
      return
    }
    setAppliedCoupon(res.ok)
    setCouponInput(res.ok.code)
  }

  const handleRenew = async () => {
    setSubmitting(true)
    setError(null)
    const err = await onRenew(period, appliedCoupon?.code)
    if (err) {
      setError(err)
      setSubmitting(false)
      return
    }
    setSubmitting(false)
    setAppliedCoupon(null)
    setCouponInput("")
    setCouponError(null)
    onOpenChange(false)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{t("renewTitle")}</DrawerTitle>
          <DrawerDescription>{t("renewBody")}</DrawerDescription>
        </DrawerHeader>
        <div className="space-y-3 px-4 pb-2 text-sm">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-border/80 bg-muted/40 p-1">
            <Button
              type="button"
              variant={period === "monthly" ? "secondary" : "ghost"}
              onClick={() => handleSelectPeriod("monthly")}
              className={cn(
                "h-auto flex-col gap-0.5 rounded-lg py-1.5 px-3 text-xs font-medium transition-all",
                period === "monthly"
                  ? "bg-background text-foreground shadow-xs font-semibold ring-1 ring-border hover:bg-background"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>+30 Days</span>
              <span className="text-[10px] font-normal text-muted-foreground">Monthly cycle</span>
            </Button>
            <Button
              type="button"
              variant={period === "yearly" ? "secondary" : "ghost"}
              onClick={() => handleSelectPeriod("yearly")}
              className={cn(
                "relative h-auto flex-col gap-0.5 rounded-lg py-1.5 px-3 text-xs font-medium transition-all",
                period === "yearly"
                  ? "bg-background text-foreground shadow-xs font-semibold ring-1 ring-primary/40 hover:bg-background"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span className="flex items-center gap-1.5">
                <span>+365 Days</span>
                <Badge variant="outline" className="border-border/70 bg-transparent text-primary border-transparent px-1.5 py-0 text-[9px] font-bold text-success">
                  2 MO FREE
                </Badge>
              </span>
              <span className="text-[10px] font-normal text-muted-foreground">Annual renewal</span>
            </Button>
          </div>

          {isLoading || !quote ? (
            <div className="flex justify-center py-4">
              <Spinner className="size-5 text-muted-foreground" />
            </div>
          ) : (
            <>
              <Card size="sm">
                <CardContent className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-muted-foreground">{tc("fee")}</span>
                    <span className="text-[11px] text-muted-foreground">
                      {period === "yearly" ? "365 days extension (10x rate)" : "30 days extension"}
                    </span>
                  </div>
                  <div className="text-right tabular-nums">
                    {appliedCoupon && quote && finalPriceE8s !== null && finalPriceE8s < quote.priceE8s && (
                      <span className="mr-1.5 text-xs text-muted-foreground line-through">
                        {formatAmount(quote.priceE8s)} ICP
                      </span>
                    )}
                    <span className="font-semibold text-foreground">
                      {finalPriceE8s === 0n ? "Free" : `${formatAmount(finalPriceE8s ?? quote.priceE8s)} ICP`}
                    </span>
                  </div>
                </CardContent>
              </Card>
              <div className="space-y-1.5">
                <div className="flex gap-1.5">
                  <Input
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value.toUpperCase())
                      if (appliedCoupon) setAppliedCoupon(null)
                      if (couponError) setCouponError(null)
                    }}
                    placeholder="Coupon code (optional)"
                    disabled={submitting || checkingCoupon}
                    className="h-8 font-mono text-xs uppercase"
                  />
                  {appliedCoupon ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setAppliedCoupon(null)
                        setCouponInput("")
                        setCouponError(null)
                      }}
                      disabled={submitting}
                    >
                      Remove
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={handleApplyCoupon}
                      disabled={submitting || checkingCoupon || !couponInput.trim()}
                    >
                      {checkingCoupon ? <Spinner className="size-3.5" /> : "Apply"}
                    </Button>
                  )}
                </div>
                {appliedCoupon && (
                  <p className="text-[11px] font-medium text-success">
                    {appliedCoupon.code} applied ({discountPct}% off)
                  </p>
                )}
                {couponError && (
                  <p className="text-[11px] text-destructive">{couponError}</p>
                )}
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{t("newExpiry")}</span>
                <span>{new Date(expiresAtToMs(quote.newExpiresAt)).toLocaleDateString()}</span>
              </div>
            </>
          )}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>
        <DrawerFooter>
          <Button size="sm" disabled={submitting || isLoading || !quote} onClick={handleRenew}>
            {submitting && <Spinner data-icon="inline-start" />}
            {submitting
              ? t("renewing")
              : finalPriceE8s === 0n
                ? `${t("renewTitle")} · Free`
                : t("renewConfirm", { price: finalPriceE8s !== null ? formatAmount(finalPriceE8s) : "—" })}
          </Button>
          <DrawerClose render={<Button variant="outline" size="sm">{tc("cancel")}</Button>} />
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
