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

const SLUG = "post-quantum-cryptography-ai-breakthrough-december-2026"
const TITLE =
  "Post-Quantum Cryptography Urgency After the December 2026 AI Security Advisory"
const DESCRIPTION =
  "Why the December 2, 2026 ONCD, NSA, and CISA statement alongside nine major tech firms means engineering teams must accelerate post-quantum cryptography (PQC) audits now."
const PUBLISHED_AT = "2026-12-14"
const READING_MINUTES = 8
const HERO_IMAGE = icbucketUrl("images/pages/iccron/security-shield.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "post-quantum cryptography 2026",
    "ONCD NSA CISA December 2026 advisory",
    "AI cryptography disclosure",
    "crypto agility Web3 wallets",
    "harvest now decrypt later",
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

export default function PostQuantumAdvisory2026Page() {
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
            Cryptography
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
          What Happened on December 2, 2026
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          On December 2, 2026, the U.S. Office of the National Cyber Director (ONCD), the National
          Security Agency (NSA), and CISA issued an unusual joint statement: AI labs had
          responsibly disclosed new analytical breakthroughs affecting certain cryptographic
          standards currently in production use. While officials emphasized there was no immediate
          emergency or widespread exploitation, nine major technology companies—Amazon, Anthropic,
          Apple, Cloudflare, Google, Meta, Microsoft, OpenAI, and Oracle—simultaneously urged
          organizations to accelerate their transition to post-quantum cryptography (PQC).
        </p>
        <p className="leading-relaxed text-muted-foreground">
          For software architects, the message was unmistakable. Cryptographic timelines are no
          longer measured solely against hardware qubit counts. AI-assisted mathematical discovery
          and automated cryptanalysis are compressing migration windows, making &ldquo;harvest now,
          decrypt later&rdquo; a live engineering concern rather than a theoretical 2035 problem.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Where Legacy Cryptography Hides in Modern Apps
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Most teams assume cryptography means TLS certificates on their edge proxy. In reality,
          fragile primitives are scattered across dozens of places: JWT signing keys, webhook HMAC
          secrets, encrypted object storage blobs, database column encryption, SSH deploy keys,
          and blockchain wallet keypairs. When an algorithm ages out, hardcoded assumptions about
          key lengths, signature formats, and static secrets make emergency rotation painful.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          The biggest operational mistake is storing long-lived private keys or unencrypted backup
          archives in places where a future algorithm break—or a simple credential leak today—can
          expose years of historical user data.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Crypto Agility, Passkey Custody, and On-Chain Verification
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Building for cryptographic agility starts with removing static secrets from user devices
          and application servers altogether. On ICPay, authentication relies exclusively on{" "}
          <Link href="/login" className="font-medium text-primary underline">
            Internet Identity
          </Link>{" "}
          passkeys and hardware-backed WebAuthn sessions rather than exported seed phrases or stored
          passwords. Because user subaccounts are derived deterministically from caller principals
          inside the canister, upgrading signature schemes at the protocol boundary does not force
          users to migrate fragile recovery phrases.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Similarly, keeping sensitive archives encrypted client-side before storing them in{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket private buckets
          </Link>{" "}
          and scheduling regular key-rotation checks via{" "}
          <Link href="/iccron" className="font-medium text-primary underline">
            icCron
          </Link>{" "}
          gives engineering teams clean separation between transport security and data-at-rest
          cryptography.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">Practical PQC Readiness Audit</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Inventory every TLS endpoint, JWT issuer, and asymmetric keypair in your codebase so
              upgrades do not break hardcoded parsers.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Enable hybrid post-quantum key exchange (ML-KEM) at your CDN/edge boundary where
              supported.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Eliminate long-lived static API keys and seed phrases in favor of passkey/WebAuthn
              and short-lived scoped tokens.
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/transparency" />}>
            View ICPay Security Architecture
              <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/icbucket" />}>
            Explore Private Storage
          </Button>
        </div>
      </Card>
    </article>
  )
}
