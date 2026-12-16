"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import useSWR from "swr"
import {
  ChevronDownGlassIcon,
  CircleCheckGlassIcon,
  CodeGlassIcon,
  DeleteGlassIcon,
  PlayGlassIcon,
  RefreshCwGlassIcon,
  SearchGlassIcon,
  TerminalGlassIcon,
  TriangleAlertGlassIcon,
} from "@thesvg/ui-react"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Icon } from "@/components/ui/icon"
import { Input } from "@/components/ui/input"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { useSidebar } from "@/components/ui/sidebar"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/components/auth/auth-provider"
import { fetchPublicCanisterState } from "@/services/canister/publicState"
import {
  executeCanisterCall,
  extractResponseView,
  parseCandidMethods,
  type CandidCallMode,
  type ParsedCandidMethod,
} from "@/services/canister/canisterQuery"
import {
  buildDefaultFormValues,
  parseMethodParams,
  serializeArgsToCandid,
  type CandidParamSpec,
} from "@/lib/canister/candidSchema"
import {
  discoverRowActions,
  isDestructiveMethod,
  type RowActionSpec,
} from "@/lib/canister/adminResources"
import { shortCanisterId } from "@/lib/canister/savedCanisters"
import { cn } from "@/lib/ui/utils"
import { CandidDynamicForm } from "./candid-dynamic-form"
import { CandidResponseTable } from "./candid-response-table"

type TerminalEntry = {
  id: string
  mode: CandidCallMode
  methodName: string
  argsText: string
  ok: boolean
  output: string
  structured?: unknown
  durationMs: number
  timestamp: string
}

type MethodFilter = "all" | "query" | "update"
type WorkspaceView = "form" | "raw" | "signature" | "history"

type MethodVerb = {
  tag: "QRY" | "POST" | "PUT" | "DEL"
  label: string
  tone: string
}

type AlertSummary = {
  variant: "success" | "destructive" | "warning" | "info"
  title: string
  description: string
}

function classifyMethodVerb(name: string, mode: CandidCallMode): MethodVerb {
  if (mode === "query") {
    return { tag: "QRY", label: "Query", tone: "text-success" }
  }
  if (isDestructiveMethod(name)) {
    return { tag: "DEL", label: "Delete", tone: "text-destructive" }
  }
  const lower = name.toLowerCase()
  if (
    lower.startsWith("update") ||
    lower.startsWith("set") ||
    lower.startsWith("edit") ||
    lower.startsWith("rename") ||
    lower.startsWith("reset") ||
    lower.startsWith("renew") ||
    lower.startsWith("change") ||
    lower.startsWith("move") ||
    lower.startsWith("bulkmove")
  ) {
    return { tag: "PUT", label: "Update", tone: "text-info" }
  }
  return { tag: "POST", label: "Action", tone: "text-warning" }
}

function formatReadableValue(value: unknown): string {
  if (value === null || value === undefined) return ""
  if (typeof value === "string") return value
  if (typeof value === "bigint" || typeof value === "number" || typeof value === "boolean") {
    return String(value)
  }
  if (typeof value === "object" && "__variant" in (value as Record<string, unknown>)) {
    const v = value as { __variant: string; value?: unknown }
    const inner = formatReadableValue(v.value)
    return inner ? `${v.__variant}: ${inner}` : v.__variant
  }
  return JSON.stringify(value, (_k, item) =>
    typeof item === "bigint" ? item.toString() : item
  )
}

