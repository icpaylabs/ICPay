"use client"

import { useEffect, useMemo, useState, useSyncExternalStore } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ChevronDownGlassIcon,
  CircleCheckGlassIcon,
  ClockGlassIcon,
  CodeGlassIcon,
  DeleteGlassIcon,
  EllipsisVerticalGlassIcon,
  PlayGlassIcon,
  ShieldCheckGlassIcon,
  TriangleAlertGlassIcon,
} from "@thesvg/ui-react"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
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
import { ButtonGroup } from "@/components/ui/button-group"
import { Cell, Pie, PieChart } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CopyButton } from "@/components/ui/copy-button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Field, FieldLabel } from "@/components/ui/field"
import { Icon } from "@/components/ui/icon"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useAuth } from "@/components/auth/auth-provider"
import { useCanisterPublicState } from "@/hooks/canister/useCanisterPublicState"
import { useSavedCanisterEntries } from "@/hooks/canister/useSavedCanisters"
import { useCronProjects } from "@/hooks/cron/useCron"
import {
  executeCanisterCall,
  extractResponseView,
  parseCandidMethods,
  type CandidCallMode,
} from "@/services/canister/canisterQuery"
import {
  buildDefaultFormValues,
  parseMethodParams,
  serializeArgsToCandid,
  type CandidParamSpec,
} from "@/lib/canister/candidSchema"
import {
  classifyMethodVerb,
  discoverCreateActionForTable,
  discoverRowActions,
  extractEntityStem,
  isDestructiveMethod,
  type RowActionSpec,
} from "@/lib/canister/adminResources"
import { buildCanisterHref } from "@/lib/canister/canisterNav"
import { cn } from "@/lib/ui/utils"
import { CandidDynamicForm } from "./candid-dynamic-form"
import { CandidResponseTable } from "./candid-response-table"
import { CanisterAutomateModal } from "./canister-automate-modal"

type TerminalEntry = {
  id: string
  mode: CandidCallMode
  methodName: string
  argsText: string
  formValues?: Record<string, unknown>
  ok: boolean
  output: string
  structured?: unknown
  durationMs: number
  timestamp: string
}

type MethodDraft = {
  values: Record<string, unknown>
  argsText: string
  modeOverride?: CandidCallMode
}

type WorkspaceView = "form" | "schema" | "history"

type AlertSummary = {
  variant: "success" | "destructive" | "warning" | "info"
  title: string
  description: string
}

const historyCache = new Map<string, TerminalEntry[]>()
const historyListeners = new Set<() => void>()
const EMPTY_HISTORY: TerminalEntry[] = []
const IDB_NAME = "icpay-canister-terminal"
const IDB_STORE = "history"

function openHistoryDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) return Promise.resolve(null)
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, 1)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE)
        }
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

async function loadCanisterHistoryFromIdb(canisterId: string): Promise<void> {
  const db = await openHistoryDb()
  if (!db) return
  try {
    const raw = await new Promise<string | undefined>((resolve) => {
      const tx = db.transaction(IDB_STORE, "readonly")
      const req = tx.objectStore(IDB_STORE).get(canisterId)
      req.onsuccess = () => resolve(typeof req.result === "string" ? req.result : undefined)
      req.onerror = () => resolve(undefined)
    })
    if (!raw) return
    const parsed = JSON.parse(raw) as TerminalEntry[]
    if (Array.isArray(parsed) && parsed.length > 0 && (historyCache.get(canisterId)?.length ?? 0) === 0) {
      historyCache.set(canisterId, parsed.slice(0, 80))
      historyListeners.forEach((fn) => fn())
    }
  } catch {
  }
}

function persistCanisterHistoryToIdb(canisterId: string, entries: TerminalEntry[]): void {
  void openHistoryDb().then((db) => {
    if (!db) return
    try {
      const serialized = JSON.stringify(entries.slice(0, 80), (_k, v) =>
        typeof v === "bigint" ? v.toString() : v
      )
      const tx = db.transaction(IDB_STORE, "readwrite")
      tx.objectStore(IDB_STORE).put(serialized, canisterId)
    } catch {
    }
  })
}

