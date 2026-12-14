"use client"

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react"
import { cn } from "@/lib/ui/utils"

interface ScrollProgressProps {
  className?: string
  stiffness?: number
  damping?: number
}

export function ScrollProgress({
  className,
  stiffness = 140,
  damping = 24,
}: ScrollProgressProps) {
  const shouldReduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness,
    damping,
    restDelta: 0.001,
  })

  if (shouldReduceMotion) {
    return null
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, originX: 0 }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 h-0.5 bg-primary pointer-events-none",
        className
      )}
    />
  )
}
