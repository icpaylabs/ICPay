"use client"

import { useTranslations } from "next-intl"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import {
  CursorFollower,
  HoverCard,
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/animations"
import {
  ClockGlassIcon,
  GlobeGlassIcon,
  ChartLineGlassIcon,
  CheckGlassOutlineIcon,
} from "@thesvg/ui-react"

const RELIABILITY_CARDS = [
  { id: "timing", icon: ClockGlassIcon },
  { id: "replication", icon: GlobeGlassIcon },
  { id: "observability", icon: ChartLineGlassIcon },
] as const

const SPEC_KEYS = ["0", "1", "2", "3"] as const

export function GalleryShowcase() {
  const t = useTranslations("publicSite.iccron.gallery")

  return (
    <section className="border-b border-border/60 bg-background py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <ScrollReveal className="max-w-3xl space-y-2">
          <h2 className="text-3xl tracking-tight sm:text-4xl text-foreground">
            {t("title")}
          </h2>
          <p className="text-base text-muted-foreground leading-relaxed">
            {t("subtitle")}
          </p>
        </ScrollReveal>

        <ScrollReveal className="mt-10">
          <CursorFollower className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm md:p-8">
            <StaggerContainer className="grid gap-6 md:grid-cols-3">
              {RELIABILITY_CARDS.map((item) => (
                <StaggerItem key={item.id} className="h-full">
                  <HoverCard className="h-full">
                    <Card className="flex h-full flex-col justify-between rounded-xl border border-border/60 bg-muted/20 p-5 shadow-xs">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-foreground">
                            <Icon icon={item.icon} className="size-4" />
                          </div>
                          <span className="text-[11px] font-mono text-muted-foreground">
                            {t(`cards.${item.id}.badge`)}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-foreground">
                            {t(`cards.${item.id}.title`)}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                            {t(`cards.${item.id}.description`)}
                          </p>
                        </div>
                      </div>
                    </Card>
                  </HoverCard>
                </StaggerItem>
              ))}
            </StaggerContainer>

            <div className="mt-8 rounded-xl border border-border/60 bg-muted/30 p-6">
              <h3 className="text-sm font-bold text-foreground">
                {t("faultTolerance.title")}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                {t("faultTolerance.description")}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 text-xs">
                {SPEC_KEYS.map((key) => (
                  <div key={key} className="flex items-center gap-2.5 text-foreground">
                    <Icon icon={CheckGlassOutlineIcon} className="size-4 text-primary shrink-0" />
                    <span>{t(`faultTolerance.specs.${key}`)}</span>
                  </div>
                ))}
              </div>
            </div>
          </CursorFollower>
        </ScrollReveal>
      </div>
    </section>
  )
}
