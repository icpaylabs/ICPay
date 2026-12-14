import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-schedule-recurring-webhooks-without-a-server"
const TITLE = "How to Schedule Recurring HTTPS Webhooks Without Running a 24/7 Server"
const DESCRIPTION =
  "Eliminate always-on VPS instances and node-cron processes. Schedule recurring HTTPS webhooks on-chain with icpay-cron in TypeScript, Go, Python, Rust, or PHP."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 6

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "schedule recurring webhooks",
    "cron webhook without server",
    "serverless webhook scheduler",
    "replace node-cron vps",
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
      name: "Why is running node-cron on a VPS fragile for production jobs?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A single-process node-cron or Linux crontab stops executing whenever the container restarts, scales to zero, or experiences a host outage — and offers no built-in execution audit logs or automatic retries.",
      },
    },
    {
      "@type": "Question",
      name: "How does icCron trigger webhooks without a dedicated server?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The iccron canister runs autonomously inside Internet Computer subnet consensus and sends signed HTTPS outcalls to your webhook endpoint on your exact cron schedule.",
      },
    },
  ],
}

const WEBHOOK_SCHEDULE_CODE = `import { IcCronClient, every } from "icpay-cron"

const cron = new IcCronClient({ apiKey: process.env.ICCRON_API_KEY! })

const job = await cron.createJob({
  label: "hourly-invoice-sync",
  schedule: every.hour(),
  target: {
    type: "HttpWebhook",
    url: "https://api.example.com/webhooks/invoice-sync",
    method: "POST",
    headers: [
      ["Authorization", \`Bearer \${process.env.WEBHOOK_SECRET!}\`],
    ],
    body: JSON.stringify({ source: "iccron" }),
  },
})

console.log("Scheduled job ID:", job.id)`

export default function ScheduleRecurringWebhooksWithoutServerPage() {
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
          Stop Paying for an Idle VM Just to Run Crontab
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Many teams keep a $10–$20/month VPS running 24/7 solely for <code>node-cron</code> or Linux <code>crontab</code>. If the server reboots or runs out of memory, silent failures go unnoticed until customers report stale data.
        </p>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Consensus-Backed Uptime:</strong> Scheduled timers execute inside replicated Internet Computer subnets with no single VM to maintain.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Clean TypeScript DSL:</strong> Use helpers like <code>every.minutes(5)</code>, <code>every.hour()</code>, or standard 5-field cron expressions.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{WEBHOOK_SCHEDULE_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Retire Your Cron VPS</h3>
          <p className="text-sm text-muted-foreground">
            Run 60 free monthly webhook schedules on icCron with full execution logs.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/iccron" />} className="gap-1.5 shrink-0">
          <span>Try icCron</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
