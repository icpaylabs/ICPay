"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { motion } from "motion/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ShineBorder } from "@/components/ui/shine-border"
import { AnimatedCounter } from "@/components/ui/animations"
import { Icon } from "@/components/ui/icon"
import { CircleCheckGlassIcon, KeyGlassIcon, ClockGlassIcon, CoinsGlassIcon } from "@thesvg/ui-react"
import { useBucketPricingTiers } from "@/hooks/bucket/useBucket"
import { useIcpPrice } from "@/hooks/market/useIcpPrice"
import { formatUsd } from "@/lib/market/icpPrice"
import {
  BUCKET_POPULAR_TIER_GB,
  calculatePriceE8s,
  calculateYearlyPriceE8s,
  deriveListPriceE8s,
} from "@/lib/bucket/pricing"
import { formatAmount } from "@/lib/wallet/utils"
import { cn } from "@/lib/ui/utils"

type BillingCycle = "monthly" | "yearly"
type Currency = "icp" | "usd"

type PlanDefinition = {
  id: string
  capacityGb: number
  name: string
  tagline: string
  popular?: boolean
  badge?: string
  features: string[]
}

const ALL_PLANS: PlanDefinition[] = [
  {
    id: "starter",
    capacityGb: 1,
    name: "Starter",
    tagline: "Personal backups, avatars & developer sandboxes",
    features: [
      "1 GB reserved on-chain capacity",
      "Public & private buckets",
      "API key authentication",
      "Chunked parallel uploads",
      "Global Edge CDN (cdn.icpay.cloud)",
      "Principal-gated & XOR-obfuscated in stable memory",
      "Renew anytime — unused time stacks",
    ],
  },
  {
    id: "pro",
    capacityGb: 5,
    name: "Pro",
    tagline: "Most popular for growing apps, media & user vaults",
    popular: true,
    badge: "Most Popular · Best Value",
    features: [
      "5 GB reserved on-chain capacity",
      "Multiple API keys with scoped access",
      "File metadata, custom headers & tags",
      "Search & folder tree listing",
      "Bulk copy, move & delete operations",
      "Official TypeScript, Python & Go SDKs",
      "Renew anytime — unused time stacks",
    ],
  },
  {
    id: "business",
    capacityGb: 10,
    name: "Business",
    tagline: "Production web applications & digital asset libraries",
    features: [
      "10 GB reserved on-chain capacity",
      "Multiple isolated buckets",
      "Team API keys with audit trail",
      "High-throughput chunk pipelines",
      "On-chain cryptographic audit proof",
      "Direct HTTPS boundary streaming",
      "Renew anytime — unused time stacks",
    ],
  },
  {
    id: "growth",
    capacityGb: 25,
    name: "Growth",
    tagline: "Fast-scaling SaaS, media catalogs & document archives",
    features: [
      "25 GB reserved on-chain capacity",
      "Up to 25 scoped API keys",
      "Automated lease expiry alert webhooks",
      "Dedicated canister partition backing",
      "Parallel multi-part upload streaming",
      "Zero egress fees (fair use)",
      "12.5 GB/mo upload quota (37.5 GB Month 1)",
      "Renew anytime — unused time stacks",
    ],
  },
  {
    id: "scale",
    capacityGb: 50,
    name: "Scale",
    tagline: "Heavy production dApps, NFT collections & high-volume media",
    features: [
      "50 GB reserved on-chain capacity",
      "Dedicated 400 GB canister allocation",
      "High-throughput concurrent writes",
      "Priority global CDN boundary routing",
      "Multi-principal consensus controller support",
      "Zero egress fees (fair use)",
      "25 GB/mo upload quota (75 GB Month 1)",
      "Renew anytime — unused time stacks",
    ],
  },
  {
    id: "enterprise",
    capacityGb: 100,
    name: "Enterprise",
    tagline: "Maximum single-bucket capacity with institutional sovereignty",
    badge: "Maximum Sovereign Scale",
    features: [
      "100 GB reserved on-chain capacity",
      "Maximum single-canister storage tier",
      "Sovereign threshold cryptography",
      "Unrestricted API throughput limits",
      "DAO / multi-sig governance integration",
      "Zero egress fees (fair use)",
      "50 GB/mo upload quota (150 GB Month 1)",
      "Renew anytime — unused time stacks",
    ],
  },
]

