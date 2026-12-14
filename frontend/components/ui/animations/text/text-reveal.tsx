"use client"

import type * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/ui/utils"

interface TextRevealProps {
  children: React.ReactNode
  className?: string
  delay?: number
  once?: boolean
}

export function TextReveal({
  children,
  className,
  delay = 0,
  once = true,
}: TextRevealProps) {
  const shouldReduceMotion = useReducedMotion()

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <div className={cn("overflow-hidden", className)}>
      <motion.div
        initial={{ y: "100%", opacity: 0 }}
        whileInView={{ y: "0%", opacity: 1 }}
        viewport={{ once, amount: 0.2 }}
        transition={{
          type: "spring",
          stiffness: 320,
          damping: 30,
          delay,
        }}
      >
        {children}
      </motion.div>
    </div>
  )
}
