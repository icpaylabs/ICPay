"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"
import useSWR from "swr"
import { Icon } from "@/components/ui/icon"
import { PlusGlassIcon, ArrowUpDownGlassIcon, ChevronDownGlassIcon, SearchGlassIcon, LayoutDashboardGlassIcon, TerminalGlassIcon, CodeGlassIcon, LayersGlassIcon, FolderGlassIcon, ShieldCheckGlassIcon, SettingsGlassIcon, CheckGlassIcon, UsersCollaborationGlassIcon, CpuGlassIcon, EyeGlassIcon, PowerGlassIcon, ExternalLinkGlassIcon, RefreshCwGlassIcon } from "@thesvg/ui-react"
import { Spinner } from "@/components/ui/spinner"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import { MotionHighlight, MotionHighlightItem } from "@/components/ui/motion-highlight"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { useAuth } from "@/components/auth/auth-provider"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useSavedCanisterEntries } from "@/hooks/canister/useSavedCanisters"
import { fetchCanisterIndexMeta } from "@/services/canister/controlledCanisters"
import { useCanisterPublicState } from "@/hooks/canister/useCanisterPublicState"
import { parseCandidMethods } from "@/services/canister/canisterQuery"
import { classifyMethodVerb } from "@/lib/canister/adminResources"
import { projectAvatarUriFor } from "@/lib/profile/avatar"
import { shortCanisterId } from "@/lib/canister/savedCanisters"
import { buildCanisterHref } from "@/lib/canister/canisterNav"
import { cn } from "@/lib/ui/utils"