function subscribeHistory(listener: () => void): () => void {
  historyListeners.add(listener)
  return () => {
    historyListeners.delete(listener)
  }
}

function readCanisterHistory(canisterId: string): TerminalEntry[] {
  return historyCache.get(canisterId) ?? EMPTY_HISTORY
}

function appendCanisterHistory(canisterId: string, entry: TerminalEntry): void {
  const prev = historyCache.get(canisterId) ?? []
  const next = [entry, ...prev].slice(0, 80)
  historyCache.set(canisterId, next)
  persistCanisterHistoryToIdb(canisterId, next)
  historyListeners.forEach((fn) => fn())
}

function clearMethodHistory(canisterId: string, methodName: string): void {
  const prev = historyCache.get(canisterId) ?? []
  const next = prev.filter((item) => item.methodName !== methodName)
  historyCache.set(canisterId, next)
  persistCanisterHistoryToIdb(canisterId, next)
  historyListeners.forEach((fn) => fn())
}

function clearAllCanisterHistory(canisterId: string): void {
  historyCache.set(canisterId, EMPTY_HISTORY)
  persistCanisterHistoryToIdb(canisterId, EMPTY_HISTORY)
  historyListeners.forEach((fn) => fn())
}

const ENDPOINT_CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--primary)",
  "var(--accent)",
]

const ENDPOINT_CHART_CONFIG = {
  total: {
    label: "Endpoints",
  },
  Storage: { label: "Storage", color: "var(--chart-1)" },
  System: { label: "System", color: "var(--chart-2)" },
  Users: { label: "Users", color: "var(--chart-3)" },
  Tokens: { label: "Tokens", color: "var(--chart-4)" },
  Admin: { label: "Admin", color: "var(--chart-5)" },
  Channels: { label: "Channels", color: "var(--primary)" },
  Wallet: { label: "Wallet", color: "var(--accent)" },
} satisfies ChartConfig

