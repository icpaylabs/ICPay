"use client"

import type * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/ui/utils"

interface HoverCardProps {
  children: React.ReactNode
  className?: string
  liftY?: number
  scale?: number
}

export function HoverCard({
  children,
  className,
  liftY = -3,
  scale = 1.01,
}: HoverCardProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      whileHover={shouldReduceMotion ? undefined : { y: liftY, scale }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
      transition={{ type: "spring", stiffness: 360, damping: 26 }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  )
}
