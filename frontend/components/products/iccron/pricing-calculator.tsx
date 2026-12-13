"use client"

import { useId, useState } from "react"
import { useTranslations } from "next-intl"
import { AnimatePresence, motion } from "motion/react"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"

const LIST_PRICE_PER_RUN = 0.0005
const PRICE_PER_RUN = 0.00025
const HOURLY_RUNS_PER_MONTH = 720

export function PricingCalculator() {
  const t = useTranslations("publicSite.iccron.pricing")
  const jobsLabelId = useId()
  const [jobCount, setJobCount] = useState<number[]>([1])

  const jobs = jobCount[0] ?? 1
  const monthlyRuns = jobs * HOURLY_RUNS_PER_MONTH
  const monthlyCost = (monthlyRuns * PRICE_PER_RUN).toFixed(2)
  const monthlyListCost = (monthlyRuns * LIST_PRICE_PER_RUN).toFixed(2)

  return (
    <section className="border-b border-border/60 bg-background py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="max-w-3xl space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl text-foreground">
            {t("title")}
          </h2>
          <p className="text-base text-muted-foreground leading-relaxed text-pretty">
            {t("subtitle")}
          </p>
        </div>

        <Card className="mt-8 gap-0 rounded-2xl border border-border/80 bg-card p-5 shadow-sm sm:p-6 md:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10">
            <div className="min-w-0 flex-1 space-y-4">
              <div className="flex items-baseline justify-between gap-3">
                <p id={jobsLabelId} className="text-sm font-semibold text-foreground">
                  {t("hourlyJobs")}
                </p>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={jobs}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.14, ease: "easeOut" }}
                    className="inline-block font-mono text-sm font-semibold tabular-nums text-foreground"
                  >
                    {jobs}
                  </motion.span>
                </AnimatePresence>
              </div>
              <Slider
                min={1}
                max={25}
                step={1}
                value={jobCount}
                aria-labelledby={jobsLabelId}
                onValueChange={(val) =>
                  setJobCount(Array.isArray(val) ? [...val] : [Number(val)])
                }
                className="py-2"
              />
            </div>

            <div className="shrink-0 sm:min-w-44 sm:text-right">
              <div className="mb-1 flex items-center gap-2 sm:justify-end">
                <Badge variant="outline" className="border-success/30 bg-success/10 text-[10px] font-semibold text-success">
                  50% OFF
                </Badge>
                <span className="font-mono text-xs tabular-nums text-muted-foreground line-through">
                  ${monthlyListCost}
                </span>
              </div>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p
                  key={monthlyCost}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  className="font-mono text-3xl font-extrabold tabular-nums text-primary"
                >
                  ${monthlyCost}
                </motion.p>
              </AnimatePresence>
              <p className="text-xs tabular-nums text-muted-foreground">
                {t("perMonthRuns", { runs: monthlyRuns.toLocaleString() })}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </section>
  )
}
