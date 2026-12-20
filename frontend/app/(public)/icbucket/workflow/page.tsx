import type { Metadata } from "next"
import { WorkflowDiagram } from "@/components/products/icbucket/workflow-diagram"
import { PAGE_IMAGES, pageImageUrl } from "@/lib/public/page-images"

const TITLE = "icBucket Workflow — On-Chain Chunking, Consensus & Node Replication"
const DESCRIPTION =
  "Interactive visual guide to how icBucket slices files into 1 MiB packets, verifies 30-day upload quotas through Internet Computer BFT consensus, replicates across global nodes in stable memory, and serves via 0-cycle CDN."
const CANONICAL = "https://icpay.app/icbucket/workflow"

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "icbucket workflow",
    "internet computer file storage",
    "icp stable memory replication",
    "mo:core/Region storage",
    "on-chain consensus upload",
    "chunked upload icp",
    "zero cycle http_request",
    "decentralized cdn icp",
  ],
  alternates: { canonical: "/icbucket/workflow" },
  robots: { index: true, follow: true },
  openGraph: {
    title: `${TITLE} — ICPay`,
    description: DESCRIPTION,
    url: CANONICAL,
    siteName: "ICPay",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: pageImageUrl(PAGE_IMAGES.icbucket.og),
        width: 1254,
        height: 1254,
        alt: "icBucket Workflow — On-Chain Consensus & Replication",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [pageImageUrl(PAGE_IMAGES.icbucket.og)],
    creator: "@IcpayOfficial",
  },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "HowTo",
      name: "How icBucket Stores Files On-Chain",
      description: DESCRIPTION,
      url: CANONICAL,
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Parallel Chunk Upload",
          text: "Browser or SDK slices the file into 1 MiB packets and streams up to 6x concurrently to icp_blob_store.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Consensus Chain & State Commit",
          text: "Subnet nodes verify caller identity, reserve 30-day upload quota, write contiguously to mo:core/Region, and seal the certified root.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Multi-Country Node Replication",
          text: "Encrypted or public file bytes are replicated in stable memory across independent nodes worldwide.",
        },
        {
          "@type": "HowToStep",
          position: 4,
          name: "Your Bucket CDN",
          text: "Files serve over HTTPS at 0 cycles via canister http_request queries and edge caching on cdn.icpay.cloud.",
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://icpay.app/" },
        { "@type": "ListItem", position: 2, name: "icBucket", item: "https://icpay.app/icbucket" },
        { "@type": "ListItem", position: 3, name: "Workflow", item: CANONICAL },
      ],
    },
  ],
}

export default function IcbucketWorkflowPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <WorkflowDiagram />
    </>
  )
}
