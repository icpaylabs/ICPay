import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-run-cron-jobs-on-vercel-free-tier-without-limits"
const TITLE = "How to Run Unlimited Cron Jobs on Vercel Hobby Without Upgrading to Pro"
const DESCRIPTION =
  "Bypass Vercel Hobby's 2-cron-job and once-per-day limits using icpay-cron decentralized HTTPS webhook scheduling with 60 free monthly runs and $0.25 per 1,000 runs."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 6

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "vercel free tier cron jobs",
    "vercel hobby cron job limit",
    "unlimited cron jobs vercel free",
    "vercel cron once per day workaround",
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
      name: "What are Vercel Hobby's native cron job limits?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Vercel Hobby restricts projects to a maximum of 2 cron jobs, each running at most once per day with an imprecise execution window, requiring a $20/seat/month Pro upgrade for minute or hourly schedules.",
      },
    },
    {
      "@type": "Question",
      name: "How do I migrate vercel.json crons to icCron?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Use parseVercelConfig() from icpay-cron to import your existing vercel.json cron entries and dispatch authenticated HTTPS webhooks straight to your Next.js API routes.",
      },
    },
  ],
}

const VERCEL_MIGRATE_CODE = `import { IcCronClient, parseVercelConfig } from "icpay-cron"

const cron = new IcCronClient({ apiKey: process.env.ICCRON_API_KEY! })

const jobs = parseVercelConfig(
  {
    crons: [
      { path: "/api/cron/sync-orders", schedule: "*/5 * * * *" },
      { path: "/api/cron/send-digest", schedule: "0 * * * *" },
    ],
  },
  { baseUrl: "https://your-app.vercel.app" }
)

for (const job of jobs) {
  await cron.createJob(job)
}`

export default function VercelFreeTierCronWithoutLimitsPage() {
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
          Why Teams Hit Vercel&apos;s Cron Ceiling Early
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          On Vercel&apos;s Hobby plan, teams are limited to 2 cron jobs that can only execute once per day. If your Next.js app needs 5-minute syncs, hourly email digests, or multiple background tasks, you are forced into a $20/month per-seat Pro subscription just to schedule HTTP requests.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Decouple Scheduling from Hosting with <code>icpay-cron</code>
        </h2>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Keep Vercel Hobby Free:</strong> Your Next.js API routes stay on Vercel Hobby while the on-chain <code>iccron</code> canister triggers them on any minute, hourly, or daily schedule.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Pay-Per-Run Economics:</strong> Start with 60 free monthly runs and pay $0.25 per 1,000 runs thereafter — zero monthly seat tax.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{VERCEL_MIGRATE_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Schedule Your First Webhook</h3>
          <p className="text-sm text-muted-foreground">
            Create an icCron project and start with 60 free monthly executions.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/iccron" />} className="gap-1.5 shrink-0">
          <span>Launch icCron</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
