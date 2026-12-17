const IC_API_BASE = "https://ic-api.internetcomputer.org/api/v3"

export const ICP_PRICE_ENDPOINTS = {
  icApiRate: `${IC_API_BASE}/icp-usd-rate`,
  icApiChange24h: `${IC_API_BASE}/icp-usd-percent-change-24h`,
  icApiXdrRate: `${IC_API_BASE}/icp-xdr-conversion-rates?step=600`,
  coinGeckoIcp:
    "https://api.coingecko.com/api/v3/simple/price?ids=internet-computer&vs_currencies=usd&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true",
  coinGeckoXdr:
    "https://api.coingecko.com/api/v3/simple/price?ids=special-drawing-rights&vs_currencies=usd",
} as const

export const ICP_PRICE_CACHE = {
  swrKey: "icp-price",
  cacheKey: "icpay:market:icp-price",
  maxAgeMs: 5 * 60_000,
  dedupingIntervalMs: 300_000,
  fallbackXdrUsd: 1.35,
} as const
