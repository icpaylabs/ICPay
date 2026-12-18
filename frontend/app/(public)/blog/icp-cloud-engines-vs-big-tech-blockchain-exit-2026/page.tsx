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

const SLUG = "icp-cloud-engines-vs-big-tech-blockchain-exit-2026"
const TITLE =
  "Internet Computer Cloud Engines Gain Traction as Big Tech Exits Managed Blockchain Services"
const DESCRIPTION =
  "As legacy Big Tech cloud providers wind down managed blockchain offerings in late 2026, sovereign Cloud Engines, zero-egress storage, and canister compute are winning production workloads."
const PUBLISHED_AT = "2026-12-18"
const READING_MINUTES = 7
const HERO_IMAGE = icbucketUrl("images/pages/iccron/cloud-network.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Internet Computer Cloud Engines 2026",
    "Big Tech exits blockchain services",
    "sovereign cloud infrastructure ICP",
    "zero egress cloud storage icBucket",
    "decentralized cloud alternatives",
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
      name: "Why are Internet Computer Cloud Engines gaining traction in late 2026?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Unlike Big Tech wrappers over legacy VMs, ICP Cloud Engines run full-stack web apps, storage, and AI agents natively on sovereign node subnets with predictable cycle economics and zero vendor lock-in.",
      },
    },
  ],
}

export default function IcpCloudEngines2026Page() {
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
            Cloud Engines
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
          Why Legacy Cloud Blockchain Wrappers Failed Developers
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Throughout December 2026, industry attention shifted sharply toward Internet Computer
          Cloud Engines as major Big Tech cloud vendors continued scaling back or sunsetting their
          managed blockchain-as-a-service wrappers. Those legacy offerings never solved the core
          problem: they merely bolted RPC nodes onto centralized VMs while still charging
          unpredictable bandwidth egress and server idle fees.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Developers realized they did not want another centralized wrapper—they wanted sovereign
          compute and storage that runs end-to-end without AWS, Azure, or GCP in the critical path.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Production Cloud Primitives Built Directly on ICP
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          With{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket
          </Link>{" "}
          for S3-compatible zero-egress object storage,{" "}
          <Link href="/iccron" className="font-medium text-primary underline">
            icCron
          </Link>{" "}
          for on-chain scheduled jobs, and{" "}
          <Link href="/canisters" className="font-medium text-primary underline">
            ICPay Canisters
          </Link>{" "}
          for cycle monitoring, teams can ship full production workloads with transparent,
          XDR-pegged cycle economics and zero surprise cloud invoices.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">Move Your Core Primitives to Sovereign Cloud</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Swap S3, R2, or GCS with 1-line SDK compatibility via <code>icpay-bucket</code>.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Automate webhooks and canister calls on-chain with 60 free monthly runs on{" "}
              <Link href="/iccron" className="font-medium text-primary underline">
                icCron
              </Link>
              .
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/icbucket" />}>
            Explore icBucket
            <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/iccron" />}>
            Try icCron Free
          </Button>
        </div>
      </Card>
    </article>
  )
}
