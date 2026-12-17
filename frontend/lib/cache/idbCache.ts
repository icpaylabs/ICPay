import { deserializeWithBigInt, serializeWithBigInt } from "@/lib/cache/persistCache"

export const IDB_DB_NAME = "icpay-cache"
export const IDB_STORE_NAME = "kv"
export const IDB_DB_VERSION = 1
export const IDB_MAX_ENTRIES = 50
export const IDB_MAX_VALUE_CHARS = 512_000

export type IdbRecord = {
  key: string
  at: number
  touchedAt: number
  payload: string
}

let dbPromise: Promise<IDBDatabase | null> | null = null

export function buildIdbRecord(key: string, data: unknown, now = Date.now()): IdbRecord | null {
  try {
    const payload = serializeWithBigInt(data)
    if (payload.length > IDB_MAX_VALUE_CHARS) return null
    return { key, at: now, touchedAt: now, payload }
  } catch {
    return null
  }
}

export function parseIdbRecord<T>(
  record: IdbRecord | undefined,
  maxAgeMs: number,
  now = Date.now()
): { data: T; expired: boolean } | undefined {
  if (!record || typeof record.at !== "number" || typeof record.payload !== "string") {
    return undefined
  }
  if (now - record.at > maxAgeMs) {
    return { data: undefined as T, expired: true }
  }
  try {
    const data = deserializeWithBigInt<T>(record.payload)
    if (data === undefined) return undefined
    return { data, expired: false }
  } catch {
    return undefined
  }
}

export function selectLruEvictionKeys(
  entries: Pick<IdbRecord, "key" | "touchedAt">[],
  maxEntries = IDB_MAX_ENTRIES
): string[] {
  if (entries.length <= maxEntries) return []
  const overflow = entries.length - maxEntries
  return [...entries]
    .sort((a, b) => a.touchedAt - b.touchedAt)
    .slice(0, overflow)
    .map((entry) => entry.key)
}

function openCacheDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || typeof indexedDB === "undefined") {
    return Promise.resolve(null)
  }
  if (dbPromise) return dbPromise

  dbPromise = new Promise<IDBDatabase | null>((resolve) => {
    try {
      const request = indexedDB.open(IDB_DB_NAME, IDB_DB_VERSION)
      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains(IDB_STORE_NAME)) {
          db.createObjectStore(IDB_STORE_NAME, { keyPath: "key" })
        }
      }
      request.onsuccess = () => {
        const db = request.result
        db.onversionchange = () => {
          db.close()
          dbPromise = null
        }
        resolve(db)
      }
      request.onerror = () => {
        dbPromise = null
        resolve(null)
      }
    } catch {
      dbPromise = null
      resolve(null)
    }
  })

  return dbPromise
}

export async function idbRead<T>(key: string, maxAgeMs: number): Promise<T | undefined> {
  const db = await openCacheDb()
  if (!db) return undefined

  return new Promise<T | undefined>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE_NAME, "readwrite")
      const store = tx.objectStore(IDB_STORE_NAME)
      const req = store.get(key)
      req.onsuccess = () => {
        const rec = req.result as IdbRecord | undefined
        const parsed = parseIdbRecord<T>(rec, maxAgeMs)
        if (!parsed) {
          resolve(undefined)
          return
        }
        if (parsed.expired) {
          store.delete(key)
          resolve(undefined)
          return
        }
        if (rec) {
          store.put({ ...rec, touchedAt: Date.now() })
        }
        resolve(parsed.data)
      }
      req.onerror = () => resolve(undefined)
    } catch {
      resolve(undefined)
    }
  })
}

export async function idbWrite<T>(key: string, data: T): Promise<void> {
  const record = buildIdbRecord(key, data)
  if (!record) return
  const db = await openCacheDb()
  if (!db) return

  return new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE_NAME, "readwrite")
      const store = tx.objectStore(IDB_STORE_NAME)
      store.put(record)
      const listReq = store.getAll()
      listReq.onsuccess = () => {
        const all = (listReq.result as IdbRecord[]) ?? []
        const toDelete = selectLruEvictionKeys(all, IDB_MAX_ENTRIES)
        for (const victimKey of toDelete) {
          store.delete(victimKey)
        }
      }
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
      tx.onabort = () => resolve()
    } catch {
      resolve()
    }
  })
}

export async function idbDelete(key: string): Promise<void> {
  const db = await openCacheDb()
  if (!db) return

  return new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE_NAME, "readwrite")
      tx.objectStore(IDB_STORE_NAME).delete(key)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
      tx.onabort = () => resolve()
    } catch {
      resolve()
    }
  })
}

export async function idbClearAll(): Promise<void> {
  const db = await openCacheDb()
  if (!db) return

  return new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE_NAME, "readwrite")
      tx.objectStore(IDB_STORE_NAME).clear()
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
      tx.onabort = () => resolve()
    } catch {
      resolve()
    }
  })
}
