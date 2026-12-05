"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { AppIcon, type AppIconName } from "@/components/ui/app-icon"
import { Badge } from "@/components/ui/badge"

export function ServiceTile({
  href,
  label,
  icon,
  onClick,
  badge,
  onPrefetch,
}: {
  href?: string
  label: string
  icon: AppIconName
  onClick?: () => void
  badge?: string
  onPrefetch?: () => void
}) {
  const tile = (
    <div className="flex w-full items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-primary">
        <AppIcon name={icon} size={18} className="text-primary" />
      </span>
      <span className="min-w-0 flex-1 truncate text-left text-sm font-medium text-foreground">
        {label}
      </span>
      {badge ? (
        <Badge
          variant="secondary"
          className="shrink-0 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase"
        >
          {badge}
        </Badge>
      ) : null}
    </div>
  )

  const className =
    "h-auto w-full justify-start rounded-2xl border border-border/60 bg-card/60 px-3.5 py-3 font-normal transition-colors hover:border-border hover:bg-muted/50"

  if (onClick) {
    return (
      <Button variant="ghost" size="sm" onClick={onClick} className={className}>
        {tile}
      </Button>
    )
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      nativeButton={false}
      render={<Link href={href ?? "#"} prefetch onMouseEnter={onPrefetch} onFocus={onPrefetch} />}
      className={className}
    >
      {tile}
    </Button>
  )
}
