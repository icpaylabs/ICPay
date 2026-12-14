import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-build-a-dead-letter-queue-for-failed-webhooks"
const TITLE = "How to Handle Failed Cron Webhooks with Execution Logs & Dead-Letter Queues"
const DESCRIPTION =
  "Never lose a failed background job silently. Inspect HTTP status codes, execution logs, and dead-letter entries for recurring webhooks in icCron."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 6

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "webhook dead letter queue",
    "failed cron job monitoring",
    "cron execution logs",
    "handle failed webhook retries",
    "icpay-cron logs",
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
      name: "Why do standard crontab jobs fail silently?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Standard crontab and basic curl scripts do not store structured HTTP status codes, response previews, or dead-letter records when a target API returns 500 or times out.",
      },
    },
    {
      "@type": "Question",
      name: "How can I inspect failed webhook runs in icCron?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Query getJobLogs(jobId) via IcCronClient or open the Cron Dashboard dead-letter queue to inspect timestamps, status codes, and error details.",
      },
    },
  ],
}

const LOGS_INSPECT_CODE = `import { IcCronClient } from "icpay-cron"

const cron = new IcCronClient({ apiKey: process.env.ICCRON_API_KEY! })
const logs = await cron.getJobLogs(1n, 20)

for (const entry of logs) {
  console.log({
    status: entry.status,
    httpCode: entry.httpStatus,
    ranAt: entry.executedAt,
  })
}`

export default function DeadLetterQueueFailedWebhooksPage() {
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
          Observability Matters More Than Scheduling
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Scheduling a job takes 30 seconds. Knowing why last Tuesday&apos;s billing sync returned HTTP 502 — and having a dead-letter log to replay or alert on — is what keeps production reliable.
        </p>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>On-Chain Execution Logs:</strong> Every dispatch records timestamp, success/failure state, and HTTP status directly inside the <code>iccron</code> canister.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Dead-Letter Inspection:</strong> Review failed dispatches in the <code>/cron</code> dashboard or pull them programmatically via <code>getJobLogs()</code>.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{LOGS_INSPECT_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Monitor Every Cron Dispatch</h3>
          <p className="text-sm text-muted-foreground">
            Open the icCron dashboard to view execution logs and dead-letter records.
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
