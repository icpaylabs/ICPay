"use client"

import { useMemo, useState } from "react"
import {
  ChevronDownGlassIcon,
  ChevronFirstGlassIcon,
  ChevronLastGlassIcon,
  ChevronLeftGlassIcon,
  ChevronRightGlassIcon,
  CircleCheckGlassIcon,
  Columns2GlassIcon,
  EllipsisVerticalGlassIcon,
  PencilGlassIcon,
  PlusGlassIcon,
  SearchGlassIcon,
  TriangleAlertGlassIcon,
} from "@thesvg/ui-react"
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
import { ButtonGroup } from "@/components/ui/button-group"
import { Spinner } from "@/components/ui/spinner"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { CopyButton } from "@/components/ui/copy-button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Field, FieldLabel } from "@/components/ui/field"
import { Icon } from "@/components/ui/icon"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { RowActionSpec } from "@/lib/canister/adminResources"
import {
  isTimestampFieldName,
  serializeArgsToCandid,
  timestampToDate,
  type CandidParamSpec,
} from "@/lib/canister/candidSchema"
import { cn } from "@/lib/ui/utils"
import type { CandidResponseView } from "@/services/canister/canisterQuery"

type CandidResponseTableProps = {
  view: CandidResponseView
  sourceMethodName: string
  statusOk?: boolean
  durationMs?: number
  rowActions: RowActionSpec[]
  paramSpecsByMethod: Map<string, CandidParamSpec[]>
  createActionName?: string | null
  createActionLabel?: string
  onOpenCreateAction?: (methodName: string) => void
  onExecuteRowAction: (
    action: RowActionSpec,
    values: Record<string, unknown>,
    argsText: string
  ) => Promise<void>
  onPrefillInForm: (
    action: RowActionSpec,
    values: Record<string, unknown>,
    argsText: string
  ) => void
}

type PendingRowAction = {
  action: RowActionSpec
  values: Record<string, unknown>
  argsPreview: string
}

function safeJsonStringify(value: unknown): string {
  return JSON.stringify(value, (_key, item) =>
    typeof item === "bigint" ? item.toString() : item
  )
}

function formatCellPlainText(value: unknown): string {
  if (value === null || value === undefined) return "null"
  if (typeof value === "bigint") return value.toString()
  if (typeof value === "boolean") return value ? "true" : "false"
  if (typeof value === "number") return String(value)
  if (typeof value === "string") return value
  if (typeof value === "object" && "__variant" in (value as Record<string, unknown>)) {
    const v = value as { __variant: string; value?: unknown }
    return v.value === null || v.value === undefined
      ? v.__variant
      : `${v.__variant}: ${formatCellPlainText(v.value)}`
  }
  if (typeof value === "object" && "enabled" in (value as Record<string, unknown>)) {
    const ov = value as { enabled: boolean; value?: unknown }
    return ov.enabled ? formatCellPlainText(ov.value) : "Not set"
  }
  if (typeof value === "object" && "tag" in (value as Record<string, unknown>)) {
    const vv = value as { tag: string; value?: unknown }
    return vv.value === null || vv.value === undefined
      ? vv.tag
      : `${vv.tag}: ${formatCellPlainText(vv.value)}`
  }
  if (typeof value === "object" && "mode" in (value as Record<string, unknown>)) {
    const bv = value as { mode: string; fileName?: string; bytes?: number[]; text?: string }
    if (bv.mode === "file") return bv.fileName ? `${bv.fileName} (${bv.bytes?.length ?? 0} B)` : "No file"
    return bv.text || "Empty"
  }
  if (Array.isArray(value)) {
    return `[${value.map(formatCellPlainText).join(", ")}]`
  }
  return safeJsonStringify(value)
}

function formatAutoTimestamp(fieldName: string | undefined, value: unknown): string | null {
  if (!isTimestampFieldName(fieldName)) return null
  if (typeof value !== "bigint" && typeof value !== "number") return null
  const str = String(value)
  const dateFmt: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }
  const asNs = timestampToDate(str, "ns")
  if (asNs) return asNs.toLocaleString(undefined, dateFmt)
  const asMs = timestampToDate(str, "ms")
  if (asMs) return asMs.toLocaleString(undefined, dateFmt)
  const asSec = timestampToDate(str, "s")
  if (asSec) return asSec.toLocaleString(undefined, dateFmt)
  return null
}

