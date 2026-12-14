"use client"

import { useTranslations } from "next-intl"
import { motion, useReducedMotion, type Variants } from "motion/react"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { ScrollReveal } from "@/components/ui/animations"
import {
  CalendarClockGlassIcon,
  CpuGlassIcon,
  CircleCheckGlassIcon,
  SendGlassIcon,
} from "@thesvg/ui-react"

const HOW_STEPS = [
  { key: "0", number: "1", icon: CalendarClockGlassIcon },
  { key: "1", number: "2", icon: CpuGlassIcon },
  { key: "2", number: "3", icon: SendGlassIcon },
  { key: "3", number: "4", icon: CircleCheckGlassIcon },
] as const

const stepListVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.02 },
  },
}

const stepItemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 380, damping: 30 },
  },
}

export function WhatIsSection() {
  const t = useTranslations("publicSite.iccron.whatIs")
  const shouldReduceMotion = useReducedMotion()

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

        <ScrollReveal className="mt-8">
          <Card className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm sm:p-6 md:p-8">
            <div className="relative">
              <div className="hidden lg:block absolute top-7 left-[12%] right-[12%] h-px overflow-visible bg-border/60">
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  style={{ originX: 0 }}
                  className="h-full w-full bg-linear-to-r from-primary/60 via-primary to-primary/60"
                />
                {!shouldReduceMotion && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ left: ["0%", "100%"], opacity: [0, 1, 1, 0] }}
                    transition={{
                      duration: 2.8,
                      repeat: Infinity,
                      ease: "easeInOut",
                      repeatDelay: 0.4,
                    }}
                    className="absolute -top-1 size-2 -translate-x-1/2 rounded-full bg-primary ring-4 ring-primary/20"
                  />
                )}
              </div>

            <motion.ol
              variants={stepListVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5"
            >
              {HOW_STEPS.map((item) => (
                <motion.li
                  key={item.number}
                  variants={stepItemVariants}
                  className="relative flex flex-row items-start gap-4 text-left lg:flex-col lg:items-center lg:gap-3 lg:text-center"
                >
                  <motion.div
                    whileHover={{ scale: 1.06, y: -2 }}
                    className="relative z-10 flex size-12 shrink-0 items-center justify-center rounded-2xl border border-border bg-background shadow-xs transition-colors hover:border-primary/50 sm:size-14"
                  >
                    <Icon icon={item.icon} className="size-5 text-primary sm:size-6" />
                  </motion.div>
                  <div className="min-w-0 space-y-1">
                    <p className="font-mono text-xs font-semibold text-primary">
                      {t("step", { number: item.number })}
                    </p>
                    <h3 className="text-sm font-bold text-foreground">
                      {t(`steps.${item.key}.title`)}
                    </h3>
                    <p className="max-w-xs text-sm leading-relaxed text-muted-foreground lg:mx-auto lg:max-w-[240px]">
                      {t(`steps.${item.key}.description`)}
                    </p>
                  </div>
                </motion.li>
              ))}
            </motion.ol>
            </div>
          </Card>
        </ScrollReveal>
      </div>
    </section>
  )
}
