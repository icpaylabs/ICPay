"use client"

import { useRef, type ReactNode } from "react"
import { useScroll, type MotionValue } from "motion/react"
import { cn } from "@/lib/ui/utils"

interface StickyShowcaseProps {
  children: (scrollYProgress: MotionValue<number>) => ReactNode
  className?: string
  stickyClassName?: string
  heightClassName?: string
}

export function StickyShowcase({
  children,
  className,
  stickyClassName,
  heightClassName = "h-[220vh]",
}: StickyShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  })

  return (
    <div ref={containerRef} className={cn("relative", heightClassName, className)}>
      <div
        className={cn(
          "sticky top-14 flex min-h-[calc(100vh-3.5rem)] items-center overflow-hidden",
          stickyClassName
        )}
      >
        {children(scrollYProgress)}
      </div>
    </div>
  )
}
