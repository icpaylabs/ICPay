"use client"

import { useEffect, useRef, useState } from "react"
import { useInView, useReducedMotion } from "motion/react"
import { cn } from "@/lib/ui/utils"

const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"

interface TextScrambleProps {
  text: string
  className?: string
  durationMs?: number
  once?: boolean
}

export function TextScramble({
  text,
  className,
  durationMs = 600,
  once = true,
}: TextScrambleProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once, amount: 0.2 })
  const shouldReduceMotion = useReducedMotion()
  const [displayText, setDisplayText] = useState(text)

  useEffect(() => {
    if (!isInView || shouldReduceMotion) {
      return
    }

    let frameId = 0
    const startTime = performance.now()

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs)
      const resolvedCount = Math.floor(progress * text.length)

      let next = ""
      for (let i = 0; i < text.length; i++) {
        if (text[i] === " " || i < resolvedCount) {
          next += text[i]
        } else {
          next += SCRAMBLE_CHARS[(Math.floor(now / 32) + i * 7) % SCRAMBLE_CHARS.length]
        }
      }

      setDisplayText(next)

      if (progress < 1) {
        frameId = requestAnimationFrame(tick)
      }
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [durationMs, isInView, shouldReduceMotion, text])

  return (
    <span ref={ref} className={cn("font-mono", className)}>
      {shouldReduceMotion ? text : displayText}
    </span>
  )
}
