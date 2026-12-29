import {
  HttpAgent,
  AnonymousIdentity,
  type Identity,
  type UpdateOptions,
  type PollingOptions,
} from "@icp-sdk/core/agent"
import { Principal } from "@icp-sdk/core/principal"

const LOCAL_IC_HOST = "http://127.0.0.1:4943"
const IC_HOST = "https://icp0.io"
const LOCAL_CANISTER_ID = "u6s2n-gx777-77774-qaaba-cai"
const MAINNET_CANISTER_ID = "6vbhm-nqaaa-aaaan-q6muq-cai"
const MAINNET_TRADE_CANISTER_ID = "gomfy-saaaa-aaaan-q6onq-cai"
const LOCAL_II_CANISTER_ID = "rdmx6-jaaaa-aaaaa-aaadq-cai"
const PINNED_DERIVATION_ORIGIN = "https://63dke-waaaa-aaaan-q6mvq-cai.icp0.io"

export function getIsLocal(): boolean {
  if (typeof window === "undefined") return false
  if ((process.env.NEXT_PUBLIC_IC_NETWORK ?? "ic") === "ic") return false
  const hostname = window.location.hostname
  return hostname === "localhost" || hostname === "127.0.0.1"
}

export function getHost(): string {
  return getIsLocal() ? LOCAL_IC_HOST : IC_HOST
}

let cachedAgent: HttpAgent | null = null
let cachedFor: Identity | null = null
let inFlightUpdates = 0

/**
 * Long updates (executeTrade) often finish after the /api/v4 sync window.
 * Gateways then return certificate status "processing"; @icp-sdk/core throws
 * UnexpectedV4StatusErrorCode instead of polling — while the canister still
 * completes. Prefer async submit + poll so the client waits for replied.
 */
export function preferAsyncUpdates(agent: HttpAgent): HttpAgent {
  const original = agent.update.bind(agent)
  agent.update = (
    canisterId: Principal | string,
    fields: UpdateOptions,
    pollingOptions?: PollingOptions
  ) => {
    inFlightUpdates += 1
    return original(
      canisterId,
      { ...fields, callSync: fields.callSync ?? false },
      pollingOptions
    )
      .catch((err: unknown) => {
        if (err && typeof err === "object" && "code" in err) {
          const code = (err as { code?: { callContext?: Record<string, unknown> } }).code
          if (code && !code.callContext?.effectiveTarget) {
            const cid = typeof canisterId === "string" ? Principal.fromText(canisterId) : canisterId
            const effectiveTarget = fields.effectiveTarget ?? {
              canisterId: fields.effectiveCanisterId
                ? Principal.from(fields.effectiveCanisterId)
                : cid,
            }
            code.callContext = {
              ...(code.callContext ?? {}),
              canisterId: cid,
              methodName: fields.methodName,
              effectiveTarget,
            }
          }
        }
        throw err
      })
      .finally(() => {
        inFlightUpdates = Math.max(0, inFlightUpdates - 1)
      })
  }
  return agent
}

export async function createIsolatedAgent(identity?: Identity): Promise<HttpAgent> {
  const host = getHost()
  const agent = preferAsyncUpdates(HttpAgent.createSync({ identity, host }))
  if (getIsLocal()) {
    await agent.fetchRootKey()
  }
  return agent
}

export async function createAgent(identity?: Identity): Promise<HttpAgent> {
  if (cachedAgent) {
    if (cachedFor !== (identity ?? null)) {
      if (inFlightUpdates > 0) {
        return createIsolatedAgent(identity)
      }
      if (identity) {
        cachedAgent.replaceIdentity(identity)
      } else {
        cachedAgent.replaceIdentity(new AnonymousIdentity())
      }
      cachedFor = identity ?? null
    }
    return cachedAgent
  }

  const agent = await createIsolatedAgent(identity)
  cachedAgent = agent
  cachedFor = identity ?? null
  return agent
}

export function clearAgentCache(): void {
  if (cachedAgent) {
    cachedAgent.invalidateIdentity()
  }
  cachedAgent = null
  cachedFor = null
}

export const WALLET_CANISTER_ID = getIsLocal()
  ? LOCAL_CANISTER_ID
  : process.env.NEXT_PUBLIC_WALLET_CANISTER_ID ?? MAINNET_CANISTER_ID

export const TRADE_CANISTER_ID =
  process.env.NEXT_PUBLIC_TRADE_CANISTER_ID ?? MAINNET_TRADE_CANISTER_ID

export function getIdentityProvider(): string {
  if (getIsLocal()) return withAuthorizePath(`http://${LOCAL_II_CANISTER_ID}.localhost:4943`)
  return withAuthorizePath(process.env.NEXT_PUBLIC_II_URL ?? "https://id.ai")
}

/**
 * The legacy ceremony lives at the origin root with a `#authorize` hash and
 * speaks the postMessage handshake the native bridge needs. The path form
 * (`/authorize`) is the ICRC-29 ceremony: it ignores that handshake, so the
 * bridge must not append its hash to it or the popup renders blank.
 */
export function getLegacyIdentityProvider(): string {
  const provider = getIdentityProvider()
  if (provider.includes("#")) return provider
  return `${provider.replace(/\/authorize\/?$/, "")}/#authorize`
}

export const II_ALLOWED_ORIGINS = [
  "https://id.ai",
  "https://identity.internetcomputer.org",
  "https://identity.ic0.app",
] as const

function withAuthorizePath(url: string): string {
  if (url.includes("#")) return url
  const base = url.replace(/\/$/, "")
  return base.endsWith("/authorize") ? base : `${base}/authorize`
}

const ALTERNATIVE_ORIGINS = [
  "https://ic-pay.vercel.app",
  "https://icpay.app",
  "https://www.icpay.app",
  "https://icpay.cloud",
  "https://www.icpay.cloud",
  "https://63dke-waaaa-aaaan-q6mvq-cai.raw.icp0.io",
  "http://localhost:3030",
]

// Permanently pinned derivation origin. Changing this value alters
// every existing user's principal and permanently strands user funds.
export function getDerivationOrigin(): string | undefined {
  const origin = process.env.NEXT_PUBLIC_DERIVATION_ORIGIN || PINNED_DERIVATION_ORIGIN
  if (typeof window === "undefined") return origin
  const here = window.location.origin
  if (here === origin) return origin
  return ALTERNATIVE_ORIGINS.includes(here) ? origin : undefined
}
