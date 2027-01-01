"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { motion } from "motion/react"
import {
  ArrowRightGlassIcon,
  CloudGlassIcon,
  CodeGlassIcon,
  DatabaseGlassIcon,
  GlobeGlassIcon,
  LockGlassIcon,
  TerminalGlassIcon,
} from "@thesvg/ui-react"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { DottedBackground } from "@/components/ui/background/dotted"
import { icbucketUrl } from "@/lib/icbucket/bucket"

const UPLOAD_STEP_IDS = ["0", "1", "2"] as const
const READ_STEP_IDS = ["0", "1", "2"] as const

const LEFT_NODES = [
  { id: "browser", label: "Browser App", sub: "Direct browser uploads", icon: GlobeGlassIcon, delay: 0 },
  { id: "sdk", label: "Client SDKs", sub: "TypeScript, Python & Go", icon: CodeGlassIcon, delay: 0.12 },
  { id: "ci", label: "CI & Automation", sub: "Scoped API key pipelines", icon: TerminalGlassIcon, delay: 0.24 },
] as const

const RIGHT_NODES = [
  { id: "upload", label: "Upload Session", sub: "Chunked & principal-gated", icon: LockGlassIcon, delay: 0.08 },
  { id: "memory", label: "Stable Memory", sub: "Up to 400 GiB per canister", icon: DatabaseGlassIcon, delay: 0.2 },
  { id: "http", label: "HTTPS Gateway", sub: "Global cdn.icpay.cloud", icon: CloudGlassIcon, delay: 0.32 },
] as const

interface ConnectorPath {
  id: string
  delay: number
  d: string
  dotX: number
  dotY: number
}

