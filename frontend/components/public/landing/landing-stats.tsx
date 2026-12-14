"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { motion } from "motion/react"
import { ArrowRightGlassIcon } from "@thesvg/ui-react"
import { Icon } from "@/components/ui/icon"

const STATS = [
  { value: "330+", labelKey: "activeUsers", accent: true },
  { value: "50+ GB", labelKey: "storageSold", accent: false },
  { value: "4", labelKey: "mainnetCanisters", accent: false },
  { value: "0", labelKey: "seedPhrases", accent: false },
] as const

export function LandingStats() {
  const t = useTranslations("publicSite.landing.stats")

  return (
    <section className="bg-background">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-10 md:px-6 md:pt-16">
        <div className="mb-5 flex items-center justify-between gap-4">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            {t("eyebrow")}
          </p>
          <Link
            href="/transparency"
            className="group inline-flex items-center gap-1.5 text-xs font-medium text-primary transition-colors hover:text-primary/80"
          >
            <span>{t("cta")}</span>
            <Icon
              icon={ArrowRightGlassIcon}
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <div className="grid grid-cols-2 border-t border-border/60 md:grid-cols-4 md:divide-x md:divide-border/60">
          {STATS.map((stat, index) => (
            <motion.div
              key={stat.labelKey}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: "spring", stiffness: 340, damping: 28, delay: index * 0.05 }}
              className={index === 0 ? "py-8 pr-6" : "py-8 md:px-6"}
            >
              <div className="text-4xl font-light tracking-tight text-foreground tabular-nums md:text-5xl">
                {stat.value}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {t(stat.labelKey)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 md:px-6">
        <div className="relative border-t border-dotted border-border/80">
          <div className="grid grid-cols-2 md:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.labelKey} className="relative h-4">
                <span
                  aria-hidden="true"
                  className={
                    stat.accent
                      ? "absolute -top-1 left-0 size-2 rounded-full bg-primary ring-4 ring-primary/20"
                      : "absolute -top-1 left-0 hidden size-2 rounded-full bg-muted-foreground/60 ring-4 ring-border/40 md:block"
                  }
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
