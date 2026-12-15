import { CAPACITY_TIERS_GB } from "@/lib/bucket/bucket"

const CYCLES_PER_GB_MONTH = 333_860_000_000n
const NANO_CYCLES_MONTH = 150_000_000_000n
const CYCLES_PER_ICP = 1_000_000_000_000n
const E8S_PER_ICP = 100_000_000n
const MARGIN_PERCENT = 60n
const LIST_MARGIN_PERCENT = 120n
const CENT_ICP_E8S = 1_000_000n

export const BUCKET_POPULAR_TIER_GB = 5

export type BucketPricingTier = {
  gb: number
  priceE8s: bigint
  listPriceE8s: bigint
  costE8s: bigint
  marginE8s: bigint
}

function roundToCentIcp(e8s: bigint): bigint {
  if (e8s <= CENT_ICP_E8S) return CENT_ICP_E8S
  return ((e8s + CENT_ICP_E8S - 1n) / CENT_ICP_E8S) * CENT_ICP_E8S
}

const NANO_COST_E8S = 670_000n

function priceWithMarginE8s(capacityGB: number, marginPercent: bigint): bigint {
  if (capacityGB === 0) {
    const cycles =
      marginPercent === LIST_MARGIN_PERCENT ? NANO_CYCLES_MONTH * 2n : NANO_CYCLES_MONTH
    return roundToCentIcp((cycles * E8S_PER_ICP) / CYCLES_PER_ICP)
  }
  const gb = BigInt(capacityGB)
  const cycles = gb * CYCLES_PER_GB_MONTH
  const withMargin = (cycles * (100n + marginPercent)) / 100n
  const preRound = (withMargin * E8S_PER_ICP) / CYCLES_PER_ICP
  return roundToCentIcp(preRound)
}

export function calculateCostE8s(capacityGB: number): bigint {
  if (capacityGB === 0) return NANO_COST_E8S
  const gb = BigInt(capacityGB)
  const cycles = gb * CYCLES_PER_GB_MONTH
  return (cycles * E8S_PER_ICP) / CYCLES_PER_ICP
}

export function calculatePriceE8s(capacityGB: number): bigint {
  return priceWithMarginE8s(capacityGB, MARGIN_PERCENT)
}

export function calculateListPriceE8s(capacityGB: number): bigint {
  return priceWithMarginE8s(capacityGB, LIST_MARGIN_PERCENT)
}

export function calculateYearlyPriceE8s(capacityGB: number): bigint {
  return calculatePriceE8s(capacityGB) * 10n
}

export function calculateYearlyListPriceE8s(capacityGB: number): bigint {
  return calculateListPriceE8s(capacityGB) * 12n
}

export function deriveListPriceE8s(
  priceE8s: bigint,
  period: "monthly" | "yearly"
): bigint {
  if (period === "yearly") {
    return roundToCentIcp((priceE8s * 12n) / 10n)
  }
  return roundToCentIcp(
    (priceE8s * (100n + LIST_MARGIN_PERCENT)) / (100n + MARGIN_PERCENT)
  )
}

export function buildPricingTier(gb: number, priceE8s: bigint): BucketPricingTier {
  const costE8s = calculateCostE8s(gb)
  const listPriceE8s = deriveListPriceE8s(priceE8s, "monthly")
  return { gb, priceE8s, listPriceE8s, costE8s, marginE8s: priceE8s - costE8s }
}

export function buildYearlyPricingTier(gb: number, yearlyPriceE8s: bigint): BucketPricingTier {
  const costE8s = calculateCostE8s(gb) * 12n
  const listPriceE8s = deriveListPriceE8s(yearlyPriceE8s, "yearly")
  return { gb, priceE8s: yearlyPriceE8s, listPriceE8s, costE8s, marginE8s: yearlyPriceE8s - costE8s }
}

export function buildEstimatedPricingTiers(): BucketPricingTier[] {
  return CAPACITY_TIERS_GB.map((gb) => buildPricingTier(gb, calculatePriceE8s(gb)))
}

export function buildEstimatedYearlyPricingTiers(): BucketPricingTier[] {
  return CAPACITY_TIERS_GB.map((gb) => buildYearlyPricingTier(gb, calculateYearlyPriceE8s(gb)))
}
