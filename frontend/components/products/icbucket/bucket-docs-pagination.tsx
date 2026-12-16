"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { Icon } from "@/components/ui/icon"
import { ArrowLeftGlassIcon, ArrowRightGlassIcon } from "@thesvg/ui-react"
import type { BucketDocNavGroup } from "@/lib/bucket/docs/types"

type BucketDocsPaginationProps = {
  currentSlug: string
  navGroups: BucketDocNavGroup[]
}

export function BucketDocsPagination({ currentSlug, navGroups }: BucketDocsPaginationProps) {
  const allItems = navGroups.flatMap((group) => group.items)
  const currentIndex = allItems.findIndex((item) => item.slug === currentSlug)

  const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null
  const nextItem =
    currentIndex >= 0 && currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null

  if (!prevItem && !nextItem) return null

  const prevHref = prevItem ? (prevItem.slug ? `/bucket/docs/${prevItem.slug}` : "/bucket/docs") : null
  const nextHref = nextItem ? (nextItem.slug ? `/bucket/docs/${nextItem.slug}` : "/bucket/docs") : null

  return (
    <nav
      aria-label="Documentation pagination"
      className="mt-12 flex flex-col sm:flex-row items-stretch justify-between gap-4 border-t border-border/40 pt-6"
    >
      {prevItem && prevHref ? (
        <motion.div className="flex-1 flex" whileHover={{ y: -2 }} whileTap={{ scale: 0.99 }} transition={{ duration: 0.16 }}>
          <Link
            href={prevHref}
            prefetch={false}
            className="group flex flex-1 flex-col items-start rounded-xl border border-border/60 bg-card p-4 transition-colors hover:border-border hover:bg-muted/30"
          >
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
              <Icon
                icon={ArrowLeftGlassIcon}
                className="size-3.5 transition-transform group-hover:-translate-x-0.5"
                strokeWidth={1.75}
              />
              Previous
            </span>
            <span className="mt-1.5 font-semibold text-sm text-foreground">
              {prevItem.title}
            </span>
          </Link>
        </motion.div>
      ) : (
        <div className="hidden sm:block flex-1" />
      )}

      {nextItem && nextHref ? (
        <motion.div className="flex-1 flex" whileHover={{ y: -2 }} whileTap={{ scale: 0.99 }} transition={{ duration: 0.16 }}>
          <Link
            href={nextHref}
            prefetch={false}
            className="group flex flex-1 flex-col items-end text-right rounded-xl border border-border/60 bg-card p-4 transition-colors hover:border-border hover:bg-muted/30"
          >
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
              Next
              <Icon
                icon={ArrowRightGlassIcon}
                className="size-3.5 transition-transform group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </span>
            <span className="mt-1.5 font-semibold text-sm text-foreground">
              {nextItem.title}
            </span>
          </Link>
        </motion.div>
      ) : (
        <div className="hidden sm:block flex-1" />
      )}
    </nav>
  )
}
