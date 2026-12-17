import { IDB_CONFIG } from "@/constant/idb/config"
import { deserializeWithBigInt, serializeWithBigInt } from "@/lib/cache/persistCache"

export type IdbRecord = {
  key: string
  at: number
  touchedAt: number
  payload: string
}

let dbPromise: Promise<IDBDatabase | null> | null = null
const memoryCache = new Map<string, { data: unknown; at: number }>()

function setMemoryEntry(key: string, data: unknown, at: number) {
  memoryCache.delete(key)
  memoryCache.set(key, { data, at })
  while (memoryCache.size > IDB_CONFIG.maxEntries) {
    const oldest = memoryCache.keys().next().value
    if (oldest === undefined) break
    memoryCache.delete(oldest)
  }
}

export function idbReadSync<T>(key: string, maxAgeMs: number): T | undefined {
  const entry = memoryCache.get(key)
  if (!entry) return undefined
  if (Date.now() - entry.at > maxAgeMs) {
    memoryCache.delete(key)
    return undefined
  }
  return entry.data as T
}

export function buildIdbRecord(key: string, data: unknown, now = Date.now()): IdbRecord | null {
  try {
    const payload = serializeWithBigInt(data)
    if (payload.length > IDB_CONFIG.maxValueChars) return null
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
  maxEntries = IDB_CONFIG.maxEntries
): string[] {
  const overflow = entries.length - maxEntries
  if (overflow <= 0) return []
  if (overflow === 1) {
    let oldest = entries[0]
    for (let i = 1; i < entries.length; i++) {
      if (entries[i].touchedAt < oldest.touchedAt) {
        oldest = entries[i]
      }
    }
    return [oldest.key]
  }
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
      const request = indexedDB.open(IDB_CONFIG.dbName, IDB_CONFIG.version)
      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains(IDB_CONFIG.storeName)) {
          db.createObjectStore(IDB_CONFIG.storeName, { keyPath: "key" })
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
      const tx = db.transaction(IDB_CONFIG.storeName, "readwrite")
      const store = tx.objectStore(IDB_CONFIG.storeName)
      const req = store.get(key)
      req.onsuccess = () => {
        const rec = req.result as IdbRecord | undefined
        const parsed = parseIdbRecord<T>(rec, maxAgeMs)
        if (!parsed) {
          resolve(undefined)
          return
        }
        if (parsed.expired) {
          memoryCache.delete(key)
          store.delete(key)
          resolve(undefined)
          return
        }
        if (rec) {
          setMemoryEntry(key, parsed.data, rec.at)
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
  const now = Date.now()
  setMemoryEntry(key, data, now)
  const record = buildIdbRecord(key, data, now)
  if (!record) return
  const db = await openCacheDb()
  if (!db) return

  return new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_CONFIG.storeName, "readwrite")
      const store = tx.objectStore(IDB_CONFIG.storeName)
      store.put(record)
      const listReq = store.getAll()
      listReq.onsuccess = () => {
        const all = (listReq.result as IdbRecord[]) ?? []
        const toDelete = selectLruEvictionKeys(all, IDB_CONFIG.maxEntries)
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
  memoryCache.delete(key)
  const db = await openCacheDb()
  if (!db) return

  return new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_CONFIG.storeName, "readwrite")
      tx.objectStore(IDB_CONFIG.storeName).delete(key)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
      tx.onabort = () => resolve()
    } catch {
      resolve()
    }
  })
}

export async function idbClearAll(): Promise<void> {
  memoryCache.clear()
  const db = await openCacheDb()
  if (!db) return

  return new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_CONFIG.storeName, "readwrite")
      tx.objectStore(IDB_CONFIG.storeName).clear()
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
      tx.onabort = () => resolve()
    } catch {
      resolve()
    }
  })
}
