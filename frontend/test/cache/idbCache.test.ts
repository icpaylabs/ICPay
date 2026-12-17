import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { IDB_CONFIG } from "@/constant/idb/config"
import {
  buildIdbRecord,
  idbDelete,
  idbReadSync,
  idbWrite,
  parseIdbRecord,
  selectLruEvictionKeys,
} from "@/lib/cache/idbCache"

const sample = {
  items: [{ id: "tx-1", amount: 123_456_789n }],
  total: 1n,
}

const rec = buildIdbRecord("k1", sample, 10_000)
assert.ok(rec)
assert.equal(rec.key, "k1")
assert.equal(rec.at, 10_000)

const hit = parseIdbRecord<typeof sample>(rec, 60_000, 20_000)
assert.ok(hit && !hit.expired)
assert.equal(hit.data.total, 1n)
assert.equal(hit.data.items[0].amount, 123_456_789n)

const stale = parseIdbRecord<typeof sample>(rec, 5_000, 20_000)
assert.ok(stale && stale.expired)

const huge = { blob: "x".repeat(IDB_CONFIG.maxValueChars + 100) }
assert.equal(buildIdbRecord("too-big", huge, 10_000), null)

const singleOverflow = Array.from({ length: IDB_CONFIG.maxEntries + 1 }, (_, i) => ({
  key: `k-${i}`,
  touchedAt: i === 7 ? 500 : 1_000 + i,
}))
assert.deepEqual(
  selectLruEvictionKeys(singleOverflow, IDB_CONFIG.maxEntries),
  ["k-7"]
)

const entries = Array.from({ length: IDB_CONFIG.maxEntries + 4 }, (_, i) => ({
  key: `k-${i}`,
  touchedAt: 1_000 + i,
}))
assert.deepEqual(selectLruEvictionKeys(entries, IDB_CONFIG.maxEntries), [
  "k-0",
  "k-1",
  "k-2",
  "k-3",
])

const frontendRoot = join(import.meta.dirname, "..", "..")
const publicDir = join(frontendRoot, "public")
assert.equal(existsSync(join(publicDir, "_headers")), false)
assert.ok(existsSync(join(publicDir, "_redirects")))
assert.ok(
  readFileSync(join(publicDir, "_redirects"), "utf8").includes("/* /index.html 200")
)

const icAssetsRaw = readFileSync(join(publicDir, ".ic-assets.json5"), "utf8")
const icAssetsParsed = JSON.parse(
  icAssetsRaw.replace(/^\s*\/\/.*$/gm, "")
) as Array<{
  match: string
  headers?: Record<string, string>
}>

const reservedIcHeaders = [
  "Content-Length",
  "Content-Encoding",
  "ETag",
  "Transfer-Encoding",
  "Accept-Ranges",
  "Content-Range",
  "IC-Certificate",
  "IC-CertificateExpression",
  "Location",
]

for (const rule of icAssetsParsed) {
  for (const h of Object.keys(rule.headers ?? {})) {
    assert.equal(
      reservedIcHeaders.includes(h),
      false,
      `Reserved header ${h} found in .ic-assets.json5 rule ${rule.match}`
    )
  }
}

const htmlRule = icAssetsParsed.find((r) => r.match === "**/*.html")
assert.ok(htmlRule?.headers)
assert.equal(
  htmlRule.headers["Strict-Transport-Security"],
  "max-age=31536000; includeSubDomains"
)
assert.equal(htmlRule.headers["Cross-Origin-Resource-Policy"], "same-origin")
assert.equal(
  htmlRule.headers["Cross-Origin-Opener-Policy"],
  "same-origin-allow-popups"
)

const vercelConfig = JSON.parse(
  readFileSync(join(frontendRoot, "vercel.json"), "utf8")
) as {
  headers: Array<{
    source: string
    headers: Array<{ key: string; value: string }>
  }>
}
const rootVercelHeaders = vercelConfig.headers.find((h) => h.source === "/(.*)")
assert.ok(rootVercelHeaders)
const vercelMap = new Map(rootVercelHeaders.headers.map((h) => [h.key, h.value]))
assert.equal(
  vercelMap.get("Content-Security-Policy"),
  htmlRule.headers["Content-Security-Policy"]
)
assert.equal(
  vercelMap.get("Strict-Transport-Security"),
  "max-age=31536000; includeSubDomains"
)
assert.equal(vercelMap.get("Cross-Origin-Resource-Policy"), "same-origin")

await idbWrite("sync-k1", { value: 42n })
assert.deepEqual(idbReadSync<{ value: bigint }>("sync-k1", 60_000), { value: 42n })
assert.equal(idbReadSync<{ value: bigint }>("sync-k1", -1), undefined)
await idbDelete("sync-k1")
assert.equal(idbReadSync<{ value: bigint }>("sync-k1", 60_000), undefined)

console.log("IndexedDB LRU + Header/CSP parity tests passed!")
