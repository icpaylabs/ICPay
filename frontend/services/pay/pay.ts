import { parseIcp, memoByteLength, MEMO_MAX_BYTES } from "@/lib/wallet/utils"
import { profileUrlFor } from "@/lib/profile/url"
import { validateUsername } from "@/lib/profile/username"
import { isReservedHandle } from "@/lib/profile/reservedHandles"

export type PaymentRequest = {
  username: string
  amount?: bigint
  memo?: string
  redirect?: string
}

const AMOUNT_PARAM = "amount"
const MEMO_PARAM = "memo"
const REDIRECT_PARAM = "redirect"

export function sanitizeRedirectUrl(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  let url: URL
  try {
    url = new URL(trimmed)
  } catch {
    return null
  }

  if (url.username || url.password) return null

  const isLocalHttp =
    url.protocol === "http:" &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1")

  if (url.protocol !== "https:" && !isLocalHttp) return null

  return url.toString()
}

export function buildSuccessRedirectUrl(
  redirectUrl: string,
  params: { blockIndex: bigint; username: string; amount: bigint; memo?: string }
): string | null {
  const safe = sanitizeRedirectUrl(redirectUrl)
  if (!safe) return null

  const url = new URL(safe)
  url.searchParams.set("status", "success")
  url.searchParams.set("blockIndex", params.blockIndex.toString())
  url.searchParams.set("to", params.username)
  url.searchParams.set("amount", toDecimalIcp(params.amount))
  if (params.memo) url.searchParams.set("memo", params.memo)
  return url.toString()
}

function toDecimalIcp(e8s: bigint): string {
  const whole = e8s / 100_000_000n
  const fraction = (e8s % 100_000_000n).toString().padStart(8, "0").replace(/0+$/, "")
  return fraction ? `${whole}.${fraction}` : `${whole}`
}

export function buildPaymentLink(req: PaymentRequest): string {
  const username = req.username.trim().toLowerCase()
  if (validateUsername(username) !== null || isReservedHandle(username)) {
    throw new Error(`not a payable username: ${req.username}`)
  }

  const url = new URL(profileUrlFor(username))
  if (req.amount !== undefined) {
    if (req.amount <= 0n) throw new Error("amount must be positive")
    url.searchParams.set(AMOUNT_PARAM, toDecimalIcp(req.amount))
  }

  const memo = req.memo?.trim()
  if (memo) {
    if (memoByteLength(memo) > MEMO_MAX_BYTES) throw new Error("memo too long")
    url.searchParams.set(MEMO_PARAM, memo)
  }

  if (req.redirect !== undefined) {
    const safeRedirect = sanitizeRedirectUrl(req.redirect)
    if (!safeRedirect) throw new Error("invalid redirect url")
    url.searchParams.set(REDIRECT_PARAM, safeRedirect)
  }

  return url.toString()
}

export function parsePaymentLink(raw: string): PaymentRequest | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  let url: URL
  try {
    url = new URL(trimmed, "https://icpay.app")
  } catch {
    return null
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") return null

  const segments = url.pathname.split("/").filter(Boolean)
  if (segments.length !== 1) return null

  const username = decodeURIComponent(segments[0]).replace(/^@/, "").toLowerCase()
  if (validateUsername(username) !== null || isReservedHandle(username)) return null

  const req: PaymentRequest = { username }

  const rawAmount = url.searchParams.get(AMOUNT_PARAM)
  if (rawAmount) {
    const amount = parseIcp(rawAmount)
    if (amount !== null) req.amount = amount
  }

  const memo = url.searchParams.get(MEMO_PARAM)?.trim()
  if (memo && memoByteLength(memo) <= MEMO_MAX_BYTES) req.memo = memo

  const rawRedirect = url.searchParams.get(REDIRECT_PARAM)
  if (rawRedirect) {
    const safeRedirect = sanitizeRedirectUrl(rawRedirect)
    if (safeRedirect) req.redirect = safeRedirect
  }

  return req
}

export function amountFieldValue(amount: bigint): string {
  return toDecimalIcp(amount)
}
