import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightGlassIcon, CircleCheckGlassIcon, DatabaseGlassIcon, GlobeGlassIcon, ShieldGlassIcon } from "@thesvg/ui-react"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"

const SLUG = "icbucket-onchain-replication-sustainable-pricing-upload-quotas"
const TITLE =
  "icBucket Engineering Update: Live Replica Node Verification, Real IC Cycle Pricing, and 30-Day Upload Quotas"
const DESCRIPTION =
  "See every Internet Computer node, country, and data center where your icBucket files are replicated in stable memory at 0 cycles, alongside our updated 317,500 cycles/GiB/s pricing model and non-resetting 30-day upload quotas."
const PUBLISHED_AT = "2026-12-20"
const READING_MINUTES = 6

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "icbucket",
    "internet computer storage",
    "on-chain file replication",
    "icp stable memory",
    "icp cycle costs",
    "icp blob store",
    "zero egress object storage",
    "icpay cloud",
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

export default function IcbucketUpdateBlogPage() {
  const jsonLd = blogArticleJsonLd({
    slug: SLUG,
    title: TITLE,
    description: DESCRIPTION,
    publishedAt: PUBLISHED_AT,
    readingMinutes: READING_MINUTES,
  })

  return (
    <article className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="text-primary">
            Infrastructure
          </Badge>
          <span className="text-xs text-muted-foreground">Engineering Release</span>
        </div>

        <h1 className="text-3xl tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {TITLE}
        </h1>

        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          Today we shipped a major reliability and transparency upgrade to{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket
          </Link>
          . You can now inspect the exact Internet Computer canister, subnet, countries, and
          individual replica nodes storing every uploaded file—alongside updated cycle economics
          calibrated to the live Internet Computer cost schedule.
        </p>

        <BlogAuthorMeta
          publishedAt={PUBLISHED_AT}
          readingMinutes={READING_MINUTES}
          title={TITLE}
          slug={SLUG}
        />
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">
          1. Live Replica Node &amp; Country Inspection (0-Cycle Query)
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          When you open any file in your icBucket workspace, the file preview panel now includes an{" "}
          <strong className="text-foreground">On-Chain Storage</strong> card showing the exact
          storage canister (<code className="font-mono text-xs text-foreground">fly6t-piaaa-aaaan-q6oga-cai</code>),
          the certified <strong className="text-foreground">Subnet ID</strong>, and your unique{" "}
          <strong className="text-foreground">File ID</strong>—plus live country flags for every
          jurisdiction replicating that subnet.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Clicking the node count button opens a detailed replication modal displaying the data
          center, geographic region, independent node provider, node ID, and live{" "}
          <code className="font-mono text-xs text-foreground">UP</code> health status for every
          replica node holding your file in <code className="font-mono text-xs text-foreground">mo:core/Region</code>{" "}
          stable memory. All metadata queries and HTTP file previews execute as Internet Computer
          query calls at <strong className="text-foreground">0 cycles</strong>.
        </p>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="space-y-2 border-border/70 bg-card p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Icon icon={DatabaseGlassIcon} className="size-4 text-primary" />
              <span>Canister &amp; File ID</span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Direct pointer to the dedicated data-plane canister and contiguous stable-memory file
              record.
            </p>
          </Card>

          <Card className="space-y-2 border-border/70 bg-card p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Icon icon={GlobeGlassIcon} className="size-4 text-primary" />
              <span>Geographic Spread</span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Live country flags and data-center regions resolved directly from the certified subnet
              state tree.
            </p>
          </Card>

          <Card className="space-y-2 border-border/70 bg-card p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Icon icon={ShieldGlassIcon} className="size-4 text-primary" />
              <span>0-Cycle Verification</span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Querying file metadata, subnet membership, and HTTP previews burns zero canister
              cycles.
            </p>
          </Card>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">
          2. Pricing Calibrated to 317,500 Cycles/GiB/s
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Our billing service now uses the current Internet Computer 13-node storage schedule of{" "}
          <strong className="text-foreground">317,500 cycles per GiB per second</strong> (
          <code className="font-mono text-xs text-foreground">766.4B</code> cycles per decimal GB
          per 30 days) and a realistic <code className="font-mono text-xs text-foreground">295,693</code>{" "}
          cycles/GB/s daily burn calculation, replacing the legacy{" "}
          <code className="font-mono text-xs text-foreground">127,000</code> cycles/GiB/s constant.
          Prices convert dynamically from cycles to ICP via the Cycles Minting Canister (CMC).
        </p>

        <Card className="overflow-hidden border-border/70 bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Metric</TableHead>
                <TableHead>Previous Baseline</TableHead>
                <TableHead>Updated Baseline</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium text-foreground">Storage Rate</TableCell>
                <TableCell className="text-muted-foreground">127,000 cycles/GiB/s</TableCell>
                <TableCell className="font-mono text-foreground">317,500 cycles/GiB/s</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium text-foreground">Ingress Cost Protection</TableCell>
                <TableCell className="text-muted-foreground">Rate-limit only</TableCell>
                <TableCell className="font-mono text-foreground">1.5× Month 1 · 0.5×/mo quota</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium text-foreground">Controller Guard</TableCell>
                <TableCell className="text-muted-foreground">Static 300% cap</TableCell>
                <TableCell className="font-mono text-foreground">Cost-floor sustainability check</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium text-foreground">Chunk Retry Cap</TableCell>
                <TableCell className="text-muted-foreground">Unlimited overwrites</TableCell>
                <TableCell className="font-mono text-foreground">Max 2 writes per chunk index</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">
          3. Non-Resetting 30-Day Upload Quotas (Zero Speed Impact)
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          On the Internet Computer, uploads (ingress) cost{" "}
          <code className="font-mono text-xs text-foreground">2,000</code> cycles per byte while
          downloads (queries) are free. To prevent delete-and-reupload loops from draining canister
          cycles without slowing down legitimate uploads:
        </p>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong className="text-foreground">Month 1 &amp; Ongoing Allowances:</strong> New
              buckets receive <strong className="text-foreground">1.5×</strong> capacity in Month 1
              (initial fill plus edits) and <strong className="text-foreground">0.5×</strong>{" "}
              capacity every 30-day window thereafter.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong className="text-foreground">Zero Speed Slowdown:</strong> Quota is checked in{" "}
              <code className="font-mono text-xs text-foreground">O(1)</code> inside{" "}
              <code className="font-mono text-xs text-foreground">beginDirectUpload</code> and
              refunded automatically if an upload is canceled or expires. Chunks still stream
              directly to <code className="font-mono text-xs text-foreground">icp_blob_store</code>{" "}
              at 6-parallel <code className="font-mono text-xs text-foreground">1 MiB</code>{" "}
              concurrency.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong className="text-foreground">Early Renewal Safety:</strong> Renewing early
              stacks your bucket&apos;s expiration date without prematurely resetting the active
              30-day upload window.
            </span>
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">
          4. Accurate Engineering Guarantees
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          We also aligned all icBucket documentation and pricing copy to reflect exact behavior:
          zero egress fees under fair use, an S3-style SDK and canister API, and principal-gated,
          XOR-obfuscated private storage in stable memory—with{" "}
          <code className="font-mono text-xs text-foreground">cdn.icpay.cloud</code> serving fast
          edge-cached reads alongside direct <code className="font-mono text-xs text-foreground">icp0.io</code>{" "}
          canister URLs.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold text-foreground">
          Inspect Your Replicated Files on icBucket
        </h3>
        <p className="text-sm text-muted-foreground">
          Open any file in your bucket workspace to view its storage canister, subnet, country
          flags, and full replica node list in real time.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button nativeButton={false} render={<Link href="/icbucket" />}>
            Explore icBucket
            <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
          <Button variant="outline" nativeButton={false} render={<Link href="/icbucket/pricing" />}>
            View Live Pricing
          </Button>
        </div>
      </Card>
    </article>
  )
}
