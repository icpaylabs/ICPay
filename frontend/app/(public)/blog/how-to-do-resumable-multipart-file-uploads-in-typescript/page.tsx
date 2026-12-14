import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-do-resumable-multipart-file-uploads-in-typescript"
const TITLE = "How to Handle Large Multipart File Uploads Safely on Slow Networks"
const DESCRIPTION =
  "A TypeScript guide to resilient multipart file uploads using 700 KB chunks, bounded concurrency, exponential backoff retries, SHA-256 verification, and AbortSignal cancellation."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 7

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "multipart file upload typescript",
    "resumable file upload slow network",
    "chunked file upload retries backoff",
    "sha256 chunk verification upload",
    "icpay-bucket multipart",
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
      name: "What happens if a chunk fails during a multipart upload on a slow connection?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "icpay-bucket wraps each 700 KB chunk in retryWithBackoff (3 retries by default starting at 300 ms with exponential backoff and jitter, configurable via maxRetries and retryDelayMs) while keeping the canister upload session open for 30 minutes.",
      },
    },
    {
      "@type": "Question",
      name: "How do I verify that a multipart file was not corrupted in transit?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Pass verifyIntegrity: true to compute SHA-256 checksums across chunks and verify: true to confirm stored byte size after completion.",
      },
    },
  ],
}

const MULTIPART_CODE = `import { BucketClient } from "icpay-bucket"

const bucket = new BucketClient({
  bucketId: process.env.ICBUCKET_ID!,
  apiKey: process.env.ICBUCKET_API_KEY!,
})

const controller = new AbortController()

const result = await bucket.upload({
  path: "archives/dataset-v1.pdf",
  data: pdfBytes,
  mimeType: "application/pdf",
  chunkSize: 700_000,
  concurrency: 4,
  maxRetries: 5,
  retryDelayMs: 400,
  verifyIntegrity: true,
  verify: true,
  signal: controller.signal,
  onProgress: (p) => {
    console.log(\`\${p.percentage}% (\${p.bytesUploaded}/\${p.totalBytes})\`)
  },
})

console.log("Stored fileId:", result.fileId)`

export default function ResumableMultipartUploadsTypescriptPage() {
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
          Why Single-Request Uploads Fail on Mobile &amp; Slow Networks
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Sending a multi-megabyte file in one HTTP request means a brief packet drop at 90% forces the user to restart from 0%. Reliable production uploads break payloads into bounded chunks, limit parallel connections, and retry individual failed chunks cleanly.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Built-In Resilience in <code>icpay-bucket</code>
        </h2>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>700 KB Chunks &amp; Bounded Concurrency:</strong> Defaults to 4 concurrent chunks in browsers and 6 in Node.js so slow links are never saturated.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Exponential Backoff + 30-Minute Session TTL:</strong> Each chunk retries automatically with jittered backoff, while the canister preserves upload session state for 30 minutes.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>SHA-256 &amp; Post-Upload Verification:</strong> Enable <code>verifyIntegrity</code> and <code>verify</code> to catch corruption before returning success.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{MULTIPART_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Reliable Uploads Out of the Box</h3>
          <p className="text-sm text-muted-foreground">
            Explore the full upload API and progress tracker in our TypeScript SDK docs.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/bucket/docs/sdk/typescript" />} className="gap-1.5 shrink-0">
          <span>Read SDK Docs</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
