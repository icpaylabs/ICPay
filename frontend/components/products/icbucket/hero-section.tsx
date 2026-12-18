"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { motion } from "motion/react"
import { ArrowRightGlassIcon } from "@thesvg/ui-react"
import { Icon } from "@/components/ui/icon"
import { HeroSignOptions } from "@/components/public/hero-sign-options"
import { AnimatedCounter } from "@/components/ui/animations"
import { Button } from "@/components/ui/button"
import { BucketDemoStack } from "@/components/products/icbucket/bucket-demo-stack"

export function HeroSection() {
  const t = useTranslations("publicSite.icbucket.hero")

  return (
    <section className="border-b border-border/60 bg-background relative overflow-hidden py-14 md:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-6 relative z-10">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-14">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            className="space-y-6"
          >
            <p className="shimmer text-xs font-semibold uppercase tracking-[0.24em] text-primary shimmer-duration-3000">
              {t("eyebrow")}
            </p>
            <h1 className="max-w-xl text-3xl leading-[1.12] tracking-tight bg-linear-to-b from-foreground via-foreground/90 to-foreground/45 bg-clip-text text-transparent sm:text-4xl md:text-5xl lg:text-[3.35rem] lg:leading-[1.06]">
              {t("title")}
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">
              {t("tagline")}
            </p>
            <div className="flex flex-wrap gap-3.5">
              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                <Button
                  size="lg"
                  className="h-12 gap-3 rounded-full pl-6 pr-2 text-sm font-medium"
                  nativeButton={false}
                  render={<Link href="/bucket" />}
                >
                  <span>{t("tryIcBucket")}</span>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background text-primary transition-transform duration-200 group-hover/button:translate-x-0.5">
                    <Icon icon={ArrowRightGlassIcon} className="size-4" />
                  </span>
                </Button>
              </motion.div>
              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 rounded-full px-6 text-sm font-medium"
                  nativeButton={false}
                  render={<Link href="/bucket/docs" />}
                >
                  Docs
                </Button>
              </motion.div>
            </div>
            <HeroSignOptions />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 26, delay: 0.08 }}
            className="flex items-center justify-center w-full"
          >
            <BucketDemoStack />
          </motion.div>
        </div>

        <div className="mt-8 w-full border-t border-border/60 sm:mt-10">
          <div className="grid grid-cols-2 md:grid-cols-4 md:divide-x md:divide-border/60">
            {[
              { value: 2430, prefix: "", suffix: "+", label: "npm downloads", accent: true },
              { value: 400, prefix: "", suffix: " GB", label: "Capacity per canister", accent: false },
              { value: 0, prefix: "$", suffix: "", label: "Bandwidth & download fees", accent: false },
              { value: 100, prefix: "", suffix: "%", label: "S3-compatible API", accent: false },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ type: "spring", stiffness: 340, damping: 28, delay: index * 0.05 }}
                className={index === 0 ? "py-6 pr-6" : "py-6 md:px-6"}
              >
                <div
                  className={
                    stat.accent
                      ? "text-4xl font-light tracking-tight tabular-nums text-primary md:text-5xl"
                      : "text-4xl font-light tracking-tight tabular-nums text-foreground md:text-5xl"
                  }
                >
                  <AnimatedCounter
                    value={stat.value}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                  />
                </div>
                <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
