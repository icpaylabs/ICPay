export type SubnetOption = {
  id: string
  countries: string[]
  nodeCount: number
}

export type SubnetNodeInfo = {
  nodeId: string
  region: string
  countryCode: string | null
  dcName: string
  provider: string
  status: string
}

type IcApiNode = {
  node_id?: string | null
  subnet_id?: string | null
  region?: string | null
  node_type?: string | null
  dc_name?: string | null
  node_provider_name?: string | null
  status?: string | null
}

type SubnetAgg = {
  countries: Set<string>
  nodes: number
}

export function countryCodeFromRegion(region: string | null | undefined): string | null {
  if (!region) return null
  const parts = region.split(",").map((p) => p.trim())
  const code = parts[1]
  if (!code || code.length < 2 || code.length > 3) return null
  return code.toUpperCase()
}

export function flagCountryCode(code: string): string {
  const upper = code.toUpperCase()
  if (upper === "UK") return "gb"
  return upper.toLowerCase()
}

export async function fetchSubnetMetaMap(): Promise<Record<string, { countries: string[]; nodeCount: number }>> {
  try {
    const res = await fetch("https://ic-api.internetcomputer.org/api/v3/nodes?limit=5000", {
      method: "GET",
      signal: AbortSignal.timeout(12_000),
    })
    if (!res.ok) return {}
    const data = (await res.json()) as { nodes?: IcApiNode[] }
    const bySubnet = new Map<string, SubnetAgg>()

    for (const node of data.nodes ?? []) {
      if (!node.subnet_id) continue
      if (node.node_type && node.node_type !== "REPLICA") continue
      let agg = bySubnet.get(node.subnet_id)
      if (!agg) {
        agg = { countries: new Set(), nodes: 0 }
        bySubnet.set(node.subnet_id, agg)
      }
      agg.nodes += 1
      const code = countryCodeFromRegion(node.region)
      if (code) agg.countries.add(code)
    }

    const out: Record<string, { countries: string[]; nodeCount: number }> = {}
    for (const [id, agg] of bySubnet) {
      out[id] = {
        countries: Array.from(agg.countries).sort((a, b) => a.localeCompare(b)),
        nodeCount: agg.nodes,
      }
    }
    return out
  } catch {
    return {}
  }
}

export async function fetchSubnetNodes(subnetId: string): Promise<SubnetNodeInfo[]> {
  try {
    const res = await fetch(
      "https://ic-api.internetcomputer.org/api/v3/nodes?limit=5000",
      { method: "GET", signal: AbortSignal.timeout(12_000) }
    )
    if (!res.ok) return []
    const data = (await res.json()) as { nodes?: IcApiNode[] }
    const out: SubnetNodeInfo[] = []
    for (const node of data.nodes ?? []) {
      if (!node.node_id || node.subnet_id !== subnetId) continue
      if (node.node_type && node.node_type !== "REPLICA") continue
      out.push({
        nodeId: node.node_id,
        region: node.region ?? "Unknown",
        countryCode: countryCodeFromRegion(node.region),
        dcName: node.dc_name ?? "Data Center",
        provider: node.node_provider_name ?? "Independent Provider",
        status: node.status ?? "UP",
      })
    }
    return out
  } catch {
    return []
  }
}

export async function fetchSubnetCountryMap(): Promise<Record<string, string[]>> {
  const meta = await fetchSubnetMetaMap()
  const out: Record<string, string[]> = {}
  for (const [id, value] of Object.entries(meta)) out[id] = value.countries
  return out
}

export function formatSubnetCountries(countries: string[], max = 8): string {
  if (countries.length === 0) return ""
  if (countries.length <= max) return countries.join(" · ")
  return `${countries.slice(0, max).join(" · ")} +${countries.length - max}`
}

export function shortSubnetId(id: string): string {
  if (id.length <= 18) return id
  return `${id.slice(0, 8)}…${id.slice(-6)}`
}
