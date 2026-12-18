"use client"

import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/ui/utils"

type EffectProps = {
  className?: string
}

export function RadarBackground({ className }: EffectProps) {
  const reduced = useReducedMotion()

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none [mask-image:radial-gradient(circle_at_center,black_25%,transparent_75%)]",
        className
      )}
    >
      <div className="relative size-[420px] sm:size-[560px]">
        <div className="absolute inset-0 rounded-full border border-border/40" />
        <div className="absolute inset-12 rounded-full border border-border/35" />
        <div className="absolute inset-24 rounded-full border border-border/30" />
        <div className="absolute inset-36 rounded-full border border-primary/25" />
        <motion.div
          animate={reduced ? undefined : { rotate: 360 }}
          transition={reduced ? undefined : { duration: 16, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,var(--primary)_0deg,transparent_55deg,transparent_360deg)] opacity-10"
        />
      </div>
    </div>
  )
}

export function OrbitBackground({ className }: EffectProps) {
  const reduced = useReducedMotion()

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,black_20%,transparent_80%)]",
        className
      )}
    >
      <motion.div
        animate={reduced ? undefined : { rotate: 360 }}
        transition={reduced ? undefined : { duration: 40, repeat: Infinity, ease: "linear" }}
        className="relative size-[480px] rounded-full border border-border/30"
      >
        <span className="absolute top-0 left-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/70" />
        <div className="absolute inset-16 rounded-full border border-border/25">
          <span className="absolute right-0 top-1/2 size-1.5 translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/50" />
        </div>
      </motion.div>
    </div>
  )
}

export function ScanlinesBackground({ className }: EffectProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none [mask-image:radial-gradient(ellipse_80%_75%_at_50%_40%,black_25%,transparent_100%)]",
        className
      )}
    >
      <div className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,var(--border)_0px,var(--border)_1px,transparent_1px,transparent_6px)] opacity-20" />
    </div>
  )
}

export function LightRaysBackground({ className }: EffectProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none [mask-image:linear-gradient(to_bottom,black_0%,transparent_80%)]",
        className
      )}
    >
      <div className="absolute -top-24 left-1/4 h-72 w-px rotate-12 bg-gradient-to-b from-primary/35 via-primary/10 to-transparent blur-[1px]" />
      <div className="absolute -top-20 left-1/2 h-80 w-px rotate-12 bg-gradient-to-b from-primary/25 via-border/30 to-transparent blur-[1px]" />
      <div className="absolute -top-24 left-3/4 h-64 w-px rotate-12 bg-gradient-to-b from-primary/20 via-primary/5 to-transparent blur-[1px]" />
    </div>
  )
}
