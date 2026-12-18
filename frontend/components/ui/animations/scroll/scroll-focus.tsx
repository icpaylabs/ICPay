"use client"

import { useRef } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"
import { cn } from "@/lib/ui/utils"

interface ScrollFocusProps {
  children: React.ReactNode
  className?: string
  minScale?: number
}

export function ScrollFocus({
  children,
  className,
  minScale = 0.97,
}: ScrollFocusProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "start 35%"],
  })

  const scale = useTransform(scrollYProgress, [0, 1], [minScale, 1])
  const opacity = useTransform(scrollYProgress, [0, 1], [0.82, 1])

  return (
    <motion.div
      ref={ref}
      style={reduced ? undefined : { scale, opacity }}
      className={cn("will-change-transform", className)}
    >
      {children}
    </motion.div>
  )
}
