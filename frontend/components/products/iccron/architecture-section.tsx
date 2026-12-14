"use client"

import { useTranslations } from "next-intl"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { TextureOverlay } from "@/components/ui/texture-overlay"
import { MotionList, MotionListItem } from "@/components/ui/motion-list"
import { FloatingElement, ScrollReveal, TiltCard } from "@/components/ui/animations"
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
          className="mt-8 grid items-stretch gap-5 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4"
        >
          {SPECS.map((spec, idx) => {
            const title = t(`specs.${spec.key}.title`)
            return (
              <MotionListItem key={spec.key} className="flex h-full">
                <TiltCard maxTilt={5} className="h-full w-full">
                  <Card className="relative flex h-full w-full flex-col justify-between gap-5 overflow-hidden rounded-2xl border border-border/80 bg-card p-5 text-center shadow-sm transition-colors hover:border-primary/40">
                    <TextureOverlay
                      texture="dots"
                      opacity={0.35}
                      className="[mask-image:radial-gradient(ellipse_85%_80%_at_50%_20%,black_25%,transparent_100%)]"
                    />
                    <div className="relative z-10 flex flex-col items-center gap-4 pt-3">
                      <FloatingElement amplitude={4} duration={4.2} delay={idx * 0.4}>
                        <div className="flex size-20 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/20">
                          <Icon
                            icon={spec.icon}
                            className="size-11 shrink-0 text-primary"
                            strokeWidth={1.6}
                          />
                        </div>
                      </FloatingElement>
                      <h3 className="text-xl font-bold tracking-tight text-foreground">
                        {title}
                      </h3>
                    </div>

                    <div className="relative z-10 flex w-full flex-1 items-center rounded-xl border border-border/60 bg-background/70 p-4 backdrop-blur-xs">
                      <p className="w-full text-sm leading-relaxed text-muted-foreground text-pretty">
                        {t(`specs.${spec.key}.description`)}
                      </p>
                    </div>
                  </Card>
                </TiltCard>
              </MotionListItem>
            )
          })}
        </MotionList>
      </div>
    </section>
  )
}
