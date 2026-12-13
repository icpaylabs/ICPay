"use client"

import { useTranslations } from "next-intl"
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
  { key: "0", icon: DatabaseGlassIcon },
  { key: "1", icon: AlarmClockGlassIcon },
  { key: "2", icon: GlobeCodeGlassIcon },
  { key: "3", icon: ShieldCheckGlassIcon },
] as const

export function ArchitectureSection() {
  const t = useTranslations("publicSite.iccron.architecture")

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

        <MotionList className="mt-8 grid items-stretch gap-5 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4">
          {SPECS.map((spec) => {
            const title = t(`specs.${spec.key}.title`)
            return (
              <MotionListItem key={spec.key} className="flex h-full" whileHover={{ y: -3 }}>
                <Card className="flex h-full w-full flex-col justify-between gap-5 rounded-2xl border border-border/80 bg-card p-5 text-center shadow-sm transition-colors hover:border-primary/40">
                  <div className="flex flex-col items-center gap-4 pt-3">
                    <Icon
                      icon={spec.icon}
                      className="size-20 shrink-0 text-foreground"
                      strokeWidth={1.5}
                    />
                    <h3 className="text-xl font-bold tracking-tight text-foreground">
                      {title}
                    </h3>
                  </div>

                  <div className="flex w-full flex-1 items-center rounded-xl border border-border/60 bg-muted/30 p-4">
                    <p className="w-full text-sm leading-relaxed text-muted-foreground text-pretty">
                      {t(`specs.${spec.key}.description`)}
                    </p>
                  </div>
                </Card>
              </MotionListItem>
            )
          })}
        </MotionList>
      </div>
    </section>
  )
}
