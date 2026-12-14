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

const SLUG = "icp-mission-70-tokenomics-node-economics-2027"
const TITLE =
  "ICP Mission 70 Explained: Lower Issuance, Cycle Burn, and What Builders Should Watch in 2027"
const DESCRIPTION =
  "A clear look at DFINITY's Mission 70 roadmap heading into 2027, how reduced token issuance pairs with real cycle burn from storage, compute, and scheduled jobs, and how builders budget cycles."
const PUBLISHED_AT = "2026-12-14"
const READING_MINUTES = 7
const HERO_IMAGE = icbucketUrl("images/pages/iccron/execution-metrics.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "ICP Mission 70 2027",
    "Internet Computer cycle burn economics",
    "ICP tokenomics inflation reduction",
    "canister cycle management",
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

export default function IcpMission70Tokenomics2027Page() {
  return (
    <article className="space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-primary">
            Ecosystem
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Tokenomics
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
          Why Mission 70 Is Center Stage Heading Into 2027
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Throughout December 2026, &ldquo;Mission 70&rdquo;—the DFINITY Foundation&apos;s roadmap
          to cut annual ICP token issuance and tighten network supply dynamics heading into
          2027—has remained one of the most closely watched topics in the Internet Computer
          ecosystem. Lowering supply issuance puts greater focus on the other half of the
          protocol&apos;s economic flywheel: real utility-driven cycle burn.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Every HTTP outcall, GB-month of stable memory, Wasm instruction, and scheduled timer on
          ICP burns cycles converted from ICP via the Cycles Minting Canister (CMC). As issuance
          tapers, sustained real-world workloads—object storage, scheduled webhooks, AI inference,
          and consumer apps—become the primary driver of network economics.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          What Cycle-Pegged Pricing Means for Builders
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          One of ICP&apos;s smartest design choices is pegging cycles to XDR (a basket of fiat
          currencies) rather than floating token prices. Whether ICP trades up or down, 1 trillion
          cycles keeps a predictable real-world cost for storage and compute. That lets SaaS
          builders price storage buckets and webhook runs sustainably in USD without waking up to
          10x infrastructure spikes.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          In practice, keeping canisters healthy still requires active cycle hygiene: monitoring
          burn rates, maintaining a generous freezing threshold runway, and separating binary blob
          storage from core application canisters so memory high-water marks stay lean.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Tools for Managing Cycles and Real Usage
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          With{" "}
          <Link href="/canister/cycles" className="font-medium text-primary underline">
            ICPay Cycles Top-Up
          </Link>
          , builders can convert ICP directly into cycles for any canister in seconds, inspect live
          memory and cycle runway, and avoid unexpected canister freezes. Meanwhile, services like{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket
          </Link>{" "}
          and{" "}
          <Link href="/iccron" className="font-medium text-primary underline">
            icCron
          </Link>{" "}
          turn on-chain cycle burn into everyday developer infrastructure.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">Builder Cycle Hygiene</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Keep at least 30+ days of cycle runway above your canister freezing threshold.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Offload large files to dedicated blob storage (icBucket) instead of growing core
              canister memory high-water marks.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Top up production canisters directly from your ICPay wallet in a few clicks.
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/canister/cycles" />}>
            Top Up Canister Cycles
              <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/transparency" />}>
            View ICPay Transparency
          </Button>
        </div>
      </Card>
    </article>
  )
}
