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

const SLUG = "mcp-server-security-dpop-agent-identity-2026"
const TITLE =
  "Securing MCP Servers in 2026: Why Static API Keys Fail and DPoP Agent Identity Takes Over"
const DESCRIPTION =
  "Lessons from December 2026 telemetry on exposed MCP endpoints, automated agent scanning, and how Demonstrating Proof-of-Possession (DPoP) and read-only scopes lock down AI tool access."
const PUBLISHED_AT = "2026-12-14"
const READING_MINUTES = 7
const HERO_IMAGE = icbucketUrl("images/pages/iccron/autonomous-dispatch.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "MCP server security 2026",
    "DPoP agent identity",
    "AWS MadPot MCP telemetry",
    "AAIF Model Context Protocol security",
    "scoped AI agent permissions",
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

export default function McpServerSecurityDpop2026Page() {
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
            Agent Identity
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
          Exposed MCP Endpoints Are Now a Primary Recon Target
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Security telemetry published in December 2026—including honeypot observations from AWS
          MadPot—confirmed a sharp shift in automated reconnaissance: bots and autonomous scanning
          agents are actively probing public IP ranges for misconfigured Model Context Protocol
          (MCP) servers. Because MCP schemas are self-describing by design, an unauthenticated or
          over-privileged endpoint immediately advertises every tool, database query, and cloud
          action available to an attacker.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Too many teams still wire an MCP server with a single root bearer token or broad cloud
          IAM key sitting in `.env`. Once that key leaks through prompt injection, a compromised
          developer laptop, or an exposed debug route, an attacker inherits full write and delete
          privileges across production infrastructure.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Moving From Static Bearer Tokens to DPoP and Scoped Principals
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Under the Linux Foundation&apos;s Agentic AI Foundation (AAIF), MCP working groups have
          prioritized Demonstrating Proof-of-Possession (DPoP) and workload identity standards to
          replace static, long-lived API keys. With DPoP, an access token is cryptographically
          bound to a specific client keypair—so even if a token is intercepted in transit or
          logs, it cannot be replayed from another host or agent.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          The same principle applies directly to on-chain infrastructure. On{" "}
          <Link href="/canister" className="font-medium text-primary underline">
            ICPay Canister Manager
          </Link>{" "}
          and{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket
          </Link>
          , you never hand a coding agent your root Internet Identity or controller key. Instead,
          you issue scoped, revocable API keys with granular `read`, `write`, and `delete` flags
          so an agent that only needs to read logs or publish static assets can never wipe a
          bucket or drain cycles.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Read-Only by Default, Sandboxed Execution
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Production engineering teams hardening MCP in late 2026 follow three non-negotiable
          rules: keep database and cloud tools strictly read-only by default, isolate third-party
          MCP packages inside microVMs or containers without ambient host credentials, and log
          every tool invocation with caller identity and timestamp.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Combining strict least-privilege permissions with instant revocation turns agentic
          automation from a security liability into an auditable workflow.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">MCP Hardening Checklist</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Default every MCP tool and storage key to read-only; require explicit approval for
              destructive actions.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Never expose root wallet principals, `.pem` files, or broad cloud admin credentials
              inside agent environments.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Adopt sender-constrained tokens (DPoP) and short-lived credentials for remote agent
              calls.
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/canister" />}>
            Inspect Scoped Agent Onboarding
              <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/icbucket" />}>
            Create Scoped Bucket Keys
          </Button>
        </div>
      </Card>
    </article>
  )
}
