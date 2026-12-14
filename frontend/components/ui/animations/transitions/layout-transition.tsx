"use client"

import type * as React from "react"
import { LayoutGroup, motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/ui/utils"

interface LayoutTransitionGroupProps {
  children: React.ReactNode
  id?: string
}

export function LayoutTransitionGroup({
  children,
  id,
}: LayoutTransitionGroupProps) {
  return <LayoutGroup id={id}>{children}</LayoutGroup>
}

interface LayoutTransitionProps {
  children?: React.ReactNode
  layoutId?: string
  className?: string
}

export function LayoutTransition({
  children,
  layoutId,
  className,
}: LayoutTransitionProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      layout={!shouldReduceMotion}
      layoutId={shouldReduceMotion ? undefined : layoutId}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  )
}
