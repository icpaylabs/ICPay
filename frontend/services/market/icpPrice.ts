import type { Identity } from "@icp-sdk/core/agent"
import { Principal } from "@icp-sdk/core/principal"
import { CmcCanister } from "@icp-sdk/canisters/cmc"
import { ICP_PRICE_CACHE, ICP_PRICE_ENDPOINTS } from "@/constant/market/config"
import type { IcpPrice } from "@/lib/market/icpPrice"
import { createAgent } from "@/services/icp"
import { CMC_CANISTER_ID, icpUsdFromCyclesRate } from "@/services/chainkey/constants"

export function parseIcApiSeriesNumber(json: unknown, field: string): number | null {
  if (!json || typeof json !== "object") return null
  const series = (json as Record<string, unknown>)[field]
  if (!Array.isArray(series) || series.length === 0) return null
  const latest = series[series.length - 1]
  if (!Array.isArray(latest) || latest.length < 2) return null
  const parsed = Number(latest[1])
  return Number.isFinite(parsed) ? parsed : null
}

async function fetchIcApiIcp(): Promise<IcpPrice> {
  const [rateRes, changeRes] = await Promise.all([
    fetch(ICP_PRICE_ENDPOINTS.icApiRate),
    fetch(ICP_PRICE_ENDPOINTS.icApiChange24h).catch(() => null),
  ])
  if (!rateRes.ok) throw new Error(String(rateRes.status))
  const rateJson: unknown = await rateRes.json()
  const usd = parseIcApiSeriesNumber(rateJson, "icp_usd_rate")
  if (usd === null || usd <= 0) throw new Error("ic-api-rate")

  let change24h = 0
  if (changeRes?.ok) {
    const changeJson: unknown = await changeRes.json().catch(() => null)
    change24h = parseIcApiSeriesNumber(changeJson, "percent_change_24h") ?? 0
  }

  return { usd, change24h, marketCap: 0, volume24h: 0 }
}

async function fetchCoinGeckoXdr(): Promise<number> {
  const res = await fetch(ICP_PRICE_ENDPOINTS.coinGeckoXdr)
  if (!res.ok) throw new Error(String(res.status))
  const json = await res.json()
  const usd = json?.["special-drawing-rights"]?.usd
  if (typeof usd !== "number") throw new Error("xdr")
  return usd
}

async function fetchCoinGeckoIcp(): Promise<IcpPrice> {
  const res = await fetch(ICP_PRICE_ENDPOINTS.coinGeckoIcp)
  if (!res.ok) throw new Error(String(res.status))
  const json = await res.json()
  const row = json?.["internet-computer"]
  if (typeof row?.usd !== "number") throw new Error("icp")
  return {
    usd: row.usd,
    change24h: row.usd_24h_change ?? 0,
    marketCap: row.usd_market_cap ?? 0,
    volume24h: row.usd_24h_vol ?? 0,
  }
}

async function fetchCmcIcp(identity?: Identity): Promise<IcpPrice> {
  const agent = await createAgent(identity)
  const cmc = CmcCanister.create({
    agent,
    canisterId: Principal.fromText(CMC_CANISTER_ID),
  })
  const [xdrPermyriadPerIcp, xdrUsd] = await Promise.all([
    cmc.getIcpToCyclesConversionRate({ certified: false }),
    fetchCoinGeckoXdr().catch(() => ICP_PRICE_CACHE.fallbackXdrUsd),
  ])
  const usd = icpUsdFromCyclesRate(xdrPermyriadPerIcp, xdrUsd)
  return { usd, change24h: 0, marketCap: 0, volume24h: 0 }
}

export async function fetchIcpPrice(identity?: Identity): Promise<IcpPrice> {
  try {
    return await fetchIcApiIcp()
  } catch {
    try {
      return await fetchCoinGeckoIcp()
    } catch {
      return fetchCmcIcp(identity)
    }
  }
}