function CellValue({ value, fieldName }: { value: unknown; fieldName?: string }) {
  if (value === null || value === undefined) {
    return <span className="font-mono text-xs text-muted-foreground/60">—</span>
  }

  if (typeof value === "boolean") {
    return (
      <Badge
        variant="outline"
        className="border-border/70 bg-transparent text-primary gap-1.5 font-mono text-[11px]"
      >
        {value && <Icon icon={CircleCheckGlassIcon} className="size-3 text-success" />}
        <span>{value ? "true" : "false"}</span>
      </Badge>
    )
  }

  if (typeof value === "object" && "__variant" in (value as Record<string, unknown>)) {
    const v = value as { __variant: string; value?: unknown }
    const lower = v.__variant.toLowerCase()
    const isDanger = lower === "err" || lower === "tombstoned" || lower === "revoked" || lower === "disabled"
    const isOk = lower === "ok" || lower === "active" || lower === "public" || lower === "done"
    return (
      <div className="inline-flex items-center gap-1.5">
        <Badge
          variant="outline"
          className={cn(
            "gap-1.5 font-mono text-[11px]",
            isDanger
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : "border-border bg-card text-foreground"
          )}
        >
          {isOk && <Icon icon={CircleCheckGlassIcon} className="size-3 text-success" />}
          <span>{v.__variant}</span>
        </Badge>
        {v.value !== null && v.value !== undefined && (
          <span className="max-w-[160px] truncate font-mono text-xs text-foreground">
            {formatCellPlainText(v.value)}
          </span>
        )}
      </div>
    )
  }

  const plain = formatCellPlainText(value)
  const formattedDate = formatAutoTimestamp(fieldName, value)
  const isMono = typeof value === "bigint" || typeof value === "number" || /^[a-z0-9]{5}-/.test(plain)

  return (
    <div className="group/cell flex max-w-[240px] items-center gap-1">
      <span
        title={plain}
        className={cn("truncate text-xs text-foreground", !formattedDate && isMono && "font-mono")}
      >
        {formattedDate ?? (plain || "—")}
      </span>
      {plain.length >= 16 && (
        <CopyButton
          value={plain}
          size="icon-xs"
          variant="ghost"
          className="shrink-0 opacity-0 transition-opacity group-hover/cell:opacity-100"
        />
      )}
    </div>
  )
}

function actionVerbBadgeClass(action: RowActionSpec): string {
  if (action.kind === "destructive") {
    return "border-destructive/40 bg-destructive/10 text-destructive"
  }
  if (action.kind === "update") {
    return "border-warning/40 bg-warning/10 text-warning"
  }
  return "border-success/40 bg-success/10 text-success"
}

