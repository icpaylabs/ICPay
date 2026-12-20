import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-back-up-static-websites-and-assets-on-chain"
const TITLE = "How to Host and Back Up Static Assets On-Chain with Zero Lock-In"
const DESCRIPTION =
  "Store HTML, CSS, JS, SVG, and JSON static site bundles on Internet Computer canisters with icpay-bucket and serve them through cdn.icpay.cloud or raw IC gateways."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 6

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "host static assets on chain",
    "decentralized static website backup",
    "upload html css js to icp bucket",
    "zero lock in asset hosting",
    "icpay-bucket static assets",
    "icbucket",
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
      name: "Can icBucket store HTML, CSS, JavaScript, and SVG files?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. icBucket supports .html, .htm, .css, .js, .svg, .json, .wasm, images, and .pdf/.bin artifacts, making it straightforward to upload static asset bundles via BucketClient.",
      },
    },
    {
      "@type": "Question",
      name: "How do I back up and restore files from icBucket if I ever switch providers?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Use listFiles or S3 ListObjectsV2Command to enumerate every path and downloadFile or GetObjectCommand to export all objects cleanly with zero vendor lock-in.",
      },
    },
  ],
}

const STATIC_DEPLOY_CODE = `import { BucketClient } from "icpay-bucket"
import { readFile } from "node:fs/promises"

const bucket = new BucketClient({
  bucketId: process.env.ICBUCKET_ID!,
  apiKey: process.env.ICBUCKET_API_KEY!,
})

const files = [
  { local: "dist/index.html", remote: "site/index.html", mime: "text/html" },
  { local: "dist/app.js", remote: "site/app.js", mime: "application/javascript" },
  { local: "dist/styles.css", remote: "site/styles.css", mime: "text/css" },
]

for (const item of files) {
  const data = new Uint8Array(await readFile(item.local))
  await bucket.upload({ path: item.remote, data, mimeType: item.mime, verify: true })
  console.log("Live:", bucket.files.url(item.remote))
}`

export default function BackUpStaticWebsitesOnChainPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 px-4 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full border border-border/70 bg-transparent px-2.5 py-0.5 font-medium text-primary">
            Storage
          </span>
          <span>Published {PUBLISHED_AT}</span>
          <span>·</span>
          <span>{READING_MINUTES} min read</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {TITLE}
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          {DESCRIPTION}
        </p>
        <BlogAuthorMeta />
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Why Keep Static Assets Portable Across Gateways
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Storing static frontends, documentation bundles, and release backups on a single VPS or proprietary host leaves teams exposed to sudden account suspensions or regional outages. Replicating static files onto Internet Computer canisters keeps assets verifiable and portable.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Upload Static Bundles in CI with <code>icpay-bucket</code>
        </h2>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Dual Access Paths:</strong> Every uploaded file is reachable via <code>cdn.icpay.cloud</code> for edge speed and via <code>icp0.io</code> raw canister URLs as an independent fallback.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Zero Export Penalties:</strong> Pulling your entire backup back out costs $0.00 in egress fees.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{STATIC_DEPLOY_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Start Backing Up On-Chain</h3>
          <p className="text-sm text-muted-foreground">
            Provision your first icBucket in seconds with fixed monthly or annual tiers.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/icbucket" />} className="gap-1.5 shrink-0">
          <span>Open icBucket</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
