"use client"

import { useRef, type MouseEvent, type ReactNode } from "react"
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react"
import { cn } from "@/lib/ui/utils"

interface CursorFollowerProps {
  children: ReactNode
  className?: string
  spotlightSize?: number
}

export function CursorFollower({
  children,
  className,
  spotlightSize = 260,
}: CursorFollowerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()
  const rawX = useMotionValue(-spotlightSize)
  const rawY = useMotionValue(-spotlightSize)
  const x = useSpring(rawX, { stiffness: 320, damping: 32 })
  const y = useSpring(rawY, { stiffness: 320, damping: 32 })
  const background = useMotionTemplate`radial-gradient(${spotlightSize}px circle at ${x}px ${y}px, color-mix(in oklch, var(--primary) 12%, transparent), transparent 75%)`

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    rawX.set(event.clientX - rect.left)
    rawY.set(event.clientY - rect.top)
  }

  const handleMouseLeave = () => {
    rawX.set(-spotlightSize)
    rawY.set(-spotlightSize)
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn("relative overflow-hidden", className)}
    >
      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{ background }}
          className="pointer-events-none absolute inset-0 z-0"
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  )
}
