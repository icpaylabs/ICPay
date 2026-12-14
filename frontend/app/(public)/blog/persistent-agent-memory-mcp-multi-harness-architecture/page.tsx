import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { icbucketUrl } from "@/lib/icbucket/bucket"

const SLUG = "persistent-agent-memory-mcp-multi-harness-architecture"
const TITLE =
  "Persistent AI Agent Memory Across Harnesses: Designing Portable, Verifiable State in 2026"
const DESCRIPTION =
  "As teams switch between coding and research harnesses, portable MCP memory layers are replacing siloed local state. Learn how to store durable agent artifacts and snapshots on-chain."
const PUBLISHED_AT = "2026-12-14"
const READING_MINUTES = 7
const HERO_IMAGE = icbucketUrl("images/pages/iccron/instant-webhooks.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "persistent AI agent memory 2026",
    "MCP memory server multi-harness",
    "portable AI agent state",
    "icBucket agent file storage",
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

export default function PersistentAgentMemory2026Page() {
  return (
    <article className="space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-primary">
            AI &amp; Agents
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Agent Memory
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{TITLE}</h1>
        <p className="text-lg text-muted-foreground">{DESCRIPTION}</p>
        <BlogAuthorMeta publishedAt={PUBLISHED_AT} readingMinutes={READING_MINUTES} />
      </header>

      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
        <Image
          src={HERO_IMAGE}
          alt={TITLE}
          width={1200}
          height={630}
          priority
          className="aspect-video w-full object-cover"
        />
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          The Multi-Harness Problem: Context Lost Every Time You Switch Tools
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Developers in late 2026 rarely use just one AI client. You might prototype a feature in
          an IDE agent, run security reviews in a CLI harness, and trigger background research from
          a web workspace. When each tool locks project memory inside its own local SQLite file or
          proprietary cloud session, teams waste tokens and time re-explaining architecture
          decisions every single day.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          That pain drove major December 2026 launches around shared, MCP-backed persistent memory
          (such as AWS&apos;s open-source NeptuneMemory server), allowing multiple agent
          harnesses to read and update a unified, long-lived knowledge layer.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Separating Fast Working Context From Durable Artifact Storage
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          A clean agent memory architecture splits state into two tiers: compact structured notes
          for fast prompt injection, and immutable object storage for large outputs—generated
          reports, screenshots, PDFs, build logs, and dataset snapshots.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Storing large artifacts inside{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket
          </Link>{" "}
          gives every agent harness a single S3-compatible URL (`cdn.icpay.cloud`) with
          cryptographic verification, scoped read/write keys, and zero egress fees—while{" "}
          <Link href="/iccron" className="font-medium text-primary underline">
            icCron
          </Link>{" "}
          can schedule periodic compaction or memory-sync webhooks automatically.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">Portable Agent Memory Blueprint</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Keep prompt-loaded memory concise and store heavy logs, reports, and media in
              icBucket.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Use scoped API keys per harness so any agent can be revoked independently.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Automate nightly memory summaries and cleanup jobs with icCron.
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/icbucket" />}>
            Store Agent Artifacts on icBucket
              <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/iccron" />}>
            Automate With icCron
          </Button>
        </div>
      </Card>
    </article>
  )
}
