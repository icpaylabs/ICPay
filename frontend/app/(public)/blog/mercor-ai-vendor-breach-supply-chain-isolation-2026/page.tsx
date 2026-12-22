import { icbucketUrl } from "@/lib/icbucket/bucket"
import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"

const SLUG = "mercor-ai-vendor-breach-supply-chain-isolation-2026"
const TITLE =
  "Mercor AI Vendor Breach (December 2026): Isolating Training Data & Object Storage Blast Radius"
const DESCRIPTION =
  "What the December 2026 Mercor data-labeling breach—and its ripple effects on major AI labs—teaches engineering teams about third-party bucket isolation and access control."
const PUBLISHED_AT = "2026-12-18"
const READING_MINUTES = 6
const HERO_IMAGE = icbucketUrl("images/pages/iccron/autonomous-dispatch.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Mercor breach December 2026",
    "AI supply chain security",
    "training data bucket isolation",
    "private object storage canisters",
    "icBucket private buckets",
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
      name: "Why do third-party AI data vendor breaches affect downstream model labs?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "When data labeling and evaluation vendors hold shared datasets and project credentials in centralized storage, a single vendor compromise exposes upstream prompts, datasets, and client workflows.",
      },
    },
  ],
}

export default function MercorVendorBreach2026Page() {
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
            Supply Chain
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{TITLE}</h1>
        <p className="text-lg text-muted-foreground">{DESCRIPTION}</p>
        <BlogAuthorMeta publishedAt={PUBLISHED_AT} readingMinutes={READING_MINUTES} />
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Third-Party AI Vendors as Single Points of Exposure
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          In December 2026, a major breach at AI data-labeling unicorn Mercor rippled directly into
          frontier AI programs, prompting Google to temporarily pause affected projects while
          investigating exposure alongside OpenAI. Even when core model labs harden their own
          clusters, external evaluation and annotation vendors routinely handle sensitive prompts,
          proprietary benchmarks, and staging datasets.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          The incident highlights a structural blind spot in AI engineering: datasets move across
          contractors and SaaS pipelines without cryptographic ownership boundaries or strict
          per-project bucket isolation.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Owner-Scoped Private Buckets and Zero-Egress Staging
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Engineering teams can shrink vendor blast radius by keeping datasets partitioned into
          strictly scoped private buckets with principal-level authorization and revocable API keys.
          With{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket
          </Link>
          , teams can separate public CDN assets from private owner-only buckets, swap endpoints
          with a single S3-compatible import, and move staging artifacts without paying punitive
          cross-cloud egress fees.
        </p>
      </section>
    </article>
  )
}
