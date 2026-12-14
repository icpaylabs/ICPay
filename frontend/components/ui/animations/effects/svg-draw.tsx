"use client"

import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/ui/utils"

interface SvgDrawProps {
  d: string
  className?: string
  strokeWidth?: number
  duration?: number
  delay?: number
  once?: boolean
}

export function SvgDraw({
  d,
  className,
  strokeWidth = 1.75,
  duration = 1.2,
  delay = 0,
  once = true,
}: SvgDrawProps) {
  const shouldReduceMotion = useReducedMotion()

  if (shouldReduceMotion) {
    return (
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(className)}
      />
    )
  }

  return (
    <motion.path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0, opacity: 0 }}
      whileInView={{ pathLength: 1, opacity: 1 }}
      viewport={{ once, amount: 0.2 }}
      transition={{
        pathLength: { duration, delay, ease: "easeInOut" },
        opacity: { duration: 0.2, delay },
      }}
      className={cn(className)}
    />
  )
}
