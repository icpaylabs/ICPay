"use client"

import { useRef, type ReactNode } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"
import { cn } from "@/lib/ui/utils"

interface HorizontalScrollProps {
  children: ReactNode
  className?: string
  trackClassName?: string
  distancePercent?: number
  heightClassName?: string
}

export function HorizontalScroll({
  children,
  className,
  trackClassName,
  distancePercent = -60,
  heightClassName = "h-[240vh]",
}: HorizontalScrollProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  })
  const x = useTransform(scrollYProgress, [0, 1], ["0%", `${distancePercent}%`])

  if (shouldReduceMotion) {
    return (
      <div className={cn("flex gap-4 overflow-x-auto", trackClassName, className)}>
        {children}
      </div>
    )
  }

  return (
    <div ref={containerRef} className={cn("relative", heightClassName, className)}>
      <div className="sticky top-14 flex min-h-[calc(100vh-3.5rem)] items-center overflow-hidden">
        <motion.div
          style={{ x }}
          className={cn("flex shrink-0 items-center gap-6", trackClassName)}
        >
          {children}
        </motion.div>
      </div>
    </div>
  )
}
