import type { Metadata } from "next"
import { Suspense } from "react"
import { EcosystemDirectoryView } from "@/components/ecosystem/ecosystem-directory-view"
import {
  buildEcosystemCollectionJsonLd,
  ECOSYSTEM_SEO_KEYWORDS,
  fetchEcosystemSummariesForSeo,
} from "@/lib/ecosystem/seo"

export const metadata: Metadata = {
  title: "ICP Ecosystem Explorer — Verified dApps, Tokens & Canisters | ICPay",
  description:
    "Explore verified Internet Computer dApps, ICRC-1 tokens (ckBTC, ckETH, ckUSDC, SNS), DeFi protocols, wallets, and on-chain canisters.",
  keywords: ECOSYSTEM_SEO_KEYWORDS,
  alternates: {
    canonical: "/ecosystem",
  },
  openGraph: {
    title: "ICP Ecosystem Explorer — Verified dApps, Tokens & Canisters",
    description:
      "Discover verified Internet Computer dApps, ICRC-1 tokens, DeFi protocols, and on-chain canisters.",
    url: "/ecosystem",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ICP Ecosystem Explorer — ICPay",
    description:
      "Discover verified Internet Computer dApps, ICRC-1 tokens, DeFi protocols, and on-chain canisters.",
  },
}

export default async function EcosystemPage() {
  const projects = await fetchEcosystemSummariesForSeo()
  const jsonLd = buildEcosystemCollectionJsonLd(projects)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Suspense
        fallback={
          <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-muted-foreground">
            Loading ICP Ecosystem Explorer...
          </div>
        }
      >
        <EcosystemDirectoryView />
      </Suspense>
    </>
  )
}
