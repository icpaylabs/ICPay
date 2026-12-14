import type { Metadata } from "next"
import { icbucketUrl } from "@/lib/icbucket/bucket"
import Image from "next/image"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "icp-mission-70-cycle-burn-economics"
const TITLE = "ICP Mission 70 & Deflationary Cycle Burn: How On-Chain Cloud Usage Burns ICP"
const DESCRIPTION =
  "Understand Internet Computer's Mission 70 tokenomics and how real-world cloud storage (icBucket), automated timers (icCron), and canister compute permanently burn ICP into cycles."
const PUBLISHED_AT = "2026-12-04"
const READING_MINUTES = 7
const HERO_IMAGE = icbucketUrl("images/pages/iccron/execution-metrics.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "ICP Mission 70",
    "ICP cycle burn",
    "ICP deflationary tokenomics",
    "ICP reverse gas",
    "how icp cycle burn works for cloud storage and cron jobs",
    "internet computer mission 70 tokenomics explained",
    "real world utility burning icp cycles in 2026",
  ],
  alternates: { canonical: blogCanonical(SLUG) },
  openGraph: {
    title: `${TITLE} — ICPay Blog`,
    description: DESCRIPTION,
    url: blogCanonical(SLUG),
    siteName: "ICPay",
    type: "article",
    publishedTime: `${PUBLISHED_AT}T00:00:00Z`,
    images: [
      {
        url: HERO_IMAGE,
        width: 1200,
        height: 630,
        alt: "Internet Computer Mission 70 cycle burn metrics for on-chain storage and cron",
      },
    ],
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
      name: "How does ICP cycle burn work for cloud storage and cron jobs?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Developers convert ICP into cycles via the Cycles Minting Canister (CMC). As icBucket stores encrypted objects in stable memory and icCron fires scheduled HTTPS outcalls, those cycles are permanently burned by the protocol.",
      },
    },
  ],
}

export default function Mission70CycleBurnPage() {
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
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-primary">
            Economics
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Tokenomics
          </span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {TITLE}
        </h1>

        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          Under ICP&apos;s reverse gas model, end users pay zero gas while application canisters burn cycles for compute, stable memory, and HTTPS outcalls. Mission 70 pairs reduced issuance with real-world cloud burn.
        </p>

        <BlogAuthorMeta
          publishedAt={PUBLISHED_AT}
          readingMinutes={READING_MINUTES}
          title={TITLE}
          slug={SLUG}
        />

        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border/60 bg-muted">
          <Image
            src={HERO_IMAGE}
            alt="Internet Computer Mission 70 cycle burn metrics for on-chain storage and cron"
            fill
            priority
            className="object-cover"
          />
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Real-World Utility Burning ICP Cycles in 2026
        </h2>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>On-Chain Cloud Storage (<Link href="/icbucket" className="text-primary underline underline-offset-4">icBucket</Link>):</strong> Every gigabyte hosted in canister stable memory continuously burns cycles at predictable protocol rates (~$5/GB/year).
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Autonomous Cron &amp; HTTPS Outcalls (<Link href="/iccron" className="text-primary underline underline-offset-4">icCron</Link>):</strong> Every scheduled webhook and inter-canister call burns execution and subnet outcall cycles directly on-chain.
            </span>
          </li>
        </ul>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Mint &amp; Top Up Cycles Without CLI</h3>
          <p className="text-sm text-muted-foreground">
            Convert ICP to cycles via the official Cycles Minting Canister directly from ICPay.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/canister/cycles" />} className="gap-1.5 shrink-0">
          <span>Open Cycles Tool</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
