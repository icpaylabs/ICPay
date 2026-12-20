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

const SLUG = "opencloud-vs-public-icp-subnets"
const TITLE = "OpenCloud vs Public ICP Subnets: When to Rent a Dedicated Cloud Engine"
const DESCRIPTION =
  "A technical and cost breakdown of DFINITY OpenCloud Nano engines vs public Internet Computer subnets. Learn when dedicated sovereign nodes justify $100/month and when pay-per-cycle canisters win."
const PUBLISHED_AT = "2026-12-04"
const READING_MINUTES = 8
const HERO_IMAGE = icbucketUrl("images/pages/iccron/decentralized-cloud.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "ICP OpenCloud",
    "dedicated ICP subnet",
    "cloud engine ICP",
    "sovereign cloud Web3",
    "DFINITY OpenCloud",
    "opencloud vs public internet computer subnet cost",
    "how to deploy canisters on opencloud nano engine",
    "dedicated icp subnet for enterprise storage compliance",
    "opencloud $100/month vs icp cycles pay per use",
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
        width: 1200,
        height: 630,
        alt: "OpenCloud dedicated cloud engine vs public Internet Computer subnets architecture",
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
      name: "How much does an OpenCloud Nano engine cost compared to public ICP subnets?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An OpenCloud Nano engine rents dedicated replica nodes for roughly $100/month after any promotional voucher, whereas public ICP application subnets charge strictly per cycle consumed (~$5/GB/year for stable memory plus execution cycles).",
      },
    },
    {
      "@type": "Question",
      name: "Is an OpenCloud dedicated subnet faster than a public ICP subnet?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Consensus finality per call remains ~1–2 seconds, but OpenCloud eliminates noisy-neighbor ingress spikes and lets you pick geographically close node providers for predictable latency.",
      },
    },
  ],
}

export default function OpenCloudVsPublicSubnetsPage() {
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
          <span className="rounded-full border border-border/70 bg-transparent px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-primary">
            Infrastructure
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Cloud Architecture
          </span>
        </div>

        <h1 className="text-3xl tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {TITLE}
        </h1>

        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          DFINITY&apos;s OpenCloud marketplace lets teams rent isolated replica nodes as a private cloud engine. Here is how a dedicated ICP subnet compares against standard pay-per-cycle public subnets for cost, speed, and enterprise compliance.
        </p>

        <BlogAuthorMeta
          publishedAt={PUBLISHED_AT}
          readingMinutes={READING_MINUTES}
          title={TITLE}
          slug={SLUG}
        />

        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border/60 bg-muted">
          <Image
            src={HERO_IMAGE}
            alt="OpenCloud dedicated cloud engine vs public Internet Computer subnets architecture"
            fill
            priority
            className="object-cover"
          />
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          OpenCloud Nano Engine vs Public ICP Subnets
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          On public Internet Computer application subnets, canisters share replica hardware with thousands of other dApps and pay only for actual cycle consumption. With <strong>ICP OpenCloud</strong>, you provision a dedicated subnet ID backed by specific node providers and regions.
        </p>
        <Card className="overflow-x-auto border-border/60 p-5">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border/60 text-foreground">
                <th className="py-2 pr-4 font-semibold">Dimension</th>
                <th className="py-2 pr-4 font-semibold">Public ICP Subnet</th>
                <th className="py-2 font-semibold">OpenCloud Nano Engine</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 text-muted-foreground">
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">Pricing Model</td>
                <td className="py-2.5 pr-4">Pay-per-cycle (~$5/GB/yr storage)</td>
                <td className="py-2.5">Fixed node rental (~$100/mo Nano)</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">Isolation</td>
                <td className="py-2.5 pr-4">Multi-tenant shared subnet</td>
                <td className="py-2.5">Single-tenant dedicated subnet</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">Throughput</td>
                <td className="py-2.5 pr-4">Shared ingress &amp; outcall queue</td>
                <td className="py-2.5">Zero noisy neighbors</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">Best Fit</td>
                <td className="py-2.5 pr-4">Public wallets, icBucket, SaaS</td>
                <td className="py-2.5">Enterprise compliance &amp; heavy cron</td>
              </tr>
            </tbody>
          </table>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          How to Deploy Canisters on a Dedicated Subnet
        </h2>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Keep everyday consumer wallets and public storage canisters on public subnets to preserve low per-cycle unit economics.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Target your OpenCloud custom subnet ID via <Link href="/canister/create" className="text-primary underline underline-offset-4">icFalcon Canister Create</Link> for regional GDPR isolation or dedicated <Link href="/iccron" className="text-primary underline underline-offset-4">icCron</Link> outcall throughput.
            </span>
          </li>
        </ul>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Deploy to Any ICP Subnet in Your Browser</h3>
          <p className="text-sm text-muted-foreground">
            Create, monitor, and top up canisters on public or custom OpenCloud subnets with zero CLI setup.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/canister/create" />} className="gap-1.5 shrink-0">
          <span>Open Canister Creator</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
