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

const SLUG = "sovereign-cloud-public-sector-web3-deployments-2026"
const TITLE =
  "Sovereign Cloud on Web3: Why Public-Sector Apps and Messaging Platforms Are Testing ICP Canisters"
const DESCRIPTION =
  "How late-2026 regional deployments and upcoming 2027 UNDP public-service pilots highlight the Internet Computer's sovereign cloud architecture, predictable cycle costs, and zero vendor lock-in."
const PUBLISHED_AT = "2026-12-14"
const READING_MINUTES = 7
const HERO_IMAGE = icbucketUrl("images/pages/iccron/global-nodes.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "sovereign cloud Web3 2026",
    "ICP public sector UNDP 2027",
    "ChatT sovereign messenger ICP",
    "decentralized cloud without AWS",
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

export default function SovereignCloudPublicSector2026Page() {
  return (
    <article className="space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-border/70 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-primary">
            Infrastructure
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Sovereign Cloud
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
          Why Sovereignty Moved From Policy Talk to Production Architecture
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Throughout late 2026, sovereign cloud became one of the most active real-world themes in
          Web3 infrastructure. Regional messaging deployments such as Pakistan&apos;s ChatT—and
          upcoming public-service pilots with organizations like the UNDP scheduled for early
          2027—have focused builder attention on a practical question: how do you run public-facing
          software without handing jurisdictional control or runaway egress bills to a single
          foreign hyperscaler?
        </p>
        <p className="leading-relaxed text-muted-foreground">
          On the Internet Computer, canisters combine compute, persistent memory, and HTTPS web
          serving inside one verifiable unit running on independent node hardware. There is no
          hidden Kubernetes cluster or proprietary cloud control plane underneath.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Predictable Reverse-Gas Economics vs. Surprise Egress Bills
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Public-sector teams and independent startups share the same budget headache with
          traditional cloud providers: bandwidth egress and per-request spikes make traffic growth
          unpredictable. Under ICP&apos;s reverse-gas model, canisters prepay cycles for compute and
          storage at transparent, deterministic rates—and end users browse apps directly in any
          standard browser with zero wallet popups or gas prompts.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          That same model powers{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket
          </Link>{" "}
          for zero-egress on-chain object storage and{" "}
          <Link href="/canister" className="font-medium text-primary underline">
            ICPay Canister Manager
          </Link>{" "}
          for launching, topping up, and snapshotting canisters without DevOps boilerplate.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          What Builders Can Deploy Today
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          You do not need a national pilot to benefit from sovereign infrastructure. Any team can
          host static web apps on an asset canister, store public and private files in{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket
          </Link>
          , run encrypted community spaces on{" "}
          <Link href="/channels" className="font-medium text-primary underline">
            ICPay Channels
          </Link>
          , and automate recurring webhooks via{" "}
          <Link href="/iccron" className="font-medium text-primary underline">
            icCron
          </Link>
          .
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">Launch on Sovereign Infrastructure</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Deploy and manage canisters with automated cycle top-ups and snapshots on /canister.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Serve public assets with zero egress fees via icBucket and cdn.icpay.cloud.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Authenticate users with self-sovereign Internet Identity passkeys.
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/canister" />}>
            Manage Canisters
              <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/icbucket" />}>
            Try icBucket
          </Button>
        </div>
      </Card>
    </article>
  )
}
