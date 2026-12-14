"use client"

import { useTranslations } from "next-intl"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MotionList, MotionListItem } from "@/components/ui/motion-list"
import { CursorFollower, ScrollReveal } from "@/components/ui/animations"

const PAIN_POINT_KEYS = ["0", "1", "2", "3"] as const

export function ProblemSolution() {
  const t = useTranslations("publicSite.iccron.problemSolution")

  return (
    <section className="border-b border-border/60 bg-background py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <ScrollReveal className="max-w-3xl space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl text-foreground">
            {t("title")}
          </h2>
          <p className="text-base text-muted-foreground leading-relaxed text-pretty">
            {t("subtitle")}
          </p>
        </ScrollReveal>

        <MotionList
          animate={undefined}
          whileInView="visible"
          viewport={{ once: true, amount: 0.12 }}
          className="mt-8 grid items-stretch gap-5 md:mt-10 md:grid-cols-2 md:gap-6"
        >
          {PAIN_POINT_KEYS.map((key) => (
            <MotionListItem key={key} className="flex h-full" whileHover={{ y: -2 }}>
              <CursorFollower className="h-full w-full rounded-2xl">
                <Card className="h-full w-full gap-3 rounded-2xl border border-border/80 bg-card/90 p-5 shadow-sm transition-colors hover:border-primary/40 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {t(`items.${key}.category`)}
                      </p>
                      <h3 className="text-base font-bold text-foreground">{t(`items.${key}.title`)}</h3>
                    </div>
                    <Badge variant="outline" className="border-border/60 bg-muted/30 font-medium text-primary">
                      {t(`items.${key}.savings`)}
                    </Badge>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
                    {t(`items.${key}.summary`)}
                  </p>
                </Card>
              </CursorFollower>
            </MotionListItem>
          ))}
        </MotionList>
      </div>
    </section>
  )
}
