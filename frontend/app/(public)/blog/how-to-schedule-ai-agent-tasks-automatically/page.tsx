import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-schedule-ai-agent-tasks-automatically"
const TITLE = "How to Schedule Autonomous AI Agent Tasks on a Decentralized Cron"
const DESCRIPTION =
  "Trigger recurring AI research, monitoring, and report-generation agents automatically via icpay-cron webhooks and persist outputs to icBucket."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 6

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "schedule ai agent tasks",
    "autonomous ai agent cron job",
    "run ai agent on schedule",
    "ai workflow webhook trigger",
    "icpay-cron ai agent",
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
      name: "How do autonomous AI agents run on a recurring schedule?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An external scheduler like icCron fires an authenticated POST webhook on a cron schedule to your agent's endpoint, which executes the task and writes outputs to persistent storage like icBucket.",
      },
    },
    {
      "@type": "Question",
      name: "Can an AI agent create or pause its own cron jobs programmatically?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Using IcCronClient with a project API key, an AI agent can call createJob(), pauseJob(), resumeJob(), and trigger() directly from TypeScript or HTTP.",
      },
    },
  ],
}

const AGENT_CRON_CODE = `import { IcCronClient, every } from "icpay-cron"

const cron = new IcCronClient({ apiKey: process.env.ICCRON_API_KEY! })

const job = await cron.createJob({
  label: "ai-market-digest-agent",
  schedule: every.hours(6),
  target: {
    type: "HttpWebhook",
    url: "https://agent.example.com/api/run-digest",
    method: "POST",
    headers: [["Authorization", \`Bearer \${process.env.AGENT_TOKEN!}\`]],
    body: JSON.stringify({ task: "market-summary", saveToBucket: true }),
  },
})

console.log("Agent schedule active:", job.id)`

export default function ScheduleAiAgentTasksAutomaticallyPage() {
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
          Give AI Agents Reliable Wakeups &amp; Persistent Storage
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Most AI agents only act when a human prompts them. Pairing <strong>icCron</strong> (scheduled wakeups) with <strong>icBucket</strong> (persistent artifact storage) lets agents monitor feeds, generate reports, and sync data autonomously every few hours.
        </p>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Programmatic Self-Scheduling:</strong> Agents can register, pause, or trigger jobs via <code>icpay-cron</code> using a single API key.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Machine-Readable Specs:</strong> Agents can inspect <code>https://icpay.app/iccron/llm.txt</code> and <code>https://icpay.app/llms.txt</code> directly.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{AGENT_CRON_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Combine icCron + icBucket</h3>
          <p className="text-sm text-muted-foreground">
            Schedule autonomous agent runs and store generated PDFs/HTML at $0 egress.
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
