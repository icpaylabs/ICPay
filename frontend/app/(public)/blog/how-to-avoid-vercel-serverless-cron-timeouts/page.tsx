import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-avoid-vercel-serverless-cron-timeouts"
const TITLE = "How to Avoid Vercel Serverless Cron Timeouts for Long Background Jobs"
const DESCRIPTION =
  "Prevent 504 Gateway Timeout errors on Next.js cron routes by splitting heavy workloads into fast, idempotent batches driven by icCron."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 6

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "vercel cron timeout",
    "vercel 504 timeout cron job",
    "nextjs background job timeout fix",
    "serverless cron batch processing",
    "icpay-cron",
    "iccron",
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
      name: "Why do Vercel cron jobs fail with 504 timeout errors?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Serverless functions enforce strict per-invocation execution duration caps. Processing hundreds of database rows or outbound API calls inside one cron invocation exceeds the function timeout and kills the job mid-batch.",
      },
    },
    {
      "@type": "Question",
      name: "How do I fix long-running cron jobs in Next.js?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Make your API route process a bounded cursor batch (e.g. 25–50 items per call), persist progress in your database, and schedule frequent 1-minute or 5-minute ticks via icCron so every invocation finishes well under the timeout.",
      },
    },
  ],
}

const BATCH_ROUTE_CODE = `import { NextResponse } from "next/server"
import { verifyWebhookAuth } from "icpay-cron"

export async function POST(req: Request) {
  if (!verifyWebhookAuth(req.headers.get("authorization"), process.env.CRON_SECRET!)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const batch = await fetchPendingItems({ limit: 25 })
  for (const item of batch) {
    await processItemIdempotently(item.id)
  }

  return NextResponse.json({ processed: batch.length })
}`

export default function AvoidVercelServerlessCronTimeoutsPage() {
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
            Infrastructure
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
          The Cursor-Batch Pattern for Serverless Crons
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Instead of running one massive 10-minute loop once per day, break your job into small, repeatable 5-second batches triggered every 1–5 minutes. Because each batch commits state independently, a transient network error never loses progress.
        </p>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Short Invocations:</strong> Every webhook call returns <code>200 OK</code> in under 10 seconds, keeping serverless CPU bills minimal.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>High-Frequency Ticks:</strong> icCron dispatches <code>* * * * *</code> or <code>*/5 * * * *</code> schedules reliably without forcing a Pro plan upgrade.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{BATCH_ROUTE_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Read the icCron Architecture Docs</h3>
          <p className="text-sm text-muted-foreground">
            Learn how icCron dispatches verified HTTPS outcalls from ICP subnets.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/cron/docs" />} className="gap-1.5 shrink-0">
          <span>Read Cron Docs</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
