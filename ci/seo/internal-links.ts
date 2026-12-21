import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { fetchGscData, type GscRow } from "./gsc.js"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..")

interface TargetAnchor {
  targetPath: string
  query: string
  position: number
  impressions: number
  clicks: number
  priorityScore: number
}

interface ProposedLink {
  sourceFile: string
  sourcePath: string
  anchorText: string
  targetPath: string
  targetQuery: string
  position: number
  impressions: number
  lineNumber: number
}

const args = process.argv.slice(2)
const applyMode = args.includes("--apply")
const maxPerPostArg = args.find((a) => a.startsWith("--max-per-post="))
const maxPerPost = maxPerPostArg ? Number(maxPerPostArg.split("=")[1]) : 4
const minImprArg = args.find((a) => a.startsWith("--min-impressions="))
const minImpressions = minImprArg ? Number(minImprArg.split("=")[1]) : 10

function isTargetInRange(pos: number): boolean {
  return pos >= 1 && pos <= 20
}

function computePriority(row: GscRow): number {
  const posBoost = row.position >= 4 && row.position <= 20 ? 3.0 : 1.0
  return row.impressions * posBoost * (1 / Math.max(row.position, 1))
}

function buildAnchorVariants(query: string): string[] {
  const q = query.trim().replace(/^["']|["']$/g, "")
  const variants = new Set<string>([q])
  const stripped = q.replace(/^(buy|best|cheap|cheapest|what is|which)\s+/i, "").trim()
  if (stripped.length >= 6) variants.add(stripped)
  if (q.includes("non custodial")) variants.add(q.replace(/non custodial/gi, "non-custodial"))
  if (stripped.includes("non custodial")) variants.add(stripped.replace(/non custodial/gi, "non-custodial"))
  if (q.includes("s3 storage")) variants.add("S3-compatible storage")
  return Array.from(variants)
}

function buildTargetAnchors(rows: GscRow[]): TargetAnchor[] {
  const byPathAndQuery = new Map<string, GscRow>()
  for (const row of rows) {
    if (row.path === "/" || row.path === "/login" || row.path === "/about") continue
    if (!isTargetInRange(row.position)) continue
    if (row.impressions < minImpressions) continue
    if (row.query.trim().length < 6) continue
    if (row.query.includes("icpay") || row.query.includes('"')) continue
    const key = `${row.path}::${row.query.toLowerCase()}`
    const existing = byPathAndQuery.get(key)
    if (!existing || row.impressions > existing.impressions) {
      byPathAndQuery.set(key, row)
    }
  }

  const targets: TargetAnchor[] = []
  for (const row of byPathAndQuery.values()) {
    targets.push({
      targetPath: row.path,
      query: row.query.trim(),
      position: Number(row.position.toFixed(1)),
      impressions: row.impressions,
      clicks: row.clicks,
      priorityScore: computePriority(row),
    })
  }

  targets.sort((a, b) => b.priorityScore - a.priorityScore)
  return targets
}

function listBlogFiles(): Array<{ file: string; path: string }> {
  const blogDir = join(root, "frontend/app/(public)/blog")
  if (!existsSync(blogDir)) return []
  const out: Array<{ file: string; path: string }> = []
  for (const entry of readdirSync(blogDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const pageFile = join(blogDir, entry.name, "page.tsx")
    if (existsSync(pageFile)) {
      out.push({ file: pageFile, path: `/blog/${entry.name}` })
    }
  }
  return out.sort((a, b) => a.path.localeCompare(b.path))
}

function extractExistingLinkTargets(source: string): Set<string> {
  const linked = new Set<string>()
  const matches = source.matchAll(/href=["']([^"']+)["']/g)
  for (const m of matches) {
    linked.add(m[1].replace(/\/+$/, "") || "/")
  }
  return linked
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function findNaturalMatchInLines(
  lines: string[],
  query: string,
): { lineIdx: number; matchedText: string } | null {
  const variants = buildAnchorVariants(query)
  const patterns = variants.map((v) => new RegExp(`\\b(${escapeRegex(v)})\\b`, "i"))
  let insideParagraph = false
  let seenIntroParagraph = false
  let insideExcludedTag = false

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()

    if (/^<(h[1-6]|pre|code|Button|Table)\b/i.test(trimmed)) {
      insideExcludedTag = true
    }
    if (insideExcludedTag) {
      if (/<\/(h[1-6]|pre|code|Button|Table)>/i.test(trimmed)) {
        insideExcludedTag = false
      }
      continue
    }

    if (trimmed.startsWith("<p") && !trimmed.startsWith("<pre")) {
      insideParagraph = true
      if (!seenIntroParagraph) {
        seenIntroParagraph = true
        if (trimmed.includes("</p>")) insideParagraph = false
        continue
      }
    }

    if (!insideParagraph) continue

    if (
      !trimmed.includes("<Link") &&
      !trimmed.includes("<a ") &&
      !trimmed.includes("href=") &&
      !trimmed.includes("{/*") &&
      !trimmed.startsWith("<")
    ) {
      for (const pattern of patterns) {
        const m = line.match(pattern)
        if (m && m[1]) {
          return { lineIdx: i, matchedText: m[1] }
        }
      }
    }

    if (trimmed.includes("</p>")) {
      insideParagraph = false
    }
  }

  return null
}

function planLinks(targets: TargetAnchor[]): ProposedLink[] {
  const posts = listBlogFiles()
  const proposals: ProposedLink[] = []

  for (const post of posts) {
    const content = readFileSync(post.file, "utf-8")
    const lines = content.split("\n")
    const existingTargets = extractExistingLinkTargets(content)
    const usedLines = new Set<number>()
    let countForPost = 0

    for (const target of targets) {
      if (countForPost >= maxPerPost) break
      if (target.targetPath === post.path) continue
      if (existingTargets.has(target.targetPath)) continue

      const match = findNaturalMatchInLines(lines, target.query)
      if (!match) continue
      if (usedLines.has(match.lineIdx)) continue

      usedLines.add(match.lineIdx)
      existingTargets.add(target.targetPath)
      countForPost++

      proposals.push({
        sourceFile: relative(root, post.file),
        sourcePath: post.path,
        anchorText: match.matchedText,
        targetPath: target.targetPath,
        targetQuery: target.query,
        position: target.position,
        impressions: target.impressions,
        lineNumber: match.lineIdx + 1,
      })
    }
  }

  return proposals
}

function applyPlan(planPath: string): void {
  if (!existsSync(planPath)) {
    console.error(`No plan found at ${planPath}. Run with --report first.`)
    process.exit(1)
  }
  const proposals = JSON.parse(readFileSync(planPath, "utf-8")) as ProposedLink[]
  if (proposals.length === 0) {
    console.log("Plan is empty — nothing to apply.")
    return
  }

  const byFile = new Map<string, ProposedLink[]>()
  for (const p of proposals) {
    const list = byFile.get(p.sourceFile) ?? []
    list.push(p)
    byFile.set(p.sourceFile, list)
  }

  const changelog: string[] = [
    `# Internal Linking Changelog (${new Date().toISOString()})`,
    "",
  ]
  let appliedCount = 0

  for (const [relFile, items] of byFile.entries()) {
    const absFile = join(root, relFile)
    const content = readFileSync(absFile, "utf-8")
    const lines = content.split("\n")

    for (const item of items) {
      const idx = item.lineNumber - 1
      const line = lines[idx]
      if (!line || line.includes("<Link")) continue
      const pattern = new RegExp(`\\b(${escapeRegex(item.anchorText)})\\b`)
      if (!pattern.test(line)) continue
      lines[idx] = line.replace(
        pattern,
        `<Link href="${item.targetPath}" className="text-primary underline underline-offset-4">$1</Link>`,
      )
      appliedCount++
      changelog.push(
        `- \`${relFile}:${item.lineNumber}\`: "${item.anchorText}" -> \`${item.targetPath}\` (query: "${item.targetQuery}", pos: ${item.position})`,
      )
    }

    let nextContent = lines.join("\n")
    if (!nextContent.includes('from "next/link"') && !nextContent.includes("from 'next/link'")) {
      nextContent = nextContent.replace(
        /(import .*?\n)/,
        `$1import Link from "next/link"\n`,
      )
    }
    writeFileSync(absFile, nextContent, "utf-8")
  }

  const changelogPath = join(root, "auto/seo/internal-links-changelog.md")
  writeFileSync(changelogPath, changelog.join("\n") + "\n", "utf-8")
  console.log(`Applied ${appliedCount} internal link(s). Changelog written to auto/seo/internal-links-changelog.md`)
}

async function main() {
  const planDir = join(root, "auto/seo")
  const planPath = join(planDir, "internal-links-plan.json")

  if (applyMode) {
    applyPlan(planPath)
    return
  }

  console.log("Fetching 90-day Search Console data...")
  const { source, rows } = await fetchGscData(root)
  console.log(`Loaded ${rows.length} GSC rows from ${source}.\n`)

  const targets = buildTargetAnchors(rows)
  console.log(`Found ${targets.length} qualifying target query opportunities (pos 1-20, impressions >= ${minImpressions}).`)

  const topOpportunities = targets
    .filter((t) => t.position >= 4 && t.position <= 20)
    .slice(0, 15)

  if (topOpportunities.length > 0) {
    console.log("\n### Top Striking-Distance Pages (Positions 4–20)")
    console.log("| Target URL | Query | Position | Impressions | Clicks |")
    console.log("|---|---|---:|---:|---:|")
    for (const t of topOpportunities) {
      console.log(`| ${t.targetPath} | ${t.query} | ${t.position} | ${t.impressions} | ${t.clicks} |`)
    }
  }

  const proposals = planLinks(targets)
  mkdirSync(planDir, { recursive: true })
  writeFileSync(planPath, JSON.stringify(proposals, null, 2), "utf-8")

  console.log(`\n### Proposed Internal Links (${proposals.length} matches, max ${maxPerPost}/post)`)
  if (proposals.length === 0) {
    console.log("No exact natural-phrase matches found yet. Lower --min-impressions or review top queries above.")
    return
  }

  console.log("| Source Post | Anchor | Target URL | Target Query | Pos | Impressions |")
  console.log("|---|---|---|---|---:|---:|")
  for (const p of proposals.slice(0, 50)) {
    console.log(
      `| ${p.sourcePath} | ${p.anchorText} | ${p.targetPath} | ${p.targetQuery} | ${p.position} | ${p.impressions} |`,
    )
  }
  console.log(`\nSaved full plan to auto/seo/internal-links-plan.json. Run with --apply after approval.`)
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err))
  process.exit(1)
})
