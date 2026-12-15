"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react"
import {
  CloudGlassIcon,
  EyeGlassIcon,
  MessageCircleGlassIcon,
  ShieldGlassIcon,
  TerminalGlassIcon,
  UserGlassIcon,
} from "@thesvg/ui-react"
import { TextureOverlay } from "@/components/ui/texture-overlay"

const LEFT_FEATURES = [
  { id: "0", num: "01", order: 0, icon: UserGlassIcon, color: "text-info" },
  { id: "2", num: "03", order: 2, icon: MessageCircleGlassIcon, color: "text-warning" },
  { id: "4", num: "05", order: 4, icon: TerminalGlassIcon, color: "text-foreground" },
] as const

const RIGHT_FEATURES = [
  { id: "1", num: "02", order: 1, icon: ShieldGlassIcon, color: "text-success" },
  { id: "3", num: "04", order: 3, icon: CloudGlassIcon, color: "text-primary" },
  { id: "5", num: "06", order: 5, icon: EyeGlassIcon, color: "text-info" },
] as const

const ALL_FEATURES = [
  { id: "0", num: "01", icon: UserGlassIcon, color: "text-info" },
  { id: "1", num: "02", icon: ShieldGlassIcon, color: "text-success" },
  { id: "2", num: "03", icon: MessageCircleGlassIcon, color: "text-warning" },
  { id: "3", num: "04", icon: CloudGlassIcon, color: "text-primary" },
  { id: "4", num: "05", icon: TerminalGlassIcon, color: "text-foreground" },
  { id: "5", num: "06", icon: EyeGlassIcon, color: "text-info" },
] as const

interface ConnectorPath {
  id: string
  order: number
  d: string
  dotX: number
  dotY: number
}

function getOrderRange(order: number): [number, number] {
  const start = order * 0.09
  const end = start + 0.16
  return [start, end]
}

function ScrollConnector({
  path,
  progress,
}: {
  path: ConnectorPath
  progress: MotionValue<number>
}) {
  const [start, end] = getOrderRange(path.order)
  const pathLength = useTransform(progress, [start, end], [0, 1])
  const opacity = useTransform(progress, [start, start + 0.05], [0, 1])
  const dotScale = useTransform(progress, [start + 0.06, end], [0, 1])

  return (
    <g>
      <motion.path
        d={path.d}
        fill="none"
        stroke="var(--border)"
        strokeWidth={1.25}
        style={{ pathLength, opacity }}
      />
      <motion.circle
        cx={path.dotX}
        cy={path.dotY}
        r={3.5}
        fill="var(--primary)"
        style={{ scale: dotScale, opacity }}
      />
    </g>
  )
}

function ScrollFeatureCard({
  order,
  num,
  title,
  body,
  icon: FeatureIcon,
  color,
  progress,
  registerRef,
}: {
  order: number
  num: string
  title: string
  body: string
  icon: typeof UserGlassIcon
  color: string
  progress: MotionValue<number>
  registerRef: (el: HTMLDivElement | null) => void
}) {
  const [start, end] = getOrderRange(order)
  const opacity = useTransform(progress, [start, end], [0.12, 1])
  const y = useTransform(progress, [start, end], [24, 0])
  const scale = useTransform(progress, [start, end], [0.95, 1])

  return (
    <div ref={registerRef}>
      <motion.div
        style={{ opacity, y, scale }}
        className="group relative flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-border/75 bg-card/95 p-5 shadow-lg backdrop-blur-xs transition-colors duration-200 hover:border-primary/45"
      >
        <div className="min-w-0 space-y-1.5">
          <span className="block text-xl font-light tracking-tight text-primary tabular-nums">
            {num}
          </span>
          <h3 className="text-base font-medium leading-snug text-card-foreground">
            {title}
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {body}
          </p>
        </div>
        <div className="relative flex size-14 shrink-0 items-center justify-center rounded-full bg-foreground/5 ring-1 ring-border">
          <FeatureIcon
            className={`size-8 ${color} transition-transform duration-300 group-hover:scale-110`}
            strokeWidth={1.7}
          />
        </div>
      </motion.div>
    </div>
  )
}

