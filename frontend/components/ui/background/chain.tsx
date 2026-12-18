"use client"

import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/ui/utils"

type ChainBackgroundProps = {
  className?: string
}

const CHAIN_NODES = [
  { id: "n1", left: "14%", top: "22%", delay: 0 },
  { id: "n2", left: "34%", top: "14%", delay: 0.6 },
  { id: "n3", left: "66%", top: "18%", delay: 1.2 },
  { id: "n4", left: "84%", top: "28%", delay: 1.8 },
  { id: "n5", left: "24%", top: "72%", delay: 0.9 },
  { id: "n6", left: "76%", top: "68%", delay: 1.5 },
]

export function ChainBackground({ className }: ChainBackgroundProps) {
  const reduced = useReducedMotion()

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:48px_48px] opacity-25 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_40%,black_25%,transparent_100%)]" />

      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      {CHAIN_NODES.map((node) => (
        <motion.span
          key={node.id}
          style={{ left: node.left, top: node.top }}
          animate={
            reduced
              ? undefined
              : {
                  scale: [1, 1.45, 1],
                  opacity: [0.3, 0.75, 0.3],
                }
          }
          transition={
            reduced
              ? undefined
              : {
                  duration: 4.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: node.delay,
                }
          }
          className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/60 ring-4 ring-primary/10"
        />
      ))}
    </div>
  )
}
