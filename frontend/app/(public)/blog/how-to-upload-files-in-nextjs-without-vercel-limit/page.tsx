import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-upload-files-in-nextjs-without-vercel-limit"
const TITLE = "How to Upload Files in Next.js Without Hitting Vercel's 4.5 MB Limit"
const DESCRIPTION =
  "Bypass Vercel's 4.5 MB serverless body payload limit in Next.js App Router by uploading files directly from the browser using icpay-bucket chunked multipart uploads."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 7

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "nextjs file upload",
    "vercel 4.5mb limit",
    "upload large files nextjs app router",
    "nextjs multipart upload without server action limit",
    "direct browser upload nextjs",
    "icpay-bucket",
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
      name: "Why do Next.js file uploads fail with HTTP 413 Payload Too Large on Vercel?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Vercel Serverless Functions and Next.js API routes enforce a strict 4.5 MB request body limit. Any file larger than 4.5 MB proxied through an API route or Server Action is rejected with HTTP 413.",
      },
    },
    {
      "@type": "Question",
      name: "How does icpay-bucket upload files larger than 4.5 MB from Next.js?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "BucketClient runs directly in the browser or Node, splitting files above 1.85 MB into 700 KB chunks with 4x concurrent uploads and automatic retries straight to the icBucket canister, completely bypassing Vercel's 4.5 MB limit.",
      },
    },
  ],
}

const NEXTJS_UPLOAD_CODE = `"use client"

import { BucketClient } from "icpay-bucket"

const bucket = new BucketClient({
  bucketId: process.env.NEXT_PUBLIC_ICBUCKET_ID!,
  apiKey: process.env.NEXT_PUBLIC_ICBUCKET_UPLOAD_KEY!,
})

export async function handleUpload(file: File, onPct: (pct: number) => void) {
  const bytes = new Uint8Array(await file.arrayBuffer())
  const result = await bucket.upload({
    path: \`uploads/\${Date.now()}-\${file.name}\`,
    data: bytes,
    mimeType: file.type || "application/octet-stream",
    verifyIntegrity: true,
    onProgress: (p) => onPct(p.percentage),
  })
  return {
    fileId: result.fileId,
    cdnUrl: bucket.files.url(\`uploads/\${file.name}\`),
  }
}`

export default function NextjsUploadWithoutVercelLimitPage() {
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
          Why Next.js API Routes Hit 413 Payload Too Large
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          When developers build file upload endpoints using Next.js Route Handlers (<code>app/api/upload/route.ts</code>) or Server Actions, uploads work locally on <code>localhost:3000</code> and immediately fail in production with <strong>413 Function Payload Too Large</strong>. Vercel enforces a hard 4.5 MB request body ceiling across Serverless Functions.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Direct Client-to-Canister Uploads (Zero Server Proxy)
        </h2>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>No Vercel Bandwidth Consumption:</strong> Bytes stream directly from the user&apos;s browser to the Internet Computer canister instead of doubling through your Next.js server.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Automatic 700 KB Chunking:</strong> <code>icpay-bucket</code> uploads files up to 1.85 MB in one call and automatically chunks larger files into 700 KB segments with 4x browser concurrency.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Built-In Progress &amp; Integrity:</strong> Track exact upload percentage via <code>onProgress</code> and verify SHA-256 chunk integrity before finalizing.
            </span>
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Production Next.js Client Upload Example
        </h2>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{NEXTJS_UPLOAD_CODE}</code>
        </pre>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Note: use a write-scoped API key with tight folder prefixes or per-user sub-paths, and keep administrative keys strictly server-side. See the{" "}
          <Link href="/bucket/docs/sdk/typescript" className="text-primary underline underline-offset-4">
            TypeScript SDK docs
          </Link>{" "}
          for validation options (<code>maxSizeBytes</code>, <code>allowedMimeTypes</code>, and <code>allowedExtensions</code>).
        </p>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Ship Direct Next.js Uploads</h3>
          <p className="text-sm text-muted-foreground">
            Install icpay-bucket and bypass serverless payload limits with $0 egress.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/bucket/docs" />} className="gap-1.5 shrink-0">
          <span>Read Bucket Docs</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
