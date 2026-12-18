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

const SLUG = "hashicorp-hcp-terraform-cloud-breach-december-2026"
const TITLE =
  "HashiCorp HCP Terraform Cloud Breach (December 2026): Why Hosted CI Secrets Are a High-Value Target"
const DESCRIPTION =
  "An analysis of the December 2026 HCP Terraform cloud breach, how compromised CI automation accounts exposed provider tokens and state files, and how teams isolate infrastructure secrets."
const PUBLISHED_AT = "2026-12-18"
const READING_MINUTES = 7
const HERO_IMAGE = icbucketUrl("images/pages/iccron/security-shield.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "HashiCorp HCP Terraform breach December 2026",
    "Terraform Cloud CI automation hack",
    "infrastructure as code secret leak",
    "zero trust CI CD secrets",
    "decentralized infrastructure security",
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
      name: "What happened in the December 2026 HashiCorp HCP Terraform incident?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Unauthorized actors accessed HashiCorp's hosted HCP Terraform environment by compromising CI automation accounts and pushing secret-stealing code into GitHub repositories, forcing a full service takedown while self-managed deployments stayed unaffected.",
      },
    },
    {
      "@type": "Question",
      name: "Why are hosted Infrastructure-as-Code platforms high-value targets?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Hosted IaC platforms centralize cloud provider tokens, state files, and deployment permissions for thousands of organizations in one control plane.",
      },
    },
  ],
}

export default function HashicorpHcpBreach2026Page() {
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
            Cloud Breach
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
          When the Deployment Control Plane Becomes the Target
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          In December 2026, IBM-owned HashiCorp took its hosted HCP Terraform platform completely
          offline after detecting unauthorized access inside its cloud environment. Attackers
          compromised continuous integration automation accounts and pushed secret-stealing code
          into GitHub repositories, exposing a subset of hosted customers to potential theft of
          state files, environment variables, and cloud provider credentials.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Crucially, self-managed and on-premises Terraform deployments remained unaffected. That
          contrast underscores a recurring lesson of 2026 security incidents: centralizing
          infrastructure state and privileged automation tokens inside a multi-tenant SaaS control
          plane creates an asymmetric prize for attackers.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Why CI Automation Accounts Are the Weakest Link
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Modern engineering teams lock down developer laptops with hardware keys and SSO, yet
          still grant long-lived personal access tokens or broad OIDC roles to CI runners and
          hosted orchestration bots. Once an attacker compromises a single build automation account,
          they can modify workflow definitions, exfiltrate secrets during plan/apply runs, and
          pivot directly into production cloud accounts.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Because Infrastructure-as-Code state files often mirror database passwords, API keys, and
          routing topology, a breach in the orchestration layer bypasses every firewall rule you
          deployed underneath it.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Separating Public Delivery, Scheduling, and Custody
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Teams building on decentralized infrastructure reduce this blast radius by eliminating
          long-lived static admin keys wherever possible. On the Internet Computer, canister
          upgrades and governance actions are authenticated via cryptographic controller principals
          rather than shared cloud IAM secrets, while{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket
          </Link>{" "}
          and{" "}
          <Link href="/iccron" className="font-medium text-primary underline">
            icCron
          </Link>{" "}
          isolate static asset delivery and scheduled automation from your primary cloud CI keys.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">CI/CD Secret Hardening Checklist</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Replace static cloud provider keys in hosted CI with short-lived, scoped OIDC
              credentials and hardware-backed approval gates.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Never store plaintext secrets inside state files or unencrypted build artifacts.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Pin canister controller identities and isolate public CDN assets in dedicated
              storage canisters.
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/icbucket" />}>
            Explore icBucket Storage
            <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/canisters" />}>
            Manage Canisters
          </Button>
        </div>
      </Card>
    </article>
  )
}
