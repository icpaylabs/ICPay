"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Spinner } from "@/components/ui/spinner"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { BucketPriceLabel } from "@/components/bucket/bucket-price-label"
import { ShineBorder } from "@/components/ui/shine-border"
import { Icon } from "@/components/ui/icon"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ChevronDownGlassIcon, DeleteGlassIcon } from "@thesvg/ui-react"
import { useAuth } from "@/components/auth/auth-provider"
import { useBucketCycleStatus, useBucketPrice } from "@/hooks/bucket/useBucket"
import { useLiveBalance, useProPerkStatus } from "@/hooks/wallet/useWalletData"
import {
  CAPACITY_TIERS_GB,
  formatCapacityTier,
  formatCapacityTierShort,
  mapBucketError,
  validateBucketName,
} from "@/lib/bucket/bucket"
import {
  calculateListPriceE8s,
  calculateYearlyListPriceE8s,
  deriveListPriceE8s,
} from "@/lib/bucket/pricing"
import {
  couponPeriodError,
  validateBucketCoupon,
  type BucketCouponPublic,
} from "@/services/bucket/bucket"
import { formatAmount, ICP_FEE } from "@/lib/wallet/utils"
import { cn } from "@/lib/ui/utils"
import type { BucketBillingPeriod, BucketVisibilityVariant } from "@/services/bucket/types"

const DRAWER_CAPACITY_TIERS = CAPACITY_TIERS_GB.filter((gb) => gb <= 50)