export function CandidResponseTable({
  view,
  sourceMethodName,
  statusOk,
  durationMs,
  rowActions,
  paramSpecsByMethod,
  createActionName,
  createActionLabel,
  onOpenCreateAction,
  onExecuteRowAction,
  onPrefillInForm,
}: CandidResponseTableProps) {
  const [search, setSearch] = useState("")
  const [hiddenColumns, setHiddenColumns] = useState<string[]>([])
  const [selectedRows, setSelectedRows] = useState<number[]>([])
  const [pageSize, setPageSize] = useState<number>(10)
  const [page, setPage] = useState<number>(1)
  const [pending, setPending] = useState<PendingRowAction | null>(null)
  const [confirmInput, setConfirmInput] = useState("")
  const [executing, setExecuting] = useState(false)

  const openActionDialog = (action: RowActionSpec, row: Record<string, unknown>) => {
    const targetParams = paramSpecsByMethod.get(action.method) ?? []
    const values = action.buildValues(row, targetParams)
    const argsPreview = serializeArgsToCandid(targetParams, values)
    if (action.kind !== "destructive") {
      onPrefillInForm(action, values, argsPreview)
      return
    }
    setConfirmInput("")
    setPending({
      action,
      values,
      argsPreview,
    })
  }

  const handleConfirmExecute = async () => {
    if (!pending || executing) return
    if (
      pending.action.requiresTypedConfirm &&
      confirmInput.trim().toLowerCase() !== "delete"
    ) {
      return
    }
    setExecuting(true)
    try {
      await onExecuteRowAction(pending.action, pending.values, pending.argsPreview)
      setPending(null)
      setConfirmInput("")
    } finally {
      setExecuting(false)
    }
  }

  const handleEditInForm = () => {
    if (!pending) return
    onPrefillInForm(pending.action, pending.values, pending.argsPreview)
    setPending(null)
    setConfirmInput("")
  }

  const uniqueRowActions = useMemo(() => {
    const byLabel = new Map<string, RowActionSpec>()
    for (const action of rowActions) {
      const existing = byLabel.get(action.label)
      if (!existing || action.method.toLowerCase().includes("config")) {
        byLabel.set(action.label, action)
      }
    }
    return Array.from(byLabel.values())
  }, [rowActions])

  const visibleColumns = useMemo(() => {
    if (view.mode !== "table") return []
    const visible = view.columns.filter((c) => !hiddenColumns.includes(c))
    return visible.length > 0 ? visible : view.columns
  }, [view, hiddenColumns])

  const filteredIndexedRows = useMemo(() => {
    if (view.mode !== "table") return []
    const q = search.trim().toLowerCase()
    const out: Array<{ row: Record<string, unknown>; idx: number }> = []
    view.rows.forEach((row, idx) => {
      if (!q) {
        out.push({ row, idx })
        return
      }
      const match = view.columns.some((col) =>
        formatCellPlainText(row[col]).toLowerCase().includes(q)
      )
      if (match) out.push({ row, idx })
    })
    return out
  }, [view, search])

  const totalPages = Math.max(1, Math.ceil(filteredIndexedRows.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = useMemo(() => {
    const start = (safePage - 1) * pageSize
    return filteredIndexedRows.slice(start, start + pageSize)
  }, [filteredIndexedRows, safePage, pageSize])

  const allPageSelected =
    pageRows.length > 0 && pageRows.every((item) => selectedRows.includes(item.idx))

  const toggleColumn = (col: string, checked: boolean) => {
    setHiddenColumns((prev) =>
      checked ? prev.filter((c) => c !== col) : [...prev, col]
    )
  }

  const toggleRow = (idx: number, checked: boolean) => {
    setSelectedRows((prev) =>
      checked ? [...prev, idx] : prev.filter((item) => item !== idx)
    )
  }

  const toggleAllOnPage = (checked: boolean) => {
    const pageIds = pageRows.map((item) => item.idx)
    setSelectedRows((prev) => {
      if (checked) {
        const merged = new Set([...prev, ...pageIds])
        return Array.from(merged)
      }
      return prev.filter((id) => !pageIds.includes(id))
    })
  }

  const requiresDeleteWord = Boolean(pending?.action.requiresTypedConfirm)
  const confirmReady =
    !requiresDeleteWord || confirmInput.trim().toLowerCase() === "delete"

  return (
    <div className="space-y-4">
      {view.mode === "detail" ? (
        <Card className="gap-0 overflow-hidden py-0">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <CardTitle className="font-mono text-xs font-semibold text-foreground">
                {sourceMethodName}
              </CardTitle>
              {view.badge && (
                <Badge variant="outline" className="border-border/70 bg-transparent text-primary font-mono text-[10px]">
                  {view.badge}
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {statusOk && (
                <Badge variant="outline" className="border-border/70 bg-transparent text-primary text-success font-mono text-[11px]">
                  {durationMs != null ? `Success · ${durationMs} ms` : "Success"}
                </Badge>
              )}
              {uniqueRowActions.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {uniqueRowActions.map((action) => (
                    <Button
                      key={action.method}
                      type="button"
                      size="xs"
                      variant={action.kind === "destructive" ? "destructive" : "outline"}
                      onClick={() => openActionDialog(action, view.record)}
                    >
                      {action.label}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </CardHeader>

          <Table>
            <TableHeader>
              <TableRow className="bg-muted/35 hover:bg-muted/35">
                <TableHead className="h-9 w-48 font-mono text-[11px] font-medium text-muted-foreground">
                  Field
                </TableHead>
                <TableHead className="h-9 font-mono text-[11px] font-medium text-muted-foreground">
                  Value
                </TableHead>
                <TableHead className="h-9 w-12 text-right font-mono text-[11px] font-medium text-muted-foreground" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {Object.entries(view.record).map(([key, val]) => {
                const plain = formatCellPlainText(val)
                return (
                  <TableRow key={key}>
                    <TableCell className="py-2.5 font-mono text-xs text-muted-foreground">
                      {key}
                    </TableCell>
                    <TableCell className="py-2.5 break-all text-xs text-foreground">
                      <CellValue value={val} fieldName={key} />
                    </TableCell>
                    <TableCell className="py-2 pr-3 text-right">
                      <CopyButton value={plain} size="icon-xs" variant="ghost" />
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Card className="py-3">
              <CardHeader className="px-4 py-0">
                <CardDescription className="text-[11px]">Records</CardDescription>
                <CardTitle className="font-mono text-xl font-semibold tabular-nums">
                  {view.rows.length}
                </CardTitle>
                <p className="text-[11px] text-muted-foreground">
                  {filteredIndexedRows.length === view.rows.length
                    ? "All records loaded"
                    : `${filteredIndexedRows.length} matching filter`}
                </p>
              </CardHeader>
            </Card>

            <Card className="py-3">
              <CardHeader className="px-4 py-0">
                <CardDescription className="text-[11px]">Schema Columns</CardDescription>
                <CardTitle className="font-mono text-xl font-semibold tabular-nums">
                  {view.columns.length}
                </CardTitle>
                <p className="text-[11px] text-muted-foreground">
                  {visibleColumns.length} currently visible
                </p>
              </CardHeader>
            </Card>

            <Card className="py-3">
              <CardHeader className="px-4 py-0">
                <CardDescription className="text-[11px]">Row Actions</CardDescription>
                <CardTitle className="font-mono text-xl font-semibold tabular-nums">
                  {rowActions.length}
                </CardTitle>
                <p className="truncate text-[11px] text-muted-foreground">
                  {rowActions.length > 0
                    ? rowActions.slice(0, 3).map((a) => a.label).join(" · ")
                    : "Read-only dataset"}
                </p>
              </CardHeader>
            </Card>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative min-w-[200px] flex-1 max-w-xs">
                <Icon
                  icon={SearchGlassIcon}
                  className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setPage(1)
                  }}
                  placeholder="Filter rows..."
                  className="h-8 pl-8 text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 text-xs"
                      />
                    }
                  >
                    <Icon icon={Columns2GlassIcon} className="size-3.5 text-muted-foreground" />
                    <span>Customize Columns</span>
                    <Icon icon={ChevronDownGlassIcon} className="size-3 text-muted-foreground" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    {view.columns.map((col) => (
                      <DropdownMenuCheckboxItem
                        key={col}
                        checked={!hiddenColumns.includes(col)}
                        onCheckedChange={(checked) => toggleColumn(col, Boolean(checked))}
                        className="font-mono text-xs"
                      >
                        {col}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                {createActionName && onOpenCreateAction && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onOpenCreateAction(createActionName)}
                    className="h-8 gap-1.5 text-xs"
                  >
                    <Icon icon={PlusGlassIcon} className="size-3.5" />
                    <span>{createActionLabel || "Add Record"}</span>
                  </Button>
                )}
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-border/80 bg-card">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/35 hover:bg-muted/35">
                    <TableHead className="w-9 px-3">
                      <Checkbox
                        checked={allPageSelected}
                        onCheckedChange={(checked) => toggleAllOnPage(Boolean(checked))}
                        aria-label="Select all rows on page"
                      />
                    </TableHead>
                    {visibleColumns.map((col) => (
                      <TableHead
                        key={col}
                        className="h-9 font-mono text-[11px] font-medium text-muted-foreground"
                      >
                        {col}
                      </TableHead>
                    ))}
                    {uniqueRowActions.length > 0 && (
                      <TableHead className="h-9 w-12 text-right font-mono text-[11px] font-medium text-muted-foreground" />
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageRows.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={visibleColumns.length + (rowActions.length > 0 ? 2 : 1)}
                        className="h-24 text-center text-xs text-muted-foreground"
                      >
                        No matching records
                      </TableCell>
                    </TableRow>
                  ) : (
                    pageRows.map(({ row, idx }) => (
                      <TableRow
                        key={idx}
                        data-state={selectedRows.includes(idx) ? "selected" : undefined}
                      >
                        <TableCell className="w-9 px-3">
                          <Checkbox
                            checked={selectedRows.includes(idx)}
                            onCheckedChange={(checked) => toggleRow(idx, Boolean(checked))}
                            aria-label={`Select row ${idx + 1}`}
                          />
                        </TableCell>
                        {visibleColumns.map((col) => (
                          <TableCell key={col} className="py-2.5">
                            <CellValue value={row[col]} fieldName={col} />
                          </TableCell>
                        ))}
                        {uniqueRowActions.length > 0 && (
                          <TableCell className="py-2 pr-3 text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                render={
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-xs"
                                    aria-label="Row actions"
                                  />
                                }
                              >
                                <Icon
                                  icon={EllipsisVerticalGlassIcon}
                                  className="size-3.5"
                                />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-48">
                                {uniqueRowActions.map((action) => (
                                  <DropdownMenuItem
                                    key={action.method}
                                    variant={
                                      action.kind === "destructive"
                                        ? "destructive"
                                        : "default"
                                    }
                                    onClick={() => openActionDialog(action, row)}
                                    className="justify-between text-xs"
                                  >
                                    <span>{action.label}</span>
                                    <span className="font-mono text-[10px] opacity-60">
                                      {action.kind === "query"
                                        ? "QRY"
                                        : action.kind === "destructive"
                                          ? "DEL"
                                          : "UPD"}
                                    </span>
                                  </DropdownMenuItem>
                                ))}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-muted-foreground">
              <span>
                {selectedRows.length} of {filteredIndexedRows.length} row(s) selected.
              </span>

              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">Rows per page</span>
                  <Select
                    value={String(pageSize)}
                    onValueChange={(val) => {
                      if (!val) return
                      setPageSize(Number(val))
                      setPage(1)
                    }}
                  >
                    <SelectTrigger size="sm" className="h-7 w-16 font-mono text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="end">
                      {["10", "20", "50"].map((n) => (
                        <SelectItem key={n} value={n} className="font-mono text-xs">
                          {n}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <span className="font-medium text-foreground">
                  Page {safePage} of {totalPages}
                </span>

                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    disabled={safePage <= 1}
                    onClick={() => setPage(1)}
                    aria-label="First page"
                  >
                    <Icon icon={ChevronFirstGlassIcon} className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous page"
                  >
                    <Icon icon={ChevronLeftGlassIcon} className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    aria-label="Next page"
                  >
                    <Icon icon={ChevronRightGlassIcon} className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage(totalPages)}
                    aria-label="Last page"
                  >
                    <Icon icon={ChevronLastGlassIcon} className="size-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <AlertDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open && !executing) {
            setPending(null)
            setConfirmInput("")
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-base">
              {pending?.action.kind === "destructive" && (
                <Icon
                  icon={TriangleAlertGlassIcon}
                  className="size-4 shrink-0 text-destructive"
                />
              )}
              <span>
                {pending?.action.label} —{" "}
                <span className="font-mono">{pending?.action.method}</span>
              </span>
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pending?.action.kind === "destructive"
                ? "This action modifies or deletes live canister state and cannot be undone."
                : pending?.action.kind === "update"
                  ? "This update call will send a signed transaction to the canister."
                  : "Execute this read-only canister query with the arguments below."}
            </AlertDialogDescription>
          </AlertDialogHeader>

          {pending && (
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    Parameters
                  </span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "font-mono text-[10px]",
                      actionVerbBadgeClass(pending.action)
                    )}
                  >
                    {pending.action.kind === "query"
                      ? "QRY"
                      : pending.action.kind === "destructive"
                        ? "DEL"
                        : "UPD"}
                  </Badge>
                </div>
                {(paramSpecsByMethod.get(pending.action.method) ?? []).length > 0 ? (
                  <dl className="max-h-40 space-y-1.5 overflow-auto rounded-lg border border-border/70 bg-muted/25 p-2.5">
                    {(paramSpecsByMethod.get(pending.action.method) ?? []).map((p) => (
                      <div
                        key={p.name}
                        className="flex items-start justify-between gap-3 text-xs"
                      >
                        <dt className="shrink-0 font-medium text-muted-foreground">
                          {p.label}
                        </dt>
                        <dd className="min-w-0 break-all text-right font-mono text-foreground">
                          {formatCellPlainText(pending.values[p.name])}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="rounded-lg border border-border/60 bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
                    No input parameters required.
                  </p>
                )}
              </div>

              {requiresDeleteWord && (
                <Field className="gap-1.5 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                  <FieldLabel className="text-xs font-medium text-foreground">
                    Type <span className="font-mono font-semibold text-destructive">delete</span> to confirm
                  </FieldLabel>
                  <Input
                    value={confirmInput}
                    onChange={(e) => setConfirmInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && confirmReady) {
                        e.preventDefault()
                        void handleConfirmExecute()
                      }
                    }}
                    placeholder="delete"
                    disabled={executing}
                    className="h-8 font-mono text-xs"
                  />
                </Field>
              )}
            </div>
          )}

          <AlertDialogFooter className="sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={executing}
              onClick={handleEditInForm}
              className="gap-1.5"
            >
              <Icon icon={PencilGlassIcon} className="size-3.5" />
              <span>Edit in Form</span>
            </Button>
            <ButtonGroup>
              <AlertDialogCancel disabled={executing}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                variant={
                  pending?.action.kind === "destructive" ? "destructive" : "default"
                }
                disabled={executing || !confirmReady}
                onClick={() => void handleConfirmExecute()}
              >
                {executing && <Spinner data-icon="inline-start" />}
                {executing
                  ? "Running..."
                  : `Confirm ${pending?.action.label ?? "Run"}`}
              </AlertDialogAction>
            </ButtonGroup>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
