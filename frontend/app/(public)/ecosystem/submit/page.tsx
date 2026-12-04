import type { Metadata } from "next"
import { EcosystemSubmitView } from "@/components/ecosystem/ecosystem-submit-view"

export const metadata: Metadata = {
  title: "Submit Platform — ICP Ecosystem Explorer",
  description:
    "Submit your Internet Computer dApp, wallet, or infrastructure project to the open-source ICP Ecosystem Explorer.",
}

export default function EcosystemSubmitPage() {
  return <EcosystemSubmitView />
}
