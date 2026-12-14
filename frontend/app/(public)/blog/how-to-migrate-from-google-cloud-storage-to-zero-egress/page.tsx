import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-migrate-from-google-cloud-storage-to-zero-egress"
const TITLE = "How to Migrate from Google Cloud Storage to Zero-Egress Storage"
const DESCRIPTION =
  "Switch from @google-cloud/storage to icpay-bucket/gcs in minutes with matching Storage, bucket(), file().save(), download(), exists(), and delete() methods."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 6

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "google cloud storage alternative",
    "migrate google cloud storage",
    "gcs egress fees alternative",
    "@google-cloud/storage drop in replacement",
    "icpay-bucket gcs",
    "zero egress gcs alternative",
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
      name: "Does icpay-bucket support the @google-cloud/storage API pattern?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Importing Storage from icpay-bucket/gcs provides storage.bucket(name).file(path) with save(), download(), exists(), delete(), getMetadata(), and publicUrl().",
      },
    },
    {
      "@type": "Question",
      name: "Why move off Google Cloud Storage for public web assets?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Google Cloud Storage charges up to $0.12/GB for worldwide internet egress. Moving public files to icBucket cuts egress to $0.00 with flat capacity pricing.",
      },
    },
  ],
}

const GCS_ADAPTER_CODE = `import { Storage } from "icpay-bucket/gcs"

const storage = new Storage({
  apiKey: process.env.ICBUCKET_API_KEY!,
})

const bucket = storage.bucket(process.env.ICBUCKET_ID!)
const file = bucket.file("invoices/2026-12.pdf")

await file.save(pdfBuffer, { contentType: "application/pdf" })
const [exists] = await file.exists()
const [bytes] = await file.download()
console.log({ exists, byteLength: bytes.byteLength })`

export default function MigrateGcsToZeroEgressPage() {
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
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-medium text-primary">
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
          Why Teams Leave Google Cloud Storage Egress Pricing
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Google Cloud Storage (GCS) bills internet egress between $0.08 and $0.12 per GB depending on region, plus Class A and Class B operation fees. For apps serving user downloads, exports, or static assets globally, bandwidth quickly outpaces storage costs.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Drop-In GCS Migration with <code>icpay-bucket/gcs</code>
        </h2>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Familiar Tuple Returns:</strong> <code>exists()</code>, <code>download()</code>, and <code>getMetadata()</code> preserve the <code>[value]</code> tuple convention used by <code>@google-cloud/storage</code>.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>No Service Account JSON Keys:</strong> Authenticate cleanly with a scoped <code>icp_cloud_*</code> API key instead of managing GCP IAM JSON keyfiles.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{GCS_ADAPTER_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Try icpay-bucket/gcs</h3>
          <p className="text-sm text-muted-foreground">
            Run <code>npm install icpay-bucket</code> and keep your existing GCS file API.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/icbucket" />} className="gap-1.5 shrink-0">
          <span>Get Started</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
