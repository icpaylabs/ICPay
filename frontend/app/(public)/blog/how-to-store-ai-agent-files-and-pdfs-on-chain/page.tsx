import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-store-ai-agent-files-and-pdfs-on-chain"
const TITLE = "How AI Agents Can Upload and Read Files via API Key Without Servers"
const DESCRIPTION =
  "Give autonomous AI agents persistent, tamper-proof storage for generated PDFs, JSON artifacts, and HTML reports using scoped icBucket API keys and zero-egress CDN URLs."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 6

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "ai agent file storage",
    "store ai generated pdf on chain",
    "ai agent s3 storage api key",
    "persistent storage for ai agents",
    "icpay-bucket ai agent",
    "decentralized storage for autonomous agents",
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
      name: "Do AI agents need an Internet Identity browser session to upload to icBucket?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No. Generate a scoped icp_cloud_* API key once in the icBucket dashboard and pass it to BucketClient in Node.js, serverless functions, or agent runtimes for both single-shot and multipart uploads.",
      },
    },
    {
      "@type": "Question",
      name: "What file types can AI agents store in icBucket?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Agents can store JSON, Markdown, TXT, HTML, CSS, JS, SVG, PNG/WebP images, PDFs, WASM, and binary artifacts with automatic content validation.",
      },
    },
  ],
}

const AGENT_STORAGE_CODE = `import { BucketClient } from "icpay-bucket"

const bucket = new BucketClient({
  bucketId: process.env.ICBUCKET_ID!,
  apiKey: process.env.ICBUCKET_AGENT_KEY!,
})

export async function saveAgentReport(runId: string, htmlReport: string) {
  const path = \`agent-runs/\${runId}/report.html\`
  const res = await bucket.files.upload({
    path,
    data: new TextEncoder().encode(htmlReport),
    mimeType: "text/html",
    verify: true,
  })

  if ("err" in res) throw new Error(res.err)
  return {
    fileId: res.ok,
    url: bucket.files.url(path),
  }
}`

export default function StoreAiAgentFilesOnChainPage() {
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
          Why Ephemeral Agent Containers Lose Output Files
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Serverless agent runtimes wipe local <code>/tmp</code> directories as soon as a task finishes. When an AI workflow generates PDFs, HTML dashboards, CSV exports, or multi-megabyte research bundles, it needs durable object storage accessible with a single API key.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Scoped API-Key Storage for Autonomous Agents
        </h2>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Zero-Config Auth:</strong> Pass an <code>icp_cloud_*</code> key with read/write or write-only permissions — no OAuth browser redirects required.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Instant Shareable Links:</strong> Return <code>bucket.files.url(path)</code> so users can open generated HTML/PDF artifacts immediately via <code>cdn.icpay.cloud</code>.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{AGENT_STORAGE_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Pair Storage with Autonomous Cron</h3>
          <p className="text-sm text-muted-foreground">
            Run scheduled AI agent workflows with icCron and save outputs to icBucket.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/iccron" />} className="gap-1.5 shrink-0">
          <span>Explore icCron</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
