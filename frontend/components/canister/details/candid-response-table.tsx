"use client"

import { useMemo, useState } from "react"
import {
  EllipsisVerticalGlassIcon,
  PencilGlassIcon,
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
  rowActions: RowActionSpec[]
  paramSpecsByMethod: Map<string, CandidParamSpec[]>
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
  if (Array.isArray(value)) {
    return `[${value.map(formatCellPlainText).join(", ")}]`
  }
  return safeJsonStringify(value)
}

function formatAutoTimestamp(fieldName: string | undefined, value: unknown): string | null {
  if (!isTimestampFieldName(fieldName)) return null
  if (typeof value !== "bigint" && typeof value !== "number") return null
  const str = String(value)
  const asNs = timestampToDate(str, "ns")
  if (asNs) return asNs.toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })
  const asMs = timestampToDate(str, "ms")
  if (asMs) return asMs.toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })
  const asSec = timestampToDate(str, "s")
  if (asSec) return asSec.toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })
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
        className={cn(
          "font-mono text-[10px]",
          value
            ? "border-success/40 bg-success/10 text-success"
            : "border-border bg-muted/40 text-muted-foreground"
        )}
      >
        {value ? "true" : "false"}
      </Badge>
    )
  }

  if (typeof value === "object" && "__variant" in (value as Record<string, unknown>)) {
    const v = value as { __variant: string; value?: unknown }
    const lower = v.__variant.toLowerCase()
    const isDanger = lower === "err" || lower === "tombstoned" || lower === "revoked" || lower === "disabled"
    const isOk = lower === "ok" || lower === "active" || lower === "public"
    return (
      <div className="inline-flex items-center gap-1.5">
        <Badge
          variant="outline"
          className={cn(
            "font-mono text-[10px]",
            isDanger
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : isOk
                ? "border-success/40 bg-success/10 text-success"
                : "border-info/40 bg-info/10 text-info"
          )}
        >
          {v.__variant}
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
  rowActions,
  paramSpecsByMethod,
  onExecuteRowAction,
  onPrefillInForm,
}: CandidResponseTableProps) {
  const [search, setSearch] = useState("")
  const [pending, setPending] = useState<PendingRowAction | null>(null)
  const [confirmInput, setConfirmInput] = useState("")
  const [executing, setExecuting] = useState(false)

  const openActionDialog = (action: RowActionSpec, row: Record<string, unknown>) => {
    const targetParams = paramSpecsByMethod.get(action.method) ?? []
    const values = action.buildValues(row, targetParams)
    const argsPreview = serializeArgsToCandid(targetParams, values)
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

  const filteredRows = useMemo(() => {
    if (view.mode !== "table") return []
    const q = search.trim().toLowerCase()
    if (!q) return view.rows
    return view.rows.filter((row) =>
      view.columns.some((col) =>
        formatCellPlainText(row[col]).toLowerCase().includes(q)
      )
    )
  }, [view, search])

  const requiresDeleteWord = Boolean(pending?.action.requiresTypedConfirm)
  const confirmReady =
    !requiresDeleteWord || confirmInput.trim().toLowerCase() === "delete"

  return (
    <div className="space-y-3">
      {view.mode === "detail" ? (
        <div className="space-y-3 rounded-lg border border-border/70 bg-background/50 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-foreground">
                {sourceMethodName}
              </span>
              {view.badge && (
                <Badge variant="outline" className="font-mono text-[10px]">
                  {view.badge}
                </Badge>
              )}
            </div>
            {rowActions.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {rowActions.map((action) => (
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

          <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {Object.entries(view.record).map(([key, val]) => {
              const plain = formatCellPlainText(val)
              return (
                <div
                  key={key}
                  className="flex items-start justify-between gap-2 rounded-md border border-border/50 bg-card/60 px-2.5 py-2"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <dt className="truncate font-mono text-[11px] text-muted-foreground">
                      {key}
                    </dt>
                    <dd className="break-all text-xs text-foreground">
                      <CellValue value={val} fieldName={key} />
                    </dd>
                  </div>
                  <CopyButton value={plain} size="icon-xs" variant="ghost" />
                </div>
              )
            })}
          </dl>
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative min-w-[180px] flex-1 max-w-xs">
              <Icon
                icon={SearchGlassIcon}
                className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter rows..."
                className="h-7.5 pl-8 text-xs"
              />
            </div>
            <Badge variant="outline" className="font-mono text-[11px]">
              {filteredRows.length === view.rows.length
                ? `${view.rows.length} rows`
                : `${filteredRows.length} / ${view.rows.length} rows`}
            </Badge>
          </div>

          <div className="overflow-hidden rounded-lg border border-border/70 bg-background/50">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  {view.columns.map((col) => (
                    <TableHead
                      key={col}
                      className="h-8 font-mono text-[11px] text-muted-foreground"
                    >
                      {col}
                    </TableHead>
                  ))}
                  {rowActions.length > 0 && (
                    <TableHead className="h-8 text-right font-mono text-[11px] text-muted-foreground">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={view.columns.length + (rowActions.length > 0 ? 1 : 0)}
                      className="h-20 text-center text-xs text-muted-foreground"
                    >
                      No matching records
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRows.map((row, rowIndex) => (
                    <TableRow key={rowIndex}>
                      {view.columns.map((col) => (
                        <TableCell key={col} className="py-2">
                          <CellValue value={row[col]} fieldName={col} />
                        </TableCell>
                      ))}
                      {rowActions.length > 0 && (
                        <TableCell className="py-1.5 text-right">
                          {rowActions.length <= 2 ? (
                            <div className="inline-flex items-center justify-end gap-1">
                              {rowActions.map((action) => (
                                <Button
                                  key={action.method}
                                  type="button"
                                  size="xs"
                                  variant={
                                    action.kind === "destructive"
                                      ? "destructive"
                                      : "outline"
                                  }
                                  onClick={() => openActionDialog(action, row)}
                                >
                                  {action.label}
                                </Button>
                              ))}
                            </div>
                          ) : (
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
                              <DropdownMenuContent align="end" className="w-44">
                                {rowActions.map((action) => (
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
                                      {action.kind === "query" ? "QRY" : action.kind === "destructive" ? "DEL" : "UPD"}
                                    </span>
                                  </DropdownMenuItem>
                                ))}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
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
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    Candid Arguments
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
                <pre className="max-h-36 overflow-auto rounded-lg border border-border/70 bg-muted/30 p-2.5 font-mono text-xs text-foreground">
                  {pending.argsPreview}
                </pre>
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
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <AlertDialogCancel disabled={executing}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                variant={
                  pending?.action.kind === "destructive" ? "destructive" : "default"
                }
                disabled={executing || !confirmReady}
                onClick={() => void handleConfirmExecute()}
              >
                {executing
                  ? "Running..."
                  : `Confirm ${pending?.action.label ?? "Run"}`}
              </AlertDialogAction>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
