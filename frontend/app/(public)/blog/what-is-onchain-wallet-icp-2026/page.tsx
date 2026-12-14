import type { Metadata } from "next"
import { icbucketUrl } from "@/lib/icbucket/bucket"
import Image from "next/image"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "what-is-onchain-wallet-icp-2026"
const TITLE = "What Is an Onchain Wallet? How Onchain Apps & Custody Work in 2026"
const DESCRIPTION =
  "Learn what onchain means, what an onchain wallet actually does, and why Internet Computer onchain apps (like ICPay) replace seed phrases with Internet Identity passkeys and @username transfers."
const PUBLISHED_AT = "2026-12-04"
const READING_MINUTES = 7
const HERO_IMAGE = icbucketUrl("images/pages/landing/hero-mockup.webp")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "what is onchain",
    "what is onchain wallet",
    "what is onchain crypto",
    "what is onchain app",
    "what is onchain and offchain",
    "best icp wallet",
    "best icp wallet 2026",
  ],
  alternates: { canonical: blogCanonical(SLUG) },
  openGraph: {
    title: `${TITLE} — ICPay Blog`,
    description: DESCRIPTION,
    url: blogCanonical(SLUG),
    siteName: "ICPay",
    type: "article",
    publishedTime: `${PUBLISHED_AT}T00:00:00Z`,
    images: [
      {
        url: HERO_IMAGE,
        width: 600,
        height: 900,
        alt: "ICPay onchain wallet mobile interface showing live ICP and ICRC-1 balances",
      },
    ],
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
      name: "What is an onchain wallet?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An onchain wallet interacts directly with blockchain smart contracts and ledgers rather than an offchain centralized database. Every balance, transfer, and swap settles transparently on-chain.",
      },
    },
    {
      "@type": "Question",
      name: "What is the difference between onchain and offchain?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Onchain actions execute inside replicated blockchain state with verifiable block IDs, while offchain actions happen on private company servers. On the Internet Computer, even frontend assets, storage, and cron jobs run on-chain.",
      },
    },
  ],
}

export default function WhatIsOnchainWalletPage() {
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
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-primary">
            On-Chain Basics
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Wallets
          </span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {TITLE}
        </h1>

        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          &ldquo;Onchain&rdquo; means your assets, transaction history, and smart-contract state live directly on a public blockchain rather than a private database. Here is how an <strong>onchain wallet</strong> works in 2026 and why Internet Computer makes full-stack onchain apps possible.
        </p>

        <BlogAuthorMeta
          publishedAt={PUBLISHED_AT}
          readingMinutes={READING_MINUTES}
          title={TITLE}
          slug={SLUG}
        />

        <div className="relative mx-auto aspect-2/3 max-w-[320px] overflow-hidden rounded-2xl border border-border/60 bg-muted">
          <Image
            src={HERO_IMAGE}
            alt="ICPay onchain wallet mobile interface showing live ICP and ICRC-1 balances"
            fill
            priority
            className="object-contain"
          />
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Onchain vs Offchain: What Actually Changes for Users
        </h2>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Verifiable Ledger Settlement:</strong> Every transfer and swap in <Link href="/wallet" className="text-primary underline underline-offset-4">ICPay</Link> records an immutable block index on the ICP or ICRC-1 ledger rather than an internal IOU.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Onchain Apps Beyond Money:</strong> On ICP, canisters run full backend logic, <Link href="/icbucket" className="text-primary underline underline-offset-4">on-chain storage</Link>, and <Link href="/iccron" className="text-primary underline underline-offset-4">scheduled timers</Link> directly on-chain.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Passkeys Instead of Seed Phrases:</strong> Sign in with Internet Identity and send tokens by <code>@username</code> without writing down 12-word recovery phrases.
            </span>
          </li>
        </ul>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Open Your Onchain Wallet</h3>
          <p className="text-sm text-muted-foreground">
            Claim a @username and experience seedless onchain payments on ICPay.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/login" />} className="gap-1.5 shrink-0">
          <span>Launch ICPay</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
