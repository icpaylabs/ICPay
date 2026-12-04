"use client"

import { useEffect, useState } from "react"
import { motion } from "motion/react"
import { cn } from "@/lib/ui/utils"
import type { CronDocHeading } from "@/lib/cron/docs/types"

export function CronDocsPageToc({
  headings,
  className,
}: {
  headings: CronDocHeading[]
  className?: string
}) {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? "")

  useEffect(() => {
    if (headings.length === 0) return

    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((el): el is HTMLElement => el !== null)

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target.id) setActiveId(visible[0].target.id)
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: [0, 0.25, 0.5, 1] }
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [headings])

  if (headings.length === 0) return null

  return (
    <nav className={cn("space-y-3", className)} aria-label="On this page">
      <p className="text-xs font-semibold text-muted-foreground">On this page</p>
      <div className="space-y-1 border-l border-border/60">
        {headings.map((heading, idx) => {
          const isActive = activeId === heading.id

          return (
            <a
              key={`${heading.id}-${idx}`}
              href={`#${heading.id}`}
              className={cn(
                "relative block text-xs leading-relaxed transition-colors py-1",
                heading.level === 3 ? "pl-5" : "pl-3",
                isActive
                  ? "font-medium text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="cron-toc-indicator"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute left-0 top-0.5 bottom-0.5 w-0.5 -ml-px bg-primary"
                />
              )}
              {heading.text}
            </a>
          )
        })}
      </div>
    </nav>
  )
}