export function CanisterSidebarNav({ canisterId }: { canisterId: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const t = useTranslations("canisterNav")
  const { identity } = useAuth()
  const principal = identity?.getPrincipal().toText() ?? null
  const savedEntries = useSavedCanisterEntries(principal)
  const [openCommand, setOpenCommand] = useState(false)
  const [endpointFilter, setEndpointFilter] = useState<"all" | "query" | "update">("all")

  const activeTab = searchParams.get("tab") || "overview"
  const activeSection = searchParams.get("section") || "controllers"
  const activeMethod = searchParams.get("method") || ""

  const currentEntry = savedEntries.find((e) => e.id === canisterId)
  const { data: indexMeta } = useSWR(
    canisterId ? (["canister-index-meta", canisterId] as const) : null,
    ([, id]) => fetchCanisterIndexMeta(id),
    { revalidateOnFocus: false, dedupingInterval: 120_000 },
  )
  const {
    data: publicState,
    isLoading: loadingCandid,
    mutate: refreshCandid,
  } = useCanisterPublicState(canisterId, activeTab === "query")
  const candidMethods = useMemo(
    () => parseCandidMethods(publicState?.candid),
    [publicState?.candid],
  )
  const queryEndpoints = useMemo(
    () => candidMethods.filter((m) => m.mode === "query"),
    [candidMethods],
  )
  const updateEndpoints = useMemo(
    () => candidMethods.filter((m) => m.mode === "update"),
    [candidMethods],
  )

  const handleSelectMethod = (method: string) => {
    setOpenCommand(false)
    router.replace(buildCanisterHref(canisterId, { tab: "query", method }))
  }
  const displayName = currentEntry?.name || indexMeta?.name || shortCanisterId(canisterId)
  const avatarUri = useMemo(
    () => projectAvatarUriFor(canisterId || displayName),
    [canisterId, displayName],
  )

  const entriesList = useMemo(() => {
    if (savedEntries.some((e) => e.id === canisterId)) {
      return savedEntries
    }
    return [{ id: canisterId, name: displayName }, ...savedEntries]
  }, [savedEntries, canisterId, displayName])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") ||
        (e.key.toLowerCase() === "f" &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.altKey &&
          document.activeElement?.tagName !== "INPUT" &&
          document.activeElement?.tagName !== "TEXTAREA")
      ) {
        e.preventDefault()
        setOpenCommand((prev) => !prev)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  const navItems = useMemo(() => {
    return [
      {
        id: "overview",
        label: t("overview"),
        icon: LayoutDashboardGlassIcon,
        href: buildCanisterHref(canisterId, { tab: "overview" }),
        isActive: activeTab === "overview",
      },
      {
        id: "logs",
        label: t("logs"),
        icon: TerminalGlassIcon,
        href: buildCanisterHref(canisterId, { tab: "logs" }),
        isActive: activeTab === "logs",
      },
      {
        id: "query",
        label: "Query",
        icon: CodeGlassIcon,
        href: buildCanisterHref(canisterId, { tab: "query" }),
        isActive: activeTab === "query",
      },
      {
        id: "snapshots",
        label: t("snapshots"),
        icon: LayersGlassIcon,
        href: buildCanisterHref(canisterId, { tab: "snapshots" }),
        isActive: activeTab === "snapshots",
      },
      {
        id: "assets",
        label: t("assets"),
        icon: FolderGlassIcon,
        href: buildCanisterHref(canisterId, { tab: "assets" }),
        isActive: activeTab === "assets",
      },
      {
        id: "audit",
        label: t("audit"),
        icon: ShieldCheckGlassIcon,
        href: buildCanisterHref(canisterId, { tab: "audit" }),
        isActive: activeTab === "audit",
      },
      {
        id: "settings",
        label: t("settings"),
        icon: SettingsGlassIcon,
        href: buildCanisterHref(canisterId, { tab: "settings", section: activeSection }),
        isActive: activeTab === "settings",
        subItems: [
          {
            id: "controllers",
            label: t("controllers"),
            icon: UsersCollaborationGlassIcon,
            href: buildCanisterHref(canisterId, { tab: "settings", section: "controllers" }),
            isActive: activeTab === "settings" && activeSection === "controllers",
          },
          {
            id: "resources",
            label: t("resources"),
            icon: CpuGlassIcon,
            href: buildCanisterHref(canisterId, { tab: "settings", section: "resources" }),
            isActive: activeTab === "settings" && activeSection === "resources",
          },
          {
            id: "visibility",
            label: t("visibility"),
            icon: EyeGlassIcon,
            href: buildCanisterHref(canisterId, { tab: "settings", section: "visibility" }),
            isActive: activeTab === "settings" && activeSection === "visibility",
          },
          {
            id: "lifecycle",
            label: t("lifecycle"),
            icon: PowerGlassIcon,
            href: buildCanisterHref(canisterId, { tab: "settings", section: "lifecycle" }),
            isActive: activeTab === "settings" && activeSection === "lifecycle",
          },
        ],
      },
    ]
  }, [canisterId, activeTab, activeSection, t])

  const handleSelectTab = (tab: string) => {
    setOpenCommand(false)
    router.replace(buildCanisterHref(canisterId, { tab }))
  }

  const handleSelectSection = (section: string) => {
    setOpenCommand(false)
    router.replace(buildCanisterHref(canisterId, { tab: "settings", section }))
  }

  const handleSwitchCanister = (targetId: string) => {
    setOpenCommand(false)
    router.replace(buildCanisterHref(targetId, { tab: activeTab, section: activeSection }))
  }

  const handleOpenUrl = (url: string) => {
    setOpenCommand(false)
    window.open(url, "_blank", "noopener,noreferrer")
  }

  return (
    <div
      className={cn(
        "flex flex-col",
        activeTab === "query" ? "h-full min-h-0 gap-2 px-1.5 py-1" : "gap-2 p-2"
      )}
    >
      <div className={cn("flex items-center gap-1.5", activeTab === "query" ? "px-0.5 pt-0" : "px-1 pt-0.5")}>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className="flex h-11 min-w-0 flex-1 items-center justify-between gap-2 rounded-lg border border-sidebar-border/70 bg-sidebar-accent/15 px-2.5 py-1.5 text-left transition-colors hover:bg-sidebar-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer group"
              />
            }
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <Avatar className="size-7 shrink-0 rounded-lg border border-border/60 bg-muted/40 overflow-hidden">
                <AvatarImage src={avatarUri} alt={displayName} className="size-full object-cover" />
                <AvatarFallback className="bg-transparent text-xs font-semibold uppercase text-foreground">
                  {displayName.slice(0, 1)}
                </AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-semibold leading-tight text-foreground tracking-tight" title={displayName}>
                  {displayName}
                </span>
                <span className="truncate font-mono text-[10px] leading-tight text-muted-foreground">
                  {shortCanisterId(canisterId)}
                </span>
              </div>
            </div>

            <Icon
              icon={ArrowUpDownGlassIcon}
              className="size-3.5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0 ml-1"
            />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="start" className="w-(--radix-dropdown-menu-trigger-width) min-w-56 p-1">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {t("canisters")}
              </DropdownMenuLabel>
              {entriesList.map((entry) => {
                const isCurrent = entry.id === canisterId
                const name = entry.name || shortCanisterId(entry.id)
                const itemAvatar = projectAvatarUriFor(entry.id || name)
                return (
                  <DropdownMenuItem
                    key={entry.id}
                    onClick={() => handleSwitchCanister(entry.id)}
                    className="flex items-center justify-between gap-2 px-2 py-1.5 cursor-pointer rounded-lg text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <Avatar className="size-5 shrink-0 border border-border/40 bg-muted/40 overflow-hidden">
                        <AvatarImage src={itemAvatar} alt={name} className="size-full object-cover" />
                        <AvatarFallback className="bg-transparent text-[10px] font-semibold uppercase text-foreground">
                          {name.slice(0, 1)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-xs font-medium text-foreground">
                          {name}
                        </span>
                        <span className="truncate font-mono text-[10px] text-muted-foreground">
                          {shortCanisterId(entry.id)}
                        </span>
                      </div>
                    </div>
                    {isCurrent && (
                      <Icon icon={CheckGlassIcon} className="size-3.5 text-primary shrink-0" />
                    )}
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={() => router.push("/canister")}
                className="flex items-center gap-2 px-2 py-1.5 cursor-pointer text-xs"
              >
                <Icon icon={FolderGlassIcon} className="size-3.5 text-muted-foreground shrink-0" />
                <span>{t("allCanisters")}</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push("/canister/create")}
                className="flex items-center gap-2 px-2 py-1.5 cursor-pointer text-xs"
              >
                <Icon icon={PlusGlassIcon} className="size-3.5 text-muted-foreground shrink-0" />
                <span>{t("createCanister")}</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className={cn(activeTab === "query" ? "hidden" : "px-1")}>
        <button
          type="button"
          onClick={() => setOpenCommand(true)}
          className="flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-sidebar-border/70 bg-sidebar-accent/20 px-2.5 text-xs text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Icon icon={SearchGlassIcon} className="size-3.5" />
            <span>{t("quickSearch")}</span>
          </div>
          <kbd className="pointer-events-none rounded border border-border/50 bg-muted/40 px-1.5 py-0.5 text-[10px] font-medium font-mono text-muted-foreground">
            ⌘K
          </kbd>
        </button>
      </div>

      <CommandDialog
          open={openCommand}
          onOpenChange={setOpenCommand}
          title={t("commandTitle")}
          description={t("commandDescription")}
        >
          <Command>
            <CommandInput placeholder={t("commandPlaceholder")} />
            <CommandList className="max-h-80 overflow-y-auto p-1">
              <CommandEmpty>{t("noResults")}</CommandEmpty>

              <CommandGroup heading={t("navigation")}>
                <CommandItem onSelect={() => handleSelectTab("overview")}>
                  <Icon icon={LayoutDashboardGlassIcon} className="size-4" />
                  <span>{t("overview")}</span>
                  <CommandShortcut>⌘1</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={() => handleSelectTab("logs")}>
                  <Icon icon={TerminalGlassIcon} className="size-4" />
                  <span>{t("logs")}</span>
                  <CommandShortcut>⌘2</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={() => handleSelectTab("snapshots")}>
                  <Icon icon={LayersGlassIcon} className="size-4" />
                  <span>{t("snapshots")}</span>
                  <CommandShortcut>⌘3</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={() => handleSelectTab("assets")}>
                  <Icon icon={FolderGlassIcon} className="size-4" />
                  <span>{t("assetsExplorer")}</span>
                  <CommandShortcut>⌘4</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={() => handleSelectTab("audit")}>
                  <Icon icon={ShieldCheckGlassIcon} className="size-4" />
                  <span>{t("auditLog")}</span>
                  <CommandShortcut>⌘5</CommandShortcut>
                </CommandItem>
              </CommandGroup>

              <CommandSeparator />

              <CommandGroup heading={t("settings")}>
                <CommandItem onSelect={() => handleSelectSection("controllers")}>
                  <Icon icon={UsersCollaborationGlassIcon} className="size-4" />
                  <span>{t("controllers")}</span>
                </CommandItem>
                <CommandItem onSelect={() => handleSelectSection("resources")}>
                  <Icon icon={CpuGlassIcon} className="size-4" />
                  <span>{t("resourcesLimits")}</span>
                </CommandItem>
                <CommandItem onSelect={() => handleSelectSection("visibility")}>
                  <Icon icon={EyeGlassIcon} className="size-4" />
                  <span>{t("visibilityLogs")}</span>
                </CommandItem>
                <CommandItem onSelect={() => handleSelectSection("lifecycle")}>
                  <Icon icon={PowerGlassIcon} className="size-4 text-destructive" />
                  <span>{t("lifecycleDanger")}</span>
                </CommandItem>
              </CommandGroup>

              <CommandSeparator />

              <CommandGroup heading={t("actions")}>
                <CommandItem onSelect={() => handleOpenUrl(`https://${canisterId}.icp0.io`)}>
                  <Icon icon={ExternalLinkGlassIcon} className="size-4" />
                  <span>{t("visitLiveDapp")}</span>
                </CommandItem>
                <CommandItem onSelect={() => handleOpenUrl(`https://${canisterId}.raw.icp0.io`)}>
                  <Icon icon={ExternalLinkGlassIcon} className="size-4" />
                  <span>{t("visitRawGateway")}</span>
                </CommandItem>
                <CommandItem
                  onSelect={() =>
                    handleOpenUrl(`https://dashboard.internetcomputer.org/canister/${canisterId}`)
                  }
                >
                  <Icon icon={ExternalLinkGlassIcon} className="size-4" />
                  <span>{t("viewOnDashboard")}</span>
                </CommandItem>
              </CommandGroup>

              {savedEntries.length > 1 ? (
                <>
                  <CommandSeparator />
                  <CommandGroup heading={t("switchCanister")}>
                    {savedEntries
                      .filter((entry) => entry.id !== canisterId)
                      .map((entry) => (
                        <CommandItem key={entry.id} onSelect={() => handleSwitchCanister(entry.id)}>
                          <span className="size-2 rounded-full bg-success shrink-0" />
                          <span className="truncate">{entry.name || shortCanisterId(entry.id)}</span>
                          <span className="ml-2 font-mono text-[10px] text-muted-foreground">
                            {shortCanisterId(entry.id)}
                          </span>
                        </CommandItem>
                      ))}
                  </CommandGroup>
                </>
              ) : null}

              {candidMethods.length > 0 ? (
                <>
                  <CommandSeparator />
                  <CommandGroup heading="Endpoints">
                    {candidMethods.map((m) => {
                      const verb = classifyMethodVerb(m.name, m.mode)
                      return (
                        <CommandItem
                          key={m.name}
                          value={m.name}
                          data-checked={activeMethod === m.name}
                          onSelect={() => handleSelectMethod(m.name)}
                        >
                          <span
                            className={cn(
                              "w-8 shrink-0 font-mono text-[10px] font-semibold uppercase",
                              verb.tone
                            )}
                          >
                            {verb.tag}
                          </span>
                          <span className="truncate font-mono text-xs">{m.name}</span>
                        </CommandItem>
                      )
                    })}
                  </CommandGroup>
                </>
              ) : null}
            </CommandList>
          </Command>
        </CommandDialog>

      {activeTab !== "query" ? (
        <SidebarGroup className="p-0">
          <SidebarGroupLabel className="h-6 px-2 text-[10px] font-medium text-muted-foreground">
            {t("navigation")}
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <MotionHighlight
              hover
              value={null}
              className="w-full"
              highlightClassName="rounded-lg bg-sidebar-accent/80"
            >
              <SidebarMenu className="gap-0.5">
                {navItems.map((item) => (
                  <SidebarMenuItem key={item.id}>
                    <MotionHighlightItem asChild value={item.id}>
                      <SidebarMenuButton
                        isActive={item.isActive}
                        render={<Link href={item.href} />}
                        className={cn(
                          "h-8 gap-2.5 rounded-lg px-2.5 text-xs font-medium transition-colors data-active:bg-accent data-active:text-foreground data-active:font-semibold",
                          item.isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <Icon
                          icon={item.icon}
                          className={cn(
                            "size-4 shrink-0 transition-colors",
                            item.isActive
                              ? "text-foreground"
                              : "text-muted-foreground group-hover/menu-button:text-foreground",
                          )}
                        />
                        <span className="truncate">{item.label}</span>
                      </SidebarMenuButton>
                    </MotionHighlightItem>

                    {item.subItems ? (
                      <SidebarMenuSub className="my-0.5 ml-3.5 border-l border-sidebar-border/60 pl-2">
                        {item.subItems.map((sub) => (
                          <SidebarMenuSubItem key={sub.id}>
                            <SidebarMenuSubButton
                              isActive={sub.isActive}
                              render={<Link href={sub.href} />}
                              className={cn(
                                "h-6 rounded-md px-2 text-[10px] font-normal transition-colors",
                                sub.isActive
                                  ? "bg-accent text-foreground font-medium"
                                  : "text-muted-foreground hover:text-foreground hover:bg-accent/40",
                              )}
                            >
                              <span className="truncate">{sub.label}</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    ) : null}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </MotionHighlight>
          </SidebarGroupContent>
        </SidebarGroup>
      ) : (
        <SidebarGroup className="flex min-h-0 flex-1 flex-col gap-1.5 p-0">
          <SidebarGroupContent className="flex min-h-0 flex-1 flex-col">
            {loadingCandid ? (
              <div className="flex items-center gap-2 px-2 py-4 text-xs text-muted-foreground">
                <Spinner className="size-3.5" />
                <span>Loading interface...</span>
              </div>
            ) : (
              <Command className="flex h-full min-h-0 flex-1 flex-col rounded-none bg-transparent p-0">
                <div className="space-y-1.5 px-0.5 pb-1">
                  <CommandInput
                    placeholder="Search endpoints... (⌘K)"
                    className="h-8 text-xs"
                  />

                  <div className="flex items-center gap-1.5 px-0.5">
                    <div className="grid flex-1 grid-cols-3 rounded-lg border border-sidebar-border/60 bg-background/50 p-0.5">
                      {(["all", "query", "update"] as const).map((filterVal) => (
                        <button
                          key={filterVal}
                          type="button"
                          onClick={() => setEndpointFilter(filterVal)}
                          className={cn(
                            "cursor-pointer rounded-md py-0.5 text-[10px] font-medium capitalize transition-colors",
                            endpointFilter === filterVal
                              ? "bg-accent text-foreground shadow-xs"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {filterVal}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => void refreshCandid()}
                      disabled={loadingCandid}
                      aria-label="Refresh Candid endpoints"
                      className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border border-sidebar-border/60 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
                    >
                      <Icon
                        icon={RefreshCwGlassIcon}
                        className={cn("size-3", loadingCandid && "animate-spin")}
                      />
                    </button>
                  </div>
                </div>

                <CommandList className="min-h-0 flex-1 max-h-none px-0 pt-0.5">
                  <CommandEmpty className="py-6 text-xs text-muted-foreground">
                    {candidMethods.length === 0 ? "No public interface" : "No matching endpoints."}
                  </CommandEmpty>

                  {endpointFilter !== "update" && queryEndpoints.length > 0 && (
                    <EndpointDomainSection
                      title={`Queries · ${queryEndpoints.length}`}
                      sectionKey="query"
                      endpoints={queryEndpoints}
                      activeMethod={activeMethod}
                      onSelect={handleSelectMethod}
                    />
                  )}

                  {endpointFilter !== "query" && updateEndpoints.length > 0 && (
                    <EndpointDomainSection
                      title={`Mutations · ${updateEndpoints.length}`}
                      sectionKey="update"
                      endpoints={updateEndpoints}
                      activeMethod={activeMethod}
                      onSelect={handleSelectMethod}
                    />
                  )}
                </CommandList>
              </Command>
            )}
          </SidebarGroupContent>
        </SidebarGroup>
      )}
    </div>
  )
}

function getEndpointDomain(name: string): string {
  const lower = name.toLowerCase()
  if (lower.startsWith("admin_") || lower.includes("coupon") || lower.includes("pricing")) return "Admin"
  if (lower.includes("bucket") || lower.includes("blob") || lower.includes("file") || lower.includes("folder") || lower.includes("upload")) return "Storage"
  if (lower.includes("community") || lower.includes("channel")) return "Channels"
  if (lower.includes("token") || lower.includes("ledger") || lower.includes("swap") || lower.includes("trade") || lower.includes("launch")) return "Tokens"
  if (lower.includes("wallet") || lower.includes("deposit") || lower.includes("withdraw") || lower.includes("transfer") || lower.includes("balance")) return "Wallet"
  if (lower.includes("user") || lower.includes("profile") || lower.includes("username") || lower.includes("bookmark") || lower.includes("perk")) return "Users"
  return "System"
}

function EndpointDomainSection({
  title,
  sectionKey,
  endpoints,
  activeMethod,
  onSelect,
}: {
  title: string
  sectionKey: "query" | "update"
  endpoints: Array<{ name: string; mode: "query" | "update" }>
  activeMethod: string
  onSelect: (methodName: string) => void
}) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})

  const grouped = useMemo(() => {
    const map = new Map<string, Array<{ name: string; mode: "query" | "update" }>>()
    for (const m of endpoints) {
      const domain = getEndpointDomain(m.name)
      const list = map.get(domain) ?? []
      list.push(m)
      map.set(domain, list)
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]))
  }, [endpoints])

  return (
    <CommandGroup
      heading={title}
      className="px-0 py-1 **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1 **:[[cmdk-group-heading]]:text-[10px]"
    >
      {grouped.map(([domain, items]) => {
        const groupId = `${sectionKey}:${domain}`
        const hasActive = items.some((m) => m.name === activeMethod)
        const isClosed = !hasActive && Boolean(collapsed[groupId])
        return (
          <div key={groupId} className="py-0.5">
            <button
              type="button"
              onClick={() =>
                setCollapsed((prev) => ({ ...prev, [groupId]: !prev[groupId] }))
              }
              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent/50 hover:text-foreground"
            >
              <span className="truncate">{domain}</span>
              <span className="flex items-center gap-1 text-[10px] tabular-nums">
                <span>{items.length}</span>
                <Icon
                  icon={ChevronDownGlassIcon}
                  className={cn("size-3 transition-transform", isClosed && "-rotate-90")}
                />
              </span>
            </button>
            {!isClosed && (
              <div className="ml-2.5 mt-0.5 space-y-0.5 border-l border-sidebar-border/60 pl-1.5">
                {items.map((m) => {
                  const verb = classifyMethodVerb(m.name, m.mode)
                  const isActive = activeMethod === m.name
                  return (
                    <CommandItem
                      key={m.name}
                      value={m.name}
                      data-checked={isActive}
                      onSelect={() => onSelect(m.name)}
                      className={cn(
                        "h-7 gap-1.5 rounded-md px-2 py-1 text-xs",
                        !isActive && "[&>svg:last-child]:hidden",
                        isActive && "bg-accent text-foreground font-semibold [&>svg:last-child]:size-3"
                      )}
                    >
                      <span
                        className={cn(
                          "w-6.5 shrink-0 font-mono text-[9px] font-semibold uppercase",
                          verb.tone
                        )}
                      >
                        {verb.tag}
                      </span>
                      <span className="truncate font-mono text-[11px]">
                        {m.name}
                      </span>
                    </CommandItem>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </CommandGroup>
  )
}
