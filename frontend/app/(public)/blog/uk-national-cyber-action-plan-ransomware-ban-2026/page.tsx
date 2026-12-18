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

const SLUG = "uk-national-cyber-action-plan-ransomware-ban-2026"
const TITLE =
  "UK National Cyber Action Plan & Ransomware Payment Bans: Preparing Cloud Storage for 2027"
const DESCRIPTION =
  "What the UK's December 2026 National Cyber Action Plan and ransomware payment ban mean for backup immutability, blast-radius isolation, and tamper-proof on-chain storage."
const PUBLISHED_AT = "2026-12-14"
const READING_MINUTES = 7
const HERO_IMAGE = icbucketUrl("images/pages/iccron/workflow-automation.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "UK National Cyber Action Plan December 2026",
    "ransomware payment ban 2026",
    "immutable cloud backups",
    "tamper-proof storage icBucket",
    "on-chain disaster recovery",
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

export default function UkNationalCyberActionPlan2026Page() {
  return (
    <article className="space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-border/70 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-primary">
            Security
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Compliance &amp; Backups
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
          When Paying Ransomware Is No Longer an Option
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          In December 2026, the UK government unveiled its National Cyber Action Plan, introducing
          strict ransomware payment bans for critical infrastructure and public-sector bodies
          alongside mandatory incident-reporting frameworks. The policy reflects a growing consensus
          across regulators worldwide: paying extortion demands fuels automated AI-driven
          ransomware syndicates, so organizations must be able to recover cleanly from backups
          alone.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Yet during real ransomware incidents, attackers rarely encrypt only production servers.
          Their first target is the backup plane—deleting S3 buckets, rotating cloud IAM keys, and
          wiping snapshots stored inside the same cloud account as production workloads.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Why Same-Account Cloud Backups Fail Under Compromise
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          If your backup script uses an IAM role inside the same AWS, Azure, or GCP organization
          as your application servers, a single lateral-movement compromise gives attackers a path
          to destroy your recovery copies before triggering encryption. Even object-lock features
          can be misconfigured or bypassed if root account credentials are exposed.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          True resilience requires **air-gapped custody**—storing recovery snapshots in a separate
          trust domain where compromised production servers only hold write-only (append)
          credentials and cannot list, overwrite, or delete existing archives.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Write-Only On-Chain Backups With icBucket and icCron
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          With{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket
          </Link>
          , you can issue scoped API keys with `write: true` and `delete: false` for automated
          backup jobs. Even if a production host is completely compromised, the backup key on
          that machine physically cannot delete or overwrite previous encrypted snapshots stored
          on-chain—only your hardware-backed Internet Identity controller can manage or prune
          buckets.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Pairing write-only on-chain storage with scheduled verification pings on{" "}
          <Link href="/iccron" className="font-medium text-primary underline">
            icCron
          </Link>{" "}
          gives engineering teams verifiable, zero-egress disaster recovery ready for 2027
          compliance standards.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">Ransomware-Resilient Backup Checklist</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Separate backup custody from production cloud IAM using write-only (`delete: false`)
              icBucket API keys.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Encrypt database dumps client-side before upload so private buckets remain
              confidential even under inspection.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Test restore drills monthly and automate snapshot integrity alerts with icCron.
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/icbucket" />}>
            Set Up Write-Only Backups
              <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/icbucket/pricing" />}>
            View Storage Plans
          </Button>
        </div>
      </Card>
    </article>
  )
}
