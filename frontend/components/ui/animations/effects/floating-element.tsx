"use client"

import type * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/ui/utils"

interface FloatingElementProps {
  children: React.ReactNode
  className?: string
  amplitude?: number
  duration?: number
  delay?: number
}

export function FloatingElement({
  children,
  className,
  amplitude = 8,
  duration = 5,
  delay = 0,
}: FloatingElementProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      animate={
        shouldReduceMotion
          ? undefined
          : { y: [0, -amplitude, 0] }
      }
      transition={
        shouldReduceMotion
          ? undefined
          : {
              duration,
              delay,
              repeat: Infinity,
              ease: "easeInOut",
            }
      }
      className={cn(className)}
    >
      {children}
    </motion.div>
  )
}
