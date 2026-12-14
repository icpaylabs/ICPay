import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-resize-and-deliver-images-without-cloudinary-credits"
const TITLE = "How to Deliver Images Fast Without Paying Cloudinary Bandwidth Credits"
const DESCRIPTION =
  "Stop burning Cloudinary credits on image transformations and monthly bandwidth quotas. Deliver WebP, AVIF, PNG, and SVG assets from icBucket via cdn.icpay.cloud at $0 egress."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 6

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "cloudinary alternative",
    "avoid cloudinary bandwidth credits",
    "deliver images without cloudinary",
    "zero egress image hosting",
    "icpay-bucket image url",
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
      name: "Why do Cloudinary bills jump quickly for growing apps?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Cloudinary bundles storage, transformations, and bandwidth into shared monthly credits. High-traffic image galleries or frequent resize variants exhaust free credits quickly and push apps into $89+/month tiers.",
      },
    },
    {
      "@type": "Question",
      name: "How do I replace Cloudinary image delivery with icBucket?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Pre-optimize images at upload time (or via Next.js image optimization / sharp), upload them to icBucket using icpay-bucket, and serve them via imageUrl() or cdn.icpay.cloud with $0.00 egress.",
      },
    },
  ],
}

const IMAGE_DELIVERY_CODE = `import { BucketClient, imageUrl } from "icpay-bucket"

const bucket = new BucketClient({
  bucketId: process.env.ICBUCKET_ID!,
  apiKey: process.env.ICBUCKET_API_KEY!,
})

await bucket.files.upload({
  path: "products/hero-card.webp",
  data: webpBytes,
  mimeType: "image/webp",
})

const optimizedUrl = imageUrl(process.env.ICBUCKET_ID!, "products/hero-card.webp", {
  width: 800,
  format: "webp",
  quality: 85,
})
console.log(optimizedUrl)`

export default function DeliverImagesWithoutCloudinaryCreditsPage() {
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
          The Hidden Cost of Credit-Based Image CDNs
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Credit-based media services count every unique width, format conversion, and gigabyte served against one monthly allowance. When a single product page goes viral, teams suddenly hit credit ceilings and face steep overage upgrades.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Predictable Image Delivery with <code>icpay-bucket</code>
        </h2>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Zero Bandwidth Credits:</strong> Public images served through <code>cdn.icpay.cloud</code> carry $0.00 egress fees regardless of monthly views.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Built-In URL Helper:</strong> Use <code>imageUrl()</code> from <code>icpay-bucket</code> to construct clean delivery URLs directly from your bucket ID and path.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{IMAGE_DELIVERY_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Compare Zero-Egress Alternatives</h3>
          <p className="text-sm text-muted-foreground">
            Read our full Cloudinary vs icBucket breakdown for growing media apps.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/blog/best-cloudinary-alternative-zero-egress-fees" />} className="gap-1.5 shrink-0">
          <span>Read Comparison</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
