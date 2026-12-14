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

const SLUG = "chrome-extension-wallet-without-seed-phrase"
const TITLE = "Native Chrome Extension Wallet Without Seed Phrases: Inside ICPay's MV3 Architecture"
const DESCRIPTION =
  "How ICPay's Manifest V3 Chrome Extension uses Internet Identity delegation and a persistent side panel to send ICP and ICRC-1 tokens without ever storing private keys or seed phrases."
const PUBLISHED_AT = "2026-12-04"
const READING_MINUTES = 7
const HERO_IMAGE = icbucketUrl("images/pages/landing/payment-flow.webp")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "ICP Chrome extension",
    "seedless browser wallet",
    "Internet Identity extension",
    "Web3 side panel wallet",
    "chrome extension crypto wallet without storing private keys",
    "internet identity delegation in manifest v3 chrome extension",
    "send icrc1 tokens from chrome side panel",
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
        alt: "ICPay Manifest V3 Chrome Extension seedless payment and delegation flow",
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
      name: "Does the ICPay Chrome extension store private keys or seed phrases?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No. It uses short-lived Internet Identity session delegations authenticated via your device passkey and pinned derivation origin, so no permanent seed phrase is ever stored in extension storage.",
      },
    },
  ],
}

export default function ChromeExtensionSeedlessPage() {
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
            Security
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Manifest V3
          </span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {TITLE}
        </h1>

        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          Traditional browser wallets encrypt a 12-word seed phrase inside extension storage, making them prime targets for malware. ICPay&apos;s native Manifest V3 extension eliminates stored seed phrases completely using Internet Identity delegation.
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
            alt="ICPay Manifest V3 Chrome Extension seedless payment and delegation flow"
            fill
            priority
            className="object-cover"
          />
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          How Internet Identity Delegation Works in MV3
        </h2>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Pinned Derivation Origin:</strong> The extension signs in via <code>https://icpay.app/native-auth</code> using the permanently pinned Internet Identity derivation origin so your principal stays identical across web, desktop, and extension.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Persistent Chrome Side Panel:</strong> Check live ICP &amp; ICRC-1 balances, send by <code>@username</code>, or display your deposit QR code without leaving your active browser tab.
            </span>
          </li>
        </ul>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Explore ICPay Across Web &amp; Desktop</h3>
          <p className="text-sm text-muted-foreground">
            Same Internet Identity principal, zero stored seed phrases, instant custodial subaccounts.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/downloads" />} className="gap-1.5 shrink-0">
          <span>View Downloads</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
