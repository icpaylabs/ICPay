import { Principal } from "@icp-sdk/core/principal"

type Envelope<T> = {
  at: number
  data: T
}

export function serializeWithBigInt(value: unknown): string {
  return JSON.stringify(value, function (key, val) {
    const raw =
      key && this && typeof this === "object"
        ? (this as Record<string, unknown>)[key]
        : val
    if (typeof raw === "bigint") return { __bi: raw.toString() }
    if (
      raw &&
      typeof raw === "object" &&
      "_isPrincipal" in raw &&
      typeof (raw as { toText?: unknown }).toText === "function"
    ) {
      return { __principal: (raw as Principal).toText() }
    }
    if (raw instanceof Uint8Array) return { __u8: Array.from(raw) }
    return val
  })
}

export function deserializeWithBigInt<T>(raw: string): T | undefined {
  return JSON.parse(raw, (_key, val) => {
    if (!val || typeof val !== "object") return val
    if ("__bi" in val && typeof val.__bi === "string") {
      return BigInt(val.__bi)
    }
    if ("__principal" in val && typeof val.__principal === "string") {
      return Principal.fromText(val.__principal)
    }
    if ("__u8" in val && Array.isArray(val.__u8)) {
      return new Uint8Array(val.__u8)
    }
    if (
      "_isPrincipal" in val &&
      val._isPrincipal === true &&
      "_arr" in val &&
      val._arr &&
      typeof val._arr === "object"
    ) {
      const bytes = Object.values(val._arr as Record<string, number>)
      return Principal.fromUint8Array(new Uint8Array(bytes))
    }
    return val
  }) as T
}

export function readCache<T>(key: string, maxAgeMs: number): T | undefined {
  if (typeof window === "undefined") return undefined
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return undefined
    const parsed = deserializeWithBigInt<Envelope<T>>(raw)
    if (!parsed || typeof parsed.at !== "number") return undefined
    if (Date.now() - parsed.at > maxAgeMs) return undefined
    return parsed.data
  } catch {
    return undefined
  }
}

export function writeCache<T>(key: string, data: T): void {
  if (typeof window === "undefined") return
  try {
    const payload: Envelope<T> = { at: Date.now(), data }
    localStorage.setItem(key, serializeWithBigInt(payload))
  } catch {
  }
}

export function removeCache(key: string): void {
  if (typeof window === "undefined") return
  try {
    localStorage.removeItem(key)
  } catch {
  }
}

export function readCacheMap<K, V>(key: string, maxAgeMs: number): Map<K, V> | undefined {
  const entries = readCache<[K, V][]>(key, maxAgeMs)
  if (!entries) return undefined
  return new Map(entries)
}

export function writeCacheMap<K, V>(key: string, map: Map<K, V>): void {
  writeCache(key, Array.from(map.entries()))
}
