import { icbucketUrl } from "@/lib/icbucket/bucket"
import type { Metadata } from "next"
import Link from "next/link"
import { BlogAuthorMeta } from "@/components/blog/blog-author-meta"
import { blogArticleJsonLd, blogCanonical } from "@/lib/blog/seo"

const SLUG = "icp-2027-outlook-mission-70-sovereign-clouds-cycle-burn"
const TITLE =
  "Internet Computer in 2027: Mission 70 Supply Cuts, Sovereign Cloud Adoption, and the Cycle-Burn Test"
const DESCRIPTION =
  "As the Internet Computer enters 2027, Mission 70 has cut inflation parameters by 70% while DFINITY pushes sovereign clouds, UNDP collaborations, and on-chain AI—putting real cycle burn in the spotlight."
const PUBLISHED_AT = "2027-01-01"
const READING_MINUTES = 6
const HERO_IMAGE = icbucketUrl("images/pages/iccron/security-shield.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Internet Computer 2027 outlook",
    "ICP Mission 70",
    "DFINITY sovereign cloud",
    "ICP cycle burn rate",
    "icBucket icCron",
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
      name: "What is Mission 70 on the Internet Computer?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Mission 70 is DFINITY's 2026–2027 economic initiative designed to cut ICP token inflation by 70% while increasing demand-side cycle burn through sovereign Cloud Engines, AI applications, and on-chain compute workloads.",
      },
    },
  ],
}

export default function Icp2027OutlookPage() {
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
            Ecosystem
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{TITLE}</h1>
        <p className="text-lg text-muted-foreground">{DESCRIPTION}</p>
        <BlogAuthorMeta publishedAt={PUBLISHED_AT} readingMinutes={READING_MINUTES} />
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Supply Cuts vs. Real Cycle-Burn Demand
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Heading into 2027, DFINITY founder Dominic Williams framed the year ahead as a decisive
          execution phase for the Internet Computer. While Mission 70 successfully lowered supply-side
          inflation parameters, ecosystem analysts note that converting sovereign cloud pilots—such
          as the Pakistan Digital Authority framework and UNDP SDG Blockchain Accelerator
          cohorts—into sustained on-chain cycle burn is the defining metric for 2027.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Everyday Infrastructure That Actually Burns Cycles
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Sustainable cycle burn comes from developers shipping real workloads on-chain rather than
          speculative token launches:
        </p>
        <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
          <li>
            <Link href="/icbucket" className="font-medium text-primary underline">
              icBucket
            </Link>{" "}
            stores encrypted and public application assets in replicated stable memory with
            transparent cycle economics.
          </li>
          <li>
            <Link href="/iccron" className="font-medium text-primary underline">
              icCron
            </Link>{" "}
            runs deterministic 1-second precision canister timers and HTTPS outcall webhooks
            without off-chain keeper servers.
          </li>
          <li>
            <Link href="/icfalcon" className="font-medium text-primary underline">
              ICFalcon
            </Link>{" "}
            gives Motoko and Next.js teams a clean production scaffold from day one.
          </li>
        </ul>
      </section>
    </article>
  )
}
