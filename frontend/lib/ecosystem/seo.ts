import type { EcosystemProjectSummary } from "@/services/ecosystem"

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://icpay.app"
const SEARCH_INDEX_URL =
  "https://raw.githubusercontent.com/icpaylabs/icp-ecosystem/main/dist/search-index.json"

export const ECOSYSTEM_SEO_KEYWORDS = [
  "ICP ecosystem",
  "Internet Computer dApps",
  "ICP explorer",
  "ICRC-1 tokens",
  "ICP DeFi",
  "ckBTC",
  "ckETH",
  "ckUSDC",
  "ICPSwap",
  "OpenChat",
  "SNS DAO",
  "ICP canisters",
  "ICPay",
]

export async function fetchEcosystemSummariesForSeo(): Promise<EcosystemProjectSummary[]> {
  try {
    const res = await fetch(SEARCH_INDEX_URL, {
      next: { revalidate: 3600 },
    })
    if (!res.ok) return []
    const data = (await res.json()) as EcosystemProjectSummary[]
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

export function buildEcosystemCollectionJsonLd(projects: EcosystemProjectSummary[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "ICP Ecosystem Explorer",
    description:
      "Discover verified dApps, ICRC-1 tokens, DeFi protocols, wallets, and canisters on the Internet Computer.",
    url: `${SITE_URL}/ecosystem`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: projects.length,
      itemListElement: projects.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${SITE_URL}/ecosystem?id=${encodeURIComponent(project.id)}`,
        name: project.name,
        item: {
          "@type": "SoftwareApplication",
          name: project.name,
          description: project.tagline,
          applicationCategory: project.category,
          operatingSystem: "Web, Internet Computer",
          url: `${SITE_URL}/ecosystem?id=${encodeURIComponent(project.id)}`,
          image: project.logo,
        },
      })),
    },
  }
}
