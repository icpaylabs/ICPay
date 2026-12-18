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

const SLUG = "thinking-machines-inkling-interaction-background-agents-2026"
const TITLE =
  "Thinking Machines' Inkling Interaction (December 2026): Why Always-On Multimodal AI Needs Background Cron & Storage"
const DESCRIPTION =
  "Mira Murati's Thinking Machines Lab just launched Inkling Interaction—continuous multimodal AI that delegates heavy work to background agents. Here is the infrastructure stack it requires."
const PUBLISHED_AT = "2026-12-18"
const READING_MINUTES = 6
const HERO_IMAGE = icbucketUrl("images/pages/iccron/autonomous-dispatch.jpg")

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Thinking Machines Lab Inkling Interaction",
    "Mira Murati Inkling 2 December 2026",
    "continuous multimodal AI background agents",
    "icCron agent background jobs",
    "icBucket multimodal storage",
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
      name: "What is Thinking Machines Lab's Inkling Interaction?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Launched in December 2026 by Mira Murati's Thinking Machines Lab, Inkling Interaction is a real-time multimodal model (Inkling 2) supporting simultaneous voice, video, and screen sharing that delegates heavy tool tasks to background agents.",
      },
    },
  ],
}

export default function ThinkingMachinesInkling2026Page() {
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
            Multimodal AI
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
          Beyond Turn-Based Chatbots
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          On December 17, 2026, Mira Murati&apos;s Thinking Machines Lab unveiled a public web
          preview of <em>Inkling Interaction</em>, powered by its 410B-parameter Inkling 2 model.
          Instead of waiting for a user to press Enter on a text prompt, Inkling Interaction listens
          continuously across simultaneous audio, video, and screen streams—deciding in real time
          when to speak, when to stay silent, and when to dispatch complex work to background
          agents.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          The Infrastructure Bottleneck: Background Jobs &amp; Media Storage
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Always-on multimodal models shift backend architecture from synchronous request/response
          APIs to asynchronous background pipelines. Screen captures, audio clips, and agent
          outputs accumulate quickly, while background tasks need reliable scheduled polling and
          webhook callbacks. Using{" "}
          <Link href="/icbucket" className="font-medium text-primary underline">
            icBucket
          </Link>{" "}
          for zero-egress artifact storage and{" "}
          <Link href="/iccron" className="font-medium text-primary underline">
            icCron
          </Link>{" "}
          for predictable on-chain job triggers keeps multimodal agent infrastructure lean and
          verifiable.
        </p>
      </section>

      <Card className="space-y-4 border-border/70 bg-card p-6">
        <h3 className="text-lg font-semibold">Multimodal Agent Backend Checklist</h3>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Offload screen/media artifacts to S3-compatible zero-egress buckets so repeated agent
              reads cost nothing in bandwidth.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Icon icon={CircleCheckGlassIcon} className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              Schedule asynchronous agent check-ins and webhook retries on{" "}
              <Link href="/iccron" className="font-medium text-primary underline">
                icCron
              </Link>
              .
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button nativeButton={false} render={<Link href="/icbucket" />}>
            Explore icBucket
            <Icon icon={ArrowRightGlassIcon} className="ml-2 size-4" />
          </Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/iccron" />}>
            Try icCron Free
          </Button>
        </div>
      </Card>
    </article>
  )
}
