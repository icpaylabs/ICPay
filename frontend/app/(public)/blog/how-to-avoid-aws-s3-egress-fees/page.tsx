import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-avoid-aws-s3-egress-fees"
const TITLE = "How to Avoid AWS S3 Egress Fees in Production Apps (2026)"
const DESCRIPTION =
  "Learn how to eliminate unpredictable $0.09/GB AWS S3 data transfer out charges using zero-egress S3-compatible object storage, edge CDN caching, and drop-in icpay-bucket/s3."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 7

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "aws s3 egress fees",
    "avoid s3 egress fees",
    "zero egress object storage",
    "s3 compatible storage",
    "how to reduce aws s3 bandwidth cost",
    "aws s3 data transfer out alternative",
    "icpay-bucket s3",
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
      name: "Why are AWS S3 egress fees so expensive?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "AWS S3 charges roughly $0.09 per GB for internet data transfer out after the first 100 GB/month free tier, plus request and retrieval fees. For media, PDFs, or AI datasets, bandwidth often costs 3x to 5x more than storage itself.",
      },
    },
    {
      "@type": "Question",
      name: "How can I eliminate S3 egress fees without rewriting my codebase?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Install icpay-bucket and switch your @aws-sdk/client-s3 import to icpay-bucket/s3. It keeps S3Client, PutObjectCommand, GetObjectCommand, ListObjectsV2Command, and DeleteObjectCommand while serving files at $0.00 egress via cdn.icpay.cloud.",
      },
    },
  ],
}

const S3_SWAP_CODE = `import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "icpay-bucket/s3"

const s3 = new S3Client({
  credentials: {
    accessKeyId: process.env.ICBUCKET_ID!,
    secretAccessKey: process.env.ICBUCKET_API_KEY!,
  },
})

await s3.send(
  new PutObjectCommand({
    Bucket: process.env.ICBUCKET_ID!,
    Key: "reports/q4-summary.pdf",
    Body: pdfBuffer,
    ContentType: "application/pdf",
  })
)`

export default function AvoidAwsS3EgressFeesPage() {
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
          Why S3 Bandwidth Costs Spike Unexpectedly
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Most engineering teams choose AWS S3 because storage looks inexpensive at roughly $0.023 per GB per month. The surprise arrives on the monthly invoice under <strong>Data Transfer Out</strong>, where serving public assets, PDFs, software releases, or AI artifacts costs ~$0.09 per GB. A modest 10 TB of monthly traffic adds ~$900 in egress fees alone.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Three Practical Ways to Eliminate S3 Egress Fees
        </h2>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Aggressive Edge Caching:</strong> Placing a CDN with long <code>Cache-Control</code> headers in front of origin buckets cuts repeat origin fetches, though cache misses and uncached regions still bill origin egress.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Move Hot Assets to Zero-Egress Storage:</strong> Offload user downloads, media, and static bundles to zero-egress providers such as <strong>icBucket</strong>, where bandwidth via <code>cdn.icpay.cloud</code> is $0.00.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Use an S3-Compatible Drop-In Adapter:</strong> Keep your existing <code>PutObjectCommand</code> and <code>GetObjectCommand</code> code so migration takes minutes instead of weeks.
            </span>
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Drop-In S3 Replacement Code (icpay-bucket/s3)
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Install <code>icpay-bucket</code> and swap your S3 import. Storage plans use fixed capacity tiers starting at 0.50 ICP/month for 1 GB with $0.00 bandwidth charges.
        </p>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{S3_SWAP_CODE}</code>
        </pre>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          For a full migration walkthrough from Cloudflare R2 or AWS S3, see our{" "}
          <Link href="/blog/migrate-cloudflare-r2-to-icbucket-guide-2026" className="text-primary underline underline-offset-4">
            R2 to icBucket migration guide
          </Link>{" "}
          and{" "}
          <Link href="/bucket/docs" className="text-primary underline underline-offset-4">
            icBucket developer documentation
          </Link>.
        </p>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Cut Egress Bills to $0.00</h3>
          <p className="text-sm text-muted-foreground">
            Create an on-chain S3-compatible bucket on icBucket with predictable capacity pricing.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/icbucket" />} className="gap-1.5 shrink-0">
          <span>Explore icBucket</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
