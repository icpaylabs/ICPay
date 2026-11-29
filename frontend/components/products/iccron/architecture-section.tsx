"use client"

import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { MotionList, MotionListItem } from "@/components/ui/motion-list"
import {
  DatabaseGlassIcon,
  AlarmClockGlassIcon,
  GlobeCodeGlassIcon,
  ShieldCheckGlassIcon,
} from "@thesvg/ui-react"

const SPECS = [
  {
    title: "Rust canister",
    icon: DatabaseGlassIcon,
    description:
      "Built in memory-safe Rust with stable structures. Schedules, logs, and balances survive every canister upgrade.",
  },
  {
    title: "Canister timers",
    icon: AlarmClockGlassIcon,
    description:
      "Native IC timers sleep at zero cycles between runs and wake with one-second consensus precision.",
  },
  {
    title: "HTTPS outcalls",
    icon: GlobeCodeGlassIcon,
    description:
      "Threshold-signed HTTP and canister calls execute across thirteen subnet nodes without any keeper bots.",
  },
  {
    title: "Retries and DLQ",
    icon: ShieldCheckGlassIcon,
    description:
      "Configurable exponential backoff protects targets while failed jobs move into a dead letter queue cleanly.",
  },
]

export function ArchitectureSection() {
  return (
    <section className="border-b border-border/60 bg-background py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="max-w-3xl space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl text-foreground">
            Architecture
          </h2>
          <p className="text-base text-muted-foreground leading-relaxed text-pretty">
            What runs your jobs, and why they keep running when a node goes down.
          </p>
        </div>

        <MotionList className="mt-8 grid items-stretch gap-5 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4">
          {SPECS.map((spec) => (
            <MotionListItem key={spec.title} className="flex h-full" whileHover={{ y: -3 }}>
              <Card className="flex h-full w-full flex-col justify-between gap-5 rounded-2xl border border-border/80 bg-card p-5 text-center shadow-sm transition-colors hover:border-primary/40">
                <div className="flex flex-col items-center gap-4 pt-3">
                  <Icon
                    icon={spec.icon}
                    className="size-20 shrink-0 text-foreground"
                    strokeWidth={1.5}
                  />
                  <h3 className="text-xl font-bold tracking-tight text-foreground">
                    {spec.title}
                  </h3>
                </div>

                <div className="flex w-full flex-1 items-center rounded-xl border border-border/60 bg-muted/30 p-4">
                  <p className="w-full text-sm leading-relaxed text-muted-foreground text-pretty">
                    {spec.description}
                  </p>
                </div>
              </Card>
            </MotionListItem>
          ))}
        </MotionList>
      </div>
    </section>
  )
}
