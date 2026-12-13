"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { motion } from "motion/react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShineBorder } from "@/components/ui/shine-border"
import { Icon } from "@/components/ui/icon"
import {
  ArrowRightIcon,
  ExternalLinkGlassIcon,
} from "@thesvg/ui-react"

const CTA_PERK_KEYS = ["0", "1", "2"] as const

export function CtaSection() {
  const t = useTranslations("publicSite.iccron.cta")

  return (
    <section className="bg-background py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <Card className="relative overflow-hidden rounded-3xl border border-border/80 bg-gradient-to-b from-card via-card to-background p-6 text-center shadow-lg sm:p-10 md:p-14">
          <ShineBorder
            borderWidth={1.5}
            duration={10}
            shineColor={["var(--primary)", "var(--accent)", "var(--success)"]}
          />

          <div className="mx-auto max-w-2xl space-y-6">
            <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl text-foreground">
              {t("title")}
            </h2>

            <p className="text-sm leading-relaxed text-pretty text-muted-foreground sm:text-base">
              {t("subtitle")}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                <Button
                  size="lg"
                  className="h-11 gap-2 rounded-full px-7 font-semibold shadow-sm"
                  nativeButton={false}
                  render={<Link href="/cron" />}
                >
                  <span>{t("startFree")}</span>
                  <ArrowRightIcon className="size-4" />
                </Button>
              </motion.div>
              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-11 gap-2 rounded-full px-6 font-medium"
                  nativeButton={false}
                  render={
                    <Link
                      href="https://dashboard.internetcomputer.org/canister/w2fxo-5qaaa-aaaan-q6zxq-cai"
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                >
                  <Icon icon={ExternalLinkGlassIcon} className="size-4" />
                  <span>{t("viewCanister")}</span>
                </Button>
              </motion.div>
            </div>

            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-3 text-xs text-muted-foreground">
              {CTA_PERK_KEYS.map((key) => (
                <li key={key}>{t(`perks.${key}`)}</li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
    </section>
  )
}
