"use client"

import { Suspense, type ComponentProps } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarRail,
} from "@/components/ui/sidebar"
import { DashboardNavFooter, DashboardNavMain } from "@/components/layout/dashboard/nav-main"
import { SidebarUserFooter } from "@/components/layout/dashboard/sidebar-user-footer"
import { CanisterSidebarNav } from "@/components/layout/dashboard/canister-sidebar-nav"
import { SIDEBAR_FOOTER } from "@/lib/navigation/app-sidebar-nav"
import { cn } from "@/lib/ui/utils"

function SidebarContentInner() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const canisterId = pathname === "/canister" ? searchParams.get("id") : null

  if (canisterId) {
    return <CanisterSidebarNav canisterId={canisterId} />
  }

  return <DashboardNavMain />
}

export function AppSidebar({
  className,
  fullHeight = false,
  ...props
}: ComponentProps<typeof Sidebar> & { fullHeight?: boolean }) {
  return (
    <Sidebar
      collapsible="offcanvas"
      className={cn(
        fullHeight
          ? "inset-y-auto top-0 bottom-0 h-svh"
          : "inset-y-auto top-14 bottom-0 h-[calc(100svh-3.5rem)] md:top-16 md:h-[calc(100svh-4rem)]",
        className,
      )}
      {...props}
    >
      <SidebarContent className="gap-0 pt-2">
        <Suspense fallback={<DashboardNavMain />}>
          <SidebarContentInner />
        </Suspense>
      </SidebarContent>

      <SidebarFooter className="mt-auto border-t border-sidebar-border/40 p-2.5 pb-3">
        {SIDEBAR_FOOTER.length > 0 ? (
          <div className="mb-2 border-b border-sidebar-border/60 pb-2">
            <DashboardNavFooter />
          </div>
        ) : null}
        <SidebarUserFooter />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}