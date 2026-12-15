import { BACKEND, CANISTER, arg, icpOut } from "../lib.ts"

const NANO_BYTES = 20_000_000
const DAY_NS = 86_400_000_000_000n

function flag(name: string): string | undefined {
  const prefix = `--${name}=`
  const match = process.argv.find((a) => a.startsWith(prefix))
  return match ? match.slice(prefix.length) : undefined
}

function hasFlag(name: string): boolean {
  return process.argv.includes(`--${name}`)
}

function parseIsoNs(raw: string, label: string): bigint {
  const ms = Date.parse(raw)
  if (Number.isNaN(ms)) {
    console.error(`Invalid ${label} date "${raw}". Use ISO format e.g. 2026-12-20T00:00:00Z`)
    process.exit(1)
  }
  return BigInt(ms) * 1_000_000n
}

function callCanister(method: string, candidArgs: string): string {
  return icpOut(["canister", "call", CANISTER, method, candidArgs], BACKEND).trim()
}

function parsePeriodOpt(raw: string | undefined): string {
  if (!raw) return "null"
  const norm = raw.toLowerCase()
  if (norm === "monthly") return "opt variant { Monthly }"
  if (norm === "yearly" || norm === "annual") return "opt variant { Yearly }"
  if (norm === "any") return "opt variant { Any }"
  console.error(`Invalid --period="${raw}". Use monthly, yearly, or any.`)
  process.exit(1)
}

function printUsage(): never {
  console.log(`Usage:
  npm run ci bucket:coupon -- list [--local]
  npm run ci bucket:coupon -- create <CODE> --discount=<1-100> --max-uses=<N> --days=<D> [--nano-only] [--period=monthly|yearly|any] [--starts=<ISO>] [--local]
  npm run ci bucket:coupon -- update <CODE> [--discount=<1-100>] [--max-uses=<N>] [--days=<D>] [--starts=<ISO>] [--nano-only|--any-tier] [--period=monthly|yearly|any] [--active=true|false] [--local]
  npm run ci bucket:coupon -- disable <CODE> [--local]`)
  process.exit(1)
}

const sub = arg(0)
if (!sub) printUsage()

if (sub === "list") {
  console.log(callCanister("listBucketCoupons", "()"))
  process.exit(0)
}

if (sub === "disable") {
  const code = arg(1)
  if (!code) printUsage()
  console.log(callCanister("disableBucketCoupon", `("${code.replaceAll('"', "")}")`))
  process.exit(0)
}

if (sub === "create") {
  const code = arg(1)
  const discount = Number(flag("discount") ?? "")
  const maxUses = Number(flag("max-uses") ?? "1")
  const days = Number(flag("days") ?? "30")
  if (!code || !Number.isFinite(discount) || discount < 1 || discount > 100) printUsage()
  if (!Number.isFinite(maxUses) || maxUses < 1) printUsage()
  if (!Number.isFinite(days) || days < 1) printUsage()

  const nowNs = BigInt(Date.now()) * 1_000_000n
  const startsRaw = flag("starts")
  const startsOpt = startsRaw ? `opt (${parseIsoNs(startsRaw, "starts")} : int)` : "null"
  const baseNs = startsRaw ? parseIsoNs(startsRaw, "starts") : nowNs
  const expiresAt = baseNs + BigInt(Math.round(days)) * DAY_NS
  const capOpt = hasFlag("nano-only") || discount > 80 ? `opt (${NANO_BYTES} : nat)` : "null"
  const periodOpt = parsePeriodOpt(flag("period"))

  const candid = `(record {
    code = "${code.replaceAll('"', "")}";
    discountPct = ${Math.round(discount)} : nat;
    maxCapacityBytes = ${capOpt};
    maxUses = ${Math.round(maxUses)} : nat;
    startsAt = ${startsOpt};
    expiresAt = ${expiresAt} : int;
    allowedPeriod = ${periodOpt};
  })`
  console.log(callCanister("createBucketCoupon", candid))
  process.exit(0)
}

if (sub === "update") {
  const code = arg(1)
  if (!code) printUsage()

  const discountRaw = flag("discount")
  const maxUsesRaw = flag("max-uses")
  const daysRaw = flag("days")
  const startsRaw = flag("starts")
  const activeRaw = flag("active")

  const discountOpt = discountRaw ? `opt (${Math.round(Number(discountRaw))} : nat)` : "null"
  const maxUsesOpt = maxUsesRaw ? `opt (${Math.round(Number(maxUsesRaw))} : nat)` : "null"
  const startsOpt = startsRaw ? `opt (${parseIsoNs(startsRaw, "starts")} : int)` : "null"
  const expiresOpt = daysRaw
    ? `opt (${BigInt(Date.now()) * 1_000_000n + BigInt(Math.round(Number(daysRaw))) * DAY_NS} : int)`
    : "null"
  const capOpt = hasFlag("nano-only")
    ? `opt (opt (${NANO_BYTES} : nat))`
    : hasFlag("any-tier")
      ? "opt (null)"
      : "null"
  const activeOpt =
    activeRaw === "true" ? "opt true" : activeRaw === "false" ? "opt false" : "null"
  const periodOpt = parsePeriodOpt(flag("period"))

  const candid = `("${code.replaceAll('"', "")}", record {
    discountPct = ${discountOpt};
    maxCapacityBytes = ${capOpt};
    maxUses = ${maxUsesOpt};
    startsAt = ${startsOpt};
    expiresAt = ${expiresOpt};
    active = ${activeOpt};
    allowedPeriod = ${periodOpt};
  })`
  console.log(callCanister("updateBucketCoupon", candid))
  process.exit(0)
}

printUsage()
