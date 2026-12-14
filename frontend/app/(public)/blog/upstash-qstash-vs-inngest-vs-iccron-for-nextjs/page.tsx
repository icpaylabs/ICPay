import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "upstash-qstash-vs-inngest-vs-iccron-for-nextjs"
const TITLE = "Upstash QStash vs Inngest vs icCron: Best Serverless Scheduler for Next.js (2026)"
const DESCRIPTION =
  "An objective comparison of Upstash QStash, Inngest, and icCron for Next.js developers — comparing pricing, execution guarantees, SDKs, and decentralized uptime."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 7

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "upstash qstash vs inngest",
    "best cron scheduler for nextjs",
    "serverless cron comparison 2026",
    "iccron vs qstash",
    "nextjs webhook scheduler",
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
      name: "When should I choose Inngest over QStash or icCron?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Choose Inngest when you need multi-step durable workflows with fan-out events and step-level sleep/wait primitives. Choose QStash or icCron when you want lightweight recurring cron or HTTP webhook dispatch.",
      },
    },
    {
      "@type": "Question",
      name: "How does icCron pricing compare to Upstash QStash and Vercel Pro?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "icCron includes 60 free runs/month and charges $0.25 per 1,000 runs pay-as-you-go with zero monthly seat fees, compared to Vercel Pro's $20/seat/month base fee.",
      },
    },
  ],
}

export default function QstashVsInngestVsIccronPage() {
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
          Side-by-Side Comparison
        </h2>
        <div className="overflow-x-auto rounded-xl border border-border/60">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-muted text-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Feature</th>
                <th className="px-4 py-3 font-semibold">Upstash QStash</th>
                <th className="px-4 py-3 font-semibold">Inngest</th>
                <th className="px-4 py-3 font-semibold">icCron</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-muted-foreground">
              <tr>
                <td className="px-4 py-3 font-medium text-foreground">Primary Strength</td>
                <td className="px-4 py-3">HTTP queue &amp; delayed messages</td>
                <td className="px-4 py-3">Multi-step durable workflows</td>
                <td className="px-4 py-3">On-chain cron &amp; webhook dispatch</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-foreground">Infrastructure</td>
                <td className="px-4 py-3">Centralized cloud</td>
                <td className="px-4 py-3">Centralized cloud</td>
                <td className="px-4 py-3">ICP subnet consensus</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-foreground">Billing Model</td>
                <td className="px-4 py-3">Credit card / per-message</td>
                <td className="px-4 py-3">Free tier / monthly plan</td>
                <td className="px-4 py-3">60 free/mo, $0.25 per 1k runs</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-foreground">Config Importers</td>
                <td className="px-4 py-3">Manual</td>
                <td className="px-4 py-3">SDK functions</td>
                <td className="px-4 py-3">Vercel, Cloudflare, GitHub, Render</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Which One Should You Pick?
        </h2>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Pick Inngest</strong> if your app orchestrates complex multi-hour DAG workflows with step retries and event fan-out.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Pick Upstash QStash</strong> if you already use Upstash Redis and want one-off delayed HTTP queues.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Pick icCron</strong> if you want reliable recurring cron webhooks without credit cards, vendor lock-in, or Vercel Pro seat fees.
            </span>
          </li>
        </ul>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">See icCron Pricing &amp; Free Tier</h3>
          <p className="text-sm text-muted-foreground">
            60 free monthly runs and $0.25 per 1,000 runs thereafter.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/iccron/pricing" />} className="gap-1.5 shrink-0">
          <span>View Pricing</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
