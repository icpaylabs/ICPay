import type { Metadata } from "next"
import { Suspense } from "react"
import { EcosystemDirectoryView } from "@/components/ecosystem/ecosystem-directory-view"

export const metadata: Metadata = {
  title: "ICP Ecosystem Explorer — Discover Platforms on the Internet Computer",
  description:
    "Explore verified dApps, wallets, DeFi protocols, and infrastructure running on Internet Computer canisters.",
}

export default function EcosystemPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-muted-foreground">
          Loading ICP Ecosystem Explorer...
        </div>
      }
    >
      <EcosystemDirectoryView />
    </Suspense>
  )
}