function formatIcp(e8s: bigint): string {
  return `${formatAmount(e8s)} ICP`
}

function formatPriceDisplay(e8s: bigint, currency: Currency, icpUsd: number): string {
  if (currency === "usd" && icpUsd > 0) {
    return formatUsd((Number(e8s) / 1e8) * icpUsd)
  }
  return formatIcp(e8s)
}

function formatMonthlyEquiv(yearlyE8s: bigint, currency: Currency, icpUsd: number): string {
  const monthlyE8s = yearlyE8s / 12n
  if (currency === "usd" && icpUsd > 0) {
    return formatUsd((Number(monthlyE8s) / 1e8) * icpUsd)
  }
  return `${(Number(monthlyE8s) / 1e8).toFixed(2)} ICP`
}

function subscribeNoop() {
  return () => {}
}

export function PricingSection() {
  const t = useTranslations("publicSite.icbucket.pricing") as (
    key: string,
    values?: Record<string, string | number>
  ) => string
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false)
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly")
  const [currency, setCurrency] = useState<Currency>("icp")
  const { tiers } = useBucketPricingTiers(billingCycle)
  const { price: icpPrice } = useIcpPrice()
  const icpUsd = hydrated ? (icpPrice?.usd ?? 0) : 0
  const showUsd = currency === "usd" && icpUsd > 0

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get("coupon")?.trim().toUpperCase()
    if (code && code.length >= 3) {
      sessionStorage.setItem("icpay:bucket:referral-coupon", code)
    }
  }, [])

  const isYearly = billingCycle === "yearly"
  const tierMap = new Map(tiers.map((tier) => [tier.gb, tier]))
  const nanoTier = tierMap.get(0)
  const nanoPriceE8s =
    nanoTier?.priceE8s ?? (isYearly ? calculateYearlyPriceE8s(0) : calculatePriceE8s(0))

  return (
    <section className="border-b border-border/60 bg-background relative overflow-hidden" id="pricing">

      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24 relative z-10">
        <div className="mb-8 max-w-2xl space-y-2">
          <h2 className="text-3xl tracking-tight text-foreground sm:text-4xl">
            {t("title") || "Storage Economics"}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
            {t("subtitle")}
          </p>
        </div>

        <div className="mb-10 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="hidden sm:block sm:w-28" />
          <div className="inline-flex rounded-xl border border-border/70 bg-muted/40 p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={cn(
                "flex items-center gap-1.5 rounded-lg py-2 px-4 text-xs font-medium transition-all cursor-pointer",
                !isYearly
                  ? "bg-background text-foreground shadow-xs font-semibold ring-1 ring-border"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>{t("monthlyLabel")}</span>
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("yearly")}
              className={cn(
                "flex items-center gap-2 rounded-lg py-2 px-4 text-xs font-medium transition-all cursor-pointer",
                isYearly
                  ? "bg-background text-foreground shadow-xs font-semibold ring-1 ring-primary/40"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>{t("annualLabel")}</span>
              <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-bold text-success">
                {t("annualBadge")}
              </span>
            </button>
          </div>
          <div className="inline-flex rounded-xl border border-border/70 bg-muted/40 p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setCurrency("icp")}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
                currency === "icp"
                  ? "bg-background text-foreground shadow-xs font-semibold ring-1 ring-border"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              ICP
            </button>
            <button
              type="button"
              onClick={() => setCurrency("usd")}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
                currency === "usd"
                  ? "bg-background text-foreground shadow-xs font-semibold ring-1 ring-primary/40"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              USD
            </button>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_PLANS.map((plan, index) => {
              const liveTier = tierMap.get(plan.capacityGb)
              const priceE8s =
                liveTier?.priceE8s ??
                (isYearly
                  ? calculateYearlyPriceE8s(plan.capacityGb)
                  : calculatePriceE8s(plan.capacityGb))
              const listPriceE8s =
                liveTier?.listPriceE8s ??
                deriveListPriceE8s(priceE8s, isYearly ? "yearly" : "monthly")
              const showDiscount = listPriceE8s > priceE8s
              const savePct = showDiscount
                ? Math.round(
                    (Number(listPriceE8s - priceE8s) / Number(listPriceE8s)) * 100
                  )
                : 0
              const popular = plan.popular ?? plan.capacityGb === BUCKET_POPULAR_TIER_GB

              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -2 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ type: "spring", stiffness: 340, damping: 28, delay: index * 0.04 }}
                  className="h-full"
                >
                  <Card
                    className={cn(
                      "relative h-full overflow-visible border-border/70 bg-card rounded-2xl shadow-sm transition-all duration-200 hover:border-border flex flex-col justify-between",
                      popular && "border-primary/50 shadow-md ring-1 ring-primary/30"
                    )}
                  >
                  {popular && (
                    <>
                      <ShineBorder
                        className="rounded-2xl z-0"
                        borderWidth={1.5}
                        duration={12}
                        shineColor={["#A07CFE", "#FE8FB5", "#FFBE7B"]}
                      />
                      <div className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap">
                        <div className="rounded-full bg-primary px-3.5 py-1 text-xs font-bold text-primary-foreground shadow-xs">
                          {plan.badge || t("mostPopular") || "Most Popular · Best Value"}
                        </div>
                      </div>
                    </>
                  )}

                  {!popular && plan.badge && (
                    <div className="absolute -top-3 right-4 z-10 whitespace-nowrap">
                      <Badge variant="outline" className="border-border/70 bg-transparent text-primary px-3 py-0.5 text-[10px] font-bold shadow-xs">
                        {plan.badge}
                      </Badge>
                    </div>
                  )}

                  <div>
                    <CardHeader className="space-y-3 pb-5 pt-7">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-2xl font-bold tracking-tight">{plan.name}</CardTitle>
                        <Badge variant="outline" className="border-border/70 bg-transparent text-primary font-mono text-xs font-semibold px-2.5 py-1">
                          {plan.capacityGb} GB
                        </Badge>
                      </div>

                      <p className="text-xs text-muted-foreground min-h-[32px] leading-relaxed">
                        {plan.tagline}
                      </p>

                      <div className="space-y-1 pt-1">
                        {showDiscount ? (
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground line-through tabular-nums">
                              {formatPriceDisplay(listPriceE8s, currency, icpUsd)}
                            </span>
                            <Badge variant="outline" className="border-border/70 bg-transparent text-primary px-1.5 py-0 text-[10px] font-bold">
                              {isYearly ? "SAVE 17% (2 MO FREE)" : `SAVE ${savePct}%`}
                            </Badge>
                          </div>
                        ) : null}

                        <div className="flex items-baseline gap-1.5">
                          <span className="text-4xl font-semibold text-foreground tabular-nums tracking-tight">
                            <AnimatedCounter
                              value={
                                showUsd
                                  ? (Number(priceE8s) / 100_000_000) * icpUsd
                                  : Number(priceE8s) / 100_000_000
                              }
                              decimals={2}
                              duration={0.6}
                              prefix={showUsd ? "$" : ""}
                              suffix={showUsd ? "" : " ICP"}
                            />
                          </span>
                          <span className="text-xs font-medium text-muted-foreground">
                            {isYearly ? t("perYear") : t("per30Days")}
                          </span>
                        </div>

                        {isYearly && (
                          <p className="text-[11px] text-success font-medium tabular-nums">
                            ≈ {formatMonthlyEquiv(priceE8s, currency, icpUsd)} {t("perMonthEquiv")}
                          </p>
                        )}
                      </div>

                      <div className="pt-1 text-xs text-muted-foreground flex items-center gap-1.5">
                        <Icon icon={KeyGlassIcon} className="size-3.5 text-primary shrink-0" />
                        <span className="truncate">{t("principalGated")}</span>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4 pt-0">
                      <div className="border-t border-border/50 pt-4">
                        <ul className="space-y-2.5">
                          {plan.features.map((feature, idx) => (
                            <li key={idx} className="flex items-start gap-2.5">
                              <Icon
                                icon={CircleCheckGlassIcon}
                                className="mt-0.5 size-4 shrink-0 text-primary"
                              />
                              <span className="text-xs text-muted-foreground leading-normal">
                                {feature}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </div>

                  <div className="p-6 pt-0">
                    <Button
                      className={cn(
                        "w-full rounded-xl cursor-pointer h-11 font-semibold gap-2",
                        popular ? "bg-primary text-primary-foreground shadow-md hover:bg-primary/90" : ""
                      )}
                      variant={popular ? "default" : "outline"}
                      size="lg"
                      nativeButton={false}
                      render={<Link href={`/bucket?storage=${plan.capacityGb}`} />}
                    >
                      <span>{t("getStarted") || "Get Started"}</span>
                    </Button>
                  </div>
                  </Card>
                </motion.div>
              )
            })}
          </div>

        <Card className="mt-6 border-border/70 bg-card/80 rounded-2xl">
          <CardContent className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-semibold text-foreground">Nano</span>
                <Badge variant="outline" className="border-border/70 bg-transparent text-primary font-mono text-xs">
                  20 MB
                </Badge>
                <Badge variant="outline" className="border-border/70 bg-transparent text-primary text-[10px]">
                  Starter Sandbox
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Try on-chain storage, API keys, and CDN delivery with minimal ICP. Coupon codes supported at checkout.
              </p>
            </div>
            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <div className="text-left sm:text-right">
                <p className="text-xl font-semibold text-foreground tabular-nums">
                  {formatPriceDisplay(nanoPriceE8s, currency, icpUsd)}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {isYearly ? "/ year" : "/ 30 days"}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="rounded-xl text-xs"
                nativeButton={false}
                render={<Link href="/icbucket/early-access" />}
              >
                Open Source Program
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl"
                nativeButton={false}
                render={<Link href="/bucket?storage=0" />}
              >
                Start Nano
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-border/60 bg-muted/20 p-5 space-y-2">
            <div className="flex items-center gap-2 text-foreground font-semibold text-sm">
              <Icon icon={KeyGlassIcon} className="size-4 text-primary" />
              <span>Sovereign Principal Ownership</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Every bucket is cryptographically anchored to your Internet Identity Principal. No root admin, centralized bot flag, or foreign entity can freeze or tamper with your storage canister.
            </p>
          </div>

          <div className="rounded-2xl border border-border/60 bg-muted/20 p-5 space-y-2">
            <div className="flex items-center gap-2 text-foreground font-semibold text-sm">
              <Icon icon={ClockGlassIcon} className="size-4 text-primary" />
              <span>Autonomous Time Stacking</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Renew anytime without losing a single second. Unused lease days stack directly onto your canister expiry. Choose annual upfront for 2 months free (~17% savings).
            </p>
          </div>

          <div className="rounded-2xl border border-border/60 bg-muted/20 p-5 space-y-2">
            <div className="flex items-center gap-2 text-foreground font-semibold text-sm">
              <Icon icon={CoinsGlassIcon} className="size-4 text-primary" />
              <span>Zero Egress Fees · Fair Use</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Say goodbye to surprise cloud invoices. Public Edge CDN delivery and direct canister streaming are 100% included in the base lease price with no per-gigabyte bandwidth charges.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
