import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "australia-woolworths-australia-post-data-breach-onchain-2026"
const TITLE =
  "Woolworths & Australia Post Breaches (Dec 2026): Why Centralized Databases Keep Failing"
const DESCRIPTION =
  "Inside the December 2026 Australian cyberattack wave hitting Woolworths (14M records), Australia Post (5M+ customers), Monash IVF, and Megaport — and how on-chain identity and storage eliminate centralized PII honeypots."
const PUBLISHED_AT = "2026-12-09"
const READING_MINUTES = 9

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "woolworths data breach 2026",
    "woolworths hacked december 2026",
    "australia post cyber attack 2026",
    "australia data breach wave 2026",
    "everyday rewards breach",
    "decentralized identity",
    "on-chain security",
    "icbucket",
    "icpay",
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
      name: "What happened in the December 2026 Woolworths data breach?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "On December 3–4, 2026, Woolworths Group disclosed unauthorized access to a customer database holding roughly 14 million customer and Everyday Rewards records. A second incident on December 8 forced a temporary shutdown of Woolworths online, Big W online, and Milkrun.",
      },
    },
    {
      "@type": "Question",
      name: "How does on-chain architecture reduce data breach blast radius?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "On-chain systems using Internet Identity passkeys avoid centralized password and PII honeypots, while replicated canister storage (icBucket) and scheduled automation (icCron) isolate workloads behind cryptographic caller verification.",
      },
    },
  ],
}

export default function AustraliaBreachesOnChain2026Page() {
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
            Security Briefing
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Australia 2026
          </span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {TITLE}
        </h1>

        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          In early December 2026, a historic wave of cyberattacks hit major Australian enterprises — exposing 14 million Woolworths customer records, 5 million+ Australia Post customers, and disrupting Monash IVF, Dan Murphy&apos;s, and Megaport. Here is the verified timeline and why legacy centralized databases keep breaking.
        </p>

        <BlogAuthorMeta
          publishedAt={PUBLISHED_AT}
          readingMinutes={READING_MINUTES}
          title={TITLE}
          slug={SLUG}
        />
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          1. The December 2026 Australian Breach Timeline
        </h2>
        <div className="space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          <p>
            <strong>Woolworths Group (14 Million Records):</strong> After detecting unusual activity on December 3, Woolworths notified the ASX on December 4 that attackers had accessed a primary customer database containing roughly 14 million customer and Everyday Rewards records (names, dates of birth, home addresses, emails, phone numbers, and loyalty card numbers). By December 8, a second incident forced Woolworths to temporarily shut down Woolworths online, Big W online, and Milkrun.
          </p>
          <p>
            <strong>Australia Post (5 Million+ Customers &amp; 335,000 Staff):</strong> Disclosed on December 4, attackers exfiltrated customer contact records alongside sensitive employee details including dates of birth, salary data, and superannuation fund names — creating severe follow-on phishing and social engineering risks.
          </p>
          <p>
            <strong>Broader Enterprise Cluster:</strong> Concurrent incidents also struck <strong>Monash IVF Group</strong> (patient health and financial data), <strong>Dan Murphy&apos;s &amp; PetSure</strong>, and <strong>Megaport / Latitude.sh</strong>, prompting emergency Australian government security talks.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          2. The Root Cause: Centralized PII Honeypots Meets AI-Speed Attacks
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Cybersecurity officials highlighted a critical shift in 2026: <strong>AI-accelerated vulnerability scanning and automated social engineering</strong> now probe legacy Web2 infrastructure faster than human security teams can patch it. When a company stores 14 million customer profiles inside one centralized database, a single credential leak or API misconfiguration compromises half a nation.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          3. How On-Chain Architecture Eliminates Honeypots
        </h2>
        <ul className="space-y-2.5 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Passkey Identity Without PII Tables:</strong> <Link href="/wallet" className="text-primary underline underline-offset-4">ICPay</Link> uses Internet Identity passkeys and principal-derived accounts — no central password table, no seed phrases, and no personal address book required to transact.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Tamper-Proof On-Chain Storage:</strong> <Link href="/icbucket" className="text-primary underline underline-offset-4">icBucket</Link> isolates files inside scoped canisters with content hashing, <code>icp_cloud_*</code> key boundaries, and $0 egress fees via <code>cdn.icpay.cloud</code>.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Deterministic Automation &amp; Audit-Ready Code:</strong> <Link href="/iccron" className="text-primary underline underline-offset-4">icCron</Link> runs replicated timers on-chain (60 free monthly runs), while <Link href="/icfalcon" className="text-primary underline underline-offset-4">ICFalcon</Link> enforces strict layered canister boundaries.
            </span>
          </li>
        </ul>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Move Critical Workloads Off Legacy Servers</h3>
          <p className="text-sm text-muted-foreground">
            Start building with seedless custody, $0-egress icBucket storage, and 60 free monthly icCron runs.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/icbucket" />} className="gap-1.5 shrink-0">
          <span>Explore icBucket</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
