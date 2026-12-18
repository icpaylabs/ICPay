"use client"

import { useEffect, useRef, useState } from "react"
import { animate, useInView, useReducedMotion } from "motion/react"
import { cn } from "@/lib/ui/utils"

interface AnimatedCounterProps {
  value: number
  from?: number
  duration?: number
  prefix?: string
  suffix?: string
  decimals?: number
  className?: string
  once?: boolean
}

export function AnimatedCounter({
  value,
  from,
  duration = 1.1,
  prefix = "",
  suffix = "",
  decimals = 0,
  className,
  once = true,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once, amount: 0.2 })
  const shouldReduceMotion = useReducedMotion()
  const [displayValue, setDisplayValue] = useState(value)
  const prevValueRef = useRef(from ?? 0)

  useEffect(() => {
    if (!isInView || shouldReduceMotion) {
      return
    }

    const start = from !== undefined ? from : prevValueRef.current
    prevValueRef.current = value
    const controls = animate(start, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplayValue(latest)
      },
    })

    return () => controls.stop()
  }, [duration, from, isInView, shouldReduceMotion, value])

  const formatted = (shouldReduceMotion ? value : displayValue).toLocaleString(
    undefined,
    {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }
  )

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  )
}
