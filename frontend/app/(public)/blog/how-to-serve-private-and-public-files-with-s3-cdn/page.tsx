import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-serve-private-and-public-files-with-s3-cdn"
const TITLE = "How to Serve Public and Private Files with Zero Bandwidth Fees"
const DESCRIPTION =
  "Learn how to deliver public assets globally via cdn.icpay.cloud at $0.00 egress while keeping private files gated behind scoped API keys and Internet Identity."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 6

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "s3 cdn",
    "serve private and public files s3",
    "zero bandwidth fee cdn",
    "private bucket access api key",
    "public file url s3 compatible",
    "icpay-bucket cdn",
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
      name: "How are public files served on icBucket?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Public bucket files are served through the edge-cached CDN at https://cdn.icpay.cloud/cloud/{bucketName}/{filePath} or directly from the Internet Computer raw gateway at $0.00 egress.",
      },
    },
    {
      "@type": "Question",
      name: "How do I keep sensitive documents private in icBucket?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Create a private bucket and authenticate downloads server-side using a scoped icp_cloud_* API key or Internet Identity principal so anonymous HTTP requests cannot read private objects.",
      },
    },
  ],
}

const PUBLIC_PRIVATE_CODE = `import { BucketClient } from "icpay-bucket"

const publicBucket = new BucketClient({ bucketId: "media-public" })
const cdnUrl = publicBucket.files.url("releases/app-v2.zip")
const rawUrl = publicBucket.rawUrl("media-public", "releases/app-v2.zip")

const privateBucket = new BucketClient({
  bucketId: "invoices-private",
  apiKey: process.env.ICBUCKET_READ_KEY!,
})

const res = await privateBucket.files.download("2026/inv-1042.pdf")
if ("ok" in res) {
  console.log("Downloaded private bytes:", res.ok.byteLength, { cdnUrl, rawUrl })
}`

export default function ServePrivatePublicFilesCdnPage() {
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
          Separating Public CDN Assets from Private Documents
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Production applications rarely store only one kind of file. Marketing assets, user avatars, and public PDFs need fast edge delivery with zero bandwidth bills, while invoices, exports, and internal attachments must stay inaccessible without explicit authorization.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Two Clean Delivery Modes in <code>icpay-bucket</code>
        </h2>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Public Edge CDN:</strong> Serve public buckets via <code>https://cdn.icpay.cloud/cloud/&#123;bucketName&#125;/&#123;path&#125;</code> with $0.00 egress fees, or switch to <code>gateway: &quot;raw&quot;</code> for direct on-chain IC boundary delivery.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Private API-Key Access:</strong> Private buckets reject anonymous requests and require either a scoped <code>icp_cloud_*</code> key or an authorized Internet Identity principal.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{PUBLIC_PRIVATE_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Configure CDN &amp; Private Buckets</h3>
          <p className="text-sm text-muted-foreground">
            Read the full CDN routing and API key permission docs on icBucket.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/bucket/docs/cdn/urls" />} className="gap-1.5 shrink-0">
          <span>View CDN Docs</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
