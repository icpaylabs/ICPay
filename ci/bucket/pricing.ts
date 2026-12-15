import { BACKEND, CANISTER, icpOut } from "../lib.ts"

function flag(name: string): string | undefined {
  const prefix = `--${name}=`
  const match = process.argv.find((a) => a.startsWith(prefix))
  return match ? match.slice(prefix.length) : undefined
}

const marginRaw = flag("margin")
const nanoXdrRaw = flag("nano-xdr")

if (!marginRaw && !nanoXdrRaw) {
  console.log(icpOut(["canister", "call", CANISTER, "getBucketPricing", "()"], BACKEND).trim())
  process.exit(0)
}

const marginOpt = marginRaw ? `opt (${Math.round(Number(marginRaw))} : nat)` : "null"
const nanoOpt = nanoXdrRaw
  ? `opt (${Math.round(Number(nanoXdrRaw) * 1_000_000_000_000)} : nat)`
  : "null"

console.log(
  icpOut(
    ["canister", "call", CANISTER, "setBucketPricing", `(${marginOpt}, ${nanoOpt})`],
    BACKEND
  ).trim()
)
