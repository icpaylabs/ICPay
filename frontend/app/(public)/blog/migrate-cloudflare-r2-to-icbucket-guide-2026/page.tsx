import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "migrate-cloudflare-r2-to-icbucket-guide-2026"
const TITLE = "How to Migrate from Cloudflare R2 to icBucket in 5 Minutes (2026 Guide)"
const DESCRIPTION =
  "Step-by-step developer guide to migrating from Cloudflare R2 (@aws-sdk/client-s3) to icBucket (icpay-bucket/s3) with 1-to-1 S3 API parity, $0 egress fees, and on-chain canister persistence."
const PUBLISHED_AT = "2026-12-09"
const READING_MINUTES = 8

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "migrate cloudflare r2 to icbucket",
    "cloudflare r2 alternative",
    "icpay-bucket s3",
    "decentralized r2 alternative",
    "on-chain object storage",
    "zero egress storage",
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
      name: "Is icpay-bucket compatible with Cloudflare R2 S3 code?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Replacing @aws-sdk/client-s3 with icpay-bucket/s3 supports S3Client, PutObjectCommand, GetObjectCommand, ListObjectsV2Command, DeleteObjectCommand, HeadObjectCommand, CopyObjectCommand, and multipart Upload.",
      },
    },
    {
      "@type": "Question",
      name: "Does icBucket charge bandwidth or egress fees?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No. icBucket charges $0.00 egress fees via cdn.icpay.cloud and direct IC gateway URLs, with fixed storage tiers starting at 0.50 ICP/month for 1 GB.",
      },
    },
  ],
}

const BEFORE_R2_CODE = `import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3"

const r2 = new S3Client({
  region: "auto",
  endpoint: \`https://\${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com\`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
})`

const AFTER_ICBUCKET_CODE = `import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  DeleteObjectCommand,
  Upload,
} from "icpay-bucket/s3"

const s3 = new S3Client({
  apiKey: process.env.ICPAY_API_KEY!,
  bucketId: "my-bucket",
})

const putRes = await s3.send(
  new PutObjectCommand({
    Bucket: "my-bucket",
    Key: "assets/logo.webp",
    Body: fileBuffer,
    ContentType: "image/webp",
  })
)

const getRes = await s3.send(
  new GetObjectCommand({
    Bucket: "my-bucket",
    Key: "assets/logo.webp",
  })
)
const bytes = await getRes.Body.transformToByteArray()`

const SYNC_SCRIPT_CODE = `import { S3Client as R2Client, ListObjectsV2Command, GetObjectCommand } from "@aws-sdk/client-s3"
import { S3Client as IcS3Client, PutObjectCommand } from "icpay-bucket/s3"

const r2 = new R2Client({
  region: "auto",
  endpoint: \`https://\${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com\`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
})

const ic = new IcS3Client({
  apiKey: process.env.ICPAY_API_KEY!,
  bucketId: "my-bucket",
})

const list = await r2.send(new ListObjectsV2Command({ Bucket: process.env.R2_BUCKET! }))
for (const obj of list.Contents ?? []) {
  if (!obj.Key) continue
  const res = await r2.send(new GetObjectCommand({ Bucket: process.env.R2_BUCKET!, Key: obj.Key }))
  const data = await res.Body!.transformToByteArray()
  await ic.send(new PutObjectCommand({
    Bucket: "my-bucket",
    Key: obj.Key,
    Body: data,
    ContentType: res.ContentType || "application/octet-stream",
  }))
}`

export default function MigrateR2ToIcBucketGuidePage() {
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
            Migration Guide
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Storage
          </span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {TITLE}
        </h1>

        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          If your application currently uses Cloudflare R2 via <code>@aws-sdk/client-s3</code>, you can move to decentralized on-chain storage with <strong>icBucket</strong> in minutes without rewriting your upload or download logic.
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
          Why Teams Move from Cloudflare R2 to icBucket
        </h2>
        <ul className="space-y-2.5 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Sovereign On-Chain Persistence:</strong> Files live in replicated Internet Computer canisters (<code>icp_blob_store</code>), eliminating single-vendor account suspension and vendor lock-in.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>$0.00 Egress Fees:</strong> Serve files globally via <code>cdn.icpay.cloud</code> or directly from the decentralized IC gateway (<code>raw.icp0.io</code>) with zero bandwidth overage charges.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>1-to-1 S3 SDK Parity:</strong> <code>icpay-bucket/s3</code> implements <code>S3Client</code>, <code>PutObjectCommand</code>, <code>GetObjectCommand</code>, <code>ListObjectsV2Command</code>, <code>DeleteObjectCommand</code>, and concurrent <code>Upload</code>.
            </span>
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Step 1: Provision Your Bucket &amp; API Key
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Open <Link href="/icbucket" className="text-primary underline underline-offset-4">icpay.app/icbucket</Link>, sign in with Internet Identity, create a bucket (starting at <strong>0.50 ICP/month</strong> for 1 GB or <strong>2.50 ICP/month</strong> for 5 GB), and generate a scoped <code>icp_cloud_*</code> API key.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Step 2: Install <code>icpay-bucket</code> &amp; Swap the Import
        </h2>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>npm install icpay-bucket</code>
        </pre>

        <div className="space-y-3">
          <h3 className="text-base font-semibold text-foreground">Before (Cloudflare R2 with @aws-sdk/client-s3)</h3>
          <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
            <code>{BEFORE_R2_CODE}</code>
          </pre>
        </div>

        <div className="space-y-3">
          <h3 className="text-base font-semibold text-foreground">After (icBucket with icpay-bucket/s3)</h3>
          <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
            <code>{AFTER_ICBUCKET_CODE}</code>
          </pre>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Step 3: Copy Existing R2 Objects to icBucket
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Use this short TypeScript script to stream existing objects from your Cloudflare R2 bucket straight into icBucket:
        </p>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{SYNC_SCRIPT_CODE}</code>
        </pre>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Step 4: Switch Public Asset URLs
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          For public buckets, update your base CDN URL from your R2 public domain to either:
        </p>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>
            <strong>Global Edge CDN:</strong> <code>https://cdn.icpay.cloud/cloud/&#123;bucketName&#125;/&#123;key&#125;</code>
          </li>
          <li>
            <strong>Direct On-Chain Gateway:</strong> <code>https://6vbhm-nqaaa-aaaan-q6muq-cai.raw.icp0.io/cloud/&#123;bucketName&#125;/&#123;key&#125;</code>
          </li>
        </ul>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Ready to Migrate from R2?</h3>
          <p className="text-sm text-muted-foreground">
            Create your first on-chain bucket from 0.50 ICP/month with $0 egress fees.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/icbucket" />} className="gap-1.5 shrink-0">
          <span>Launch icBucket</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
