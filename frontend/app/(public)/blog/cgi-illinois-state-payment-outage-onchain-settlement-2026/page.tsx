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

const SLUG = "cgi-illinois-state-payment-outage-onchain-settlement-2026"
const TITLE =
  "CGI & Illinois Payment System Outage (December 2026): Why Public Payout Rails Need On-Chain Resilience"
const DESCRIPTION =
  "When a vendor cyber incident forced the Illinois Comptroller's payment system offline for days in December 2026, it exposed the fragility of single-host payment rails."
const PUBLISHED_AT = "2026-12-18"
const READING_MINUTES = 6
const HERO_IMAGE = icbucketUrl("images/pages/iccron/global-nodes.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Illinois Comptroller payment outage December 2026",
    "CGI cyber incident payment disruption",
    "resilient payment settlement rails",
    "on-chain custodial wallet ICPay",
    "zero downtime payment infrastructure",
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
      name: "What caused the December 2026 Illinois payment system outage?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A cyber incident at IT services vendor CGI, which hosts state accounting software, forced the Illinois Comptroller's payment system offline for days and delayed payroll and social disbursements.",
      },
    },
  ],
}

export default function CgiIllinoisPaymentOutage2026Page() {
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
            Infrastructure
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Payment Resilience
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
          When One IT Vendor Takes State Payroll Offline
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          In December 2026, a cyber incident at Canadian IT services firm CGI forced the Illinois
          Comptroller&apos;s payment system offline for days, delaying payroll and social service
          distributions across the state. Similar vendor-managed outages disrupted public-sector
          portals in multiple jurisdictions, proving once again that outsourced legacy hosting turns
          a single contractor breach into a multi-day financial freeze.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Unlike informational websites, payment and accounting ledgers cannot afford multi-day
          downtime. Every hour of outage compounds reconciliation backlogs and erodes public trust.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Deterministic Canister Settlement vs Legacy Vendor Hosting
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          On the Internet Computer, ledger settlement and subaccount custody run across replicated
          Byzantine fault-tolerant subnets rather than a single vendor&apos;s virtual machine cluster.
          In{" "}
          <Link href="/" className="font-medium text-primary underline">
            ICPay
          </Link>
          , every user subaccount is derived deterministically from their authenticated Internet
          Identity principal, and transfers settle directly against the on-chain ICRC-1 ledger with
          no central batch-processing server to knock offline.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">Designing Resilient Payment Architecture</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Run settlement state on replicated canisters rather than single-vendor managed VMs.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Keep scheduled payout checks independent via{" "}
              <Link href="/iccron" className="font-medium text-primary underline">
                icCron
              </Link>{" "}
              so disbursements are verifiable on-chain.
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/wallet" />}>
            Open ICPay Wallet
            <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
        </div>
      </Card>
    </article>
  )
}
