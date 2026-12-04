import type { Metadata } from "next"
import { EcosystemSubmitView } from "@/components/ecosystem/ecosystem-submit-view"

export const metadata: Metadata = {
  title: "Submit Platform — ICP Ecosystem Explorer | ICPay",
  description:
    "Submit your Internet Computer dApp, ICRC-1 token, wallet, or infrastructure project to the open-source ICP Ecosystem Explorer.",
  alternates: {
    canonical: "/ecosystem/submit",
  },
  openGraph: {
    title: "Submit Platform — ICP Ecosystem Explorer",
    description:
      "List your Internet Computer dApp, token, or infrastructure project via GitHub PR.",
    url: "/ecosystem/submit",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Submit Platform — ICP Ecosystem Explorer",
    description:
      "List your Internet Computer dApp, token, or infrastructure project via GitHub PR.",
  },
}

export default function EcosystemSubmitPage() {
  return <EcosystemSubmitView />
}