export function BucketCreateForm({
  onCreate,
}: {
  onCreate: (
    name: string,
    capacityGB: number,
    visibility: BucketVisibilityVariant,
    period: BucketBillingPeriod,
    alertEmail?: string,
    couponCode?: string
  ) => Promise<string | null>
}) {
  const t = useTranslations("bucket")
  const [agreedTerms, setAgreedTerms] = useState(false)
  const { identity } = useAuth()
  const searchParams = useSearchParams()
  const { cycleStatus } = useBucketCycleStatus()
  const balance = useLiveBalance()
  const { status: proPerkStatus, isEligibleFreePerk } = useProPerkStatus()

  const initialStorage = useMemo(() => {
    const raw = searchParams.get("storage")
    const parsed = raw ? Number(raw) : 1
    return (CAPACITY_TIERS_GB as readonly number[]).includes(parsed) ? parsed : 1
  }, [searchParams])

  const initialPeriod = useMemo<BucketBillingPeriod>(() => {
    return searchParams.get("storage") ? "yearly" : "monthly"
  }, [searchParams])

  const perkStorage = isEligibleFreePerk && proPerkStatus?.storageGb ? proPerkStatus.storageGb : null
  const [userCapacityGB, setUserCapacityGB] = useState<number | null>(null)
  const [userBillingPeriod, setUserBillingPeriod] = useState<BucketBillingPeriod | null>(null)

  const capacityGB = userCapacityGB ?? perkStorage ?? initialStorage
  const billingPeriod = userBillingPeriod ?? (perkStorage ? "yearly" : initialPeriod)
  const setCapacityGB = setUserCapacityGB
  const setBillingPeriod = setUserBillingPeriod

  const initialReferralCoupon = useMemo(() => {
    const fromParam = searchParams.get("coupon")?.trim().toUpperCase()
    if (fromParam && fromParam.length >= 3) return fromParam
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("icpay:bucket:referral-coupon") ?? ""
    }
    return ""
  }, [searchParams])

  const [name, setName] = useState("")
  const [visibility, setVisibility] = useState<BucketVisibilityVariant>({ Public: null })
  const [alertEmail, setAlertEmail] = useState("")
  const [alertEmailError, setAlertEmailError] = useState<string | null>(null)
  const [extrasOpen, setExtrasOpen] = useState(initialReferralCoupon.length >= 3)
  const [couponInput, setCouponInput] = useState(initialReferralCoupon)
  const [appliedCoupon, setAppliedCoupon] = useState<BucketCouponPublic | null>(null)
  const [couponError, setCouponError] = useState<string | null>(null)
  const [checkingCoupon, setCheckingCoupon] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const autoCheckedCouponRef = useRef<string | null>(null)

  useEffect(() => {
    if (!identity || !initialReferralCoupon || appliedCoupon) return
    if (autoCheckedCouponRef.current === initialReferralCoupon) return
    autoCheckedCouponRef.current = initialReferralCoupon
    let cancelled = false
    validateBucketCoupon(identity, initialReferralCoupon, capacityGB)
      .then((res) => {
        if (cancelled) return
        if ("ok" in res) {
          const periodErr = couponPeriodError(res.ok, billingPeriod)
          if (!periodErr) {
            setAppliedCoupon(res.ok)
            setCouponInput(res.ok.code)
            setCouponError(null)
          }
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [identity, initialReferralCoupon, appliedCoupon, capacityGB, billingPeriod])

  const isPerkApplied = Boolean(
    isEligibleFreePerk &&
      billingPeriod === "yearly" &&
      capacityGB === (proPerkStatus?.storageGb ?? 0)
  )

  const { price, isLoading: priceLoading } = useBucketPrice(capacityGB, billingPeriod)
  const listPrice =
    price !== null
      ? deriveListPriceE8s(price, billingPeriod)
      : billingPeriod === "yearly"
        ? calculateYearlyListPriceE8s(capacityGB)
        : calculateListPriceE8s(capacityGB)

  const discountPct = !isPerkApplied && appliedCoupon ? Number(appliedCoupon.discountPct) : 0
  const finalPrice =
    isPerkApplied
      ? 0n
      : price === null
        ? null
        : discountPct >= 100
          ? 0n
          : discountPct > 0
            ? (price * BigInt(100 - discountPct)) / 100n
            : price

  const nameError = useMemo(() => validateBucketName(name), [name])
  const canCreate = cycleStatus?.canAcceptNewBuckets !== false
  const totalCost =
    finalPrice === null ? null : finalPrice === 0n ? 0n : finalPrice + ICP_FEE
  const insufficient =
    totalCost !== null && totalCost > 0n && balance !== undefined && balance < totalCost

  const handleSelectCapacity = (gb: number) => {
    setCapacityGB(gb)
    if (appliedCoupon) {
      setAppliedCoupon(null)
      setCouponError(null)
    }
  }

  const handleSelectPeriod = (nextPeriod: BucketBillingPeriod) => {
    setBillingPeriod(nextPeriod)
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
    if (!code) return
    setCheckingCoupon(true)
    setCouponError(null)
    const res = await validateBucketCoupon(identity, code, capacityGB)
    if ("err" in res) {
      setAppliedCoupon(null)
      setCouponError(res.err)
    } else {
      const periodErr = couponPeriodError(res.ok, billingPeriod)
      if (periodErr) {
        setAppliedCoupon(null)
        setCouponError(periodErr)
      } else {
        setAppliedCoupon(res.ok)
        setCouponInput(res.ok.code)
        setCouponError(null)
      }
    }
    setCheckingCoupon(false)
  }

  const handleSubmit = async () => {
    if (nameError || !canCreate) return
    const trimmedEmail = alertEmail.trim()
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    if (!trimmedEmail || !isValid) {
      setAlertEmailError("Please enter a valid email address")
      return
    }
    setAlertEmailError(null)
    setSubmitting(true)
    setError(null)
    const err = await onCreate(
      name.trim().toLowerCase(),
      capacityGB,
      visibility,
      billingPeriod,
      trimmedEmail,
      !isPerkApplied && appliedCoupon ? appliedCoupon.code : undefined
    )
    if (err) {
      setError(mapBucketError(err, t))
    } else if (typeof window !== "undefined") {
      sessionStorage.removeItem("icpay:bucket:referral-coupon")
    }
    setSubmitting(false)
  }

  const isPublic = "Public" in visibility

  return (
    <div className="space-y-3">
      {!canCreate && (
        <Alert variant="destructive">
          <AlertDescription>{t("serviceUnavailable")}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-3">
        <Field data-tour="bucket-create-name" className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <FieldLabel htmlFor="bucket-name" className="text-xs font-medium">
              {t("name")}
            </FieldLabel>
            <span className="truncate text-[11px] font-medium tabular-nums text-muted-foreground">
              {balance !== undefined ? `${formatAmount(balance)} ICP` : "—"}
            </span>
          </div>
          <Input
            id="bucket-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="my-assets"
            autoComplete="off"
            className="h-9"
          />
          {nameError && name.length > 0 && <FieldError>{nameError}</FieldError>}
        </Field>

        <Field data-tour="bucket-create-capacity" className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <FieldLabel className="text-xs font-medium">{t("capacity")}</FieldLabel>
            <span className="text-[11px] text-muted-foreground">
              Dedicated EOP Canister
            </span>
          </div>
          <div className="grid grid-cols-6 gap-1.5">
            {DRAWER_CAPACITY_TIERS.map((gb) => {
              const active = capacityGB === gb
              const isPerkTier = isEligibleFreePerk && gb === proPerkStatus?.storageGb
              return (
                <Button
                  key={gb}
                  type="button"
                  size="xs"
                  variant={active ? "default" : "outline"}
                  className={cn(
                    "relative h-8 w-full rounded-full px-0 text-xs font-medium transition-all",
                    active && "font-semibold shadow-xs ring-1 ring-primary",
                    isPerkTier && !active && "border-success/60 text-success"
                  )}
                  onClick={() => handleSelectCapacity(gb)}
                >
                  {formatCapacityTierShort(gb)}
                  {isPerkTier && (
                    <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-success px-1.5 text-[8px] font-bold text-success-foreground">
                      FREE
                    </span>
                  )}
                </Button>
              )
            })}
          </div>
          {isEligibleFreePerk && (capacityGB !== proPerkStatus?.storageGb || billingPeriod !== "yearly") && (
            <div className="flex items-center justify-between rounded-lg border border-success/30 bg-success/10 px-2.5 py-1.5 text-xs">
              <span className="text-[11px] text-foreground">
                Pro perk: {proPerkStatus?.storageGb} GB annual included free
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-auto px-2 py-0.5 text-[11px] font-semibold text-success hover:bg-success/20"
                onClick={() => {
                  if (proPerkStatus?.storageGb) setCapacityGB(proPerkStatus.storageGb)
                  handleSelectPeriod("yearly")
                }}
              >
                Use {proPerkStatus?.storageGb} GB Free
              </Button>
            </div>
          )}
        </Field>

        <Field data-tour="bucket-create-visibility" className="space-y-1.5">
          <FieldLabel className="text-xs font-medium">{t("visibility")}</FieldLabel>
          <RadioGroup
            value={isPublic ? "public" : "private"}
            onValueChange={(value) => {
              if (value === "public") setVisibility({ Public: null })
              if (value === "private") setVisibility({ Private: null })
            }}
            className="grid grid-cols-2 gap-2"
          >
            <Label
              htmlFor="bucket-visibility-public"
              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-border px-3 py-2 transition-colors hover:bg-muted/30"
            >
              <div className="min-w-0">
                <div className="text-xs font-medium text-foreground">{t("public")}</div>
                <div className="truncate text-[11px] font-normal text-muted-foreground">{t("publicHint")}</div>
              </div>
              <RadioGroupItem value="public" id="bucket-visibility-public" className="shrink-0" />
            </Label>
            <Label
              htmlFor="bucket-visibility-private"
              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-border px-3 py-2 transition-colors hover:bg-muted/30"
            >
              <div className="min-w-0">
                <div className="text-xs font-medium text-foreground">{t("private")}</div>
                <div className="truncate text-[11px] font-normal text-muted-foreground">{t("privateHint")}</div>
              </div>
              <RadioGroupItem value="private" id="bucket-visibility-private" className="shrink-0" />
            </Label>
          </RadioGroup>
        </Field>

        <Field data-tour="bucket-create-billing" className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <FieldLabel className="text-xs font-medium">Billing Cycle</FieldLabel>
            <span className="text-[11px] font-medium text-success">
              {billingPeriod === "yearly" ? "Save ~17% · 2 Months Free" : "30-day cycle"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-full border border-border/70 bg-background/80 p-1">
            <Button
              type="button"
              variant={billingPeriod === "monthly" ? "secondary" : "ghost"}
              onClick={() => handleSelectPeriod("monthly")}
              className={cn(
                "h-8 rounded-full px-3 text-xs font-medium transition-all",
                billingPeriod === "monthly"
                  ? "bg-card text-foreground font-semibold shadow-xs ring-1 ring-border hover:bg-card"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Monthly (30d)
            </Button>
            <Button
              type="button"
              variant={billingPeriod === "yearly" ? "secondary" : "ghost"}
              onClick={() => handleSelectPeriod("yearly")}
              className={cn(
                "h-8 gap-1.5 rounded-full px-3 text-xs font-medium transition-all",
                billingPeriod === "yearly"
                  ? "bg-card text-foreground font-semibold shadow-xs ring-1 ring-border hover:bg-card"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>Annual</span>
              <Badge variant="outline" className="border-border/70 bg-transparent text-primary border-transparent px-1.5 py-0 text-[9px] font-bold text-success">
                2 MO FREE
              </Badge>
            </Button>
          </div>
        </Field>

        <Field data-tour="bucket-create-email" className="space-y-1">
          <FieldLabel htmlFor="bucket-alert-email" className="text-xs font-medium">
            Expiry Alert Email
          </FieldLabel>
          <Input
            id="bucket-alert-email"
            type="email"
            required
            value={alertEmail}
            onChange={(e) => {
              setAlertEmail(e.target.value)
              if (alertEmailError) setAlertEmailError(null)
            }}
            placeholder="alerts@company.com"
            autoComplete="email"
            className="h-9 font-mono text-xs"
          />
          {alertEmailError && <FieldError>{alertEmailError}</FieldError>}
        </Field>

        {!isPerkApplied && (
          <Collapsible open={extrasOpen} onOpenChange={setExtrasOpen}>
            <CollapsibleTrigger className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-border/60 px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/30 hover:text-foreground">
              <span>Coupon code</span>
              <span className="flex items-center gap-2">
                {!extrasOpen && appliedCoupon && (
                  <Badge variant="outline" className="border-border/70 bg-transparent text-primary border-transparent px-1.5 py-0 text-[10px] font-medium text-success">
                    {appliedCoupon.code} · {discountPct}% off
                  </Badge>
                )}
                <Icon
                  icon={ChevronDownGlassIcon}
                  className={cn(
                    "size-4 transition-transform duration-200",
                    extrasOpen && "rotate-180"
                  )}
                />
              </span>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2.5 space-y-2">
              <div className="flex items-center gap-2">
                <Input
                  id="bucket-coupon"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value.toUpperCase())
                    if (couponError) setCouponError(null)
                  }}
                  placeholder="DEMO100"
                  autoComplete="off"
                  disabled={Boolean(appliedCoupon) || checkingCoupon}
                  className="h-9 font-mono text-xs uppercase"
                />
                {appliedCoupon ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove coupon"
                    className="shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={() => {
                      setAppliedCoupon(null)
                      setCouponInput("")
                      setCouponError(null)
                    }}
                  >
                    <Icon icon={DeleteGlassIcon} className="size-4" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="h-9 shrink-0 px-3 text-xs"
                    disabled={checkingCoupon || couponInput.trim().length < 3}
                    onClick={handleApplyCoupon}
                  >
                    {checkingCoupon ? <Spinner className="size-3.5" /> : "Apply"}
                  </Button>
                )}
              </div>
              {couponError && <FieldError>{couponError}</FieldError>}
            </CollapsibleContent>
          </Collapsible>
        )}

        <div data-tour="bucket-create-submit" className="space-y-3">
          <div className="relative overflow-hidden rounded-xl border border-border/80 bg-gradient-to-b from-primary/10 via-background to-background p-3 shadow-sm">
            <ShineBorder
              className="z-0 rounded-xl"
              borderWidth={1.5}
              duration={10}
              shineColor={["var(--primary)", "var(--accent)", "var(--primary)"]}
            />
            <div className="relative z-10 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                    {formatCapacityTier(capacityGB)} · {billingPeriod === "yearly" ? "Annual" : "Monthly"}
                  </span>
                  {isPerkApplied ? (
                    <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-semibold text-success">
                      PRO PERK · 100% OFF
                    </span>
                  ) : appliedCoupon ? (
                    <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-semibold text-success">
                      {appliedCoupon.code} · {discountPct}% OFF
                    </span>
                  ) : billingPeriod === "yearly" ? (
                    <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-semibold text-success">
                      2 MONTHS FREE
                    </span>
                  ) : null}
                </div>
                <span className="text-[11px] text-muted-foreground">
                  {billingPeriod === "yearly" ? "365d" : "30d"}
                </span>
              </div>

              <div className="flex items-baseline justify-between border-t border-border/50 pt-2">
                <span className="text-xs text-muted-foreground">{t("price")}</span>
                {isPerkApplied || finalPrice === 0n ? (
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs text-muted-foreground line-through tabular-nums">
                      {formatAmount(price ?? listPrice)} ICP
                    </span>
                    <span className="font-semibold tabular-nums text-success">
                      0.00 ICP
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {isPerkApplied ? "/ 1st year" : billingPeriod === "yearly" ? "/ year" : t("perMonth")}
                    </span>
                  </div>
                ) : priceLoading || finalPrice === null ? (
                  <span className="font-semibold tabular-nums text-foreground">…</span>
                ) : (
                  <BucketPriceLabel
                    priceE8s={finalPrice}
                    listPriceE8s={appliedCoupon && price !== null ? price : listPrice}
                    perMonth={billingPeriod === "yearly" ? "/ year" : t("perMonth")}
                    showUsd={true}
                  />
                )}
              </div>
            </div>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Field
            orientation="horizontal"
            className="items-start gap-2.5 rounded-xl border border-border/60 bg-muted/20 p-3"
          >
            <Checkbox
              id="bucket-terms-check"
              checked={agreedTerms}
              disabled={submitting}
              onCheckedChange={(checked) => setAgreedTerms(Boolean(checked))}
              className="mt-0.5"
            />
            <label
              htmlFor="bucket-terms-check"
              className="cursor-pointer text-[11px] leading-relaxed text-muted-foreground"
            >
              Prepaid one-time plan (no auto-renewal). Unrenewed buckets enter grace period and purge permanently at Day 21+. Payments are final, and uploads comply with the{" "}
              <Link href="/terms" className="text-foreground underline underline-offset-2 hover:text-primary">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/dmca" className="text-foreground underline underline-offset-2 hover:text-primary">
                DMCA Policy
              </Link>
              .
            </label>
          </Field>

          <Button
            className="h-10 w-full text-sm font-semibold shadow-sm transition-all"
            disabled={
              submitting ||
              !agreedTerms ||
              !canCreate ||
              Boolean(nameError) ||
              name.trim().length === 0 ||
              alertEmail.trim().length === 0 ||
              (!isPerkApplied && priceLoading) ||
              insufficient
            }
            onClick={handleSubmit}
          >
            {submitting && <Spinner data-icon="inline-start" />}
            {submitting
              ? t("creating")
              : isPerkApplied
                ? `Create Free Perk Bucket · ${formatCapacityTier(capacityGB)} (1 Year Included)`
                : insufficient
                  ? t("insufficientBalance")
                  : `${t("create")} · ${formatCapacityTier(capacityGB)} (${billingPeriod === "yearly" ? "Annual" : "Monthly"})`}
          </Button>
        </div>
      </div>
    </div>
  )
}
