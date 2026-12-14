"use client"

import type * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/ui/utils"

type RevealDirection = "up" | "down" | "left" | "right" | "none"

interface ScrollRevealProps {
  children: React.ReactNode
  className?: string
  direction?: RevealDirection
  distance?: number
  delay?: number
  once?: boolean
  amount?: number | "some" | "all"
}

export function ScrollReveal({
  children,
  className,
  direction = "up",
  distance = 16,
  delay = 0,
  once = true,
  amount = 0.15,
}: ScrollRevealProps) {
  const shouldReduceMotion = useReducedMotion()

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>
  }

  const initialOffset =
    direction === "up"
      ? { y: distance, x: 0 }
      : direction === "down"
        ? { y: -distance, x: 0 }
        : direction === "left"
          ? { x: distance, y: 0 }
          : direction === "right"
            ? { x: -distance, y: 0 }
            : { x: 0, y: 0 }

  return (
    <motion.div
      initial={{ opacity: 0, ...initialOffset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, amount }}
      transition={{
        type: "spring",
        stiffness: 340,
        damping: 28,
        delay,
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  )
}
