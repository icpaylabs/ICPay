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

const SLUG = "defi-canister-security-lessons-icpswap-december-2026"
const TITLE =
  "DeFi Canister Security Lessons From December 2026: Protecting Liquidity, Custody, and Swaps"
const DESCRIPTION =
  "Following early December 2026 DeFi security incidents on ICP, a practical engineering review of caller-derived subaccounts, inter-canister reentrancy guards, and swap safety."
const PUBLISHED_AT = "2026-12-14"
const READING_MINUTES = 7
const HERO_IMAGE = icbucketUrl("images/pages/iccron/defi-finance.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "ICP DeFi security December 2026",
    "ICPSwap exploit lessons",
    "Motoko canister security",
    "caller derived subaccount custody",
    "inter-canister reentrancy ICP",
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

export default function DefiCanisterSecurity2026Page() {
  return (
    <article className="space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-border/70 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-primary">
            Security
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            DeFi &amp; Canisters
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
          Why Canister Security Requires Asynchronous Discipline
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Early December 2026 brought a sharp reminder for Internet Computer DeFi builders when a
          localized exploit on ICPSwap triggered temporary trading halts while engineers patched
          and audited the affected path. Unlike EVM smart contracts that execute atomically in one
          synchronous transaction, ICP canisters communicate across async `await` boundaries.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Any time a canister performs an `await`—to call an ICRC-1 ledger, query a pool, or
          dispatch a swap—state can change while the message is in flight. Without strict state
          locks, checks-effects-interactions ordering, and explicit failure recovery, edge cases
          can leave user funds stranded or allow double-spends across concurrent calls.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Core Custody Rules Every ICP Canister Should Enforce
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          First, **never trust a principal passed as a function argument** for account ownership:
          derive every user subaccount strictly from `msg.caller`. Second, guard every multi-step
          transfer or swap with per-user concurrency locks and idempotent recovery paths so if a
          downstream DEX call fails mid-flight, the user can cleanly withdraw their remaining
          trading balance instead of losing funds.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Third, reject anonymous callers on all state-mutating endpoints, validate token decimals
          and amounts using exact integer arithmetic (`Nat`/`bigint` with zero floating-point
          drift), and keep auxiliary microservices isolated in separate canisters rather than
          mixing them into custodial wallet logic.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">Canister Custody &amp; Swap Safety</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Derive all ledger subaccounts strictly from `caller`—never accept a user principal
              parameter for custody.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Provide instant, self-service recovery/withdraw paths whenever an async swap step
              fails after deposit.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Use exact `bigint` / `e8s` math and strict per-caller locks across `await` calls.
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/swap" />}>
            Try ICPay Swap
              <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/transparency" />}>
            Audit ICPay Architecture
          </Button>
        </div>
      </Card>
    </article>
  )
}
