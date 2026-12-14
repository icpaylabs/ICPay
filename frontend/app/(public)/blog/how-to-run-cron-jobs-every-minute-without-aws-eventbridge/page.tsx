import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-run-cron-jobs-every-minute-without-aws-eventbridge"
const TITLE = "How to Run Cron Jobs Every Minute Without AWS EventBridge"
const DESCRIPTION =
  "Trigger minute-level HTTPS jobs across Next.js, Cloudflare Workers, or Go/Python APIs using icpay-cron without configuring AWS IAM roles, EventBridge rules, or Lambda."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 5

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "run cron job every minute",
    "aws eventbridge cron alternative",
    "every minute webhook scheduler",
    "serverless minute cron",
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
      name: "Why is AWS EventBridge overkill for simple minute-level HTTP cron jobs?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "EventBridge Scheduler requires IAM execution roles, API Destination connections, and AWS console or Terraform plumbing just to POST to an HTTPS endpoint every minute.",
      },
    },
    {
      "@type": "Question",
      name: "How do I schedule a 1-minute cron job with icpay-cron?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Pass schedule: every.minute() (or '* * * * *') to cron.createJob() with your target HTTPS URL and Bearer header.",
      },
    },
  ],
}

const EVERY_MINUTE_CODE = `import { IcCronClient, every } from "icpay-cron"

const cron = new IcCronClient({ apiKey: process.env.ICCRON_API_KEY! })

await cron.createJob({
  label: "price-feed-tick",
  schedule: every.minute(),
  target: {
    type: "HttpWebhook",
    url: "https://api.example.com/cron/tick",
    method: "POST",
    headers: [["Authorization", \`Bearer \${process.env.CRON_SECRET!}\`]],
  },
})`

export default function RunCronEveryMinuteWithoutEventBridgePage() {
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
          Skip IAM Boilerplate for Simple Minute-Level Ticks
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Many polling workers, queue flushers, and live-status checks need a reliable 1-minute tick. Setting up AWS EventBridge API Destinations and IAM policies just to send a signed POST request adds unnecessary cloud complexity.
        </p>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>5-Line TypeScript Setup:</strong> Register a <code>* * * * *</code> job directly from code with <code>every.minute()</code>.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>No AWS Account Needed:</strong> Authenticate with a project API key and track every tick in the icCron dashboard.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{EVERY_MINUTE_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Start Scheduling in Seconds</h3>
          <p className="text-sm text-muted-foreground">
            Run minute-level HTTPS webhooks on icCron with 60 free monthly runs.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/iccron" />} className="gap-1.5 shrink-0">
          <span>Open icCron</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
