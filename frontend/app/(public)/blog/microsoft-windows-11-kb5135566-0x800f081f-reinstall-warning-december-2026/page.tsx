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

const SLUG = "microsoft-windows-11-kb5135566-0x800f081f-reinstall-warning-december-2026"
const TITLE =
  "Windows 11 KB5135566 Error 0x800f081f Forces OS Reinstalls: Why Zero-Install Web3 Infrastructure Matters"
const DESCRIPTION =
  "Microsoft warned Windows 11 24H2, 25H2, and 26H2 users hitting 0x800f081f on December's KB5135566 security update they may need to reinstall Windows—highlighting the fragility of local OS state."
const PUBLISHED_AT = "2026-12-19"
const READING_MINUTES = 6
const HERO_IMAGE = icbucketUrl("images/pages/iccron/cloud-network.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Windows 11 KB5135566 error 0x800f081f",
    "Windows 11 24H2 25H2 26H2 reinstall update",
    "December 2026 Windows security update failure",
    "browser native Web3 passkey wallet",
    "icBucket off-device backup",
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

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Which Windows 11 versions are affected by KB5135566 error 0x800f081f?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Microsoft confirmed that devices running Windows 11 versions 24H2, 25H2, and 26H2 can encounter error 0x800f081f when installing December 2026 security update KB5135566, sometimes stalling at 99% and blocking future updates until an automatic repair or in-place OS reinstall.",
      },
    },
  ],
}

export default function WindowsKb5135566Reinstall2026Page() {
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
          <span className="rounded-full border border-border/70 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-primary">
            Infrastructure
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            OS &amp; Reliability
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
          Stalling at 99%: The KB5135566 Update Failure
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Microsoft issued an advisory in December 2026 warning that Windows 11 users on versions
          24H2, 25H2, and 26H2 may need to reinstall their operating system to fix persistent
          failures on December&apos;s security update (<code>KB5135566</code>). Affected machines
          fail with error <code>0x800f081f</code>—often after reaching 99%—and can be blocked from
          installing subsequent security patches.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          While Microsoft began rolling out an automatic repair via Windows Update, users whose
          devices do not recover are advised to run an in-place OS reinstall through system recovery
          settings—with no timeline yet for a permanent fix.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Keep Critical Files &amp; Wallet Access Off Local OS State
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Whenever an OS update forces a system recovery or reinstall, local app state, browser
          extensions, and unbacked files are put at risk. Keeping critical assets in{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket
          </Link>{" "}
          on-chain storage and accessing funds via{" "}
          <Link href="/wallet" className="font-medium text-primary underline">
            ICPay
          </Link>{" "}
          passkey-backed Internet Identity ensures your wallet and files survive any local machine
          reset cleanly.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">Before Running Any OS Recovery Reinstall</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Back up critical project archives and credentials off your local drive before
              initiating Windows recovery.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Verify your Internet Identity recovery passkey or linked device before wiping local
              browser profiles.
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/icbucket" />}>
            Back Up with icBucket
            <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
        </div>
      </Card>
    </article>
  )
}
