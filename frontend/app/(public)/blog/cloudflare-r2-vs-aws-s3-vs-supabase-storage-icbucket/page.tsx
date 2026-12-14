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

const SLUG = "cloudflare-r2-vs-aws-s3-vs-supabase-storage-icbucket"
const TITLE = "Cloudflare R2 vs AWS S3 vs Supabase Storage vs icBucket (2026): Free Tiers & Zero-Egress Pricing"
const DESCRIPTION =
  "Compare Cloudflare R2's 10 GB free tier, AWS S3 $0.09/GB egress fees, Supabase Storage 1 GB limits, Cloudinary credits, and icBucket's S3-compatible on-chain storage with zero credit card required."
const PUBLISHED_AT = "2026-12-04"
const READING_MINUTES = 9
const HERO_IMAGE = icbucketUrl("images/pages/icbucket/video-poster.webp")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Cloudflare R2 vs AWS S3",
    "zero egress storage",
    "S3 alternative",
    "free object storage",
    "Supabase storage pricing",
    "UploadThing alternative",
    "Cloudinary free tier",
    "how much cloudflare r2 free tier gives per month",
    "aws s3 $0.09 gb egress fees vs zero egress alternatives 2026",
    "supabase storage 1gb free plan limit vs decentralized storage",
    "how much cloudinary gives free storage and bandwidth 2026",
    "on chain s3 storage without credit card or aws account",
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
        alt: "Cloudflare R2 vs AWS S3 vs Supabase Storage vs icBucket zero-egress pricing comparison",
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
      name: "How much does Cloudflare R2 free tier give per month?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Cloudflare R2 includes 10 GB-month of storage, 1 million Class A write operations, 10 million Class B read operations, and $0 egress fees every month, though it still requires an account and billing setup for overages.",
      },
    },
    {
      "@type": "Question",
      name: "How does icBucket compare to Supabase Storage and AWS S3?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "AWS S3 charges ~$0.09/GB for public internet egress and Supabase Free caps at 1 GB with inactivity pausing, whereas icBucket runs S3-compatible on-chain canister storage with zero credit card, zero egress bills, and 1-year free storage perks for ICPay Pro usernames.",
      },
    },
  ],
}

export default function CloudStorageComparison2026Page() {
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
            Cloud Storage
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            2026 Pricing Guide
          </span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {TITLE}
        </h1>

        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          Whether you are trying to escape AWS S3&apos;s <code>$0.09/GB</code> egress tax, hitting Supabase Storage&apos;s <code>1 GB</code> free limit, or running out of Cloudinary monthly credits, here is how modern object storage options compare in 2026.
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
            alt="Cloudflare R2 vs AWS S3 vs Supabase Storage vs icBucket zero-egress pricing comparison"
            fill
            priority
            className="object-cover"
          />
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Free Tiers, Storage Rates &amp; Egress Fees Compared
        </h2>
        <Card className="overflow-x-auto border-border/60 p-5">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border/60 text-foreground">
                <th className="py-2 pr-4 font-semibold">Provider</th>
                <th className="py-2 pr-4 font-semibold">Free Tier</th>
                <th className="py-2 pr-4 font-semibold">Paid Storage</th>
                <th className="py-2 font-semibold">Internet Egress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 text-muted-foreground">
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">AWS S3 Standard</td>
                <td className="py-2.5 pr-4">Limited 12-month trial</td>
                <td className="py-2.5 pr-4">~$0.023 / GB-mo</td>
                <td className="py-2.5">~$0.09 / GB</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">Cloudflare R2</td>
                <td className="py-2.5 pr-4">10 GB / mo permanent</td>
                <td className="py-2.5 pr-4">$0.015 / GB-mo</td>
                <td className="py-2.5">$0 (Zero Egress)</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">Supabase Storage</td>
                <td className="py-2.5 pr-4">1 GB (pauses if idle)</td>
                <td className="py-2.5 pr-4">$25/mo Pro (100 GB)</td>
                <td className="py-2.5">250 GB incl., then $0.09/GB</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">icBucket (On-Chain)</td>
                <td className="py-2.5 pr-4">1-yr free w/ Pro username</td>
                <td className="py-2.5 pr-4">Predictable ICP cycles</td>
                <td className="py-2.5">Zero egress surprise bills</td>
              </tr>
            </tbody>
          </table>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Why Teams Pick icBucket as a Zero-Lock-In S3 &amp; UploadThing Alternative
        </h2>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>No Credit Card or AWS IAM Setup:</strong> Sign in with Internet Identity, launch an isolated storage canister in seconds, and pay directly in ICP.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Direct Boundary CDN + Private Access:</strong> Host public web assets with instant CDN links or private encrypted objects scoped to your project API keys via <Link href="/bucket/docs" className="text-primary underline underline-offset-4">icBucket Docs</Link>.
            </span>
          </li>
        </ul>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Launch an S3-Compatible icBucket</h3>
          <p className="text-sm text-muted-foreground">
            Deploy decentralized object storage on-chain in 1 click with zero AWS egress fees.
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
