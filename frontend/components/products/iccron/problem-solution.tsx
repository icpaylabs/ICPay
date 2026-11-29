"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MotionList, MotionListItem } from "@/components/ui/motion-list"

const PAIN_POINTS = [
  {
    category: "Cost & Markups",
    problemTitle: "The Vercel $20/mo Cron Tax",
    summary:
      "Hourly cron on Vercel requires Pro at $240/yr. icCron runs the same hourly job for $4.32/yr.",
    savings: "98.2% Less",
  },
  {
    category: "Reliability",
    problemTitle: "Fragile 24/7 Keeper Bots",
    summary:
      "No servers to babysit. Jobs run inside a canister replicated across 13 subnet nodes.",
    savings: "Zero Downtime",
  },
  {
    category: "Security",
    problemTitle: "Hot Private Key Exposure",
    summary:
      "No private keys in .env files. icCron calls canisters as its own authenticated principal.",
    savings: "Zero Hot Keys",
  },
  {
    category: "Simplicity",
    problemTitle: "AWS Cloud Sprawl & IAM",
    summary:
      "No EventBridge, IAM, or SQS setup. Paste a URL or canister ID, set a schedule, done.",
    savings: "30s Setup",
  },
]

export function ProblemSolution() {
  return (
    <section className="border-b border-border/60 bg-background py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="max-w-3xl space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl text-foreground">
            Why we built icCron
          </h2>
          <p className="text-base text-muted-foreground leading-relaxed text-pretty">
            Developers shouldn&apos;t have to pay enterprise SaaS markups or manage fragile server fleets just to run scheduled background tasks.
          </p>
        </div>

        <MotionList className="mt-8 grid items-stretch gap-5 md:mt-10 md:grid-cols-2 md:gap-6">
          {PAIN_POINTS.map((item) => (
            <MotionListItem key={item.category} className="flex h-full" whileHover={{ y: -2 }}>
              <Card className="h-full w-full gap-3 rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition-colors hover:border-primary/40 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {item.category}
                    </p>
                    <h3 className="text-base font-bold text-foreground">{item.problemTitle}</h3>
                  </div>
                  <Badge variant="outline" className="border-border/60 bg-muted/30 font-medium text-primary">
                    {item.savings}
                  </Badge>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
                  {item.summary}
                </p>
              </Card>
            </MotionListItem>
          ))}
        </MotionList>
      </div>
    </section>
  )
}
