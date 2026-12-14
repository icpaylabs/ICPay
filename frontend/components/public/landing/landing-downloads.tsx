"use client"

import Image from "next/image"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { motion } from "motion/react"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon } from "@thesvg/ui-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { LandingHeroPreview } from "./landing-hero-preview"
import { PAGE_IMAGES } from "@/lib/public/page-images"
import { DESKTOP_DOWNLOADS } from "@/lib/public/downloads"
import { cn } from "@/lib/ui/utils"

const PLATFORM_IDS = ["windows", "linux", "macos"] as const

const PLATFORM_META: Record<
  (typeof PLATFORM_IDS)[number],
  {
    icon: string
    iconClassName?: string
    href?: string
    comingSoon?: boolean
  }
> = {
  windows: { icon: PAGE_IMAGES.downloads.windows, href: DESKTOP_DOWNLOADS.windows },
  linux: { icon: PAGE_IMAGES.downloads.fedora, href: DESKTOP_DOWNLOADS.linuxRpm },
  macos: {
    icon: PAGE_IMAGES.downloads.macos,
    iconClassName: "dark:invert",
    href: DESKTOP_DOWNLOADS.macosArm64,
  },
}

export function LandingDownloads() {
  const t = useTranslations("publicSite.landing.downloads")

  return (
    <section className="border-b border-border/60 bg-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:px-6 md:py-20 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className="flex w-full flex-col items-start space-y-6">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              {t("eyebrow")}
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight bg-linear-to-b from-foreground via-foreground/90 to-foreground/50 bg-clip-text text-transparent md:text-4xl">
              {t("title")}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
              {t("subtitle")}
            </p>
          </div>

          <div className="flex w-full max-w-xl flex-col gap-3">
            {PLATFORM_IDS.map((id, index) => {
              const meta = PLATFORM_META[id]

              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ type: "spring", stiffness: 340, damping: 28, delay: index * 0.05 }}
                >
                  <Card className="border-border/60 bg-card p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-background p-1.5">
                      <Image
                        src={meta.icon}
                        alt={t(`platforms.${id}.title`)}
                        width={20}
                        height={20}
                        className={cn("size-5 object-contain", meta.iconClassName)}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-base font-semibold leading-snug text-foreground">
                        {t(`platforms.${id}.title`)}
                      </p>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {t(`platforms.${id}.body`)}
                      </p>
                    </div>

                    {meta.comingSoon || !meta.href ? (
                      <Button size="sm" variant="outline" disabled className="shrink-0">
                        {t("comingSoon")}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        nativeButton={false}
                        className="shrink-0"
                        render={
                          <a href={meta.href} target="_blank" rel="noopener noreferrer" />
                        }
                      >
                        {t("download")}
                      </Button>
                    )}
                  </div>
                  </Card>
                </motion.div>
              )
            })}

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ type: "spring", stiffness: 340, damping: 28, delay: 0.15 }}
            >
              <Card className="border-border/60 bg-card p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-background p-1.5">
                  <Image
                    src={PAGE_IMAGES.downloads.linux}
                    alt={t("debTitle")}
                    width={20}
                    height={20}
                    className="size-5 object-contain"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-base font-semibold leading-snug text-foreground">
                    {t("debTitle")}
                  </p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {t("debBody")}
                  </p>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  nativeButton={false}
                  className="shrink-0"
                  render={
                    <a
                      href={DESKTOP_DOWNLOADS.linuxDeb}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                >
                  {t("download")}
                </Button>
              </div>
              </Card>
            </motion.div>

            <div className="pt-2">
              <Button
                variant="link"
                className="px-0 text-sm font-semibold text-primary gap-1.5"
                nativeButton={false}
                render={<Link href="/downloads" />}
              >
                <span>{t("viewAll")}</span>
                <Icon icon={ArrowRightGlassIcon} className="size-4" />
              </Button>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="w-full lg:max-w-none"
        >
          <LandingHeroPreview />
        </motion.div>
      </div>
    </section>
  )
}
