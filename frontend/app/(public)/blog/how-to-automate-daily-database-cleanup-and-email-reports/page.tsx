import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-automate-daily-database-cleanup-and-email-reports"
const TITLE = "How to Automate Daily Database Cleanup and Email Reports in Next.js"
const DESCRIPTION =
  "Schedule daily Postgres/Supabase cleanup queries, expired session purges, and summary email digests in Next.js using icpay-cron without upgrading your hosting plan."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 6

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "automate daily database cleanup nextjs",
    "schedule daily email report nextjs",
    "postgres cleanup cron job",
    "supabase daily cron without pg_cron",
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
      name: "How do I automate a daily Postgres cleanup in Next.js?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Create a POST route handler in Next.js protected with verifyWebhookAuth(), execute your SQL DELETE/archive statement, and schedule a daily '0 2 * * *' job in icCron.",
      },
    },
    {
      "@type": "Question",
      name: "What does a daily cron job cost on icCron?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A daily job executes 30 times per month, which fits completely inside icCron's 60 free monthly runs ($0.00/month).",
      },
    },
  ],
}

const DAILY_CLEANUP_CODE = `import { IcCronClient, every } from "icpay-cron"

const cron = new IcCronClient({ apiKey: process.env.ICCRON_API_KEY! })

await cron.createJob({
  label: "daily-session-cleanup-and-digest",
  schedule: every.dayAt(2, 0),
  target: {
    type: "HttpWebhook",
    url: "https://your-app.vercel.app/api/cron/daily-maintenance",
    method: "POST",
    headers: [["Authorization", \`Bearer \${process.env.CRON_SECRET!}\`]],
  },
})`

export default function AutomateDailyCleanupAndEmailReportsPage() {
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
          Keep Tables Lean &amp; Teams Informed Automatically
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Every SaaS app accumulates expired auth tokens, stale temp uploads, and daily metrics that belong in a morning founder digest. Running these tasks on a predictable 02:00 UTC webhook keeps your database fast and your team informed.
        </p>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Free for Daily Jobs:</strong> 30 runs per month fits entirely within icCron&apos;s 60 free monthly runs.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Exact Time Helper:</strong> Use <code>every.dayAt(2, 0)</code> instead of memorizing cron syntax.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{DAILY_CLEANUP_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Automate Daily Jobs for Free</h3>
          <p className="text-sm text-muted-foreground">
            Get 60 free monthly webhook runs on icCron with zero credit card required.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/iccron" />} className="gap-1.5 shrink-0">
          <span>Get Started</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