function classifyEndpointCategory(name: string): string {
  const lower = name.toLowerCase()
  if (lower.startsWith("admin_") || lower.includes("coupon") || lower.includes("pricing")) return "Admin"
  if (lower.includes("bucket") || lower.includes("blob") || lower.includes("file") || lower.includes("folder") || lower.includes("upload")) return "Storage"
  if (lower.includes("community") || lower.includes("channel")) return "Channels"
  if (lower.includes("token") || lower.includes("ledger") || lower.includes("swap") || lower.includes("trade") || lower.includes("launch")) return "Tokens"
  if (lower.includes("wallet") || lower.includes("deposit") || lower.includes("withdraw") || lower.includes("transfer") || lower.includes("balance")) return "Wallet"
  if (lower.includes("user") || lower.includes("profile") || lower.includes("username") || lower.includes("bookmark") || lower.includes("perk")) return "Users"
  return "System"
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
  if (typeof value === "object" && "enabled" in (value as Record<string, unknown>)) {
    const ov = value as { enabled: boolean; value?: unknown }
    return ov.enabled ? formatReadableValue(ov.value) : "Not set"
  }
  if (typeof value === "object" && "tag" in (value as Record<string, unknown>)) {
    const vv = value as { tag: string; value?: unknown }
    const inner = formatReadableValue(vv.value)
    return inner ? `${vv.tag}: ${inner}` : vv.tag
  }
  if (typeof value === "object" && "mode" in (value as Record<string, unknown>)) {
    const bv = value as { mode: string; fileName?: string; bytes?: number[]; text?: string }
    if (bv.mode === "file") return bv.fileName ? `${bv.fileName} (${bv.bytes?.length ?? 0} B)` : "No file"
    return bv.text || "Empty"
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
          description: "Response details shown in the result table below.",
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
      description: "Response details shown in the result table below.",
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

function titleCaseWord(text: string): string {
  if (!text) return ""
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function CanisterQueryTerminal({ canisterId }: { canisterId: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { identity } = useAuth()
  const savedEntries = useSavedCanisterEntries(identity?.getPrincipal().toText())
  const canisterDisplayName = useMemo(
    () => savedEntries.find((e) => e.id === canisterId)?.name || canisterId,
    [savedEntries, canisterId]
  )
  const { projects: cronProjects } = useCronProjects()
  const [automateOpen, setAutomateOpen] = useState(false)

  const activeMethodName = (searchParams.get("method") || "").trim()

  const [drafts, setDrafts] = useState<Record<string, MethodDraft>>({})
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>("form")
  const [running, setRunning] = useState(false)
  const [selectedResponseIds, setSelectedResponseIds] = useState<Record<string, string>>({})
  const [sendConfirmOpen, setSendConfirmOpen] = useState(false)
  const [sendConfirmInput, setSendConfirmInput] = useState("")

  const callerPrincipal = useMemo(
    () => identity?.getPrincipal().toText(),
    [identity]
  )

  const canisterHistory = useSyncExternalStore(
    subscribeHistory,
    () => readCanisterHistory(canisterId),
    () => EMPTY_HISTORY
  )

  useEffect(() => {
    void loadCanisterHistoryFromIdb(canisterId)
  }, [canisterId])

  const { data: publicState } = useCanisterPublicState(canisterId)

  const methods = useMemo(
    () => parseCandidMethods(publicState?.candid),
    [publicState?.candid]
  )

  const selectedMethod = useMemo(
    () => methods.find((m) => m.name === activeMethodName) ?? null,
    [methods, activeMethodName]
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

  const scopeKey = `${canisterId}:${activeMethodName}`

  const defaultDraft = useMemo<MethodDraft>(() => {
    const values = buildDefaultFormValues(selectedParams)
    return {
      values,
      argsText: serializeArgsToCandid(selectedParams, values),
    }
  }, [selectedParams])

  const currentDraft = drafts[scopeKey] ?? defaultDraft
  const currentMode: CandidCallMode =
    currentDraft.modeOverride ?? selectedMethod?.mode ?? "query"

  const scopedHistory = useMemo(
    () => canisterHistory.filter((item) => item.methodName === activeMethodName),
    [canisterHistory, activeMethodName]
  )

  const recentActions = useMemo(() => {
    const seen = new Set<string>()
    const out: TerminalEntry[] = []
    for (const entry of canisterHistory) {
      if (seen.has(entry.methodName)) continue
      seen.add(entry.methodName)
      out.push(entry)
      if (out.length >= 8) break
    }
    return out
  }, [canisterHistory])

  const quickQueryMethods = useMemo(
    () =>
      methods
        .filter((m) => m.mode === "query" && m.args === "()")
        .slice(0, 10),
    [methods]
  )

  const activeResponse = useMemo(() => {
    if (!activeMethodName || scopedHistory.length === 0) return null
    const chosenId = selectedResponseIds[scopeKey]
    if (chosenId) {
      return scopedHistory.find((item) => item.id === chosenId) ?? scopedHistory[0]
    }
    return scopedHistory[0]
  }, [activeMethodName, scopedHistory, selectedResponseIds, scopeKey])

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

  const createActionForActiveTable = useMemo(() => {
    if (!activeResponse || activeResponseView?.mode !== "table") return null
    return discoverCreateActionForTable(activeResponse.methodName, methods)
  }, [activeResponse, activeResponseView, methods])

  const createActionLabel = useMemo(() => {
    if (!createActionForActiveTable || !activeResponse) return undefined
    const stem = extractEntityStem(activeResponse.methodName)
    return stem ? `New ${titleCaseWord(stem)}` : createActionForActiveTable.name
  }, [createActionForActiveTable, activeResponse])

  const navigateToMethod = (
    method: string,
    opts?: { autoRunIfZeroParam?: boolean; prefillDraft?: MethodDraft; view?: WorkspaceView }
  ) => {
    const clean = method.trim()
    if (!clean) return
    const nextScopeKey = `${canisterId}:${clean}`
    const targetMethod = methods.find((m) => m.name === clean) ?? null
    const targetParams = targetMethod ? (paramSpecsByMethod.get(clean) ?? []) : []

    if (opts?.prefillDraft) {
      setDrafts((prev) => ({ ...prev, [nextScopeKey]: opts.prefillDraft! }))
    }

    setWorkspaceView(opts?.view ?? "form")
    router.replace(buildCanisterHref(canisterId, { tab: "query", method: clean }))

    if (
      opts?.autoRunIfZeroParam &&
      targetMethod?.mode === "query" &&
      targetParams.length === 0
    ) {
      void runCall({
        targetMethod: clean,
        targetMode: "query",
        targetArgs: "()",
      })
    }
  }

  const updateCurrentDraft = (patch: Partial<MethodDraft>) => {
    if (!activeMethodName) return
    setDrafts((prev) => ({
      ...prev,
      [scopeKey]: {
        ...(prev[scopeKey] ?? defaultDraft),
        ...patch,
      },
    }))
  }

  const runCall = async ({
    targetMethod,
    targetMode,
    targetArgs,
    targetFormValues,
  }: {
    targetMethod: string
    targetMode: CandidCallMode
    targetArgs: string
    targetFormValues?: Record<string, unknown>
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
        formValues: targetFormValues,
        ok: res.ok,
        output: res.ok ? res.output : res.error,
        structured: res.ok ? res.structured : undefined,
        durationMs: res.durationMs,
        timestamp: new Date().toLocaleTimeString(),
      }
      appendCanisterHistory(canisterId, entry)
      const entryKey = `${canisterId}:${cleanMethod}`
      setSelectedResponseIds((prev) => ({ ...prev, [entryKey]: entry.id }))
    } finally {
      setRunning(false)
    }
  }

  const handleResetForm = () => {
    const freshValues = buildDefaultFormValues(selectedParams)
    updateCurrentDraft({
      values: freshValues,
      argsText: serializeArgsToCandid(selectedParams, freshValues),
    })
  }

  const handleFormValuesChange = (nextValues: Record<string, unknown>) => {
    updateCurrentDraft({
      values: nextValues,
      argsText: serializeArgsToCandid(selectedParams, nextValues),
    })
  }

  const handleSubmit = async () => {
    if (!activeMethodName || running) return
    if (currentMode === "update" && isDestructiveMethod(activeMethodName)) {
      setSendConfirmInput("")
      setSendConfirmOpen(true)
      return
    }
    await runCall({
      targetMethod: activeMethodName,
      targetMode: currentMode,
      targetArgs: currentDraft.argsText,
      targetFormValues: currentDraft.values,
    })
  }

  const handleReplay = (entry: TerminalEntry) => {
    const targetKey = `${canisterId}:${entry.methodName}`
    setDrafts((prev) => ({
      ...prev,
      [targetKey]: {
        values: entry.formValues ?? prev[targetKey]?.values ?? defaultDraft.values,
        argsText: entry.argsText,
        modeOverride: entry.mode,
      },
    }))
    setSelectedResponseIds((prev) => ({ ...prev, [targetKey]: entry.id }))
    setWorkspaceView("form")
  }

  const handlePrefillRowAction = (
    action: RowActionSpec,
    values: Record<string, unknown>,
    nextArgsText: string
  ) => {
    navigateToMethod(action.method, {
      prefillDraft: {
        values,
        argsText: nextArgsText,
        modeOverride: action.kind === "query" ? "query" : "update",
      },
      view: "form",
    })
  }

  const handleExecuteRowAction = async (
    action: RowActionSpec,
    values: Record<string, unknown>,
    nextArgsText: string
  ) => {
    const targetMode: CandidCallMode = action.kind === "query" ? "query" : "update"
    navigateToMethod(action.method, {
      prefillDraft: {
        values,
        argsText: nextArgsText,
        modeOverride: targetMode,
      },
      view: "form",
    })
    await runCall({
      targetMethod: action.method,
      targetMode,
      targetArgs: nextArgsText,
      targetFormValues: values,
    })
  }

  const queryCount = useMemo(
    () => methods.filter((m) => m.mode === "query").length,
    [methods]
  )
  const updateCount = methods.length - queryCount

  const activeVerb = classifyMethodVerb(activeMethodName, currentMode)
  const submitLabel = activeVerb.tag === "DEL" ? "Delete" : "Run"

  if (!activeMethodName) {
    const categoryStats = new Map<string, { category: string; queries: number; mutations: number }>()
    for (const m of methods) {
      const category = classifyEndpointCategory(m.name)
      const current = categoryStats.get(category) ?? { category, queries: 0, mutations: 0 }
      if (m.mode === "query") current.queries += 1
      else current.mutations += 1
      categoryStats.set(category, current)
    }
    const chartData = Array.from(categoryStats.values())
      .map((item, idx) => ({
        category: item.category,
        total: item.queries + item.mutations,
        queries: item.queries,
        mutations: item.mutations,
        fill: ENDPOINT_CHART_COLORS[idx % ENDPOINT_CHART_COLORS.length],
      }))
      .sort((a, b) => b.total - a.total)

    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Welcome, {canisterDisplayName}
          </h1>
          <p className="text-xs text-muted-foreground">
            Inspect Candid endpoints, run zero-cycle read queries, and execute authenticated mutations.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Card className="py-3.5">
            <CardHeader className="flex flex-row items-start justify-between gap-3 px-4 py-0">
              <div className="space-y-1">
                <CardDescription className="text-xs">Total Endpoints</CardDescription>
                <CardTitle className="font-mono text-2xl font-semibold tabular-nums">
                  {methods.length}
                </CardTitle>
                <p className="text-[11px] text-muted-foreground">
                  Auto-parsed from Candid interface
                </p>
              </div>
              <Icon icon={CodeGlassIcon} className="size-4 shrink-0 text-primary" />
            </CardHeader>
          </Card>

          <Card className="py-3.5">
            <CardHeader className="flex flex-row items-start justify-between gap-3 px-4 py-0">
              <div className="space-y-1">
                <CardDescription className="text-xs">Read Queries</CardDescription>
                <CardTitle className="font-mono text-2xl font-semibold text-success tabular-nums">
                  {queryCount}
                </CardTitle>
                <p className="text-[11px] text-muted-foreground">
                  Zero cycle cost · Instant response
                </p>
              </div>
              <Icon icon={PlayGlassIcon} className="size-4 shrink-0 text-primary" />
            </CardHeader>
          </Card>

          <Card className="py-3.5">
            <CardHeader className="flex flex-row items-start justify-between gap-3 px-4 py-0">
              <div className="space-y-1">
                <CardDescription className="text-xs">Update Actions</CardDescription>
                <CardTitle className="font-mono text-2xl font-semibold tabular-nums">
                  {updateCount}
                </CardTitle>
                <p className="text-[11px] text-muted-foreground">
                  Authenticated canister mutations
                </p>
              </div>
              <Icon icon={ShieldCheckGlassIcon} className="size-4 shrink-0 text-primary" />
            </CardHeader>
          </Card>
        </div>

        {chartData.length > 0 && (
          <Card className="gap-4 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <CardTitle className="text-sm font-semibold">Endpoint Distribution</CardTitle>
                <CardDescription className="text-xs">
                  Candid endpoints grouped by module
                </CardDescription>
              </div>
              {identity && cronProjects.length > 0 && quickQueryMethods.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => setAutomateOpen(true)}
                  className="shrink-0 gap-1.5"
                >
                  <Icon icon={ClockGlassIcon} className="size-3.5 text-primary" />
                  <span>Automate</span>
                </Button>
              )}
            </div>
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-10">
              <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
                <ChartContainer config={ENDPOINT_CHART_CONFIG} className="h-44 w-44">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                    <Pie
                      data={chartData}
                      dataKey="total"
                      nameKey="category"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {chartData.map((entry) => (
                        <Cell key={entry.category} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-2xl font-semibold tabular-nums text-foreground">
                    {methods.length}
                  </span>
                  <span className="text-[10px] text-muted-foreground">Endpoints</span>
                </div>
              </div>
              <div className="w-full flex-1 space-y-2">
                {chartData.map((item) => (
                  <div
                    key={item.category}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.fill }}
                      />
                      <span className="font-medium text-foreground">{item.category}</span>
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                      {item.queries}Q · {item.mutations}M
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}

        {recentActions.length > 0 && (
          <Card className="gap-0 overflow-hidden py-0">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 px-4 py-3">
              <div className="flex items-center gap-2">
                <Icon icon={ClockGlassIcon} className="size-4 text-muted-foreground" />
                <CardTitle className="text-sm font-semibold">Recently Used</CardTitle>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => clearAllCanisterHistory(canisterId)}
                className="gap-1 text-xs text-muted-foreground"
              >
                <Icon icon={DeleteGlassIcon} className="size-3" />
                <span>Clear all</span>
              </Button>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/35 hover:bg-muted/35">
                  <TableHead className="h-9 w-16 font-mono text-[11px] font-medium text-muted-foreground">
                    Type
                  </TableHead>
                  <TableHead className="h-9 font-mono text-[11px] font-medium text-muted-foreground">
                    Method
                  </TableHead>
                  <TableHead className="h-9 w-24 font-mono text-[11px] font-medium text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="h-9 w-24 text-right font-mono text-[11px] font-medium text-muted-foreground">
                    Latency
                  </TableHead>
                  <TableHead className="h-9 w-24 text-right font-mono text-[11px] font-medium text-muted-foreground">
                    Time
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentActions.map((entry) => {
                  const verb = classifyMethodVerb(entry.methodName, entry.mode)
                  return (
                    <TableRow
                      key={entry.id}
                      onClick={() => navigateToMethod(entry.methodName)}
                      className="cursor-pointer"
                    >
                      <TableCell className="py-2.5">
                        <span
                          className={cn(
                            "font-mono text-[10px] font-semibold uppercase",
                            verb.tone
                          )}
                        >
                          {verb.tag}
                        </span>
                      </TableCell>
                      <TableCell className="py-2.5 font-mono text-xs font-medium text-foreground">
                        {entry.methodName}
                      </TableCell>
                      <TableCell className="py-2.5">
                        <Badge
                          variant="outline"
                          className={cn(
                            "font-mono text-[10px]",
                            entry.ok ? "text-success" : "text-destructive"
                          )}
                        >
                          {entry.ok ? "Success" : "Failed"}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-2.5 text-right font-mono text-[11px] text-muted-foreground tabular-nums">
                        {entry.durationMs} ms
                      </TableCell>
                      <TableCell className="py-2.5 text-right font-mono text-[11px] text-muted-foreground tabular-nums">
                        {entry.timestamp}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </Card>
        )}

        <CanisterAutomateModal
          open={automateOpen}
          onOpenChange={setAutomateOpen}
          canisterId={canisterId}
          queryNames={quickQueryMethods.map((m) => m.name)}
          projects={cronProjects}
        />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-3.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <h2 className="truncate font-mono text-base font-semibold text-foreground">
            {activeMethodName}
          </h2>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1 rounded-full border border-border/70 bg-card px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase transition-colors hover:bg-muted/60",
                    activeVerb.tone
                  )}
                />
              }
            >
              <span>{activeVerb.tag}</span>
              <span className="text-muted-foreground/70">·</span>
              <span className="capitalize">
                {activeVerb.tag === "QRY"
                  ? "Query"
                  : activeVerb.tag === "DEL"
                    ? "Delete"
                    : activeVerb.tag === "PUT"
                      ? "Update"
                      : "Action"}
              </span>
              <Icon
                icon={ChevronDownGlassIcon}
                className="size-2.5 text-muted-foreground"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-60">
              <DropdownMenuItem
                onClick={() => updateCurrentDraft({ modeOverride: "query" })}
                className="flex flex-col items-start gap-0.5 py-2"
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-success">
                    QRY · Query
                  </span>
                  {currentMode === "query" && (
                    <Badge variant="outline" className="border-border/70 bg-transparent text-primary text-[10px]">
                      Active
                    </Badge>
                  )}
                </div>
                <span className="text-[11px] text-muted-foreground">
                  Read-only call · 0 cycles
                </span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => updateCurrentDraft({ modeOverride: "update" })}
                className="flex flex-col items-start gap-0.5 py-2"
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={cn(
                      "font-mono text-xs font-semibold",
                      activeVerb.tag === "DEL"
                        ? "text-destructive"
                        : activeVerb.tag === "PUT"
                          ? "text-info"
                          : "text-warning"
                    )}
                  >
                    {activeVerb.tag === "QRY" ? "POST · Update" : activeVerb.label}
                  </span>
                  {currentMode === "update" && (
                    <Badge variant="outline" className="border-border/70 bg-transparent text-primary text-[10px]">
                      Active
                    </Badge>
                  )}
                </div>
                <span className="text-[11px] text-muted-foreground">
                  Signed canister mutation · consumes cycles
                </span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {selectedParams.length === 0 && (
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

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Endpoint options"
                />
              }
            >
              <Icon icon={EllipsisVerticalGlassIcon} className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem
                onClick={() => setWorkspaceView("form")}
                className="justify-between text-xs"
              >
                <span>Form</span>
                {workspaceView === "form" && (
                  <Badge variant="outline" className="border-border/70 bg-transparent text-primary text-[10px]">
                    Active
                  </Badge>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setWorkspaceView("schema")}
                className="justify-between text-xs"
              >
                <span>Schema</span>
                {workspaceView === "schema" && (
                  <Badge variant="outline" className="border-border/70 bg-transparent text-primary text-[10px]">
                    Active
                  </Badge>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setWorkspaceView("history")}
                className="justify-between text-xs"
              >
                <span>History</span>
                {scopedHistory.length > 0 && (
                  <Badge variant="outline" className="border-border/70 bg-transparent text-primary font-mono text-[10px]">
                    {scopedHistory.length}
                  </Badge>
                )}
              </DropdownMenuItem>
              {selectedParams.length > 0 && (
                <DropdownMenuItem
                  onClick={() => {
                    handleResetForm()
                    setWorkspaceView("form")
                  }}
                  className="text-xs text-muted-foreground"
                >
                  Reset Form
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {workspaceView === "schema" ? (
        <Card className="gap-3 p-4">
          <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
            <span className="text-xs font-semibold text-foreground">
              Signature — {activeMethodName}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setWorkspaceView("form")}
            >
              Back to Form
            </Button>
          </div>
          <pre className="whitespace-pre-wrap break-words font-mono text-xs text-muted-foreground">
            {selectedMethod
              ? `${selectedMethod.name} : ${selectedMethod.signature}`
              : "Custom method without matching local Candid signature."}
          </pre>
        </Card>
      ) : workspaceView === "history" ? (
        <Card className="gap-3 p-4">
          <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
            <span className="text-xs font-semibold text-foreground">
              History for {activeMethodName}
            </span>
            <div className="flex items-center gap-1.5">
              {scopedHistory.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => clearMethodHistory(canisterId, activeMethodName)}
                  className="gap-1 text-[11px] text-muted-foreground"
                >
                  <Icon icon={DeleteGlassIcon} className="size-3" />
                  <span>Clear</span>
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setWorkspaceView("form")}
              >
                Back to Form
              </Button>
            </div>
          </div>
          {scopedHistory.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              No calls recorded for this endpoint yet.
            </p>
          ) : (
            <div className="space-y-1">
              {scopedHistory.map((item) => {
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
                        {item.formValues
                          ? Object.entries(item.formValues)
                              .map(([k, v]) => `${k}: ${formatReadableValue(v)}`)
                              .join(" · ") || "Default parameters"
                          : item.methodName}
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
        </Card>
      ) : (
        selectedParams.length > 0 && (
          <Card className="gap-4 p-4 sm:p-5">
            <CandidDynamicForm
              params={selectedParams}
              values={currentDraft.values}
              onChange={handleFormValuesChange}
              callerPrincipal={callerPrincipal}
              disabled={running}
              onSubmitShortcut={() => void handleSubmit()}
            />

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
                disabled={running}
                onClick={() => void handleSubmit()}
                className="min-w-[115px] gap-1.5"
              >
                {running ? (
                  <Spinner className="size-3.5" />
                ) : (
                  <Icon icon={PlayGlassIcon} className="size-3.5" />
                )}
                <span>{running ? "Running..." : submitLabel}</span>
              </Button>
            </div>
          </Card>
        )
      )}

      {running && (
        <Alert variant="default">
          <Spinner className="size-4" />
          <AlertTitle>Executing {activeMethodName}</AlertTitle>
          <AlertDescription>
            Waiting for canister response over the Internet Computer...
          </AlertDescription>
        </Alert>
      )}

      {!running && activeResponse && activeAlert && (!activeResponseView || !activeResponse.ok) && (
        <Alert
          variant={activeAlert.variant === "destructive" ? "destructive" : "default"}
          className="has-data-[slot=alert-action]:pr-24"
        >
          <Icon
            icon={
              activeAlert.variant === "destructive" ||
              activeAlert.variant === "warning"
                ? TriangleAlertGlassIcon
                : CircleCheckGlassIcon
            }
            className={cn(
              activeAlert.variant === "success" && "text-success",
              activeAlert.variant === "warning" && "text-warning"
            )}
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
          </AlertAction>
        </Alert>
      )}

      {!running && activeResponse && activeResponseView && (
        <CandidResponseTable
          view={activeResponseView}
          sourceMethodName={activeResponse.methodName}
          statusOk={activeResponse.ok}
          durationMs={activeResponse.durationMs}
          rowActions={activeRowActions}
          paramSpecsByMethod={paramSpecsByMethod}
          createActionName={createActionForActiveTable?.name ?? null}
          createActionLabel={createActionLabel}
          onOpenCreateAction={(target) => navigateToMethod(target)}
          onExecuteRowAction={handleExecuteRowAction}
          onPrefillInForm={handlePrefillRowAction}
        />
      )}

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
                <span className="font-mono">{activeMethodName}</span>
              </span>
            </AlertDialogTitle>
            <AlertDialogDescription>
              This update call permanently deletes, disables, or modifies live canister state.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-3">
            {selectedParams.length > 0 && (
              <dl className="max-h-40 space-y-1.5 overflow-auto rounded-lg border border-border/70 bg-muted/25 p-2.5">
                {selectedParams.map((p) => (
                  <div
                    key={p.name}
                    className="flex items-start justify-between gap-3 text-xs"
                  >
                    <dt className="shrink-0 font-medium text-muted-foreground">
                      {p.label}
                    </dt>
                    <dd className="min-w-0 break-all text-right font-mono text-foreground">
                      {formatReadableValue(currentDraft.values[p.name]) || "Not set"}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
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
                      targetMethod: activeMethodName,
                      targetMode: currentMode,
                      targetArgs: currentDraft.argsText,
                      targetFormValues: currentDraft.values,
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
            <ButtonGroup>
              <AlertDialogCancel disabled={running}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                disabled={running || sendConfirmInput.trim().toLowerCase() !== "delete"}
                onClick={() => {
                  setSendConfirmOpen(false)
                  setSendConfirmInput("")
                  void runCall({
                    targetMethod: activeMethodName,
                    targetMode: currentMode,
                    targetArgs: currentDraft.argsText,
                    targetFormValues: currentDraft.values,
                  })
                }}
              >
                {running && <Spinner data-icon="inline-start" />}
                Confirm Delete
              </AlertDialogAction>
            </ButtonGroup>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
