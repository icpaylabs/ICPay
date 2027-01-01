import { icbucketUrl } from "@/lib/icbucket/bucket"
import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"

const SLUG = "nsa-nist-cisa-quantum-advisory-bitcoin-2027-post-quantum-roadmap"
const TITLE =
  "NSA, NIST & CISA Urge Accelerated Post-Quantum Migration as Bitcoin Devs Target January 2027 Proposals"
const DESCRIPTION =
  "Following the December 30, 2026 joint NSA, NIST, and CISA advisory warning on legacy elliptic-curve cryptography, Bitcoin core developers set a January 2027 target for post-quantum signature proposals."
const PUBLISHED_AT = "2027-01-01"
const READING_MINUTES = 6
const HERO_IMAGE = icbucketUrl("images/pages/iccron/security-shield.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "NSA NIST CISA quantum advisory",
    "Bitcoin post-quantum 2027",
    "elliptic curve vulnerability AI",
    "ICP post-quantum cryptography",
    "upgradable canisters",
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
      name: "Why did NSA, NIST, and CISA issue a cryptography warning at the end of 2026?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "On December 30, 2026, NSA, NIST, and CISA urged organizations to accelerate migration away from legacy elliptic-curve and Diffie-Hellman algorithms after disclosures that advanced AI systems uncovered weaknesses in traditional mathematical assumptions.",
      },
    },
  ],
}

export default function PostQuantumRoadmap2027Page() {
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
            Security
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Cryptography
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{TITLE}</h1>
        <p className="text-lg text-muted-foreground">{DESCRIPTION}</p>
        <BlogAuthorMeta publishedAt={PUBLISHED_AT} readingMinutes={READING_MINUTES} />
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          The December 30 Advisory &amp; Market Reaction
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          On December 30, 2026, the U.S. National Security Agency (NSA), NIST, and CISA issued a
          joint advisory urging enterprises and critical infrastructure operators to accelerate
          migration away from legacy elliptic-curve and Diffie-Hellman cryptographic suites after
          AI labs disclosed new mathematical weaknesses.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Even though agencies emphasized that the risk is not an overnight collapse, crypto
          markets reacted sharply over concern for legacy unspent transaction outputs (UTXOs)
          relying on exposed public keys. In response, Bitcoin core developers set a January 2027
          target to draft post-quantum signature proposals and new output types.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Why Upgradable On-Chain Identity Matters
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Static private keys stored in hardware or paper backups are painful to rotate at global
          scale. By contrast, protocol-level authentication such as{" "}
          <Link href="/blog/what-is-internet-identity" className="font-medium text-primary underline">
            Internet Identity
          </Link>{" "}
          and upgradable canisters on the Internet Computer can adopt post-quantum signature
          schemes at the subnet and NNS governance layer without forcing users to sweep funds into
          new 63-character addresses.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Learn how{" "}
          <Link href="/transparency" className="font-medium text-primary underline">
            ICPay&apos;s open-source custodial architecture
          </Link>{" "}
          separates WebAuthn passkey sessions from on-chain ledger custody.
        </p>
      </section>
    </article>
  )
}
