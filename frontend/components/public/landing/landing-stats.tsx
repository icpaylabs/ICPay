"use client"

import { useRef } from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react"
import { ArrowRightGlassIcon } from "@thesvg/ui-react"
import { AnimatedCounter } from "@/components/ui/animations"
import { Icon } from "@/components/ui/icon"

const STATS = [
  { value: 330, suffix: "+", labelKey: "activeUsers", threshold: 0.05 },
  { value: 50, suffix: "+ GB", labelKey: "storageSold", threshold: 0.3 },
  { value: 4, suffix: "", labelKey: "mainnetCanisters", threshold: 0.55 },
  { value: 0, suffix: "", labelKey: "seedPhrases", threshold: 0.8 },
] as const

function TimelineDot({
  threshold,
  progress,
  index,
}: {
  threshold: number
  progress: MotionValue<number>
  index: number
}) {
  const reduced = useReducedMotion()
  const scale = useTransform(progress, [threshold, threshold + 0.12], [0.85, 1])
  const opacity = useTransform(progress, [threshold, threshold + 0.12], [0.35, 1])

  return (
    <div className="relative h-4">
      <motion.span
        aria-hidden="true"
        style={reduced ? undefined : { scale, opacity }}
        className={
          index === 0
            ? "absolute -top-1 left-0 size-2 rounded-full bg-primary ring-4 ring-primary/20"
            : "absolute -top-1 left-0 hidden size-2 rounded-full bg-primary ring-4 ring-primary/20 md:block"
        }
      />
    </div>
  )
}

export function LandingStats() {
  const t = useTranslations("publicSite.landing.stats")
  const sectionRef = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 85%", "end 45%"],
  })
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 300,
    damping: 32,
    mass: 0.5,
    restDelta: 0.001,
  })

  return (
    <section ref={sectionRef} className="bg-background">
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
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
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
          <motion.div
            aria-hidden="true"
            style={reduced ? undefined : { scaleX: smoothProgress }}
            className="absolute -top-px left-0 h-px w-full origin-left bg-gradient-to-r from-primary/80 via-primary/60 to-primary/30"
          />
          <div className="grid grid-cols-2 md:grid-cols-4">
            {STATS.map((stat, index) => (
              <TimelineDot
                key={stat.labelKey}
                threshold={stat.threshold}
                progress={smoothProgress}
                index={index}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
