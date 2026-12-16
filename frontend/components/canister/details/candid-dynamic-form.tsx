"use client"

import { useRef } from "react"
import { DeleteGlassIcon, PlusGlassIcon, UploadGlassIcon } from "@thesvg/ui-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  defaultValueForType,
  describeCandidType,
  type CandidBlobValue,
  type CandidOptValue,
  type CandidParamSpec,
  type CandidTypeNode,
  type CandidVariantValue,
} from "@/lib/canister/candidSchema"
import { cn } from "@/lib/ui/utils"

type CandidDynamicFormProps = {
  params: CandidParamSpec[]
  values: Record<string, unknown>
  onChange: (next: Record<string, unknown>) => void
  callerPrincipal?: string
  disabled?: boolean
  onSubmitShortcut?: () => void
}

type CandidFieldProps = {
  label?: string
  type: CandidTypeNode
  value: unknown
  onChange: (next: unknown) => void
  callerPrincipal?: string
  disabled?: boolean
  onSubmitShortcut?: () => void
  depth?: number
}

function normalizeBlobValue(value: unknown): CandidBlobValue {
  if (value && typeof value === "object" && "mode" in value) {
    const raw = value as CandidBlobValue
    return {
      mode: raw.mode === "hex" || raw.mode === "file" ? raw.mode : "utf8",
      text: typeof raw.text === "string" ? raw.text : "",
      bytes: Array.isArray(raw.bytes) ? raw.bytes : undefined,
      fileName: typeof raw.fileName === "string" ? raw.fileName : undefined,
    }
  }
  return {
    mode: "utf8",
    text: typeof value === "string" ? value : "",
  }
}

function BlobField({
  value,
  onChange,
  disabled,
  onSubmitShortcut,
}: {
  value: unknown
  onChange: (next: unknown) => void
  disabled?: boolean
  onSubmitShortcut?: () => void
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const blobVal = normalizeBlobValue(value)

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return
    const buffer = await file.arrayBuffer()
    const bytes = Array.from(new Uint8Array(buffer))
    onChange({
      mode: "file",
      text: "",
      bytes,
      fileName: file.name,
    } satisfies CandidBlobValue)
  }

  return (
    <div className="space-y-1.5 rounded-lg border border-border/70 bg-background/50 p-2">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center rounded-md border border-border/60 bg-background p-0.5">
          {(["utf8", "hex", "file"] as const).map((modeOption) => (
            <button
              key={modeOption}
              type="button"
              disabled={disabled}
              onClick={() =>
                onChange({
                  ...blobVal,
                  mode: modeOption,
                } satisfies CandidBlobValue)
              }
              className={cn(
                "rounded px-2 py-0.5 text-[11px] font-medium uppercase transition-colors",
                blobVal.mode === modeOption
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {modeOption === "utf8" ? "Text" : modeOption === "hex" ? "Hex" : "File"}
            </button>
          ))}
        </div>
        {blobVal.mode === "file" && (
          <Button
            type="button"
            variant="outline"
            size="xs"
            disabled={disabled}
            onClick={() => fileInputRef.current?.click()}
            className="gap-1.5"
          >
            <Icon icon={UploadGlassIcon} className="size-3" />
            <span>{blobVal.fileName ? "Replace file" : "Choose file"}</span>
          </Button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          const picked = e.target.files?.[0]
          void handleFileChange(picked)
          e.target.value = ""
        }}
      />

      {blobVal.mode === "file" ? (
        <div className="flex items-center justify-between rounded-md border border-dashed border-border/70 bg-muted/20 px-2.5 py-2 text-xs">
          <span className="truncate font-mono text-foreground">
            {blobVal.fileName ?? "No file selected"}
          </span>
          <Badge variant="outline" className="font-mono text-[10px]">
            {blobVal.bytes ? `${blobVal.bytes.length} bytes` : "0 bytes"}
          </Badge>
        </div>
      ) : (
        <Input
          value={blobVal.text}
          disabled={disabled}
          onChange={(e) =>
            onChange({
              ...blobVal,
              text: e.target.value,
            } satisfies CandidBlobValue)
          }
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && onSubmitShortcut) {
              e.preventDefault()
              onSubmitShortcut()
            }
          }}
          placeholder={blobVal.mode === "hex" ? "0a ff 1c..." : "UTF-8 payload..."}
          className="h-8 font-mono text-xs"
        />
      )}
    </div>
  )
}

