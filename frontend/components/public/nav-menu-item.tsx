import Link from "next/link"
import { Icon } from "@/components/ui/icon"
import type { UiIcon } from "@thesvg/ui-react"
import type { NavMenuItem } from "@/lib/public/site-links"
import { getNavMenuIcon } from "@/lib/public/nav-menu-icons"
import { cn } from "@/lib/ui/utils"

export function NavMenuItemContent({
  title,
  description,
  icon,
}: {
  title: string
  description: string
  icon: UiIcon
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon
        icon={icon}
        className="mt-0.5 size-5 shrink-0 text-muted-foreground"
        strokeWidth={1.75}
      />
      <div className="min-w-0 flex flex-col gap-1">
        <span suppressHydrationWarning className="text-sm font-medium leading-snug text-foreground">{title}</span>
        <span suppressHydrationWarning className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {description}
        </span>
      </div>
    </div>
  )
}

export function NavMenuLinkRow({
  item,
  className,
  onNavigate,
}: {
  item: NavMenuItem
  className?: string
  onNavigate?: () => void
}) {
  const icon = getNavMenuIcon(item.href)
  const body = <NavMenuItemContent title={item.title} description={item.description} icon={icon} />

  if (item.external) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        className={cn(
          "block rounded-xl px-3 py-2.5 transition-colors hover:bg-muted",
          className
        )}
      >
        {body}
      </a>
    )
  }

  return (
    <Link
      href={item.href}
      prefetch={false}
      onClick={onNavigate}
      className={cn("block rounded-xl px-3 py-2.5 transition-colors hover:bg-muted", className)}
    >
      {body}
    </Link>
  )
}
