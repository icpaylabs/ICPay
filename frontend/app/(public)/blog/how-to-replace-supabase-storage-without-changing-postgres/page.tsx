import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-replace-supabase-storage-without-changing-postgres"
const TITLE = "How to Replace Supabase Storage When You Hit the 1 GB Limit"
const DESCRIPTION =
  "Keep Supabase Postgres, Auth, and Realtime while moving file storage to zero-egress icBucket using the drop-in icpay-bucket/supabase adapter."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 6

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "supabase storage alternative",
    "supabase 1gb storage limit",
    "replace supabase storage",
    "supabase storage egress limit",
    "icpay-bucket supabase adapter",
    "zero egress storage for supabase",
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
      name: "Can I replace only Supabase Storage without migrating my Postgres database?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. You can keep Supabase Postgres, Auth, and Row Level Security untouched while swapping @supabase/storage-js calls to icpay-bucket/supabase, storing only the resulting public CDN URL in your Postgres table.",
      },
    },
    {
      "@type": "Question",
      name: "Does icpay-bucket/supabase support upload, download, list, remove, and getPublicUrl?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. createClient from icpay-bucket/supabase exposes storage.from(bucket).upload(), download(), list(), remove(), getPublicUrl(), and createSignedUrl() with matching response shapes ({ data, error }).",
      },
    },
  ],
}

const SUPABASE_SWAP_CODE = `import { createClient } from "icpay-bucket/supabase"

const storageClient = createClient(
  "https://icpay.cloud",
  process.env.ICBUCKET_API_KEY!
)

const bucket = storageClient.storage.from("my-app-assets")

const { data, error } = await bucket.upload(
  "avatars/user-42.png",
  fileBytes,
  { contentType: "image/png" }
)

const { data: pub } = bucket.getPublicUrl("avatars/user-42.png")
console.log(pub.publicUrl)`

export default function ReplaceSupabaseStoragePage() {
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
          Why Teams Decouple File Storage from Supabase
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Supabase Postgres and Auth are fast to ship with, but media-heavy apps quickly run out of the 1 GB free storage quota or trigger cached/uncached egress overages. Moving large blobs out of Supabase Storage keeps your database lean and eliminates egress surprises.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          1-Line Adapter Swap (Keep Postgres &amp; Auth)
        </h2>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Same API Contract:</strong> <code>storage.from(bucket).upload()</code>, <code>download()</code>, <code>list()</code>, <code>remove()</code>, and <code>getPublicUrl()</code> return the familiar <code>&#123; data, error &#125;</code> shape.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Zero Bandwidth Egress:</strong> Public files serve from <code>cdn.icpay.cloud</code> with $0.00 egress fees.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{SUPABASE_SWAP_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Offload Heavy Assets Today</h3>
          <p className="text-sm text-muted-foreground">
            Compare Supabase Storage, Cloudflare R2, and icBucket tiers in detail.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/blog/cloudflare-r2-vs-aws-s3-vs-supabase-storage-icbucket" />} className="gap-1.5 shrink-0">
          <span>View Comparison</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
