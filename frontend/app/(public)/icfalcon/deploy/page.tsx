import type { Metadata } from "next"
import { FalconCloudDeployView } from "@/components/products/icfalcon/deploy-view"

export const metadata: Metadata = {
  title: "FalconCloud Desktop — Deploy Any Repo to ICP Mainnet | ICPay",
  description:
    "Open-source Electron desktop app to deploy any frontend (Next.js, Vite, Astro, Nuxt, SvelteKit, React) and Motoko backend from GitHub to ICP Mainnet with encrypted .env vault, custom domains, and 1-click rollbacks.",
  alternates: { canonical: "/icfalcon/deploy" },
  openGraph: {
    title: "FalconCloud Desktop — GitHub to ICP Mainnet Deployer",
    description:
      "Deploy any frontend and Motoko backend from GitHub to ICP Mainnet. Download for macOS (Apple Silicon) and Windows.",
    url: "https://icpay.app/icfalcon/deploy",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FalconCloud Desktop — GitHub to ICP Mainnet Deployer",
    description:
      "Open-source Electron deployer for Next.js, Vite, Astro, Motoko backends, and monorepos on ICP.",
  },
}

export default function FalconCloudDeployPage() {
  return <FalconCloudDeployView />
}
