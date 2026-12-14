import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"

const SLUG = "how-to-secure-nextjs-cron-endpoints-with-bearer-secrets"
const TITLE = "How to Secure Next.js Cron API Routes Against Unauthorized Triggers"
const DESCRIPTION =
  "Protect public /api/cron/* endpoints in Next.js App Router using constant-time Bearer token verification, SSRF guards, and icpay-cron verifyWebhookAuth()."
const PUBLISHED_AT = "2026-12-13"
const READING_MINUTES = 5

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "secure nextjs cron endpoint",
    "nextjs api cron bearer token",
    "verify cron_secret nextjs",
    "webhook authorization header check",
    "icpay-cron verifyWebhookAuth",
    "iccron",
  ],
  alternates: { canonical: blogCanonical(SLUG) },
  openGraph: {
    title: `${TITLE} — ICPay Blog`,
    description: DESCRIPTION,
    url: blogCanonical(SLUG),
    siteName: "ICPay",
    type: "article",
    publishedTime: `${PUBLISHED_AT}T00:00:00Z`,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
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
      name: "Why must Next.js cron routes verify an Authorization header?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Every Route Handler in Next.js is publicly reachable on the internet. Without checking a secret Bearer token, anyone discovering /api/cron/cleanup can trigger expensive jobs or spam emails repeatedly.",
      },
    },
    {
      "@type": "Question",
      name: "Does icpay-cron include a built-in header verification helper?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. verifyWebhookAuth(authHeader, secret) in icpay-cron safely validates incoming Bearer tokens in constant time before running your job logic.",
      },
    },
  ],
}

const VERIFY_ROUTE_CODE = `import { NextResponse } from "next/server"
import { verifyWebhookAuth } from "icpay-cron"

export async function POST(req: Request) {
  const auth = req.headers.get("authorization")
  const secret = process.env.CRON_SECRET

  if (!secret || !verifyWebhookAuth(auth, secret)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 })
  }

  await runScheduledMaintenance()
  return NextResponse.json({ ok: true })
}`

export default function SecureNextjsCronEndpointsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 px-4 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-medium text-primary">
            Security
          </span>
          <span>Published {PUBLISHED_AT}</span>
          <span>·</span>
          <span>{READING_MINUTES} min read</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {TITLE}
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          {DESCRIPTION}
        </p>
        <BlogAuthorMeta />
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Never Leave Cron Endpoints Unauthenticated
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Automated scanners routinely probe common paths such as <code>/api/cron</code> and <code>/api/jobs</code>. If an unauthenticated POST or GET triggers database sweeps or email sends, attackers can exhaust quotas in seconds.
        </p>
        <ul className="space-y-3 text-sm text-muted-foreground sm:text-base">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>Constant-Time Token Check:</strong> Use <code>verifyWebhookAuth()</code> from <code>icpay-cron</code> to validate your <code>CRON_SECRET</code> on every request.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong>SHA-256 Hashed API Keys &amp; SSRF Protection:</strong> On the scheduler side, icCron hashes project API keys with SHA-256 and blocks private-network SSRF targets.
            </span>
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted p-4 text-xs text-foreground">
          <code>{VERIFY_ROUTE_CODE}</code>
        </pre>
      </section>

      <Card className="flex flex-col justify-between gap-4 border-border/60 bg-card/60 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">Review icCron Security Architecture</h3>
          <p className="text-sm text-muted-foreground">
            Inspect how icCron protects API keys, webhook headers, and subnet outcalls.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/iccron/security" />} className="gap-1.5 shrink-0">
          <span>Security Specs</span>
          <Icon icon={ArrowRightGlassIcon} className="size-4" />
        </Button>
      </Card>
    </article>
  )
}
