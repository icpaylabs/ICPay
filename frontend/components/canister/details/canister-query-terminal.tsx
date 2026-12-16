"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import useSWR from "swr"
import {
  ChevronDownGlassIcon,
  DeleteGlassIcon,
  RefreshCwGlassIcon,
  SearchGlassIcon,
  TerminalGlassIcon,
  TriangleAlertGlassIcon,
} from "@thesvg/ui-react"
import { Icon } from "@/components/ui/icon"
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
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import { CandidDynamicForm } from "./candid-dynamic-form"
import { CandidResponseTable } from "./candid-response-table"
import { shortCanisterId } from "@/lib/canister/savedCanisters"
import { cn } from "@/lib/ui/utils"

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
type RequestTab = "body" | "signature" | "history"
type BodyMode = "form" | "raw"
type ResponseFormat = "table" | "pretty" | "raw"

type MethodVerb = {
  tag: "QRY" | "POST" | "PUT" | "DEL"
  tone: string
}

function classifyMethodVerb(name: string, mode: CandidCallMode): MethodVerb {
  if (mode === "query") {
    return { tag: "QRY", tone: "text-success" }
  }
  const lower = name.toLowerCase()
  if (
    lower.startsWith("delete") ||
    lower.startsWith("remove") ||
    lower.startsWith("disable") ||
    lower.startsWith("revoke") ||
    lower.startsWith("cancel") ||
    lower.startsWith("purge") ||
    lower.startsWith("bulkdelete") ||
    lower.startsWith("unregister")
  ) {
    return { tag: "DEL", tone: "text-destructive" }
  }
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
    return { tag: "PUT", tone: "text-info" }
  }
  return { tag: "POST", tone: "text-warning" }
}

function formatBytes(text: string): string {
  const bytes = new TextEncoder().encode(text).length
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
}

