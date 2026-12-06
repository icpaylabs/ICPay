const FLAG_CDN = "https://cdn.jsdelivr.net/gh/lipis/flag-icons/flags/4x3"
const STORAGE_PREFIX = "icpay:flag-svg:v1:"
const MAX_MEMORY_CACHE = 128

const memoryCache = new Map<string, string>()
const pendingFetches = new Map<string, Promise<string | null>>()
let prewarmed = false

export function flagCdnUrl(country: string): string {
  return `${FLAG_CDN}/${country.toLowerCase()}.svg`
}

export function getMemoryCachedFlag(country: string): string | undefined {
  return memoryCache.get(country.toLowerCase())
}

function setMemoryCache(code: string, dataUrl: string) {
  if (memoryCache.size >= MAX_MEMORY_CACHE) {
    const firstKey = memoryCache.keys().next().value
    if (firstKey) memoryCache.delete(firstKey)
  }
  memoryCache.set(code, dataUrl)
}

function readStorageCache(code: string): string | null {
  if (typeof window === "undefined") return null
  try {
    return window.localStorage.getItem(`${STORAGE_PREFIX}${code}`)
  } catch {
    return null
  }
}

function writeStorageCache(code: string, dataUrl: string) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${code}`, dataUrl)
  } catch {
    // Ignore storage quota errors
  }
}

export async function loadFlagDataUrl(country: string): Promise<string | null> {
  const code = country.toLowerCase()
  const inMemory = memoryCache.get(code)
  if (inMemory) return inMemory

  const stored = readStorageCache(code)
  if (stored) {
    setMemoryCache(code, stored)
    return stored
  }

  const existing = pendingFetches.get(code)
  if (existing) return existing

  const promise = (async () => {
    try {
      const res = await fetch(flagCdnUrl(code), { cache: "force-cache" })
      if (!res.ok) return null
      const svg = await res.text()
      if (!svg.includes("<svg")) return null
      const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
      setMemoryCache(code, dataUrl)
      writeStorageCache(code, dataUrl)
      return dataUrl
    } catch {
      return null
    } finally {
      pendingFetches.delete(code)
    }
  })()

  pendingFetches.set(code, promise)
  return promise
}

export function prewarmFlags(countries: readonly string[]) {
  if (prewarmed || typeof window === "undefined") return
  prewarmed = true
  for (const country of countries) {
    void loadFlagDataUrl(country)
  }
}
