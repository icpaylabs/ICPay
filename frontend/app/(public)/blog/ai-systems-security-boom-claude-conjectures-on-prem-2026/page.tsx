import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { icbucketUrl } from "@/lib/icbucket/bucket"

const SLUG = "ai-systems-security-boom-claude-conjectures-on-prem-2026"
const TITLE =
  "AI Systems Security Tops $1B Forecast as Anthropic Launches $100M Claude Conjectures & Enterprises Pull AI On-Prem"
const DESCRIPTION =
  "December 18, 2026 market data shows AI Systems Security surging past 2024–2025 combined, while Vectara, Lenovo, and Anthropic reshape how teams govern AI data."
const PUBLISHED_AT = "2026-12-18"
const READING_MINUTES = 7
const HERO_IMAGE = icbucketUrl("images/pages/iccron/security-shield.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "AI Systems Security AISS Dell'Oro 2026",
    "Anthropic Claude Conjectures $100M grants",
    "Vectara Lenovo on-prem agentic AI",
    "AI guardrail validation security",
    "private AI dataset storage ICP",
  ],
  alternates: { canonical: blogCanonical(SLUG) },
  openGraph: {
    title: `${TITLE} — ICPay Blog`,
    description: DESCRIPTION,
    url: blogCanonical(SLUG),
    siteName: "ICPay",
    type: "article",
    publishedTime: `${PUBLISHED_AT}T00:00:00Z`,
    images: [{ url: HERO_IMAGE, width: 1200, height: 630, alt: TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [HERO_IMAGE],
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
      name: "Why is AI Systems Security (AISS) growing so rapidly at the end of 2026?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A December 2026 Dell'Oro Group report showed Q3 2026 AISS revenue surpassed 2024 and 2025 combined—heading toward $1B in 2027—as enterprises rush to govern autonomous AI agents, guardrails, and sensitive training data.",
      },
    },
  ],
}

export default function AiSystemsSecurityBoom2026Page() {
  return (
    <article className="space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-border/70 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-primary">
            Security
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            AI Governance
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{TITLE}</h1>
        <p className="text-lg text-muted-foreground">{DESCRIPTION}</p>
        <BlogAuthorMeta publishedAt={PUBLISHED_AT} readingMinutes={READING_MINUTES} />
      </header>

      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
        <Image
          src={HERO_IMAGE}
          alt={TITLE}
          width={1200}
          height={630}
          priority
          className="aspect-video w-full object-cover"
        />
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Agent Governance Becomes a $1B Security Category
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Fresh industry data published on December 18, 2026 from Dell&apos;Oro Group shows
          worldwide AI Systems Security (AISS) revenue exploding in Q3 2026—surpassing all of 2024
          and 2025 combined and tracking past $1 billion in 2027. At the same time, Vectara and
          Lenovo announced an on-premises agentic AI partnership for regulated industries, while
          Anthropic unveiled its 270-entry <em>Claude Conjectures</em> biology catalog backed by
          $100 million in wet-lab validation grants.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Why Guardrails Alone Are Not Enough
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Security researchers warned this week that prompt guardrails alone cannot prove safety
          against tool-based privilege escalation or prompt injection. Real agent security requires
          enforcing hard boundaries at the infrastructure layer: isolated private buckets in{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket
          </Link>
          , strict payload/rate limits, and caller-authenticated canister endpoints that reject
          unauthorized requests before execution.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">Enforcing Infrastructure-Level AI Guardrails</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Enforce authorization, payload caps, and rate limits in deterministic backend code—not
              only in LLM prompt filters.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Keep regulated research data in private owner-scoped canisters with verifiable audit
              boundaries.
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/icbucket" />}>
            Explore Private Storage
            <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
        </div>
      </Card>
    </article>
  )
}
