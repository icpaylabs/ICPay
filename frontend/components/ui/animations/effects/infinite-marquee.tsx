"use client"

import type * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/ui/utils"

interface InfiniteMarqueeProps {
  children: React.ReactNode
  className?: string
  trackClassName?: string
  duration?: number
  reverse?: boolean
}

export function InfiniteMarquee({
  children,
  className,
  trackClassName,
  duration = 28,
  reverse = false,
}: InfiniteMarqueeProps) {
  const shouldReduceMotion = useReducedMotion()

  if (shouldReduceMotion) {
    return (
      <div className={cn("flex items-center gap-6 overflow-x-auto", className)}>
        {children}
      </div>
    )
  }

  return (
    <div className={cn("relative flex overflow-hidden", className)}>
      <motion.div
        animate={{ x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
        transition={{
          duration,
          repeat: Infinity,
          ease: "linear",
        }}
        className={cn("flex shrink-0 items-center gap-6 will-change-transform", trackClassName)}
      >
        <div className="flex shrink-0 items-center gap-6">{children}</div>
        <div className="flex shrink-0 items-center gap-6" aria-hidden="true">
          {children}
        </div>
      </motion.div>
    </div>
  )
}