function compactCandid(text: string): string {
  return text.replace(/\s+/g, " ").trim()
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
  const [requestTab, setRequestTab] = useState<RequestTab>("body")
  const [bodyMode, setBodyMode] = useState<BodyMode>("form")
  const [formValues, setFormValues] = useState<Record<string, unknown>>({})
  const [responseFormat, setResponseFormat] = useState<ResponseFormat>("pretty")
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

  const hasFormSchema = selectedMethod !== null

  const activeResponse = useMemo(() => {
    if (history.length === 0) return null
    if (activeResponseId) {
      return history.find((item) => item.id === activeResponseId) ?? history[0]
    }
    return history[0]
  }, [history, activeResponseId])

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

  const renderedOutput = useMemo(() => {
    if (!activeResponse) return ""
    return responseFormat === "raw"
      ? compactCandid(activeResponse.output)
      : activeResponse.output
  }, [activeResponse, responseFormat])

  const outputLines = useMemo(
    () => (renderedOutput ? renderedOutput.split("\n") : []),
    [renderedOutput]
  )

  const handleSelectMethod = (method: ParsedCandidMethod) => {
    setMethodName(method.name)
    setMode(method.mode)
    const specs = paramSpecsByMethod.get(method.name) ?? []
    const defaults = buildDefaultFormValues(specs)
    setFormValues(defaults)
    setArgsText(serializeArgsToCandid(specs, defaults))
    setBodyMode("form")
    setRequestTab("body")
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
    setBodyMode("raw")
    if (entry.ok && extractResponseView(entry.structured)) {
      setResponseFormat("table")
    } else if (responseFormat === "table") {
      setResponseFormat("pretty")
    }
  }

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
      if (res.ok && extractResponseView(res.structured)) {
        setResponseFormat("table")
      } else {
        setResponseFormat("pretty")
      }
    } finally {
      setRunning(false)
    }
  }

  const handleRun = async () => {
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
    setBodyMode("form")
    setRequestTab("body")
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

  return (
    <div className="h-[calc(100dvh-8.5rem)] min-h-[560px] max-h-[calc(100dvh-8.5rem)] overflow-hidden rounded-xl border border-border bg-card">
      <ResizablePanelGroup orientation="horizontal" className="h-full min-h-0">
        <ResizablePanel
          defaultSize="24%"
          minSize="16%"
          maxSize="42%"
          className="h-full min-h-0 overflow-hidden"
        >
          <aside className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-border/70 px-3 py-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-foreground">Endpoints</span>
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
                aria-label="Refresh Candid methods"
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
                  placeholder="Search endpoints…"
                  className="h-8 pl-8 text-xs"
                />
              </div>

              <Tabs
                value={methodFilter}
                onValueChange={(v) => {
                  if (v === "all" || v === "query" || v === "update") {
                    setMethodFilter(v)
                  }
                }}
              >
                <TabsList className="grid h-7 w-full grid-cols-3">
                  <TabsTrigger value="all" className="text-[11px]">
                    All
                  </TabsTrigger>
                  <TabsTrigger value="query" className="text-[11px]">
                    Query
                  </TabsTrigger>
                  <TabsTrigger value="update" className="text-[11px]">
                    Update
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-1.5">
              {loadingCandid ? (
                <div className="flex items-center justify-center py-10">
                  <Spinner className="size-4 text-muted-foreground" />
                </div>
              ) : filteredMethods.length === 0 ? (
                <p className="px-3 py-8 text-center text-xs text-muted-foreground">
                  {methods.length === 0
                    ? "No public Candid metadata. Type any method name on the right."
                    : "No matching methods."}
                </p>
              ) : (
                <div className="space-y-0.5">
                  {filteredMethods.map((m) => {
                    const active = m.name === methodName.trim()
                    const verb = classifyMethodVerb(m.name, m.mode)
                    return (
                      <button
                        key={m.name}
                        type="button"
                        onClick={() => handleSelectMethod(m)}
                        title={`${m.name} : ${m.signature}`}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors",
                          active
                            ? "bg-muted text-foreground font-medium"
                            : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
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
            <div className="flex shrink-0 items-center gap-2 border-b border-border/70 px-3 py-2.5">
              <div className="flex min-w-0 flex-1 items-center overflow-hidden rounded-lg border border-input bg-background">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className={cn(
                      "flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border-r border-border px-3 font-mono text-xs font-semibold uppercase outline-none transition-colors hover:bg-muted/50",
                      activeVerb.tone
                    )}
                  >
                    <span>{mode === "query" ? "QRY" : activeVerb.tag}</span>
                    <Icon icon={ChevronDownGlassIcon} className="size-3.5 text-muted-foreground" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-48">
                    <DropdownMenuItem
                      onClick={() => setMode("query")}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="font-mono text-xs font-semibold text-success">QRY</span>
                      <span className="text-[11px] text-muted-foreground">Read-only · 0 cycles</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setMode("update")}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="font-mono text-xs font-semibold text-warning">UPD</span>
                      <span className="text-[11px] text-muted-foreground">State update</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <span className="hidden shrink-0 border-r border-border/60 bg-muted/30 px-2.5 py-2 font-mono text-[11px] text-muted-foreground sm:inline">
                  {shortCanisterId(canisterId)}
                </span>

                <input
                  value={methodName}
                  onChange={(e) => setMethodName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault()
                      void handleRun()
                    }
                  }}
                  placeholder="methodName"
                  className="h-9 w-full min-w-0 bg-transparent px-3 font-mono text-xs text-foreground outline-none placeholder:text-muted-foreground"
                />
              </div>

              <Button
                type="button"
                size="sm"
                className="h-9 shrink-0 rounded-lg px-5 font-semibold"
                disabled={running || !methodName.trim()}
                onClick={() => void handleRun()}
              >
                {running && <Spinner data-icon="inline-start" />}
                {running ? "Sending…" : "Send"}
              </Button>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden">
              <ResizablePanelGroup orientation="vertical" className="h-full min-h-0">
                <ResizablePanel
                  defaultSize="46%"
                  minSize="22%"
                  className="min-h-0 overflow-hidden"
                >
                  <div className="flex h-full flex-col">
                    <div className="flex shrink-0 items-center justify-between border-b border-border/60 px-3">
                      <div className="flex items-center gap-5">
                        {(
                          [
                            { id: "body", label: "Body" },
                            { id: "signature", label: "Signature" },
                            {
                              id: "history",
                              label: history.length > 0 ? `History (${history.length})` : "History",
                            },
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setRequestTab(tab.id)}
                            className={cn(
                              "relative cursor-pointer py-2 text-xs font-medium transition-colors",
                              requestTab === tab.id
                                ? "text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary"
                                : "text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      {requestTab === "body" && hasFormSchema && (
                        <div className="flex items-center rounded-md border border-border/60 bg-background p-0.5">
                          {(["form", "raw"] as const).map((bm) => (
                            <button
                              key={bm}
                              type="button"
                              onClick={() => setBodyMode(bm)}
                              className={cn(
                                "cursor-pointer rounded px-2 py-0.5 text-[11px] font-medium capitalize transition-colors",
                                bodyMode === bm
                                  ? "bg-muted text-foreground"
                                  : "text-muted-foreground hover:text-foreground"
                              )}
                            >
                              {bm}
                            </button>
                          ))}
                        </div>
                      )}

                      {requestTab === "history" && history.length > 0 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          className="h-6 gap-1 text-[11px] text-muted-foreground"
                          onClick={() => {
                            setHistory([])
                            setActiveResponseId(null)
                          }}
                        >
                          <Icon icon={DeleteGlassIcon} className="size-3" />
                          <span>Clear</span>
                        </Button>
                      )}
                    </div>

                    <div className="min-h-0 flex-1 overflow-y-auto bg-background/40 p-3">
                      {requestTab === "body" ? (
                        bodyMode === "form" && hasFormSchema ? (
                          <CandidDynamicForm
                            params={selectedParams}
                            values={formValues}
                            onChange={handleFormValuesChange}
                            callerPrincipal={callerPrincipal}
                            disabled={running}
                            onSubmitShortcut={() => void handleRun()}
                          />
                        ) : (
                          <Textarea
                            value={argsText}
                            onChange={(e) => setArgsText(e.target.value)}
                            onKeyDown={(e) => {
                              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                                e.preventDefault()
                                void handleRun()
                              }
                            }}
                            placeholder="()"
                            className="h-full min-h-[80px] resize-none rounded-none border-0 bg-transparent p-0 font-mono text-xs shadow-none focus-visible:ring-0"
                          />
                        )
                      ) : requestTab === "signature" ? (
                        <pre className="whitespace-pre-wrap break-words font-mono text-xs text-muted-foreground">
                          {selectedMethod
                            ? `${selectedMethod.name} : ${selectedMethod.signature}`
                            : "Select an endpoint from the left sidebar to inspect its Candid signature."}
                        </pre>
                      ) : history.length === 0 ? (
                        <p className="py-6 text-center text-xs text-muted-foreground">
                          No requests sent yet.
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
                                  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left font-mono text-xs transition-colors hover:bg-muted/50",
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
                                  <span className="truncate text-foreground">{item.methodName}</span>
                                  <span className="truncate text-muted-foreground">{item.argsText}</span>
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
                  </div>
                </ResizablePanel>

                <ResizableHandle withHandle />

                <ResizablePanel
                  defaultSize="54%"
                  minSize="25%"
                  className="min-h-0 overflow-hidden"
                >
                  <div className="flex h-full min-h-0 flex-col">
                    <div className="flex shrink-0 items-center justify-between border-b border-border/60 px-3 py-1.5">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-medium text-foreground">Response</span>
                        {activeResponse && (
                          <div className="flex items-center rounded-md border border-border/60 bg-background p-0.5">
                            {activeResponseView && (
                              <button
                                type="button"
                                onClick={() => setResponseFormat("table")}
                                className={cn(
                                  "cursor-pointer rounded px-2 py-0.5 text-[11px] font-medium capitalize transition-colors",
                                  responseFormat === "table"
                                    ? "bg-muted text-foreground"
                                    : "text-muted-foreground hover:text-foreground"
                                )}
                              >
                                {activeResponseView.mode === "detail" ? "Detail" : "Table"}
                              </button>
                            )}
                            {(["pretty", "raw"] as const).map((fmt) => (
                              <button
                                key={fmt}
                                type="button"
                                onClick={() => setResponseFormat(fmt)}
                                className={cn(
                                  "cursor-pointer rounded px-2 py-0.5 text-[11px] font-medium capitalize transition-colors",
                                  (responseFormat === fmt || (responseFormat === "table" && !activeResponseView && fmt === "pretty"))
                                    ? "bg-muted text-foreground"
                                    : "text-muted-foreground hover:text-foreground"
                                )}
                              >
                                {fmt}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {activeResponse && (
                        <div className="flex items-center gap-2.5 font-mono text-[11px]">
                          <span
                            className={cn(
                              "rounded px-1.5 py-0.5 font-semibold",
                              activeResponse.ok
                                ? "bg-success/15 text-success"
                                : "bg-destructive/15 text-destructive"
                            )}
                          >
                            {activeResponse.ok ? "200 OK" : "ERROR"}
                          </span>
                          <span className="text-muted-foreground">
                            {activeResponse.durationMs} ms
                          </span>
                          <span className="text-muted-foreground">
                            {formatBytes(activeResponse.output)}
                          </span>
                          <CopyButton value={renderedOutput} size="icon-sm" variant="ghost" />
                        </div>
                      )}
                    </div>

                    <div className="min-h-0 flex-1 overflow-auto bg-background/60">
                      {running ? (
                        <div className="flex h-full items-center justify-center gap-2 text-xs text-muted-foreground">
                          <Spinner className="size-4" />
                          <span>Executing {mode} call…</span>
                        </div>
                      ) : !activeResponse ? (
                        <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
                          <Icon icon={TerminalGlassIcon} className="size-6 opacity-40" />
                          <p className="text-xs">Click Send to get a response</p>
                        </div>
                      ) : responseFormat === "table" && activeResponseView ? (
                        <div className="p-3">
                          <CandidResponseTable
                            view={activeResponseView}
                            sourceMethodName={activeResponse.methodName}
                            rowActions={activeRowActions}
                            paramSpecsByMethod={paramSpecsByMethod}
                            onExecuteRowAction={handleExecuteRowAction}
                            onPrefillInForm={handlePrefillRowAction}
                          />
                        </div>
                      ) : (
                        <div className="p-3 font-mono text-xs leading-relaxed">
                          {outputLines.map((line, idx) => (
                            <div key={idx} className="flex gap-4">
                              <span className="w-7 shrink-0 select-none text-right text-muted-foreground/45 tabular-nums">
                                {idx + 1}
                              </span>
                              <span
                                className={cn(
                                  "min-w-0 flex-1 whitespace-pre-wrap break-words",
                                  activeResponse.ok ? "text-foreground" : "text-destructive"
                                )}
                              >
                                {line || " "}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </ResizablePanel>
              </ResizablePanelGroup>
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
                Confirm Destructive Call —{" "}
                <span className="font-mono">{methodName.trim()}</span>
              </span>
            </AlertDialogTitle>
            <AlertDialogDescription>
              This update method deletes, disables, or permanently modifies live canister state.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-3">
            <pre className="max-h-36 overflow-auto rounded-lg border border-border/70 bg-muted/30 p-2.5 font-mono text-xs text-foreground">
              {argsText.trim() || "()"}
            </pre>
            <div className="space-y-1.5 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
              <label className="block text-xs font-medium text-foreground">
                Type <span className="font-mono font-semibold text-destructive">delete</span> to confirm
              </label>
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
            </div>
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
              Confirm Delete Call
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
