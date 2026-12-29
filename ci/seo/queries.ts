import { writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { fetchGscData } from "./gsc.js"

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..")

const args = process.argv.slice(2)

function argValue(flag: string): string | undefined {
  const hit = args.find((a) => a.startsWith(`${flag}=`))
  return hit ? hit.slice(flag.length + 1) : undefined
}

const minWordsRaw = argValue("--min-words")
const minWords = minWordsRaw ? Math.max(1, Number(minWordsRaw) || 1) : undefined
const customRegex = argValue("--regex")
const days = Math.max(1, Number(argValue("--days") ?? 90) || 90)
const limit = Math.max(1, Number(argValue("--limit") ?? 40) || 40)
const outPath = argValue("--out")
const asJson = args.includes("--json")
const byPage = args.includes("--by-page")

const effectiveRegex =
  customRegex ?? (minWords && minWords > 1 ? `^(?:\\S+\\s+){${minWords - 1},}\\S+$` : undefined)

async function main() {
  const { source, rows } = await fetchGscData(ROOT, undefined, {
    days,
    rowLimit: 25000,
    queryRegex: effectiveRegex,
  })

  const localFilter = effectiveRegex ? new RegExp(effectiveRegex, "i") : null
  const matched = (localFilter ? rows.filter((r) => localFilter.test(r.query)) : rows).sort(
    (a, b) => b.impressions - a.impressions || b.clicks - a.clicks,
  )

  if (outPath) {
    const abs = resolve(ROOT, outPath)
    writeFileSync(abs, JSON.stringify({ source, regex: effectiveRegex ?? null, count: matched.length, rows: matched }, null, 2))
    console.log(`Saved ${matched.length} queries to ${abs}`)
  }

  if (asJson) {
    console.log(JSON.stringify({ source, regex: effectiveRegex ?? null, count: matched.length, rows: matched.slice(0, limit) }, null, 2))
    return
  }

  console.log(`\nSource: ${source}`)
  if (effectiveRegex) console.log(`Regex:  ${effectiveRegex}`)
  console.log(`Matched queries: ${matched.length}\n`)

  if (byPage) {
    const grouped = new Map<string, { path: string; queries: number; impressions: number; clicks: number }>()
    for (const r of matched) {
      const cur = grouped.get(r.path) ?? { path: r.path, queries: 0, impressions: 0, clicks: 0 }
      cur.queries += 1
      cur.impressions += r.impressions
      cur.clicks += r.clicks
      grouped.set(r.path, cur)
    }
    const pages = [...grouped.values()].sort((a, b) => b.impressions - a.impressions).slice(0, limit)
    console.table(pages)
    return
  }

  console.table(
    matched.slice(0, limit).map((r) => ({
      path: r.path,
      query: r.query.length > 72 ? `${r.query.slice(0, 69)}...` : r.query,
      clicks: r.clicks,
      impr: r.impressions,
      pos: Number(r.position.toFixed(1)),
    })),
  )
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err))
  process.exit(1)
})
