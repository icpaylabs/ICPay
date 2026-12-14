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

const SLUG = "ai-agents-webmcp-icp-canister-onboarding"
const TITLE = "AI Agents & WebMCP on the Internet Computer: Onboarding Agents to Canisters Safely"
const DESCRIPTION =
  "How to onboard AI coding agents to inspect and manage Internet Computer canisters safely without exposing root keys, while scoring 3/3 on Agentic Browsing and WebMCP."
const PUBLISHED_AT = "2026-12-04"
const READING_MINUTES = 8
const HERO_IMAGE = icbucketUrl("images/pages/iccron/autonomous-dispatch.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "WebMCP ICP",
    "AI agent canister",
    "agentic browsing Web3",
    "autonomous ICP agent",
    "how to onboard an ai coding agent to manage icp canisters",
    "safe controller permissions for autonomous agents on internet computer",
    "agentic browsing lighthouse audit nextjs static export",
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
        alt: "AI agents and WebMCP autonomous canister onboarding on Internet Computer",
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
      name: "How do I onboard an AI coding agent to manage ICP canisters safely?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Use ICPay's Onboard Agent flow on /canister to generate scoped instructions and separate agent principals rather than sharing your root Internet Identity or controller keys.",
      },
    },
  ],
}

export default function AiAgentsWebmcpCanistersPage() {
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
            AI &amp; Agents
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            WebMCP
          </span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {TITLE}
        </h1>

        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          As autonomous coding agents and WebMCP become standard across developer workflows, giving agents structured access to on-chain infrastructure without risking root custody is essential.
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
            alt="AI agents and WebMCP autonomous canister onboarding on Internet Computer"
            fill
            priority
            className="object-cover"
          />
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Safe Controller Permissions &amp; Agentic Browsing
        </h2>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Scoped Agent Onboarding:</strong> Use the <em>Onboard Agent</em> button in <Link href="/canister" className="text-primary underline underline-offset-4">My Canisters</Link> to hand agents clean CLI instructions without exposing personal keys.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>3/3 Agentic Browsing &amp; llms.txt:</strong> Static Next.js export + structured <code>/llms.txt</code> and JSON-LD make ICPay natively discoverable to AI search agents and WebMCP tooling.
            </span>
          </li>
        </ul>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Try Canister Agent Onboarding</h3>
          <p className="text-sm text-muted-foreground">
            Follow the interactive Canister tour to link, monitor, and onboard agents in seconds.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/canister" />} className="gap-1.5 shrink-0">
          <span>Open Canisters</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
