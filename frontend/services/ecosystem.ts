"use client"

import { useSyncExternalStore } from "react"
import useSWR from "swr"

export const ECOSYSTEM_REPO_URL = "https://github.com/icpaylabs/icp-ecosystem"
export const ECOSYSTEM_RAW_BASE =
  "https://raw.githubusercontent.com/icpaylabs/icp-ecosystem/main"
export const ECOSYSTEM_ISSUE_URL =
  "https://github.com/icpaylabs/icp-ecosystem/issues/new?template=project-submission.yml"

const CACHE_PREFIX = "icpay:ecosystem:v6:"
const CACHE_TTL_MS = 2 * 60 * 1000

export type EcosystemCanister = {
  id: string
  name: string
  role: string
}

export type EcosystemSocials = {
  x?: string | null
  github?: string | null
  discord?: string | null
  telegram?: string | null
  docs?: string | null
}

export type EcosystemProject = {
  id: string
  name: string
  tagline: string
  description: string
  category: string
  tags?: string[]
  website?: string | null
  onchainUrl: string
  logo: string
  showcaseImages?: string[]
  socials?: EcosystemSocials
  canisters: EcosystemCanister[]
  status: "active" | "beta" | "archived"
  featured?: boolean
  verified?: boolean
  createdAt?: string
}

export type EcosystemProjectSummary = {
  id: string
  name: string
  tagline: string
  category: string
  website?: string | null
  onchainUrl?: string
  logo: string
  canisterCount: number
  canisterIds?: string[]
  tags?: string[]
  featured?: boolean
  verified?: boolean
}

export type EcosystemCategory = {
  id: string
  label: string
  description: string
}

export type EcosystemIndex = {
  version: number
  generatedAt: string
  pageSize: number
  totalPages: number
  stats: {
    totalProjects: number
    featuredProjects: number
    totalCanisters: number
    categoryCounts: Record<string, number>
  }
  categories: EcosystemCategory[]
}

export type EcosystemPagePayload = {
  page: number
  totalPages: number
  projects: EcosystemProjectSummary[]
}

export type EcosystemCategoryPayload = {
  category: string
  projects: EcosystemProjectSummary[]
}

export const ECOSYSTEM_CATEGORIES: EcosystemCategory[] = [
  { id: "payments", label: "Payments", description: "Wallets, payment links, and settlement rails on ICP" },
  { id: "defi", label: "DeFi", description: "DEXs, lending protocols, stablecoins, and liquidity hubs" },
  { id: "infrastructure", label: "Infrastructure", description: "Storage, compute, cron, oracles, and developer primitives" },
  { id: "social", label: "Social", description: "Decentralized messaging, feeds, and creator networks" },
  { id: "nft", label: "NFTs", description: "Marketplaces, minting engines, and digital collectibles" },
  { id: "ai", label: "AI", description: "On-chain inference, agents, and decentralized AI" },
  { id: "tooling", label: "Tooling", description: "SDKs, explorers, frameworks, and CLI utilities" },
  { id: "wallets", label: "Wallets", description: "Custodial and self-custodial identity & asset managers" },
  { id: "gaming", label: "Gaming", description: "Fully on-chain games and virtual worlds" },
  { id: "dao", label: "DAO / SNS", description: "Service Nervous System DAOs and governance tooling" },
]

function readCache<T>(key: string, allowStale = false): T | undefined {
  if (typeof window === "undefined") return undefined
  try {
    const raw = window.localStorage.getItem(CACHE_PREFIX + key)
    if (!raw) return undefined
    const parsed = JSON.parse(raw) as { cachedAt: number; data: T }
    if (!parsed?.data) return undefined
    const isFresh = Date.now() - parsed.cachedAt < CACHE_TTL_MS
    if (!isFresh && !allowStale) return undefined
    return parsed.data
  } catch {
    return undefined
  }
}

function writeCache<T>(key: string, data: T): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(
      CACHE_PREFIX + key,
      JSON.stringify({ cachedAt: Date.now(), data })
    )
  } catch {}
}

