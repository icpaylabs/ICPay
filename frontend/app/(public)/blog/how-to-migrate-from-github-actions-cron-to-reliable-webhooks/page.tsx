import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-migrate-from-github-actions-cron-to-reliable-webhooks"
const TITLE = "Why GitHub Actions Cron Delays Happen (And How to Fix Them with Webhooks)"
const DESCRIPTION =
  "GitHub Actions scheduled workflows routinely lag 15–60 minutes under load and pause after 60 days of repo inactivity. Migrate YAML schedules to icCron in 2 minutes."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 6

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "github actions cron delay",
    "github actions schedule not running on time",
    "github actions 60 days inactivity disable cron",
    "migrate github actions cron to webhook",
    "icpay-cron parseGitHubWorkflow",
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
      name: "Why are GitHub Actions scheduled cron jobs delayed?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "GitHub Actions runs scheduled workflows on shared CI queues, so during peak hours (especially :00 and :30) jobs can be delayed 15–60 minutes or skipped, and public repos disable schedules after 60 days without commits.",
      },
    },
    {
      "@type": "Question",
      name: "How do I import GitHub Actions cron schedules into icCron?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Pass your workflow YAML string to parseGitHubWorkflow() in icpay-cron to extract all cron expressions and register them as reliable HTTPS webhook jobs.",
      },
    },
  ],
}

const GITHUB_MIGRATE_CODE = `import { IcCronClient, parseGitHubWorkflow } from "icpay-cron"
import { readFileSync } from "node:fs"

const cron = new IcCronClient({ apiKey: process.env.ICCRON_API_KEY! })
const yaml = readFileSync(".github/workflows/sync.yml", "utf8")

const jobs = parseGitHubWorkflow(yaml, {
  url: "https://api.example.com/webhooks/github-sync",
  headers: [["Authorization", \`Bearer \${process.env.CRON_SECRET!}\`]],
})

for (const job of jobs) {
  await cron.createJob(job)
}`

export default function MigrateGithubActionsCronPage() {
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
          Why CI Runners Make Poor Production Schedulers
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          GitHub Actions is designed for CI builds, not time-sensitive production jobs. At top-of-the-hour peaks, queued runners routinely delay cron triggers by 20+ minutes — and if nobody pushes a commit for 60 days, GitHub automatically disables your schedule.
        </p>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>No 60-Day Inactivity Pause:</strong> Jobs in icCron stay active regardless of repository commit activity.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>1-Step YAML Import:</strong> Convert <code>on.schedule</code> workflows directly using <code>parseGitHubWorkflow()</code>.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{GITHUB_MIGRATE_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Move Production Crons Off CI</h3>
          <p className="text-sm text-muted-foreground">
            Import GitHub, Vercel, Cloudflare, or Render cron configs in minutes.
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
