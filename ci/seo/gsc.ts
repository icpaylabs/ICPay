import { createSign } from "node:crypto"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

export interface GscRow {
  page: string
  path: string
  query: string
  clicks: number
  impressions: number
  ctr: number
  position: number
}

interface ServiceAccount {
  client_email: string
  private_key: string
}

function findServiceAccount(root: string): ServiceAccount | null {
  const dir = join(root, "auto/seo/google")
  if (!existsSync(dir)) return null
  const jsonFile = readdirSync(dir).find((f) => f.endsWith(".json"))
  if (!jsonFile) return null
  return JSON.parse(readFileSync(join(dir, jsonFile), "utf-8")) as ServiceAccount
}

async function getAccessToken(sa: ServiceAccount, scope: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url")
  const payload = Buffer.from(
    JSON.stringify({
      iss: sa.client_email,
      scope,
      aud: "https://oauth2.googleapis.com/token",
      exp: now + 3600,
      iat: now,
    }),
  ).toString("base64url")

  const signer = createSign("RSA-SHA256")
  signer.update(`${header}.${payload}`)
  const signature = signer.sign(sa.private_key, "base64url")
  const assertion = `${header}.${payload}.${signature}`

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  })
  if (!res.ok) {
    throw new Error(`OAuth token error (${res.status}): ${await res.text()}`)
  }
  const data = (await res.json()) as { access_token: string }
  return data.access_token
}

function normalizePath(pageUrl: string): string {
  try {
    const u = new URL(pageUrl)
    const p = u.pathname.replace(/\/+$/, "")
    return p || "/"
  } catch {
    return pageUrl.replace(/\/+$/, "") || "/"
  }
}

function loadCsvFallback(root: string): GscRow[] | null {
  const dir = join(root, "auto/seo/gsc")
  if (!existsSync(dir)) return null
  const csvFile = readdirSync(dir).find((f) => f.endsWith(".csv"))
  if (!csvFile) return null
  const lines = readFileSync(join(dir, csvFile), "utf-8").split(/\r?\n/).filter(Boolean)
  if (lines.length < 2) return null

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase())
  const idxPage = headers.findIndex((h) => h.includes("page") || h.includes("url"))
  const idxQuery = headers.findIndex((h) => h.includes("query") || h.includes("keyword"))
  const idxClicks = headers.findIndex((h) => h.includes("click"))
  const idxImpr = headers.findIndex((h) => h.includes("impression"))
  const idxPos = headers.findIndex((h) => h.includes("position"))

  if (idxPage === -1 || idxQuery === -1) return null

  const rows: GscRow[] = []
  for (const line of lines.slice(1)) {
    const cols = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""))
    const page = cols[idxPage] ?? ""
    const query = cols[idxQuery] ?? ""
    if (!page || !query) continue
    rows.push({
      page,
      path: normalizePath(page),
      query,
      clicks: Number(cols[idxClicks] ?? 0) || 0,
      impressions: Number(cols[idxImpr] ?? 0) || 0,
      ctr: 0,
      position: Number(cols[idxPos] ?? 0) || 0,
    })
  }
  return rows
}

function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export interface GscQueryOptions {
  days?: number
  rowLimit?: number
  queryRegex?: string
}

export async function fetchGscData(
  root: string,
  preferredSites = ["https://icpay.app/", "sc-domain:icpay.app", "https://icpay.cloud/", "sc-domain:icpay.cloud"],
  options: GscQueryOptions = {},
): Promise<{ source: string; rows: GscRow[] }> {
  const sa = findServiceAccount(root)
  if (!sa) {
    const csv = loadCsvFallback(root)
    if (csv) return { source: "csv", rows: csv }
    throw new Error("No Google service account JSON in auto/seo/google/ and no CSV in auto/seo/gsc/.")
  }

  try {
    const token = await getAccessToken(sa, "https://www.googleapis.com/auth/webmasters.readonly")
    const sitesRes = await fetch("https://www.googleapis.com/webmasters/v3/sites", {
      headers: { Authorization: `Bearer ${token}` },
    })

    if (!sitesRes.ok) {
      const errText = await sitesRes.text()
      const csv = loadCsvFallback(root)
      if (csv) return { source: "csv (GSC API fallback)", rows: csv }
      throw new Error(`GSC sites.list failed (${sitesRes.status}): ${errText}`)
    }

    const sitesJson = (await sitesRes.json()) as { siteEntry?: Array<{ siteUrl: string }> }
    const available = (sitesJson.siteEntry ?? []).map((s) => s.siteUrl)
    const targetSite = preferredSites.find((s) => available.includes(s)) ?? available[0]

    if (!targetSite) {
      throw new Error(
        `Service account ${sa.client_email} has no verified GSC properties. Available: [${available.join(", ")}]`,
      )
    }

    const days = options.days ?? 90
    const end = new Date()
    end.setDate(end.getDate() - 2)
    const start = new Date(end)
    start.setDate(start.getDate() - days)

    const body: Record<string, unknown> = {
      startDate: formatDate(start),
      endDate: formatDate(end),
      dimensions: ["page", "query"],
      rowLimit: options.rowLimit ?? 5000,
    }
    if (options.queryRegex) {
      body.dimensionFilterGroups = [
        {
          filters: [
            {
              dimension: "query",
              operator: "includingRegex",
              expression: options.queryRegex,
            },
          ],
        },
      ]
    }

    const queryRes = await fetch(
      `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(targetSite)}/searchAnalytics/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      },
    )

    if (!queryRes.ok) {
      const errText = await queryRes.text()
      const csv = loadCsvFallback(root)
      if (csv) return { source: "csv (GSC query fallback)", rows: csv }
      throw new Error(`GSC searchAnalytics.query failed (${queryRes.status}): ${errText}`)
    }

    const data = (await queryRes.json()) as {
      rows?: Array<{
        keys: [string, string]
        clicks: number
        impressions: number
        ctr: number
        position: number
      }>
    }

    const rows: GscRow[] = (data.rows ?? []).map((r) => ({
      page: r.keys[0],
      path: normalizePath(r.keys[0]),
      query: r.keys[1],
      clicks: r.clicks,
      impressions: r.impressions,
      ctr: r.ctr,
      position: r.position,
    }))

    return { source: `GSC API (${targetSite}, ${formatDate(start)}..${formatDate(end)})`, rows }
  } catch (err) {
    const csv = loadCsvFallback(root)
    if (csv) return { source: "csv (fallback)", rows: csv }
    throw err
  }
}
