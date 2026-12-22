import { icbucketUrl } from "@/lib/icbucket/bucket"
import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"

const SLUG = "codex-linux-inside-icp-canister-tamperproof-agents-2026"
const TITLE =
  "Running Codex on Linux Inside ICP Canisters: Why Tamperproof Agent Runtimes Are Here"
const DESCRIPTION =
  "Following DFINITY's December 2026 reveal of Codex running on Linux inside Internet Computer canisters, here is what verifiable agent compute means for storage, cron, and payments."
const PUBLISHED_AT = "2026-12-18"
const READING_MINUTES = 7
const HERO_IMAGE = icbucketUrl("images/pages/iccron/decentralized-cloud.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Codex Linux ICP canister",
    "tamperproof AI agent build",
    "Internet Computer autonomous agents 2026",
    "icBucket agent storage",
    "icCron agent scheduling",
  ],
  alternates: { canonical: blogCanonical(SLUG) },
  openGraph: {
    title: `${TITLE} — ICPay Blog`,
    description: DESCRIPTION,
    url: blogCanonical(SLUG),
    siteName: "ICPay",
    type: "article",
    publishedTime: `${PUBLISHED_AT}T00:00:00Z`,
    images: [{ url: HERO_IMAGE, width: 1200, height: 630, alt: TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [HERO_IMAGE],
  },
}

const jsonLd = blogArticleJsonLd({
  slug: SLUG,
  title: TITLE,
  description: DESCRIPTION,
  publishedAt: PUBLISHED_AT,
  readingMinutes: READING_MINUTES,
})

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Why run AI coding agents like Codex inside an ICP canister?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Running inside an ICP canister gives the agent tamperproof execution, persistent orthogonal memory, and zero reliance on centralized cloud VMs that can be silently altered or shut down.",
      },
    },
  ],
}

export default function CodexLinuxIcpCanister2026Page() {
  return (
    <article className="space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-border/70 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-primary">
            AI &amp; Agents
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Tamperproof Compute
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{TITLE}</h1>
        <p className="text-lg text-muted-foreground">{DESCRIPTION}</p>
        <BlogAuthorMeta publishedAt={PUBLISHED_AT} readingMinutes={READING_MINUTES} />
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Moving Autonomous Agents Off Vulnerable Cloud VMs
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          On December 18, 2026, DFINITY founder Dominic Williams shared a milestone that caught
          the Web3 and AI engineering world&apos;s attention: running Codex instances on Linux
          directly inside Internet Computer canister smart contracts. Instead of trusting an
          opaque container running on a single cloud provider&apos;s VM, the agent executes inside
          deterministic, replicated subnet consensus.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          For teams building production AI agents, tamperproof execution solves two chronic
          headaches at once: state persistence without external databases, and cryptographic
          verifiability that an agent&apos;s runtime and tool policies were not silently tampered
          with.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Giving On-Chain Agents Storage, Scheduling, and Settlement
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          An autonomous agent running inside a canister still needs three primitives to operate in
          production: persistent file storage, reliable wake-up timers, and native payment
          settlement. With{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket
          </Link>
          , agents store artifacts and datasets on-chain with zero egress fees; with{" "}
          <Link href="/iccron" className="font-medium text-primary underline">
            icCron
          </Link>
          , they trigger scheduled canister calls and webhooks automatically; and with{" "}
          <Link href="/wallet" className="font-medium text-primary underline">
            ICPay
          </Link>
          , they settle ICRC-1 payments cleanly on-chain.
        </p>
      </section>
    </article>
  )
}
