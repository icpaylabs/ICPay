"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Icon } from "@/components/ui/icon"
import { SearchGlassIcon, SocialGithubGlassIcon } from "@thesvg/ui-react"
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
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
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
          className="flex h-9 w-full items-center gap-2 rounded-lg border border-border/60 bg-muted/30 px-2.5 text-xs text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground cursor-pointer"
        >
          <Icon icon={SearchGlassIcon} className="size-3.5" />
          <span>Search docs...</span>
          <kbd className="pointer-events-none ml-auto inline-flex h-4 items-center rounded border border-border/70 bg-background px-1 font-mono text-[10px] text-muted-foreground">
            ⌘K
          </kbd>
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

      <SidebarFooter className="p-3">
        <Separator className="mb-2" />
        <div className="flex items-center justify-between gap-1">
          <Button
            variant="ghost"
            size="xs"
            render={<Link href="/icbucket" prefetch={false} />}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Pricing
          </Button>
          <Button
            variant="ghost"
            size="xs"
            render={
              <Link
                href="https://github.com/icpaylabs/icpay-pkg/tree/main/icbucket"
                target="_blank"
                rel="noopener noreferrer"
              />
            }
            className="text-xs text-muted-foreground hover:text-foreground gap-1.5"
          >
            <SocialGithubGlassIcon className="size-3.5" />
            <span>Packages</span>
          </Button>
          <Button
            size="xs"
            render={<Link href="/bucket" prefetch={false} />}
            className="text-xs font-medium cursor-pointer"
          >
            New bucket
          </Button>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
