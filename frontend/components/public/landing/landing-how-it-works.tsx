"use client"

import { useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react"
import {
  BadgeCheckGlassIcon,
  LayersGlassIcon,
  SendGlassIcon,
  Share2GlassIcon,
  ShieldGlassIcon,
  UserGlassIcon,
} from "@thesvg/ui-react"
import { TextureOverlay } from "@/components/ui/texture-overlay"
import { cn } from "@/lib/ui/utils"

const STEP_CONFIG = [
  { id: "0", icon: ShieldGlassIcon },
  { id: "1", icon: UserGlassIcon },
  { id: "2", icon: Share2GlassIcon },
  { id: "3", icon: SendGlassIcon },
  { id: "4", icon: BadgeCheckGlassIcon },
  { id: "5", icon: LayersGlassIcon },
] as const

const CARD_SPRING = {
  type: "spring" as const,
  stiffness: 340,
  damping: 28,
}

export function LandingHowItWorks() {
  const t = useTranslations("publicSite.landing.howItWorks") as (
    key: string,
    values?: Record<string, string | number>
  ) => string
  const scrollRef = useRef<HTMLDivElement>(null)
  const [scrollIndex, setScrollIndex] = useState(0)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  const { scrollYProgress } = useScroll({
    target: scrollRef,
    offset: ["start start", "end end"],
  })
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 340,
    damping: 32,
    mass: 0.6,
    restDelta: 0.001,
  })

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    const next = Math.min(
      STEP_CONFIG.length - 1,
      Math.max(0, Math.floor((latest / 0.78) * STEP_CONFIG.length))
    )
    setScrollIndex((prev) => (prev === next ? prev : next))
  })

  const activeIndex = hoveredIndex ?? scrollIndex

  return (
    <section className="relative overflow-x-clip border-b border-border/60 bg-background">
      <div ref={scrollRef} className="hidden lg:block lg:h-[210vh]">
        <div className="sticky top-14 flex min-h-[calc(100vh-3.5rem)] items-center">
          <div className="mx-auto w-full max-w-7xl px-6 py-12">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                  {t("eyebrow")}
                </p>
                <h2 className="text-3xl font-extrabold tracking-tight bg-linear-to-b from-foreground via-foreground/90 to-foreground/50 bg-clip-text text-transparent md:text-4xl">
                  {t("title")}
                </h2>
                <p className="max-w-sm text-sm leading-relaxed text-muted-foreground md:text-base">
                  {t("subtitle")}
                </p>
                <div className="flex items-center gap-3 pt-2">
                  <span className="font-mono text-xs font-medium text-primary tabular-nums">
                    {String(activeIndex + 1).padStart(2, "0")} / 0{STEP_CONFIG.length}
                  </span>
                  <div className="h-1 w-28 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      animate={{
                        scaleX: (activeIndex + 1) / STEP_CONFIG.length,
                      }}
                      style={{ originX: 0 }}
                      transition={CARD_SPRING}
                      className="h-full w-full rounded-full bg-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="relative lg:col-span-8">
                <TextureOverlay
                  texture="dots"
                  opacity={0.6}
                  className="[mask-image:radial-gradient(ellipse_85%_80%_at_55%_50%,black_30%,transparent_100%)]"
                />

                <div
                  className="relative z-10 h-[440px]"
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  {STEP_CONFIG.map(({ id: stepId, icon: StepIcon }, index) => {
                    const stepNum = String(index + 1).padStart(2, "0")
                    const isActive = activeIndex === index
                    const left = index * 92
                    const top = (STEP_CONFIG.length - 1 - index) * 28 + 46

                    return (
                      <motion.div
                        key={stepId}
                        tabIndex={0}
                        role="button"
                        aria-pressed={isActive}
                        onMouseEnter={() => setHoveredIndex(index)}
                        onFocus={() => setHoveredIndex(index)}
                        onClick={() => setHoveredIndex(index)}
                        initial={false}
                        animate={{
                          y: isActive ? -64 : 0,
                          scale: isActive ? 1.03 : 1,
                          rotateY: -12,
                          rotateX: 6,
                          transformPerspective: 1200,
                        }}
                        transition={CARD_SPRING}
                        style={{
                          left,
                          top,
                          zIndex: isActive ? 20 : STEP_CONFIG.length - index,
                        }}
                        className={cn(
                          "absolute flex h-[250px] w-[224px] cursor-pointer flex-col justify-between rounded-2xl border bg-card p-5 shadow-xl outline-none transition-colors duration-200",
                          isActive
                            ? "border-primary/50 ring-1 ring-primary/30 shadow-2xl"
                            : "border-border/80 hover:border-border"
                        )}
                      >
                        <div className="space-y-2.5">
                          <h3 className="text-base font-medium leading-snug text-card-foreground">
                            {t(`steps.${stepId}.title`)}
                          </h3>
                          <p className="line-clamp-4 text-xs leading-relaxed text-muted-foreground">
                            {t(`steps.${stepId}.body`)}
                          </p>
                        </div>

                        <div className="flex items-end justify-between pt-3">
                          <StepIcon className="size-7 text-primary" strokeWidth={1.75} />
                          <span className="text-2xl font-light tracking-tight text-primary tabular-nums">
                            {stepNum}
                          </span>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 lg:hidden">
        <div className="mb-10 max-w-2xl space-y-2">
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

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          className="grid gap-3 sm:grid-cols-2"
        >
          {STEP_CONFIG.map(({ id: stepId, icon: StepIcon }, index) => {
            const stepNum = String(index + 1).padStart(2, "0")
            return (
              <motion.div
                key={stepId}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ ...CARD_SPRING, delay: index * 0.04 }}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border/80 bg-card p-5 shadow-sm"
              >
                <div className="space-y-2">
                  <h3 className="text-base font-medium leading-snug text-card-foreground">
                    {t(`steps.${stepId}.title`)}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {t(`steps.${stepId}.body`)}
                  </p>
                </div>
                <div className="flex items-end justify-between">
                  <StepIcon className="size-7 text-primary" strokeWidth={1.75} />
                  <span className="text-2xl font-light tracking-tight text-primary tabular-nums">
                    {stepNum}
                  </span>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
