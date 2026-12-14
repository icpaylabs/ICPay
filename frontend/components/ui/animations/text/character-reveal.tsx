"use client"

import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/ui/utils"

interface CharacterRevealProps {
  text: string
  className?: string
  delay?: number
  staggerDelay?: number
  once?: boolean
}

export function CharacterReveal({
  text,
  className,
  delay = 0,
  staggerDelay = 0.02,
  once = true,
}: CharacterRevealProps) {
  const shouldReduceMotion = useReducedMotion()
  const chars = Array.from(text)

  if (shouldReduceMotion) {
    return <span className={className}>{text}</span>
  }

  return (
    <motion.span
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount: 0.2 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren: delay,
          },
        },
      }}
      className={cn("inline-block", className)}
      aria-label={text}
    >
      {chars.map((char, index) => (
        <motion.span
          key={`${char}-${index}`}
          aria-hidden="true"
          variants={{
            hidden: { opacity: 0, y: 8 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { type: "spring", stiffness: 380, damping: 28 },
            },
          }}
          className="inline-block whitespace-pre"
        >
          {char}
        </motion.span>
      ))}
    </motion.span>
  )
}
