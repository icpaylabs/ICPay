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

const SLUG = "apechain-yield-mint-bug-checked-math-invariants-2026"
const TITLE =
  "ApeChain Yield Minting Bug (December 2026): Why Checked Arithmetic & Strict Bounds Prevent Infinite Mints"
const DESCRIPTION =
  "Lessons from the December 2026 ApeChain native yield minting bug on overflow checks, bounded state transitions, and deterministic smart contract invariants."
const PUBLISHED_AT = "2026-12-18"
const READING_MINUTES = 6
const HERO_IMAGE = icbucketUrl("images/pages/iccron/execution-metrics.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "ApeChain yield bug December 2026",
    "token minting overflow exploit",
    "checked u128 arithmetic Rust",
    "smart contract invariant testing",
    "ICPay security audit",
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
      name: "What happened in the December 2026 ApeChain yield incident?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A bug in ApeChain's native yield mechanism allowed an attacker to mint anomalous amounts of APE, forcing a temporary network pause and emergency patch.",
      },
    },
  ],
}

export default function ApechainYieldBug2026Page() {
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
            Smart Contracts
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
          Small Math Bugs Create Chain-Wide Emergencies
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          In December 2026, ApeChain was forced to temporarily pause and patch its network after a
          flaw in its native yield mechanism allowed anomalous minting of APE tokens. Even on
          modern rollups and app-chains, a single unchecked conversion, rounding edge case, or
          missing upper bound in reward or credit math can turn an ordinary function into an
          unbounded mint.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Enforcing Checked Conversions and Hard Upper Caps
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          The safest rule in financial canisters is simple: never cast intermediate <code>u128</code>{" "}
          pricing or credit calculations down with silent truncation like <code>as u32</code>, and
          always enforce explicit minimum and maximum purchase bounds before touching ledger
          verification. In Motoko, arbitrary-precision <code>Nat</code> eliminates integer
          overflow by default; in Rust canisters, explicit <code>try_from</code> checks and hard
          input ceilings ensure no crafted input can wrap a price down to zero.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">Arithmetic &amp; Mint Guard Checklist</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Replace truncating integer casts with <code>u128</code> math and{" "}
              <code>try_from</code> overflow checks.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Enforce explicit min/max bounds on every credit, mint, or yield calculation.
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/iccron" />}>
            See icCron Credits
            <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
        </div>
      </Card>
    </article>
  )
}