export function ArchitectureSection() {
  const t = useTranslations("publicSite.icbucket.architecture")
  const stageRef = useRef<HTMLDivElement>(null)
  const centerRef = useRef<HTMLDivElement>(null)
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const [paths, setPaths] = useState<ConnectorPath[]>([])
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 })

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

      for (const item of LEFT_NODES) {
        const el = nodeRefs.current[item.id]
        if (!el) continue
        const r = el.getBoundingClientRect()
        const x1 = r.right - sRect.left
        const y1 = r.top - sRect.top + r.height / 2
        const x2 = cx - radius
        const y2 = cy
        const midX = (x1 + x2) / 2
        nextPaths.push({
          id: item.id,
          delay: item.delay,
          d: `M ${x2} ${y2} C ${midX} ${y2}, ${midX} ${y1}, ${x1} ${y1}`,
          dotX: x1,
          dotY: y1,
        })
      }

      for (const item of RIGHT_NODES) {
        const el = nodeRefs.current[item.id]
        if (!el) continue
        const r = el.getBoundingClientRect()
        const x1 = r.left - sRect.left
        const y1 = r.top - sRect.top + r.height / 2
        const x2 = cx + radius
        const y2 = cy
        const midX = (x1 + x2) / 2
        nextPaths.push({
          id: item.id,
          delay: item.delay,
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
    <section className="relative overflow-hidden border-b border-border/60 bg-background">
      <DottedBackground density="fine" fade="center" className="opacity-45" />
      <div className="relative z-10 mx-auto max-w-7xl space-y-12 px-4 py-16 md:px-6 md:py-20">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-3xl tracking-tight text-foreground sm:text-4xl">
              {t("title")}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
              {t("subtitle")}
            </p>
          </div>
          <Link
            href="/icbucket/workflow"
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-primary transition-colors hover:text-primary/80"
          >
            <span>{t("exploreWorkflow")}</span>
            <Icon icon={ArrowRightGlassIcon} className="size-3.5" />
          </Link>
        </div>

        <div ref={stageRef} className="relative grid items-center gap-6 lg:grid-cols-12">
          {stageSize.width > 0 && (
            <svg
              aria-hidden="true"
              width={stageSize.width}
              height={stageSize.height}
              viewBox={`0 0 ${stageSize.width} ${stageSize.height}`}
              className="pointer-events-none absolute inset-0 z-0 hidden lg:block"
            >
              {paths.map((p) => (
                <g key={p.id}>
                  <motion.path
                    d={p.d}
                    fill="none"
                    stroke="var(--border)"
                    strokeWidth={1.25}
                    initial={{ pathLength: 0, opacity: 0 }}
                    whileInView={{ pathLength: 1, opacity: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.7, delay: p.delay, ease: "easeOut" }}
                  />
                  <motion.circle
                    cx={p.dotX}
                    cy={p.dotY}
                    r={3.5}
                    fill="var(--primary)"
                    initial={{ scale: 0, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: p.delay + 0.35, ease: "easeOut" }}
                  />
                </g>
              ))}
            </svg>
          )}

          <div className="relative z-10 space-y-4 lg:col-span-4">
            {LEFT_NODES.map(({ id, label, sub, icon: NodeIcon, delay }) => (
              <div
                key={id}
                ref={(el) => {
                  nodeRefs.current[id] = el
                }}
              >
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay, ease: "easeOut" }}
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-border/75 bg-card/95 p-4 shadow-lg backdrop-blur-xs transition-colors duration-200 hover:border-primary/45"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-semibold tracking-tight text-card-foreground">
                      {label}
                    </p>
                    <p className="text-xs text-muted-foreground">{sub}</p>
                  </div>
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-foreground/5 ring-1 ring-border">
                    <NodeIcon
                      className="size-6 text-primary transition-transform duration-300 group-hover:scale-110"
                      strokeWidth={1.7}
                    />
                  </div>
                </motion.div>
              </div>
            ))}
          </div>

          <div className="relative z-10 flex flex-col items-center justify-center gap-3 py-6 lg:col-span-4 lg:py-10">
            <div
              ref={centerRef}
              className="relative z-10 flex size-20 items-center justify-center rounded-full border border-border/80 bg-card shadow-xl ring-1 ring-primary/25"
            >
              <Image
                src={icbucketUrl("images/logo/icbucket/icbucket.png")}
                alt="ICBucket Canister"
                width={48}
                height={48}
                className="size-11 object-contain"
              />
            </div>
            <p className="text-xs font-semibold tracking-tight text-foreground">
              ICBucket Canister
            </p>
          </div>

          <div className="relative z-10 space-y-4 lg:col-span-4">
            {RIGHT_NODES.map(({ id, label, sub, icon: NodeIcon, delay }) => (
              <div
                key={id}
                ref={(el) => {
                  nodeRefs.current[id] = el
                }}
              >
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay, ease: "easeOut" }}
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-border/75 bg-card/95 p-4 shadow-lg backdrop-blur-xs transition-colors duration-200 hover:border-primary/45"
                >
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-foreground/5 ring-1 ring-border">
                    <NodeIcon
                      className="size-6 text-primary transition-transform duration-300 group-hover:scale-110"
                      strokeWidth={1.7}
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5 text-right">
                    <p className="text-sm font-semibold tracking-tight text-card-foreground">
                      {label}
                    </p>
                    <p className="text-xs text-muted-foreground">{sub}</p>
                  </div>
                </motion.div>
              </div>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ type: "spring", stiffness: 340, damping: 28 }}
          className="grid gap-6 md:grid-cols-2"
        >
          <Card className="rounded-(--radius) border border-border/70 bg-card/60 p-6 shadow-xs transition-colors">
            <div className="space-y-4">
              <div className="border-b border-border/60 pb-3">
                <h3 className="text-sm font-semibold tracking-tight text-foreground">
                  {t("writePath")}
                </h3>
              </div>
              <div className="space-y-3">
                {UPLOAD_STEP_IDS.map((id, index) => (
                  <div key={id} className="flex items-start gap-3 text-sm">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border/70 bg-transparent text-[11px] font-semibold text-primary">
                      {index + 1}
                    </span>
                    <p className="leading-relaxed text-muted-foreground">
                      {t(`uploadSteps.${id}`)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card className="rounded-(--radius) border border-border/70 bg-card/60 p-6 shadow-xs transition-colors">
            <div className="space-y-4">
              <div className="border-b border-border/60 pb-3">
                <h3 className="text-sm font-semibold tracking-tight text-foreground">
                  {t("readPath")}
                </h3>
              </div>
              <div className="space-y-3">
                {READ_STEP_IDS.map((id, index) => (
                  <div key={id} className="flex items-start gap-3 text-sm">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border/70 bg-transparent text-[11px] font-semibold text-primary">
                      {index + 1}
                    </span>
                    <p className="leading-relaxed text-muted-foreground">
                      {t(`readSteps.${id}`)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}