function buildAlertSummary(entry: TerminalEntry): AlertSummary {
  if (!entry.ok) {
    return {
      variant: "destructive",
      title: `${entry.methodName} failed`,
      description: entry.output,
    }
  }

  const structured = entry.structured
  if (
    structured &&
    typeof structured === "object" &&
    "__variant" in (structured as Record<string, unknown>)
  ) {
    const v = structured as { __variant: string; value?: unknown }
    const tagLower = v.__variant.toLowerCase()
    const detail = formatReadableValue(v.value)
    if (tagLower === "err") {
      return {
        variant: "destructive",
        title: `${entry.methodName} rejected`,
        description: detail || v.__variant,
      }
    }
    if (tagLower === "ok") {
      const view = extractResponseView(structured)
      if (view?.mode === "table") {
        return {
          variant: "success",
          title: `${entry.methodName} completed`,
          description: `Loaded ${view.rows.length} ${view.rows.length === 1 ? "record" : "records"}.`,
        }
      }
      if (view?.mode === "detail") {
        return {
          variant: "success",
          title: `${entry.methodName} completed`,
          description: `Loaded record details.`,
        }
      }
      return {
        variant: "success",
        title: `${entry.methodName} succeeded`,
        description: detail || "Operation completed successfully.",
      }
    }
  }

  const view = extractResponseView(structured)
  if (view?.mode === "table") {
    return {
      variant: "success",
      title: `${entry.methodName} completed`,
      description: `Loaded ${view.rows.length} ${view.rows.length === 1 ? "record" : "records"}.`,
    }
  }
  if (view?.mode === "detail") {
    return {
      variant: "success",
      title: `${entry.methodName} completed`,
      description: "Loaded record details.",
    }
  }

  if (typeof structured === "boolean") {
    return {
      variant: structured ? "success" : "warning",
      title: `${entry.methodName} returned ${structured ? "true" : "false"}`,
      description: structured
        ? "Operation confirmed by canister."
        : "Canister returned false.",
    }
  }

  if (structured === null || entry.output.trim() === "()") {
    return {
      variant: "success",
      title: `${entry.methodName} completed`,
      description: "Call acknowledged with empty response ().",
    }
  }

  return {
    variant: "success",
    title: `${entry.methodName} completed`,
    description: formatReadableValue(structured) || entry.output,
  }
}

