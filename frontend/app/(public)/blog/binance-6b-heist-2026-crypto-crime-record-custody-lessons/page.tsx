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

const SLUG = "binance-6b-heist-2026-crypto-crime-record-custody-lessons"
const TITLE =
  "After the $6.3B Binance Heist & $10B Crypto Crime Year: Why Custody Architecture Matters in 2027"
const DESCRIPTION =
  "2026 closed with $9B–$10B in stolen digital assets led by the October 2026 Binance breach. Here is why credential concentration fails and how principal-derived custody changes the model."
const PUBLISHED_AT = "2026-12-18"
const READING_MINUTES = 8
const HERO_IMAGE = icbucketUrl("images/pages/landing/payment-flow.webp")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Binance $6.3 billion hack 2026",
    "2026 crypto crime $10 billion",
    "TraderTraitor custody breach",
    "principal-derived subaccounts ICPay",
    "passkey Web3 wallet security",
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
      name: "What drove the record $9B–$10B in crypto losses in 2026?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Year-end reports from Chainalysis and TRM Labs attributed the majority of 2026 losses to the $6.3B–$6.4B Binance heist alongside 350+ infrastructure, credential, and smart contract attacks.",
      },
    },
  ],
}

export default function BinanceHeistCustodyLessons2026Page() {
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
            Security
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Custody Architecture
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
          2026&apos;s Hardest Lesson: Keys and Credentials Are the Primary Attack Vector
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          End-of-year blockchain security reports from Chainalysis, TRM Labs, and CertiK confirmed
          that 2026 shattered every previous record, surpassing $9 billion to $10 billion in stolen
          funds across more than 350 incidents. The year was anchored by the historic $6.3 billion
          to $6.4 billion Binance breach in October 2026, attributed to state-sponsored units
          targeting operational signing infrastructure and employee access.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Across both institutional exchanges and smaller protocols, raw monetary losses were
          overwhelmingly driven by compromised credentials, AI-assisted phishing against engineers,
          and centralized hot-wallet signing paths.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          How Principal-Derived Subaccounts &amp; Passkeys Remove Stored Secrets
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          In{" "}
          <Link href="/wallet" className="font-medium text-primary underline">
            ICPay
          </Link>
          , there are no stored seed phrases, passwords, or `.pem` signing keys sitting on a
          centralized server. Authentication runs strictly through Internet Identity passkeys, and
          the backend canister derives every user&apos;s ledger subaccount directly from their
          verified <code>caller</code> principal—never from a user-supplied principal parameter.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">Zero-Seed Custody Principles</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Never store private keys, seed phrases, or passwords in application databases.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Bind subaccount authorization strictly to hardware-backed WebAuthn / Internet Identity
              callers.
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/wallet" />}>
            Try Passwordless Wallet
            <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
        </div>
      </Card>
    </article>
  )
}
