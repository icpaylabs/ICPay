"use client"

import { useTranslations } from "next-intl"
import { motion, type Variants } from "motion/react"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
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

        <Card className="mt-8 rounded-2xl border border-border/80 bg-card p-5 shadow-sm sm:p-6 md:p-8">
          <div className="relative">
            <div className="hidden lg:block absolute top-7 left-[12%] right-[12%] h-px border-t border-dashed border-border" />

            <motion.ol
              variants={stepListVariants}
              initial="hidden"
              animate="visible"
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
      </div>
    </section>
  )
}
