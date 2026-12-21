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

const SLUG = "icpay-vs-oisy-vs-plug-wallet-2026"
const TITLE = "ICPay vs OISY vs Plug Wallet (2026): Custodial Subaccounts vs Self-Custody"
const DESCRIPTION =
  "An objective 2026 comparison of ICPay, OISY, and Plug Wallet. Compare Internet Identity passkeys, @username transfers, ICRC-1 token support, swap recovery, and browser extension security."
const PUBLISHED_AT = "2026-12-04"
const READING_MINUTES = 9
const HERO_IMAGE = icbucketUrl("images/pages/landing/desktop.webp")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "ICP wallet comparison",
    "OISY vs Plug",
    "ICPay wallet",
    "seedless crypto wallet",
    "ICRC-1 wallet",
    "best icp wallet without seed phrase 2026",
    "send icp by username instead of principal address",
    "icpay vs oisy vs plug wallet security comparison",
    "how to recover incomplete icpswap trade balance icp",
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
        width: 1152,
        height: 647,
        alt: "ICPay vs OISY vs Plug Wallet 2026 desktop interface and feature comparison",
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
      name: "What is the best ICP wallet without a seed phrase in 2026?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Both ICPay and OISY use Internet Identity passkeys with zero seed phrases, while Plug relies on a traditional 12-word recovery phrase. ICPay adds @username transfers, built-in icBucket storage, icCron scheduling, and automatic ICPSwap trade recovery.",
      },
    },
    {
      "@type": "Question",
      name: "How do I recover an incomplete ICPSwap trade balance on ICPay?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "ICPay displays a TradeRecoveryCard directly on the swap screen whenever tokens remain in the on-chain trade canister, allowing one-click withdrawal back to your wallet subaccount.",
      },
    },
  ],
}

export default function IcpayVsOisyVsPlugPage() {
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
            Wallets
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            2026 Comparison
          </span>
        </div>

        <h1 className="text-3xl tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {TITLE}
        </h1>

        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          Choosing an <Link href="/blog/best-icp-wallet" className="text-primary underline underline-offset-4">Internet Computer wallet</Link> in 2026 comes down to key custody, human-readable payments, and built-in ecosystem tooling. Here is how ICPay, OISY, and Plug compare side by side.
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
            alt="ICPay vs OISY vs Plug Wallet 2026 desktop interface and feature comparison"
            fill
            priority
            className="object-cover"
          />
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Side-by-Side Feature &amp; Security Matrix
        </h2>
        <Card className="overflow-x-auto border-border/60 p-5">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border/60 text-foreground">
                <th className="py-2 pr-4 font-semibold">Feature</th>
                <th className="py-2 pr-4 font-semibold">ICPay</th>
                <th className="py-2 pr-4 font-semibold">OISY Wallet</th>
                <th className="py-2 font-semibold">Plug Wallet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 text-muted-foreground">
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">Authentication</td>
                <td className="py-2.5 pr-4">Internet Identity (Passkey)</td>
                <td className="py-2.5 pr-4">Internet Identity</td>
                <td className="py-2.5">12-word seed phrase</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">Send by @username</td>
                <td className="py-2.5 pr-4">Yes (on-chain handles)</td>
                <td className="py-2.5 pr-4">No</td>
                <td className="py-2.5">No</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">ICRC-1 &amp; Custom Tokens</td>
                <td className="py-2.5 pr-4">Yes (auto-probed)</td>
                <td className="py-2.5 pr-4">Yes</td>
                <td className="py-2.5">Yes</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">Swap Recovery Safety</td>
                <td className="py-2.5 pr-4">Built-in recovery card</td>
                <td className="py-2.5 pr-4">External DEX</td>
                <td className="py-2.5">External DEX</td>
              </tr>
            </tbody>
          </table>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Why @username Transfers and Swap Recovery Matter
        </h2>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Zero clipboard poisoning:</strong> Send ICP and ICRC-1 tokens to verified <code>@username</code> handles instead of error-prone 63-character principal IDs.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Automatic ICPSwap recovery:</strong> If a multi-hop swap settles partially, your funds remain safely in your on-chain trade balance with one-click withdrawal back to your wallet.
            </span>
          </li>
        </ul>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Try Seedless @username Payments</h3>
          <p className="text-sm text-muted-foreground">
            Sign in with Internet Identity in under 10 seconds with zero seed phrases stored.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/login" />} className="gap-1.5 shrink-0">
          <span>Open ICPay Wallet</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
