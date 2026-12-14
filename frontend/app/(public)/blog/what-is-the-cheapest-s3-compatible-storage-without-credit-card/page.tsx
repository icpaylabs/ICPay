import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "what-is-the-cheapest-s3-compatible-storage-without-credit-card"
const TITLE = "Cheapest S3-Compatible Storage Without a Credit Card (2026)"
const DESCRIPTION =
  "Compare S3-compatible object storage providers that work without a credit card, KYC, or surprise egress bills — including fixed-tier ICP on-chain buckets from 0.50 ICP/month."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 6

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "s3 storage without credit card",
    "cheapest s3 compatible storage",
    "object storage no credit card required",
    "decentralized s3 alternative crypto payment",
    "predictable cloud storage pricing",
    "icbucket pricing",
    "icbucket",
  ],
  alternates: { canonical: blogCanonical(SLUG) },
  openGraph: {
    title: `${TITLE} — ICPay Blog`,
    description: DESCRIPTION,
    url: blogCanonical(SLUG),
    siteName: "ICPay",
    type: "article",
    publishedTime: `${PUBLISHED_AT}T00:00:00Z`,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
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
      name: "Why do AWS S3 and Cloudflare R2 require a credit card?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Traditional cloud providers use post-paid metered billing for operations and bandwidth, so they require a credit card on file for anti-abuse verification and overage charges.",
      },
    },
    {
      "@type": "Question",
      name: "How does icBucket work without a credit card?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "icBucket uses prepaid 30-day or annual capacity tiers paid in ICP via Internet Identity (starting at 0.50 ICP/month for 1 GB) with zero egress fees and zero post-paid surprise bills.",
      },
    },
  ],
}

const INIT_CLIENT_CODE = `import { S3Client, PutObjectCommand } from "icpay-bucket/s3"

const s3 = new S3Client({
  credentials: {
    accessKeyId: process.env.ICBUCKET_ID!,
    secretAccessKey: process.env.ICBUCKET_API_KEY!,
  },
})

await s3.send(
  new PutObjectCommand({
    Bucket: process.env.ICBUCKET_ID!,
    Key: "assets/config.json",
    Body: JSON.stringify({ env: "production" }),
    ContentType: "application/json",
  })
)`

export default function CheapestS3WithoutCreditCardPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 px-4 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-medium text-primary">
            Storage
          </span>
          <span>Published {PUBLISHED_AT}</span>
          <span>·</span>
          <span>{READING_MINUTES} min read</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {TITLE}
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          {DESCRIPTION}
        </p>
        <BlogAuthorMeta />
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          The Credit Card Gate in Modern Cloud Storage
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Even when a provider advertises a generous free tier, AWS S3, Cloudflare R2, and Google Cloud Storage require a valid credit card before activating object storage APIs. For international developers, student builders, and autonomous AI agents, card-gated billing blocks deployment before a single file is uploaded.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Prepaid On-Chain Capacity vs. Post-Paid Cloud Bills
        </h2>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>No Credit Card or Bank KYC:</strong> Sign in with an Internet Identity passkey and provision a bucket directly with ICP starting at 0.50 ICP/month for 1 GB.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Zero Overages:</strong> Capacity tiers are hard-capped and prepaid, with $0.00 bandwidth egress on <code>cdn.icpay.cloud</code>, so a traffic spike never creates an unexpected debt.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{INIT_CLIENT_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Compare icBucket Storage Tiers</h3>
          <p className="text-sm text-muted-foreground">
            View 1 GB to 500 GB plans with zero credit card and zero egress fees.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/products/icBucket/packages" />} className="gap-1.5 shrink-0">
          <span>View Plans</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
