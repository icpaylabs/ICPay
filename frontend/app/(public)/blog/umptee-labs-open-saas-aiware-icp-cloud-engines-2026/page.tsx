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

const SLUG = "umptee-labs-open-saas-aiware-icp-cloud-engines-2026"
const TITLE =
  "Umptee Labs & Open SaaS: How AIware on Internet Computer Cloud Engines Challenges Rented Enterprise Software"
const DESCRIPTION =
  "What Umptee Labs is building with Open SaaS and AIware on Internet Computer Cloud Engines—and why sovereign, agent-native software beats per-seat SaaS lock-in."
const PUBLISHED_AT = "2026-12-18"
const READING_MINUTES = 7
const HERO_IMAGE = icbucketUrl("images/pages/iccron/decentralized-cloud.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Umptee Labs",
    "Open SaaS AIware",
    "Dominic Williams Umptee Labs",
    "Internet Computer Cloud Engines",
    "sovereign enterprise software ICP",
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
      name: "What is Umptee Labs and what is AIware?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Umptee Labs is a Zug, Switzerland-based software company founded by Dominic Williams building Open SaaS—an open-source suite of business applications engineered as AIware so autonomous AI agents can operate enterprise workflows directly on Internet Computer cloud engines.",
      },
    },
    {
      "@type": "Question",
      name: "How does Open SaaS differ from traditional SaaS?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Instead of renting per-seat cloud apps hosted by third-party vendors, organizations install and own Open SaaS directly on sovereign Internet Computer cloud engines with zero vendor lock-in.",
      },
    },
  ],
}

export default function UmpteeLabsOpenSaas2026Page() {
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
            AI &amp; Agents
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Open SaaS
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
          What Is Umptee Labs?
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Umptee Labs is a Zug, Switzerland-based software venture founded and led by Dominic
          Williams (founder of the Internet Computer and Chief Scientist at the DFINITY
          Foundation). Its flagship project, Open SaaS, recently crossed 37,400+ commits in public
          updates—positioning it as a full open-source replacement for rented enterprise SaaS
          suites across CRM, HR, accounting, internal chat, and e-signature workflows.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Instead of paying recurring per-seat licensing fees to centralized SaaS vendors,
          organizations install Open SaaS directly onto Internet Computer cloud engines—owning
          both the runtime and the business data outright.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          From Human-First SaaS to Agent-Native AIware
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Umptee Labs describes this model as <strong>AIware</strong>: software architected from
          the ground up for autonomous AI agents to operate, rather than forcing humans to click
          through fragmented browser tabs. When CRM records, HR approvals, accounting entries, and
          document signing live inside deterministic canisters on the same sovereign cloud engine,
          agents can execute end-to-end workflows cleanly without brittle Web2 scraping or
          third-party middleware.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          How Storage, Scheduling, and Payments Fit the Sovereign Stack
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          As more enterprises move toward sovereign Cloud Engines and AIware, the surrounding
          infrastructure layers must also stay on-chain and vendor-independent. Teams can pair
          sovereign canister suites with{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket
          </Link>{" "}
          for S3-compatible zero-egress document and media storage,{" "}
          <Link href="/iccron" className="font-medium text-primary underline">
            icCron
          </Link>{" "}
          for automated recurring workflows, and{" "}
          <Link href="/wallet" className="font-medium text-primary underline">
            ICPay
          </Link>{" "}
          for on-chain settlement.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">Why Sovereign AIware Matters for Teams</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Zero per-seat SaaS lock-in: organizations own their deployed software and state on
              Internet Computer cloud engines.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Agent-native execution paired with zero-egress on-chain storage (`icBucket`) and
              scheduled triggers (`icCron`).
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/icbucket" />}>
            Explore icBucket
            <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/iccron" />}>
            Explore icCron
          </Button>
        </div>
      </Card>
    </article>
  )
}
