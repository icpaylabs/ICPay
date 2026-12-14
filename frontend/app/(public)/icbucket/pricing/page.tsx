import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { PricingSection } from "@/components/products/icbucket/pricing-section"
import { ComparisonSection } from "@/components/products/icbucket/comparison-section"
import { FaqSection } from "@/components/products/icbucket/faq-section"
import { Icon } from "@/components/ui/icon"
import { ArrowLeftGlassIcon, ArrowRightGlassIcon } from "@thesvg/ui-react"
import { PAGE_IMAGES, pageImageUrl } from "@/lib/public/page-images"

export const metadata: Metadata = {
  title: "icBucket Pricing (2026): Flat-Rate On-Chain S3 Storage & Zero Egress Fees | ICPay",
  description:
    "Explore icBucket on-chain S3 storage pricing plans starting at 1 GB up to 100+ GB. Flat-rate ICP billing, zero egress bandwidth fees, instant global CDN, and no credit card required.",
  keywords: [
    "s3 storage pricing",
    "buy s3 storage",
    "s3 storage cost",
    "cloud storage pricing 2026",
    "aws s3 pricing alternative",
    "icbucket pricing",
    "zero egress cloud storage",
    "on chain s3 storage",
    "decentralized cloud storage pricing",
  ],
  openGraph: {
    title: "icBucket Pricing: Flat-Rate On-Chain S3 Storage & Zero Egress Fees",
    description:
      "Predictable 30-day and yearly storage plans with zero egress fees and zero surprise invoices. S3-compatible APIs for developers.",
    url: "https://icpay.app/icbucket/pricing",
    siteName: "ICPay",
    images: [
      {
        url: pageImageUrl(PAGE_IMAGES.icbucket.og),
        width: 1254,
        height: 1254,
        alt: "icBucket Cloud Storage Pricing",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "icBucket Pricing: Flat-Rate On-Chain S3 Storage & Zero Egress Fees",
    description:
      "Predictable 30-day and yearly storage plans with zero egress fees and zero surprise invoices.",
    images: [pageImageUrl(PAGE_IMAGES.icbucket.og)],
    creator: "@IcpayOfficial",
  },
  alternates: {
    canonical: "https://icpay.app/icbucket/pricing",
  },
}

const FAQ_STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How much does icBucket storage cost?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "icBucket plans start at 1 GB for personal sandboxes up to 100+ GB for enterprise applications. Pricing is fixed in ICP (approx. $5/GB/year or $0.50/GB/month) with zero variable bandwidth or egress surcharges."
      }
    },
    {
      "@type": "Question",
      "name": "Does icBucket charge data egress or transfer fees?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "No. Unlike AWS S3 which charges $0.09 per GB in outbound data transfer, icBucket charges zero egress fees. All bandwidth and global edge CDN distribution are bundled into the flat subscription rate."
      }
    },
    {
      "@type": "Question",
      "name": "Do I need a credit card or AWS account to use icBucket?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "No. icBucket is 100% decentralized and custodial on the Internet Computer. You authenticate with Internet Identity (passkeys, Google, or Apple) and pay directly from your ICPay balance."
      }
    },
    {
      "@type": "Question",
      "name": "Is icBucket compatible with the Amazon S3 API?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. icBucket supports standard S3 operations including multipart chunked uploads, bucket management, presigned read URLs, and scoped API keys. SDKs are available for TypeScript, Python, and Go."
      }
    }
  ]
}

export default function IcBucketPricingPage() {
  return (
    <div className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_STRUCTURED_DATA) }}
      />

      <section className="border-b border-border/60 bg-background py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-6">
            <Button
              variant="ghost"
              size="sm"
              className="px-0 gap-1.5 text-xs text-muted-foreground hover:bg-transparent hover:text-foreground"
              nativeButton={false}
              render={
                <Link href="/icbucket" className="flex items-center gap-1.5">
                  <Icon icon={ArrowLeftGlassIcon} className="size-3.5" />
                  <span>Back to icBucket Overview</span>
                </Link>
              }
            />
          </div>

          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              Pricing
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl">
              Simple, Predictable Cloud Storage Pricing
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Pay upfront in ICP from your ICPay balance with 30-day or annual plans — unlimited downloads, $0 bandwidth fees, and no surprise cloud bills.
            </p>
          </div>
        </div>
      </section>

      <PricingSection />

      <ComparisonSection />

      <FaqSection />

      <section className="border-t border-border/60 bg-muted/20 py-16 text-center">
        <div className="container mx-auto max-w-3xl px-4 space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Ready to deploy your first on-chain bucket?
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Scaffold your bucket, generate API keys, and upload files in under 2 minutes.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button
              size="lg"
              className="h-12 gap-3 rounded-full pl-6 pr-2 text-sm font-medium"
              nativeButton={false}
              render={<Link href="/bucket" />}
            >
              <span>Launch Bucket Console</span>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background text-primary transition-transform duration-200 group-hover/button:translate-x-0.5">
                <Icon icon={ArrowRightGlassIcon} className="size-4" />
              </span>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