function CandidTypeField({
  label,
  type,
  value,
  onChange,
  callerPrincipal,
  disabled,
  onSubmitShortcut,
  depth = 0,
}: CandidFieldProps) {
  const handleShortcutKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && onSubmitShortcut) {
      e.preventDefault()
      onSubmitShortcut()
    }
  }

  const renderControl = () => {
    if (type.kind === "blob") {
      return (
        <BlobField
          value={value}
          onChange={onChange}
          disabled={disabled}
          onSubmitShortcut={onSubmitShortcut}
        />
      )
    }

    if (type.kind === "primitive") {
      if (type.prim === "null" || type.prim === "reserved" || type.prim === "empty") {
        return (
          <div className="flex items-center gap-2 rounded-md border border-border/60 bg-muted/20 px-2.5 py-1.5 text-xs text-muted-foreground">
            <Badge variant="outline" className="font-mono text-[10px]">
              {type.prim}
            </Badge>
            <span>No input required</span>
          </div>
        )
      }

      if (type.prim === "bool") {
        const checked = Boolean(value)
        return (
          <div className="flex items-center gap-2.5 rounded-md border border-border/60 bg-background/50 px-2.5 py-1.5">
            <Switch
              size="sm"
              checked={checked}
              onCheckedChange={(nextChecked) => onChange(Boolean(nextChecked))}
              disabled={disabled}
            />
            <span className="font-mono text-xs text-foreground">
              {checked ? "true" : "false"}
            </span>
          </div>
        )
      }

      if (type.prim === "principal") {
        return (
          <div className="flex items-center gap-1.5">
            <Input
              value={typeof value === "string" ? value : ""}
              disabled={disabled}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleShortcutKeyDown}
              placeholder="aaaaa-aa"
              className="h-8 flex-1 font-mono text-xs"
            />
            {callerPrincipal && (
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={disabled}
                onClick={() => onChange(callerPrincipal)}
                className="shrink-0 font-mono text-[11px]"
              >
                Me
              </Button>
            )}
          </div>
        )
      }

      const isFloat = type.prim === "float32" || type.prim === "float64"
      const isInteger =
        type.prim.startsWith("nat") || type.prim.startsWith("int")

      return (
        <Input
          type={isFloat ? "number" : "text"}
          step={isFloat ? "any" : undefined}
          inputMode={isInteger || isFloat ? "numeric" : undefined}
          value={value == null ? "" : String(value)}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleShortcutKeyDown}
          placeholder={isInteger ? "0" : isFloat ? "0.0" : "Enter text..."}
          className={cn(
            "h-8 text-xs",
            (isInteger || isFloat) && "font-mono"
          )}
        />
      )
    }

    if (type.kind === "opt") {
      const optVal: CandidOptValue =
        value && typeof value === "object" && "enabled" in value
          ? (value as CandidOptValue)
          : { enabled: false, value: defaultValueForType(type.inner) }

      return (
        <div className="space-y-2 rounded-lg border border-border/70 bg-background/50 p-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Switch
                size="sm"
                checked={optVal.enabled}
                disabled={disabled}
                onCheckedChange={(checked) =>
                  onChange({
                    enabled: Boolean(checked),
                    value:
                      optVal.value !== undefined
                        ? optVal.value
                        : defaultValueForType(type.inner),
                  } satisfies CandidOptValue)
                }
              />
              <span className="font-mono text-xs text-muted-foreground">
                {optVal.enabled ? "Some value" : "null"}
              </span>
            </div>
            <Badge variant="outline" className="font-mono text-[10px]">
              opt
            </Badge>
          </div>
          {optVal.enabled && (
            <div className="border-t border-border/50 pt-2">
              <CandidTypeField
                type={type.inner}
                value={optVal.value}
                onChange={(nextInner) =>
                  onChange({
                    enabled: true,
                    value: nextInner,
                  } satisfies CandidOptValue)
                }
                callerPrincipal={callerPrincipal}
                disabled={disabled}
                onSubmitShortcut={onSubmitShortcut}
                depth={depth + 1}
              />
            </div>
          )}
        </div>
      )
    }

    if (type.kind === "variant") {
      const firstCase = type.cases[0] ?? { tag: "", type: null }
      const variantVal: CandidVariantValue =
        value && typeof value === "object" && "tag" in value
          ? (value as CandidVariantValue)
          : {
              tag: firstCase.tag,
              value: firstCase.type ? defaultValueForType(firstCase.type) : null,
            }
      const activeCase =
        type.cases.find((c) => c.tag === variantVal.tag) ?? firstCase

      return (
        <div className="space-y-2 rounded-lg border border-border/70 bg-background/50 p-2.5">
          <Select
            value={activeCase.tag}
            disabled={disabled}
            onValueChange={(nextTag) => {
              if (!nextTag) return
              const chosen = type.cases.find((c) => c.tag === nextTag)
              onChange({
                tag: nextTag,
                value: chosen?.type ? defaultValueForType(chosen.type) : null,
              } satisfies CandidVariantValue)
            }}
          >
            <SelectTrigger size="sm" className="h-8 w-full font-mono text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {type.cases.map((c) => (
                <SelectItem key={c.tag} value={c.tag} className="font-mono text-xs">
                  {c.tag}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {activeCase.type && (
            <div className="border-t border-border/50 pt-2">
              <CandidTypeField
                label={activeCase.tag}
                type={activeCase.type}
                value={variantVal.value}
                onChange={(nextInner) =>
                  onChange({
                    tag: activeCase.tag,
                    value: nextInner,
                  } satisfies CandidVariantValue)
                }
                callerPrincipal={callerPrincipal}
                disabled={disabled}
                onSubmitShortcut={onSubmitShortcut}
                depth={depth + 1}
              />
            </div>
          )}
        </div>
      )
    }

    if (type.kind === "record") {
      const recordObj =
        value && typeof value === "object" && !Array.isArray(value)
          ? (value as Record<string, unknown>)
          : {}
      return (
        <div className="space-y-2.5 rounded-lg border border-border/70 bg-background/50 p-2.5">
          {type.fields.map((field) => (
            <CandidTypeField
              key={field.name}
              label={field.isTuple ? undefined : field.name}
              type={field.type}
              value={
                field.name in recordObj
                  ? recordObj[field.name]
                  : defaultValueForType(field.type)
              }
              onChange={(nextFieldVal) =>
                onChange({
                  ...recordObj,
                  [field.name]: nextFieldVal,
                })
              }
              callerPrincipal={callerPrincipal}
              disabled={disabled}
              onSubmitShortcut={onSubmitShortcut}
              depth={depth + 1}
            />
          ))}
        </div>
      )
    }

    if (type.kind === "vec") {
      const items = Array.isArray(value) ? value : []
      return (
        <div className="space-y-2 rounded-lg border border-border/70 bg-background/50 p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-muted-foreground">
              {items.length} {items.length === 1 ? "item" : "items"}
            </span>
            <Button
              type="button"
              variant="outline"
              size="xs"
              disabled={disabled}
              onClick={() => onChange([...items, defaultValueForType(type.inner)])}
              className="gap-1"
            >
              <Icon icon={PlusGlassIcon} className="size-3" />
              <span>Add</span>
            </Button>
          </div>
          {items.length > 0 && (
            <div className="space-y-2 border-t border-border/50 pt-2">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <CandidTypeField
                      type={type.inner}
                      value={item}
                      onChange={(nextItem) => {
                        const copy = [...items]
                        copy[idx] = nextItem
                        onChange(copy)
                      }}
                      callerPrincipal={callerPrincipal}
                      disabled={disabled}
                      onSubmitShortcut={onSubmitShortcut}
                      depth={depth + 1}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    disabled={disabled}
                    aria-label={`Remove item ${idx + 1}`}
                    onClick={() => {
                      const copy = [...items]
                      copy.splice(idx, 1)
                      onChange(copy)
                    }}
                    className="mt-1 shrink-0 text-muted-foreground hover:text-destructive"
                  >
                    <Icon icon={DeleteGlassIcon} className="size-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )
    }

    return (
      <Textarea
        value={typeof value === "string" ? value : ""}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleShortcutKeyDown}
        placeholder={type.kind === "unknown" ? type.raw : "Candid value"}
        className="min-h-[60px] font-mono text-xs"
      />
    )
  }

  return (
    <div className="space-y-1.5">
      {label !== undefined && (
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-medium text-foreground">
            {label}
          </span>
          <span className="max-w-[55%] truncate font-mono text-[10px] text-muted-foreground">
            {describeCandidType(type)}
          </span>
        </div>
      )}
      {renderControl()}
    </div>
  )
}

export function CandidDynamicForm({
  params,
  values,
  onChange,
  callerPrincipal,
  disabled,
  onSubmitShortcut,
}: CandidDynamicFormProps) {
  if (params.length === 0) {
    return (
      <div className="flex h-full min-h-[76px] items-center justify-center rounded-lg border border-dashed border-border/60 bg-background/40 px-4 py-3 text-center">
        <p className="text-xs text-muted-foreground">
          No parameters required. Click <span className="font-medium text-foreground">Send</span> to execute.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {params.map((param) => (
        <CandidTypeField
          key={param.name}
          label={param.label}
          type={param.type}
          value={
            param.name in values
              ? values[param.name]
              : defaultValueForType(param.type)
          }
          onChange={(nextVal) =>
            onChange({
              ...values,
              [param.name]: nextVal,
            })
          }
          callerPrincipal={callerPrincipal}
          disabled={disabled}
          onSubmitShortcut={onSubmitShortcut}
        />
      ))}
    </div>
  )
}
