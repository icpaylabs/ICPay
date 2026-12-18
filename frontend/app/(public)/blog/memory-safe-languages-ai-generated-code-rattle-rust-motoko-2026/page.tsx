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

const SLUG = "memory-safe-languages-ai-generated-code-rattle-rust-motoko-2026"
const TITLE =
  "Rattle, Rust, and Motoko: Why AI-Written Code Demands Memory-Safe & Strongly Typed Languages"
const DESCRIPTION =
  "As Anthropic's Rattle highlights the push toward safer languages for AI-generated code in December 2026, here is why Rust and Motoko canisters excel under AI-assisted engineering."
const PUBLISHED_AT = "2026-12-18"
const READING_MINUTES = 6
const HERO_IMAGE = icbucketUrl("images/pages/iccron/developer-code.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Anthropic Rattle language December 2026",
    "memory safe language AI generated code",
    "Rust vs Motoko canister safety",
    "compile-time safety Web3",
    "ICPay Rust Motoko architecture",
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
      name: "Why are memory-safe, strongly typed languages critical for AI-written code?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Strict compilers catch ownership bugs, type mismatches, and memory errors before deployment, acting as an automated safety net for high-velocity AI code generation.",
      },
    },
  ],
}

export default function MemorySafeAiCode2026Page() {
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
            AI &amp; Agents
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Developer Tooling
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
          Why Compilers Are the Best Guardrail for AI Coding Agents
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Trending developer discussions in December 2026—including Anthropic&apos;s unveiling of
          Rattle, a Rust-inspired language designed specifically for AI-written code—point to a
          clear industry consensus: when AI generates a growing share of production software,
          permissive dynamic languages become a liability.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Strict static type systems, explicit error variants, and borrow-checked memory safety turn
          the compiler into an unforgiving verifier that rejects entire classes of silent bugs
          before a binary ever ships.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          How ICPay Pairs Motoko &amp; Rust Canisters for Financial Safety
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          ICPay&apos;s backend combines Motoko canisters—featuring arbitrary-precision{" "}
          <code>Nat</code> arithmetic and orthogonal persistence—with Rust microservices built on{" "}
          <code>ic-stable-structures</code>. Together with strict static typechecking in TypeScript
          across our frontend and{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icpay-bucket
          </Link>{" "}
          SDK, every layer enforces invariants at compile time rather than discovering them in
          production.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">Compiler-First Engineering Standards</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Prefer memory-safe, strongly typed runtimes (Rust, Motoko, strict TypeScript) for
              financial and storage infrastructure.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Pair compile-time checks with automated unit tests and Wasm build gates before every
              deploy.
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/iccron" />}>
            Explore icCron
            <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
        </div>
      </Card>
    </article>
  )
}