export function LandingFeatures() {
  const t = useTranslations("publicSite.landing.features")
  const scrollRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const centerRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const [paths, setPaths] = useState<ConnectorPath[]>([])
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 })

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

  useEffect(() => {
    const computePaths = () => {
      const stage = stageRef.current
      const center = centerRef.current
      if (!stage || !center) return

      const sRect = stage.getBoundingClientRect()
      const cRect = center.getBoundingClientRect()
      if (sRect.width === 0 || sRect.height === 0) return

      const cx = cRect.left - sRect.left + cRect.width / 2
      const cy = cRect.top - sRect.top + cRect.height / 2
      const radius = cRect.width / 2

      const nextPaths: ConnectorPath[] = []

      for (const item of LEFT_FEATURES) {
        const el = cardRefs.current[item.id]
        if (!el) continue
        const r = el.getBoundingClientRect()
        const x1 = r.right - sRect.left
        const y1 = r.top - sRect.top + r.height / 2
        const x2 = cx - radius
        const y2 = cy
        const midX = (x1 + x2) / 2
        nextPaths.push({
          id: item.id,
          order: item.order,
          d: `M ${x2} ${y2} C ${midX} ${y2}, ${midX} ${y1}, ${x1} ${y1}`,
          dotX: x1,
          dotY: y1,
        })
      }

      for (const item of RIGHT_FEATURES) {
        const el = cardRefs.current[item.id]
        if (!el) continue
        const r = el.getBoundingClientRect()
        const x1 = r.left - sRect.left
        const y1 = r.top - sRect.top + r.height / 2
        const x2 = cx + radius
        const y2 = cy
        const midX = (x1 + x2) / 2
        nextPaths.push({
          id: item.id,
          order: item.order,
          d: `M ${x2} ${y2} C ${midX} ${y2}, ${midX} ${y1}, ${x1} ${y1}`,
          dotX: x1,
          dotY: y1,
        })
      }

      setStageSize({ width: sRect.width, height: sRect.height })
      setPaths(nextPaths)
    }

    const frame = requestAnimationFrame(computePaths)
    const observer = new ResizeObserver(computePaths)
    if (stageRef.current) observer.observe(stageRef.current)
    window.addEventListener("resize", computePaths)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener("resize", computePaths)
    }
  }, [])

  return (
    <section className="relative overflow-x-clip border-b border-border/60 bg-background">
      <div ref={scrollRef} className="hidden lg:block lg:h-[220vh]">
        <div className="sticky top-14 flex min-h-[calc(100vh-3.5rem)] flex-col justify-center">
          <TextureOverlay
            texture="dots"
            opacity={0.55}
            className="[mask-image:radial-gradient(ellipse_85%_75%_at_50%_58%,black_25%,transparent_100%)]"
          />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-12">
            <div className="mb-10 max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                {t("eyebrow")}
              </p>
              <h2 className="text-3xl tracking-tight bg-linear-to-b from-foreground via-foreground/90 to-foreground/50 bg-clip-text text-transparent md:text-4xl">
                {t("title")}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
                {t("subtitle")}
              </p>
            </div>

            <div
              ref={stageRef}
              className="relative grid items-center gap-6 lg:grid-cols-12"
            >
              {stageSize.width > 0 && (
                <svg
                  aria-hidden="true"
                  width={stageSize.width}
                  height={stageSize.height}
                  viewBox={`0 0 ${stageSize.width} ${stageSize.height}`}
                  className="pointer-events-none absolute inset-0 z-0"
                >
                  {paths.map((p) => (
                    <ScrollConnector
                      key={p.id}
                      path={p}
                      progress={smoothProgress}
                    />
                  ))}
                </svg>
              )}

              <div className="relative z-10 space-y-5 lg:col-span-4">
                {LEFT_FEATURES.map(({ id, num, order, icon, color }) => (
                  <ScrollFeatureCard
                    key={id}
                    order={order}
                    num={num}
                    title={t(`items.${id}.title`)}
                    body={t(`items.${id}.body`)}
                    icon={icon}
                    color={color}
                    progress={smoothProgress}
                    registerRef={(el) => {
                      cardRefs.current[id] = el
                    }}
                  />
                ))}
              </div>

              <div className="relative z-10 flex items-center justify-center py-10 lg:col-span-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute size-32 rounded-full bg-primary/12 blur-2xl"
                />
                <div
                  ref={centerRef}
                  className="relative z-10 flex size-20 items-center justify-center rounded-full border border-border/80 bg-card shadow-xl ring-1 ring-primary/25"
                >
                  <Image
                    src="/images/logo/logo-256.webp"
                    alt="ICPay"
                    width={48}
                    height={48}
                    className="size-11 object-contain"
                  />
                </div>
              </div>

              <div className="relative z-10 space-y-5 lg:col-span-4">
                {RIGHT_FEATURES.map(({ id, num, order, icon, color }) => (
                  <ScrollFeatureCard
                    key={id}
                    order={order}
                    num={num}
                    title={t(`items.${id}.title`)}
                    body={t(`items.${id}.body`)}
                    icon={icon}
                    color={color}
                    progress={smoothProgress}
                    registerRef={(el) => {
                      cardRefs.current[id] = el
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 md:px-6 lg:hidden">
        <TextureOverlay
          texture="dots"
          opacity={0.55}
          className="[mask-image:radial-gradient(ellipse_85%_75%_at_50%_58%,black_25%,transparent_100%)]"
        />
        <div className="relative z-10 mb-10 max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            {t("eyebrow")}
          </p>
          <h2 className="text-3xl tracking-tight bg-linear-to-b from-foreground via-foreground/90 to-foreground/50 bg-clip-text text-transparent md:text-4xl">
            {t("title")}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
            {t("subtitle")}
          </p>
        </div>

        <div className="relative z-10 grid gap-4 sm:grid-cols-2">
          {ALL_FEATURES.map(({ id, num, icon: FeatureIcon, color }) => (
            <div
              key={id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-border/75 bg-card p-5 shadow-xs"
            >
              <div className="min-w-0 space-y-1.5">
                <span className="block text-xl font-light tracking-tight text-primary tabular-nums">
                  {num}
                </span>
                <h3 className="text-base font-medium leading-snug text-card-foreground">
                  {t(`items.${id}.title`)}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {t(`items.${id}.body`)}
                </p>
              </div>
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-foreground/5 ring-1 ring-border">
                <FeatureIcon className={`size-7 ${color}`} strokeWidth={1.7} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