async function fetchJsonWithTtl<T>(cacheKey: string, url: string): Promise<T> {
  const fresh = readCache<T>(cacheKey, false)
  if (fresh) return fresh

  const res = await fetch(url, { cache: "no-store" })
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url} (${res.status})`)
  }
  const data = (await res.json()) as T
  writeCache(cacheKey, data)
  return data
}

const emptySubscribe = () => () => {}

function useHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )
}

export function useEcosystemIndex() {
  const hydrated = useHydrated()
  const key = "index"
  const { data, error, isLoading, mutate } = useSWR<EcosystemIndex>(
    `${ECOSYSTEM_RAW_BASE}/dist/index.json`,
    (url: string) => fetchJsonWithTtl<EcosystemIndex>(key, url),
    {
      fallbackData: hydrated ? readCache<EcosystemIndex>(key, true) : undefined,
      revalidateOnFocus: false,
      dedupingInterval: CACHE_TTL_MS,
    }
  )

  return {
    index: data,
    error,
    isLoading,
    refresh: () => {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(CACHE_PREFIX + key)
        window.localStorage.removeItem(CACHE_PREFIX + "search-index")
      }
      return mutate()
    },
  }
}

export function useEcosystemPage(page: number, enabled: boolean) {
  const hydrated = useHydrated()
  const key = `page:${page}`
  return useSWR<EcosystemPagePayload>(
    enabled ? `${ECOSYSTEM_RAW_BASE}/dist/pages/${page}.json` : null,
    (url: string) => fetchJsonWithTtl<EcosystemPagePayload>(key, url),
    {
      fallbackData: hydrated && enabled ? readCache<EcosystemPagePayload>(key, true) : undefined,
      revalidateOnFocus: false,
      dedupingInterval: CACHE_TTL_MS,
    }
  )
}

export function useEcosystemCategory(category: string, enabled: boolean) {
  const hydrated = useHydrated()
  const key = `cat:${category}`
  return useSWR<EcosystemCategoryPayload>(
    enabled ? `${ECOSYSTEM_RAW_BASE}/dist/categories/${category}.json` : null,
    (url: string) => fetchJsonWithTtl<EcosystemCategoryPayload>(key, url),
    {
      fallbackData: hydrated && enabled ? readCache<EcosystemCategoryPayload>(key, true) : undefined,
      revalidateOnFocus: false,
      dedupingInterval: CACHE_TTL_MS,
    }
  )
}

export function useEcosystemSearchIndex(enabled: boolean) {
  const hydrated = useHydrated()
  const key = "search-index"
  const swr = useSWR<EcosystemProjectSummary[]>(
    enabled ? `${ECOSYSTEM_RAW_BASE}/dist/search-index.json` : null,
    (url: string) => fetchJsonWithTtl<EcosystemProjectSummary[]>(key, url),
    {
      fallbackData: hydrated && enabled ? readCache<EcosystemProjectSummary[]>(key, true) : undefined,
      revalidateOnFocus: false,
      dedupingInterval: CACHE_TTL_MS,
    }
  )

  return {
    ...swr,
    refresh: () => {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(CACHE_PREFIX + key)
      }
      return swr.mutate()
    },
  }
}

export function useEcosystemProject(id: string | null) {
  const hydrated = useHydrated()
  const key = id ? `project:${id}` : ""
  return useSWR<EcosystemProject>(
    id ? `${ECOSYSTEM_RAW_BASE}/projects/${id}.json` : null,
    (url: string) => fetchJsonWithTtl<EcosystemProject>(key, url),
    {
      fallbackData: hydrated && id ? readCache<EcosystemProject>(key, true) : undefined,
      revalidateOnFocus: false,
      dedupingInterval: CACHE_TTL_MS,
    }
  )
}

export function buildGitHubNewFileUrl(projectId: string, jsonContent: string): string {
  const cleanId = projectId.trim().toLowerCase() || "my-project"
  const params = new URLSearchParams({
    filename: `projects/${cleanId}.json`,
    value: jsonContent,
    message: `feat: add ${cleanId} to ICP Ecosystem Directory`,
  })
  return `${ECOSYSTEM_REPO_URL}/new/main?${params.toString()}`
}
