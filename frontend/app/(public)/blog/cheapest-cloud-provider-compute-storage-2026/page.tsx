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

const SLUG = "cheapest-cloud-provider-compute-storage-2026"
const TITLE = "Cheapest Cloud Provider for Compute & Storage in 2026: AWS vs Cloudflare vs On-Chain"
const DESCRIPTION =
  "A 2026 cost comparison of the cheapest cloud providers for compute and object storage: AWS S3 & Lambda, Cloudflare R2 & Workers, Backblaze B2, and pay-per-cycle canisters (icBucket & icCron)."
const PUBLISHED_AT = "2026-12-04"
const READING_MINUTES = 8
const HERO_IMAGE = icbucketUrl("images/pages/iccron/cloud-network.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "cheapest cloud provider",
    "cheapest cloud provider 2026",
    "what is the cheapest cloud provider",
    "cheapest cloud provider for compute storage 2026",
    "what is onchain storage",
    "buy cloud storage",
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
        alt: "2026 cheapest cloud provider comparison across AWS, Cloudflare R2, and on-chain canisters",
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
      name: "What is the cheapest cloud provider for compute and storage in 2026?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "For Web2 object storage, Cloudflare R2 ($0.015/GB-mo, $0 egress) and Backblaze B2 (~$6/TB) are lowest; for on-chain compute and S3-compatible storage without AWS billing or egress surprises, ICP canisters (~$5/GB/yr raw cycles) via icBucket and icCron offer predictable pay-per-cycle pricing.",
      },
    },
  ],
}

export default function CheapestCloudProvider2026Page() {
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
            Cloud Pricing
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            2026 Benchmark
          </span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {TITLE}
        </h1>

        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          Headline storage prices rarely tell the whole story once egress bandwidth, NAT gateways, and cron seat fees kick in. Here is what the <strong>cheapest cloud providers for compute and storage in 2026</strong> actually cost in production.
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
            alt="2026 cheapest cloud provider comparison across AWS, Cloudflare R2, and on-chain canisters"
            fill
            priority
            className="object-cover"
          />
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          2026 Compute &amp; Storage Cost Breakdown
        </h2>
        <Card className="overflow-x-auto border-border/60 p-5">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border/60 text-foreground">
                <th className="py-2 pr-4 font-semibold">Provider</th>
                <th className="py-2 pr-4 font-semibold">Storage Cost</th>
                <th className="py-2 pr-4 font-semibold">Egress / Bandwidth</th>
                <th className="py-2 font-semibold">Scheduled Jobs / Cron</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 text-muted-foreground">
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">AWS (S3 + EventBridge)</td>
                <td className="py-2.5 pr-4">~$0.023 / GB-mo</td>
                <td className="py-2.5 pr-4">$0.09 / GB</td>
                <td className="py-2.5">Lambda + NAT costs</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">Cloudflare (R2 + Workers)</td>
                <td className="py-2.5 pr-4">$0.015 / GB-mo</td>
                <td className="py-2.5 pr-4">$0 (Zero Egress)</td>
                <td className="py-2.5">$5/mo Workers Paid</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">Vercel + Blob</td>
                <td className="py-2.5 pr-4">$0.023+ / GB-mo</td>
                <td className="py-2.5 pr-4">$0.05–$0.15 / GB</td>
                <td className="py-2.5">$20/seat Pro for sub-daily</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">ICPay (icBucket + icCron)</td>
                <td className="py-2.5 pr-4">Pay-per-cycle (~$5/GB/yr raw)</td>
                <td className="py-2.5 pr-4">Zero surprise egress bills</td>
                <td className="py-2.5">60 free/mo, $0.0005/run</td>
              </tr>
            </tbody>
          </table>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Why Onchain Storage &amp; Timers Beat Hidden SaaS Seat Taxes
        </h2>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Predictable Cycle Economics:</strong> <Link href="/icbucket" className="text-primary underline underline-offset-4">icBucket</Link> runs directly on Internet Computer stable memory with zero credit card lock-in.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Pay-Per-Run Automation:</strong> <Link href="/iccron" className="text-primary underline underline-offset-4">icCron</Link> gives you 60 free executions monthly and $0.0005 per run thereafter — avoiding $20/seat/month cron upgrades.
            </span>
          </li>
        </ul>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Calculate Your On-Chain Cloud Savings</h3>
          <p className="text-sm text-muted-foreground">
            Compare icBucket and icCron pricing live with zero monthly seat fees.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/icbucket/pricing" />} className="gap-1.5 shrink-0">
          <span>View Storage Pricing</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
