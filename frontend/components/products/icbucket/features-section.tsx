"use client"

import { useTranslations } from "next-intl"
import { motion } from "motion/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { FoldersGlassIcon, UploadGlassIcon, KeyGlassIcon, GlobeGlassIcon, CodeGlassIcon, ShieldGlassIcon, FileSearchGlassIcon, GaugeGlassIcon } from "@thesvg/ui-react"

const FEATURE_ICONS = [
  FoldersGlassIcon,
  UploadGlassIcon,
  KeyGlassIcon,
  GlobeGlassIcon,
  CodeGlassIcon,
  ShieldGlassIcon,
  FileSearchGlassIcon,
  GaugeGlassIcon,
] as const

const FEATURE_IDS = ["0", "1", "2", "3", "4", "5", "6", "7"] as const

export function FeaturesSection() {
  const t = useTranslations("publicSite.icbucket.features")

  return (
    <section className="border-b border-border/60 bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
        <div className="mb-10 max-w-2xl space-y-2 md:mb-12">
          <h2 className="text-3xl tracking-tight text-foreground sm:text-4xl">
            {t("title")}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground md:text-base">{t("subtitle")}</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {FEATURE_IDS.map((id, index) => (
            <motion.div
              key={id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ type: "spring", stiffness: 340, damping: 28, delay: index * 0.04 }}
              className="h-full"
            >
              <Card className="h-full rounded-2xl border border-border/60 bg-card/70 shadow-none backdrop-blur-xs transition-colors hover:border-border">
                <CardHeader className="gap-3.5 pb-2">
                  <div className="flex size-10 items-center justify-center rounded-xl border border-border/70 bg-muted/40">
                    <Icon
                      icon={FEATURE_ICONS[index]}
                      className="size-4.5 text-primary"
                      strokeWidth={1.75}
                    />
                  </div>
                  <CardTitle className="text-base font-semibold text-foreground">
                    {t(`items.${id}.title`)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {t(`items.${id}.description`)}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
