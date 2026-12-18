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

const SLUG = "cyberattack-americas-largest-accounting-firm-deloitte-389450-us-breach"
const TITLE =
  "Cyberattack on America's Largest Accounting Firm: Deloitte Breach Exposes 389,450 People in the US"
const DESCRIPTION =
  "Deloitte, America's largest accounting firm, confirmed a major cyberattack exposing personal and financial information—including bank accounts, credit card numbers, and Social Security numbers—of 389,450 people in the US."
const PUBLISHED_AT = "2026-12-19"
const READING_MINUTES = 7
const HERO_IMAGE = icbucketUrl("images/pages/iccron/security-shield.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Deloitte cyberattack 389450",
    "cyberattack America's largest accounting firm",
    "bank account SSN breach 2026",
    "enterprise storage isolation",
    "icBucket private canisters",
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
      name: "What data was compromised in the Deloitte cyberattack?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Deloitte disclosed that the cyberattack exposed personal and financial information of 389,450 people in the US, including bank account details, credit card numbers, and Social Security numbers.",
      },
    },
  ],
}

export default function DeloitteCyberattack2026Page() {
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
            Data Breach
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
          389,450 People in the US Exposed in Deloitte Cyberattack
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          In December 2026, Deloitte—America&apos;s largest accounting and professional services
          firm—disclosed the full scope of a major cyberattack exposing the personal and financial
          information of 389,450 people in the US. Among the stolen records were bank account
          details, credit card numbers, and Social Security numbers, with the full extent of the
          intrusion remaining undisclosed until now.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          When global audit and tax firms aggregate hundreds of thousands of sensitive financial
          identities inside centralized corporate servers, a single perimeter compromise creates a
          massive, high-value breach.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Reducing Financial &amp; Identity Blast Radius
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Modern payment and storage architectures can avoid pooling raw card numbers, passwords,
          and unencrypted client files in one place. With{" "}
          <Link href="/wallet" className="font-medium text-primary underline">
            ICPay
          </Link>
          , payments settle via Internet Identity passkeys and principal-derived subaccounts without
          collecting credit card numbers or seed phrases, while{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket
          </Link>{" "}
          stores sensitive client archives in private, owner-gated canisters.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">Enterprise Data Isolation Checklist</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Minimize collection of raw bank and card details where cryptographic wallet settlement
              can replace stored credentials.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Partition sensitive documents into private, principal-gated buckets with scoped API
              keys.
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/icbucket" />}>
            Explore Private Buckets
            <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
        </div>
      </Card>
    </article>
  )
}
