import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeftGlassIcon, CircleCheckGlassIcon } from "@thesvg/ui-react"
import { Icon } from "@/components/ui/icon"
import { EarlyAccessForm } from "@/components/products/icbucket/early-access-form"

export const metadata: Metadata = {
  title: "Open Source & Early Access — ICBucket",
  description:
    "Apply for the ICBucket Open Source & Early Access program to receive on-chain storage trial coupons and developer credits.",
}

const HIGHLIGHTS = [
  "Free Nano (20 MB) trial coupons or discounted GB storage plans",
  "Full S3-compatible SDK access (TypeScript, Python, Go, Rust)",
  "Global Edge CDN delivery via cdn.icpay.cloud with zero egress fees",
  "Direct review by the ICPay engineering team with email follow-up",
] as const

export default function ICBucketEarlyAccessPage() {
  return (
    <section className="min-h-[calc(100dvh-4rem)] border-b border-border/60 bg-background py-12 md:py-20">
      <div className="mx-auto max-w-5xl px-4 md:px-6">
        <div className="mb-8">
          <Link
            href="/icbucket"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <Icon icon={ArrowLeftGlassIcon} className="size-3.5" />
            <span>Back to ICBucket</span>
          </Link>
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Open Source &amp; Early Access
              </p>
              <h1 className="text-3xl tracking-tight text-foreground sm:text-4xl">
                Build on ICBucket with Early Access Credits
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                We sponsor open-source repositories, indie builders, and Internet Computer projects with Nano trial coupons and early-access storage discounts.
              </p>
            </div>

            <ul className="space-y-3 border-t border-border/60 pt-6">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <Icon
                    icon={CircleCheckGlassIcon}
                    className="mt-0.5 size-4 shrink-0 text-primary"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <EarlyAccessForm />
          </div>
        </div>
      </div>
    </section>
  )
}
