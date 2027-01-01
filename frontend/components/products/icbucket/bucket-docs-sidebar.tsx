"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Icon } from "@/components/ui/icon"
import { ArrowLeftGlassIcon, SearchGlassIcon } from "@thesvg/ui-react"
import { DocsProductSwitcher } from "@/components/docs/docs-product-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { docHref } from "@/lib/bucket/docs/nav"
import type { BucketDocNavGroup } from "@/lib/bucket/docs/types"

interface BucketDocsSidebarProps {
  navGroups: BucketDocNavGroup[]
  onOpenSearch: () => void
}

export function BucketDocsSidebar({ navGroups, onOpenSearch }: BucketDocsSidebarProps) {
  const pathname = usePathname()

  return (
    <Sidebar className="border-r border-border/40 bg-sidebar">
      <SidebarHeader className="gap-3 p-3">
        <DocsProductSwitcher current="bucket" />

        <button
          type="button"
          onClick={onOpenSearch}
          className="flex h-9 w-full items-center gap-2 rounded-full border border-border/70 bg-transparent px-3 text-sm text-muted-foreground transition-colors hover:border-border hover:text-foreground cursor-pointer"
        >
          <Icon icon={SearchGlassIcon} className="size-4" />
          <span>Search</span>
          <span className="pointer-events-none ml-auto text-xs text-muted-foreground">
            ⌘ K
          </span>
        </button>
      </SidebarHeader>

      <SidebarContent className="px-2">
        {navGroups.map((group) => (
          <SidebarGroup key={group.label} className="p-0 py-2">
            <SidebarGroupLabel className="h-7 px-2 text-xs font-semibold text-muted-foreground/80">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {group.items.map((item) => {
                  const href = docHref(item.slug)
                  const isActive = pathname === href

                  return (
                    <SidebarMenuItem key={item.slug}>
                      <SidebarMenuButton
                        render={<Link href={href} prefetch={false} />}
                        isActive={isActive}
                        aria-current={isActive ? "page" : undefined}
                        className="h-9 rounded-lg px-2.5 text-sm font-normal text-muted-foreground transition-colors hover:bg-muted hover:text-foreground data-[active=true]:bg-accent data-[active=true]:font-medium data-[active=true]:text-accent-foreground"
                      >
                        <span className="truncate">{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-3 border-t border-border/40">
        <Link
          href="/bucket"
          prefetch={false}
          className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <Icon icon={ArrowLeftGlassIcon} className="size-3.5" />
          <span>Back to Dashboard</span>
        </Link>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