export function CanisterQueryTerminal({ canisterId }: { canisterId: string }) {
  const { identity } = useAuth()
  const { setOpen } = useSidebar()
  const collapsedOnce = useRef(false)

  const [methodName, setMethodName] = useState("")
  const [argsText, setArgsText] = useState("()")
  const [mode, setMode] = useState<CandidCallMode>("query")
  const [methodSearch, setMethodSearch] = useState("")
  const [methodFilter, setMethodFilter] = useState<MethodFilter>("all")
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>("form")
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const [showRawPayload, setShowRawPayload] = useState(false)
  const [running, setRunning] = useState(false)
  const [history, setHistory] = useState<TerminalEntry[]>([])
  const [activeResponseId, setActiveResponseId] = useState<string | null>(null)
  const [sendConfirmOpen, setSendConfirmOpen] = useState(false)
  const [sendConfirmInput, setSendConfirmInput] = useState("")

  const callerPrincipal = useMemo(
    () => identity?.getPrincipal().toText(),
    [identity]
  )

  useEffect(() => {
    if (collapsedOnce.current) return
    collapsedOnce.current = true
    setOpen(false)
  }, [setOpen])

  const {
    data: publicState,
    isLoading: loadingCandid,
    mutate: refreshCandid,
  } = useSWR(
    canisterId ? (["canister-public-candid", canisterId] as const) : null,
    ([, id]) => fetchPublicCanisterState(id, identity),
    { revalidateOnFocus: false, dedupingInterval: 120_000 }
  )

  const methods = useMemo(
    () => parseCandidMethods(publicState?.candid),
    [publicState?.candid]
  )

  const filteredMethods = useMemo(() => {
    const q = methodSearch.trim().toLowerCase()
    return methods.filter((m) => {
      if (methodFilter !== "all" && m.mode !== methodFilter) return false
      if (!q) return true
      return (
        m.name.toLowerCase().includes(q) ||
        m.signature.toLowerCase().includes(q)
      )
    })
  }, [methods, methodSearch, methodFilter])

  const quickQueryMethods = useMemo(
    () =>
      methods
        .filter((m) => m.mode === "query" && m.args === "()")
        .slice(0, 8),
    [methods]
  )

  const selectedMethod = useMemo(
    () => methods.find((m) => m.name === methodName.trim()) ?? null,
    [methods, methodName]
  )

  const paramSpecsByMethod = useMemo(() => {
    const map = new Map<string, CandidParamSpec[]>()
    for (const m of methods) {
      map.set(m.name, parseMethodParams(publicState?.candid, m.args))
    }
    return map
  }, [methods, publicState?.candid])

  const selectedParams = useMemo(
    () => (selectedMethod ? (paramSpecsByMethod.get(selectedMethod.name) ?? []) : []),
    [selectedMethod, paramSpecsByMethod]
  )

  const activeResponse = useMemo(() => {
    if (history.length === 0) return null
    if (activeResponseId) {
      return history.find((item) => item.id === activeResponseId) ?? history[0]
    }
    return history[0]
  }, [history, activeResponseId])

  const activeAlert = useMemo(
    () => (activeResponse ? buildAlertSummary(activeResponse) : null),
    [activeResponse]
  )

  const activeResponseView = useMemo(() => {
    if (!activeResponse?.ok) return null
    return extractResponseView(activeResponse.structured)
  }, [activeResponse])

  const activeRowActions = useMemo(() => {
    if (!activeResponse || !activeResponseView) return []
    const sampleRow =
      activeResponseView.mode === "table"
        ? activeResponseView.rows[0]
        : activeResponseView.record
    return discoverRowActions(
      activeResponse.methodName,
      methods,
      paramSpecsByMethod,
      sampleRow
    )
  }, [activeResponse, activeResponseView, methods, paramSpecsByMethod])

  const runCall = async ({
    targetMethod,
    targetMode,
    targetArgs,
  }: {
    targetMethod: string
    targetMode: CandidCallMode
    targetArgs: string
  }) => {
    const cleanMethod = targetMethod.trim()
    if (!cleanMethod || running) return
    setRunning(true)
    try {
      const res = await executeCanisterCall({
        identity,
        canisterId,
        methodName: cleanMethod,
        argsText: targetArgs,
        mode: targetMode,
        didText: publicState?.candid,
      })
      const entry: TerminalEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        mode: targetMode,
        methodName: cleanMethod,
        argsText: targetArgs.trim() || "()",
        ok: res.ok,
        output: res.ok ? res.output : res.error,
        structured: res.ok ? res.structured : undefined,
        durationMs: res.durationMs,
        timestamp: new Date().toLocaleTimeString(),
      }
      setHistory((prev) => [entry, ...prev].slice(0, 40))
      setActiveResponseId(entry.id)
      setShowRawPayload(false)
    } finally {
      setRunning(false)
    }
  }

  const handleSelectMethod = (method: ParsedCandidMethod, autoRunZeroParam = false) => {
    setMethodName(method.name)
    setMode(method.mode)
    const specs = paramSpecsByMethod.get(method.name) ?? []
    const defaults = buildDefaultFormValues(specs)
    const serialized = serializeArgsToCandid(specs, defaults)
    setFormValues(defaults)
    setArgsText(serialized)
    setWorkspaceView("form")
    setShowRawPayload(false)
    if (autoRunZeroParam && method.mode === "query" && specs.length === 0) {
      void runCall({
        targetMethod: method.name,
        targetMode: method.mode,
        targetArgs: serialized,
      })
    }
  }

  const handleResetForm = () => {
    const defaults = buildDefaultFormValues(selectedParams)
    setFormValues(defaults)
    setArgsText(serializeArgsToCandid(selectedParams, defaults))
  }

  const handleFormValuesChange = (nextValues: Record<string, unknown>) => {
    setFormValues(nextValues)
    setArgsText(serializeArgsToCandid(selectedParams, nextValues))
  }

  const handleReplay = (entry: TerminalEntry) => {
    setMethodName(entry.methodName)
    setMode(entry.mode)
    setArgsText(entry.argsText)
    setActiveResponseId(entry.id)
    setWorkspaceView("raw")
    setShowRawPayload(false)
  }

  const handleSubmit = async () => {
    const cleanMethod = methodName.trim()
    if (!cleanMethod || running) return
    if (mode === "update" && isDestructiveMethod(cleanMethod)) {
      setSendConfirmInput("")
      setSendConfirmOpen(true)
      return
    }
    await runCall({
      targetMethod: cleanMethod,
      targetMode: mode,
      targetArgs: argsText,
    })
  }

  const handlePrefillRowAction = (
    action: RowActionSpec,
    values: Record<string, unknown>,
    nextArgsText: string
  ) => {
    setMethodName(action.method)
    setMode(action.kind === "query" ? "query" : "update")
    setFormValues(values)
    setArgsText(nextArgsText)
    setWorkspaceView("form")
    setShowRawPayload(false)
  }

  const handleExecuteRowAction = async (
    action: RowActionSpec,
    _values: Record<string, unknown>,
    nextArgsText: string
  ) => {
    const targetMode: CandidCallMode = action.kind === "query" ? "query" : "update"
    setMethodName(action.method)
    setMode(targetMode)
    setArgsText(nextArgsText)
    await runCall({
      targetMethod: action.method,
      targetMode,
      targetArgs: nextArgsText,
    })
  }

  const activeVerb = classifyMethodVerb(methodName, mode)
  const submitLabel =
    activeVerb.tag === "DEL"
      ? "Delete"
      : mode === "query"
        ? "Run Query"
        : "Submit"

  return (
    <div className="h-[calc(100dvh-8.5rem)] min-h-[560px] max-h-[calc(100dvh-8.5rem)] overflow-hidden rounded-xl border border-border bg-card">
      <ResizablePanelGroup orientation="horizontal" className="h-full min-h-0">
        <ResizablePanel
          defaultSize="24%"
          minSize="17%"
          maxSize="40%"
          className="h-full min-h-0 overflow-hidden"
        >
          <aside className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-border/70 px-3 py-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-foreground">Actions</span>
                {!loadingCandid && methods.length > 0 && (
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {methods.length}
                  </span>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => void refreshCandid()}
                disabled={loadingCandid}
                aria-label="Refresh Candid interface"
              >
                <Icon
                  icon={RefreshCwGlassIcon}
                  className={cn("size-3.5", loadingCandid && "animate-spin")}
                />
              </Button>
            </div>

            <div className="space-y-2 border-b border-border/60 p-2.5">
              <div className="relative">
                <Icon
                  icon={SearchGlassIcon}
                  className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  value={methodSearch}
                  onChange={(e) => setMethodSearch(e.target.value)}
                  placeholder="Search actions..."
                  className="h-8 pl-8 text-xs"
                />
              </div>

              <Tabs
                value={methodFilter}
                onValueChange={(v) => setMethodFilter(v as MethodFilter)}
                className="w-full"
              >
                <TabsList className="grid h-7 w-full grid-cols-3 bg-muted/60 p-0.5">
                  <TabsTrigger value="all" className="h-6 text-[11px]">
                    All
                  </TabsTrigger>
                  <TabsTrigger value="query" className="h-6 text-[11px]">
                    Query
                  </TabsTrigger>
                  <TabsTrigger value="update" className="h-6 text-[11px]">
                    Update
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-1.5">
              {loadingCandid ? (
                <div className="flex items-center justify-center gap-2 py-8 text-xs text-muted-foreground">
                  <Spinner className="size-3.5" />
                  <span>Loading interface...</span>
                </div>
              ) : filteredMethods.length === 0 ? (
                <p className="px-2 py-6 text-center text-xs text-muted-foreground">
                  {methods.length === 0 ? "No public Candid interface" : "No matching actions"}
                </p>
              ) : (
                <div className="space-y-0.5">
                  {filteredMethods.map((m) => {
                    const verb = classifyMethodVerb(m.name, m.mode)
                    const active = m.name === methodName.trim()
                    return (
                      <button
                        key={m.name}
                        type="button"
                        onClick={() => handleSelectMethod(m)}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors",
                          active
                            ? "bg-accent text-accent-foreground"
                            : "text-foreground/85 hover:bg-muted/60 hover:text-foreground"
                        )}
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
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </aside>
        </ResizablePanel>

        <ResizableHandle withHandle />

        <ResizablePanel
          defaultSize="76%"
          minSize="50%"
          className="h-full min-h-0 overflow-hidden"
        >
          <div className="flex h-full min-h-0 min-w-0 flex-col">
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                {selectedMethod || methodName.trim() ? (
                  <>
                    <h2 className="truncate font-mono text-sm font-semibold text-foreground">
                      {methodName.trim()}
                    </h2>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <button
                            type="button"
                            className={cn(
                              "inline-flex cursor-pointer items-center gap-1 rounded-full border border-border/70 bg-background px-2 py-0.5 font-mono text-[10px] font-semibold uppercase transition-colors hover:bg-muted/60",
                              activeVerb.tone
                            )}
                          />
                        }
                      >
                        <span>{activeVerb.label}</span>
                        <Icon
                          icon={ChevronDownGlassIcon}
                          className="size-2.5 text-muted-foreground"
                        />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-48">
                        <DropdownMenuItem
                          onClick={() => setMode("query")}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="font-mono text-xs font-semibold text-success">
                            Query
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            Read-only · 0 cycles
                          </span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setMode("update")}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="font-mono text-xs font-semibold text-warning">
                            Update
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            State mutation
                          </span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                ) : (
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-foreground">
                      Canister Admin Console
                    </h2>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {shortCanisterId(canisterId)}
                    </Badge>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                {selectedParams.length === 0 && (selectedMethod || methodName.trim()) && (
                  <Button
                    type="button"
                    size="sm"
                    variant={activeVerb.tag === "DEL" ? "destructive" : "default"}
                    disabled={running}
                    onClick={() => void handleSubmit()}
                    className="gap-1.5"
                  >
                    {running ? (
                      <Spinner className="size-3.5" />
                    ) : (
                      <Icon icon={PlayGlassIcon} className="size-3.5" />
                    )}
                    <span>{running ? "Running..." : submitLabel}</span>
                  </Button>
                )}

                <div className="flex items-center rounded-md border border-border/60 bg-background p-0.5">
                  {(
                    [
                      { id: "form", label: "Form" },
                      { id: "raw", label: "Raw" },
                      { id: "signature", label: "Schema" },
                      {
                        id: "history",
                        label: history.length > 0 ? `History (${history.length})` : "History",
                      },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setWorkspaceView(tab.id)}
                      className={cn(
                        "cursor-pointer rounded px-2.5 py-1 text-[11px] font-medium transition-colors",
                        workspaceView === tab.id
                          ? "bg-muted text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
              <div className="mx-auto max-w-5xl space-y-5">
                {!selectedMethod && !methodName.trim() && workspaceView === "form" ? (
                  <div className="space-y-4 rounded-xl border border-border/70 bg-background/40 p-5">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Icon
                          icon={TerminalGlassIcon}
                          className="size-4 text-muted-foreground"
                        />
                        <h3 className="text-sm font-semibold text-foreground">
                          Select an action from the sidebar
                        </h3>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Forms, tables, row actions, and delete confirmations are generated directly from the canister&apos;s live Candid interface.
                      </p>
                    </div>

                    {quickQueryMethods.length > 0 && (
                      <div className="space-y-2 border-t border-border/60 pt-4">
                        <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                          Quick Queries
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {quickQueryMethods.map((qm) => (
                            <Button
                              key={qm.name}
                              type="button"
                              variant="outline"
                              size="xs"
                              onClick={() => handleSelectMethod(qm, true)}
                              className="font-mono text-xs"
                            >
                              {qm.name}
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : workspaceView === "signature" ? (
                  <div className="rounded-xl border border-border/70 bg-background/40 p-4">
                    <pre className="whitespace-pre-wrap break-words font-mono text-xs text-muted-foreground">
                      {selectedMethod
                        ? `${selectedMethod.name} : ${selectedMethod.signature}`
                        : "Select an action from the sidebar to view its Candid signature."}
                    </pre>
                  </div>
                ) : workspaceView === "history" ? (
                  <div className="space-y-2 rounded-xl border border-border/70 bg-background/40 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground">
                        Recent Calls
                      </span>
                      {history.length > 0 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={() => {
                            setHistory([])
                            setActiveResponseId(null)
                          }}
                          className="gap-1 text-[11px] text-muted-foreground"
                        >
                          <Icon icon={DeleteGlassIcon} className="size-3" />
                          <span>Clear</span>
                        </Button>
                      )}
                    </div>
                    {history.length === 0 ? (
                      <p className="py-6 text-center text-xs text-muted-foreground">
                        No requests executed yet.
                      </p>
                    ) : (
                      <div className="space-y-1">
                        {history.map((item) => {
                          const verb = classifyMethodVerb(item.methodName, item.mode)
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleReplay(item)}
                              className={cn(
                                "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left font-mono text-xs transition-colors hover:bg-muted/50",
                                activeResponse?.id === item.id && "bg-muted"
                              )}
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <span
                                  className={cn(
                                    "w-8 shrink-0 text-[10px] font-semibold uppercase",
                                    verb.tone
                                  )}
                                >
                                  {verb.tag}
                                </span>
                                <span className="truncate text-foreground">
                                  {item.methodName}
                                </span>
                                <span className="truncate text-muted-foreground">
                                  {item.argsText}
                                </span>
                              </div>
                              <span className="shrink-0 text-[10px] text-muted-foreground">
                                {item.durationMs} ms · {item.timestamp}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  (selectedParams.length > 0 || workspaceView === "raw") && (
                    <div className="space-y-4 rounded-xl border border-border/70 bg-background/40 p-4">
                      {workspaceView === "raw" ? (
                        <div className="space-y-3">
                          {!selectedMethod && (
                            <Input
                              value={methodName}
                              onChange={(e) => setMethodName(e.target.value)}
                              placeholder="Custom method name"
                              className="h-8 font-mono text-xs"
                            />
                          )}
                          <Textarea
                            value={argsText}
                            onChange={(e) => setArgsText(e.target.value)}
                            onKeyDown={(e) => {
                              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                                e.preventDefault()
                                void handleSubmit()
                              }
                            }}
                            placeholder="()"
                            className="min-h-[110px] font-mono text-xs"
                          />
                        </div>
                      ) : (
                        <CandidDynamicForm
                          params={selectedParams}
                          values={formValues}
                          onChange={handleFormValuesChange}
                          callerPrincipal={callerPrincipal}
                          disabled={running}
                          onSubmitShortcut={() => void handleSubmit()}
                        />
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={running}
                          onClick={handleResetForm}
                          className="text-xs text-muted-foreground"
                        >
                          Reset
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={activeVerb.tag === "DEL" ? "destructive" : "default"}
                          disabled={running || !methodName.trim()}
                          onClick={() => void handleSubmit()}
                          className="min-w-[110px]"
                        >
                          {running && <Spinner data-icon="inline-start" />}
                          {running ? "Submitting..." : submitLabel}
                        </Button>
                      </div>
                    </div>
                  )
                )}

                {running && (
                  <Alert variant="info">
                    <Spinner className="size-4" />
                    <AlertTitle>Executing {methodName.trim() || "call"}</AlertTitle>
                    <AlertDescription>
                      Waiting for canister response over the Internet Computer...
                    </AlertDescription>
                  </Alert>
                )}

                {!running && activeResponse && activeAlert && (
                  <Alert
                    variant={activeAlert.variant}
                    className="has-data-[slot=alert-action]:pr-28"
                  >
                    <Icon
                      icon={
                        activeAlert.variant === "destructive" ||
                        activeAlert.variant === "warning"
                          ? TriangleAlertGlassIcon
                          : CircleCheckGlassIcon
                      }
                    />
                    <AlertTitle>{activeAlert.title}</AlertTitle>
                    <AlertDescription className="break-words">
                      {activeAlert.description}
                    </AlertDescription>
                    <AlertAction className="flex items-center gap-1">
                      <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
                        {activeResponse.durationMs} ms
                      </span>
                      <CopyButton
                        value={activeResponse.output}
                        size="icon-xs"
                        variant="ghost"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label="Toggle raw Candid payload"
                        onClick={() => setShowRawPayload((prev) => !prev)}
                      >
                        <Icon icon={CodeGlassIcon} className="size-3.5" />
                      </Button>
                    </AlertAction>
                  </Alert>
                )}

                {!running && activeResponse && showRawPayload && (
                  <pre className="max-h-64 overflow-auto rounded-xl border border-border/70 bg-background/60 p-3.5 font-mono text-xs leading-relaxed text-foreground">
                    {activeResponse.output}
                  </pre>
                )}

                {!running && activeResponse && activeResponseView && (
                  <CandidResponseTable
                    view={activeResponseView}
                    sourceMethodName={activeResponse.methodName}
                    rowActions={activeRowActions}
                    paramSpecsByMethod={paramSpecsByMethod}
                    onExecuteRowAction={handleExecuteRowAction}
                    onPrefillInForm={handlePrefillRowAction}
                  />
                )}
              </div>
            </div>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>

      <AlertDialog
        open={sendConfirmOpen}
        onOpenChange={(open) => {
          if (!open && !running) {
            setSendConfirmOpen(false)
            setSendConfirmInput("")
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-base">
              <Icon
                icon={TriangleAlertGlassIcon}
                className="size-4 shrink-0 text-destructive"
              />
              <span>
                Confirm Destructive Action —{" "}
                <span className="font-mono">{methodName.trim()}</span>
              </span>
            </AlertDialogTitle>
            <AlertDialogDescription>
              This update call permanently deletes, disables, or modifies live canister state.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-3">
            <pre className="max-h-36 overflow-auto rounded-lg border border-border/70 bg-muted/30 p-2.5 font-mono text-xs text-foreground">
              {argsText.trim() || "()"}
            </pre>
            <Field className="gap-1.5 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
              <FieldLabel className="text-xs font-medium text-foreground">
                Type <span className="font-mono font-semibold text-destructive">delete</span> to confirm
              </FieldLabel>
              <Input
                value={sendConfirmInput}
                onChange={(e) => setSendConfirmInput(e.target.value)}
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    sendConfirmInput.trim().toLowerCase() === "delete"
                  ) {
                    e.preventDefault()
                    setSendConfirmOpen(false)
                    setSendConfirmInput("")
                    void runCall({
                      targetMethod: methodName.trim(),
                      targetMode: mode,
                      targetArgs: argsText,
                    })
                  }
                }}
                placeholder="delete"
                disabled={running}
                className="h-8 font-mono text-xs"
              />
            </Field>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={running}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={running || sendConfirmInput.trim().toLowerCase() !== "delete"}
              onClick={() => {
                setSendConfirmOpen(false)
                setSendConfirmInput("")
                void runCall({
                  targetMethod: methodName.trim(),
                  targetMode: mode,
                  targetArgs: argsText,
                })
              }}
            >
              Confirm Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
