import { Principal } from "@icp-sdk/core/principal"

export type CandidPrim =
  | "text"
  | "principal"
  | "nat"
  | "int"
  | "nat8"
  | "nat16"
  | "nat32"
  | "nat64"
  | "int8"
  | "int16"
  | "int32"
  | "int64"
  | "float32"
  | "float64"
  | "bool"
  | "null"
  | "reserved"
  | "empty"

export type CandidTypeNode =
  | { kind: "primitive"; prim: CandidPrim }
  | { kind: "blob" }
  | { kind: "opt"; inner: CandidTypeNode }
  | { kind: "vec"; inner: CandidTypeNode }
  | { kind: "record"; fields: { name: string; type: CandidTypeNode; isTuple?: boolean }[] }
  | { kind: "variant"; cases: { tag: string; type: CandidTypeNode | null }[] }
  | { kind: "unknown"; raw: string }

export type CandidParamSpec = {
  name: string
  label: string
  type: CandidTypeNode
}

export type CandidOptValue = {
  enabled: boolean
  value: unknown
}

export type CandidVariantValue = {
  tag: string
  value: unknown
}

export type CandidBlobValue = {
  mode: "utf8" | "hex" | "file"
  text: string
  bytes?: number[]
  fileName?: string
}

const PRIMITIVES = new Set<string>([
  "text",
  "principal",
  "nat",
  "int",
  "nat8",
  "nat16",
  "nat32",
  "nat64",
  "int8",
  "int16",
  "int32",
  "int64",
  "float32",
  "float64",
  "bool",
  "null",
  "reserved",
  "empty",
])

function stripDidComments(src: string): string {
  let out = ""
  let inString = false
  let escaped = false
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    const next = src[i + 1]
    if (inString) {
      out += ch
      if (escaped) {
        escaped = false
      } else if (ch === "\\") {
        escaped = true
      } else if (ch === '"') {
        inString = false
      }
      continue
    }
    if (ch === '"') {
      inString = true
      out += ch
      continue
    }
    if (ch === "/" && next === "/") {
      while (i < src.length && src[i] !== "\n") i++
      out += "\n"
      continue
    }
    if (ch === "/" && next === "*") {
      i += 2
      while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) i++
      i++
      continue
    }
    out += ch
  }
  return out
}

function splitTopLevel(src: string, separator: string): string[] {
  const parts: string[] = []
  let current = ""
  let paren = 0
  let brace = 0
  let inString = false
  let escaped = false
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (inString) {
      current += ch
      if (escaped) escaped = false
      else if (ch === "\\") escaped = true
      else if (ch === '"') inString = false
      continue
    }
    if (ch === '"') {
      inString = true
      current += ch
      continue
    }
    if (ch === "(") paren++
    else if (ch === ")") paren--
    else if (ch === "{") brace++
    else if (ch === "}") brace--

    if (ch === separator && paren === 0 && brace === 0) {
      if (current.trim()) parts.push(current.trim())
      current = ""
    } else {
      current += ch
    }
  }
  if (current.trim()) parts.push(current.trim())
  return parts
}

function findMatchingBrace(src: string, openIdx: number): number {
  let depth = 0
  let inString = false
  let escaped = false
  for (let i = openIdx; i < src.length; i++) {
    const ch = src[i]
    if (inString) {
      if (escaped) escaped = false
      else if (ch === "\\") escaped = true
      else if (ch === '"') inString = false
      continue
    }
    if (ch === '"') {
      inString = true
      continue
    }
    if (ch === "{") depth++
    else if (ch === "}") {
      depth--
      if (depth === 0) return i
    }
  }
  return -1
}

export function extractTypeAliases(didText?: string | null): Map<string, string> {
  const aliases = new Map<string, string>()
  if (!didText) return aliases
  const cleaned = stripDidComments(didText)
  const statements = splitTopLevel(cleaned, ";")
  for (const stmt of statements) {
    const m = stmt.match(/^type\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*([\s\S]+)$/)
    if (m) {
      aliases.set(m[1], m[2].trim())
    }
  }
  return aliases
}

export function resolveCandidType(
  rawExpr: string,
  aliases: Map<string, string>,
  seen: Set<string> = new Set()
): CandidTypeNode {
  const expr = rawExpr.trim()
  if (!expr) return { kind: "unknown", raw: rawExpr }
  if (expr === "blob") return { kind: "blob" }
  if (PRIMITIVES.has(expr)) {
    return { kind: "primitive", prim: expr as CandidPrim }
  }

  if (aliases.has(expr)) {
    if (seen.has(expr)) return { kind: "unknown", raw: expr }
    const nextSeen = new Set(seen)
    nextSeen.add(expr)
    return resolveCandidType(aliases.get(expr)!, aliases, nextSeen)
  }

  const optMatch = expr.match(/^opt\s+([\s\S]+)$/)
  if (optMatch) {
    return { kind: "opt", inner: resolveCandidType(optMatch[1], aliases, seen) }
  }

  const vecMatch = expr.match(/^vec\s+([\s\S]+)$/)
  if (vecMatch) {
    const inner = resolveCandidType(vecMatch[1], aliases, seen)
    if (inner.kind === "primitive" && inner.prim === "nat8") {
      return { kind: "blob" }
    }
    return { kind: "vec", inner }
  }

  if (expr.startsWith("record")) {
    const open = expr.indexOf("{")
    const close = open >= 0 ? findMatchingBrace(expr, open) : -1
    if (open >= 0 && close > open) {
      const inner = expr.slice(open + 1, close)
      const items = splitTopLevel(inner, ";")
      const fields = items.map((item, idx) => {
        const colonIdx = findTopLevelColon(item)
        if (colonIdx === -1) {
          return {
            name: String(idx),
            type: resolveCandidType(item, aliases, seen),
            isTuple: true,
          }
        }
        const rawName = item.slice(0, colonIdx).trim().replace(/^"|"$/g, "")
        const rawType = item.slice(colonIdx + 1).trim()
        return {
          name: rawName,
          type: resolveCandidType(rawType, aliases, seen),
        }
      })
      return { kind: "record", fields }
    }
  }

  if (expr.startsWith("variant")) {
    const open = expr.indexOf("{")
    const close = open >= 0 ? findMatchingBrace(expr, open) : -1
    if (open >= 0 && close > open) {
      const inner = expr.slice(open + 1, close)
      const items = splitTopLevel(inner, ";")
      const cases = items.map((item) => {
        const colonIdx = findTopLevelColon(item)
        if (colonIdx === -1) {
          return {
            tag: item.trim().replace(/^"|"$/g, ""),
            type: null,
          }
        }
        const tag = item.slice(0, colonIdx).trim().replace(/^"|"$/g, "")
        const rawType = item.slice(colonIdx + 1).trim()
        const resolved = resolveCandidType(rawType, aliases, seen)
        return {
          tag,
          type: resolved.kind === "primitive" && resolved.prim === "null" ? null : resolved,
        }
      })
      return { kind: "variant", cases }
    }
  }

  return { kind: "unknown", raw: expr }
}

function findTopLevelColon(src: string): number {
  let paren = 0
  let brace = 0
  let inString = false
  let escaped = false
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (inString) {
      if (escaped) escaped = false
      else if (ch === "\\") escaped = true
      else if (ch === '"') inString = false
      continue
    }
    if (ch === '"') {
      inString = true
      continue
    }
    if (ch === "(") paren++
    else if (ch === ")") paren--
    else if (ch === "{") brace++
    else if (ch === "}") brace--
    else if (ch === ":" && paren === 0 && brace === 0) return i
  }
  return -1
}

export function formatParamLabel(name: string): string {
  return name
    .replace(/_/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase())
}

export function describeCandidType(node: CandidTypeNode): string {
  switch (node.kind) {
    case "primitive":
      return node.prim
    case "blob":
      return "blob"
    case "opt":
      return `opt ${describeCandidType(node.inner)}`
    case "vec":
      return `vec ${describeCandidType(node.inner)}`
    case "record":
      return node.fields.length === 0 ? "record {}" : `record (${node.fields.length})`
    case "variant":
      return `variant (${node.cases.length})`
    case "unknown":
      return node.raw
  }
}

export function parseMethodParams(
  didText: string | null | undefined,
  argsSignature: string
): CandidParamSpec[] {
  const trimmed = argsSignature.trim()
  if (!trimmed || trimmed === "()") return []
  const inner =
    trimmed.startsWith("(") && trimmed.endsWith(")")
      ? trimmed.slice(1, -1).trim()
      : trimmed
  if (!inner) return []

  const aliases = extractTypeAliases(didText)
  const rawParams = splitTopLevel(inner, ",")

  return rawParams.map((entry, idx) => {
    const colonIdx = findTopLevelColon(entry)
    if (colonIdx === -1) {
      const name = `arg${idx}`
      return {
        name,
        label: `Arg ${idx + 1}`,
        type: resolveCandidType(entry, aliases),
      }
    }
    const name = entry.slice(0, colonIdx).trim().replace(/^"|"$/g, "")
    const typeExpr = entry.slice(colonIdx + 1).trim()
    return {
      name,
      label: formatParamLabel(name),
      type: resolveCandidType(typeExpr, aliases),
    }
  })
}

export function defaultValueForType(type: CandidTypeNode): unknown {
  switch (type.kind) {
    case "primitive":
      switch (type.prim) {
        case "bool":
          return false
        case "null":
        case "reserved":
        case "empty":
          return null
        case "nat":
        case "int":
        case "nat8":
        case "nat16":
        case "nat32":
        case "nat64":
        case "int8":
        case "int16":
        case "int32":
        case "int64":
          return "0"
        case "float32":
        case "float64":
          return "0.0"
        case "principal":
        case "text":
        default:
          return ""
      }
    case "blob":
      return { mode: "utf8", text: "" } satisfies CandidBlobValue
    case "opt":
      return { enabled: false, value: defaultValueForType(type.inner) } satisfies CandidOptValue
    case "vec":
      return []
    case "record": {
      const rec: Record<string, unknown> = {}
      for (const field of type.fields) {
        rec[field.name] = defaultValueForType(field.type)
      }
      return rec
    }
    case "variant": {
      const first = type.cases[0]
      if (!first) return { tag: "", value: null } satisfies CandidVariantValue
      return {
        tag: first.tag,
        value: first.type ? defaultValueForType(first.type) : null,
      } satisfies CandidVariantValue
    }
    case "unknown":
      return ""
  }
}

export function buildDefaultFormValues(params: CandidParamSpec[]): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const param of params) {
    out[param.name] = defaultValueForType(param.type)
  }
  return out
}

function parseHexBytes(hexInput: string): number[] {
  const cleaned = hexInput.replace(/[^0-9a-fA-F]/g, "")
  const bytes: number[] = []
  for (let i = 0; i + 1 < cleaned.length; i += 2) {
    bytes.push(parseInt(cleaned.slice(i, i + 2), 16))
  }
  return bytes
}

export function serializeValueToCandid(type: CandidTypeNode, value: unknown): string {
  switch (type.kind) {
    case "primitive":
      switch (type.prim) {
        case "text":
          return JSON.stringify(typeof value === "string" ? value : String(value ?? ""))
        case "principal": {
          const clean = typeof value === "string" ? value.trim() : String(value ?? "").trim()
          return `principal ${JSON.stringify(clean || "2vxsx-fae")}`
        }
        case "bool":
          return value ? "true" : "false"
        case "null":
        case "reserved":
        case "empty":
          return "null"
        case "float32":
        case "float64": {
          const raw = String(value ?? "0").trim().replaceAll("_", "")
          const num = Number(raw || "0")
          return `${Number.isFinite(num) ? num : 0} : ${type.prim}`
        }
        case "nat":
        case "int":
        case "nat8":
        case "nat16":
        case "nat32":
        case "nat64":
        case "int8":
        case "int16":
        case "int32":
        case "int64": {
          const raw = String(value ?? "0").trim().replaceAll("_", "")
          const safe = /^-?\d+$/.test(raw) ? raw : "0"
          return `${safe} : ${type.prim}`
        }
      }
    case "blob": {
      const bv = (value ?? { mode: "utf8", text: "" }) as CandidBlobValue
      if (bv.mode === "file" && Array.isArray(bv.bytes)) {
        if (bv.bytes.length === 0) return 'blob ""'
        return `vec { ${bv.bytes.map((b) => `${b} : nat8`).join("; ")} }`
      }
      if (bv.mode === "hex") {
        const bytes = parseHexBytes(bv.text || "")
        if (bytes.length === 0) return 'blob ""'
        return `vec { ${bytes.map((b) => `${b} : nat8`).join("; ")} }`
      }
      return `blob ${JSON.stringify(bv.text ?? "")}`
    }
    case "opt": {
      const ov = value as CandidOptValue | undefined
      if (!ov?.enabled) return "null"
      return `opt (${serializeValueToCandid(type.inner, ov.value)})`
    }
    case "vec": {
      const arr = Array.isArray(value) ? value : []
      if (arr.length === 0) return "vec {}"
      return `vec { ${arr.map((item) => serializeValueToCandid(type.inner, item)).join("; ")} }`
    }
    case "record": {
      const rec = (value && typeof value === "object" ? value : {}) as Record<string, unknown>
      if (type.fields.length === 0) return "record {}"
      const parts = type.fields.map((field) => {
        const serialized = serializeValueToCandid(field.type, rec[field.name])
        return `${field.name} = ${serialized}`
      })
      return `record { ${parts.join("; ")} }`
    }
    case "variant": {
      const vv = value as CandidVariantValue | undefined
      const selected = type.cases.find((c) => c.tag === vv?.tag) ?? type.cases[0]
      if (!selected) return "variant {}"
      if (!selected.type) {
        return `variant { ${selected.tag} }`
      }
      return `variant { ${selected.tag} = ${serializeValueToCandid(selected.type, vv?.value)} }`
    }
    case "unknown": {
      const raw = typeof value === "string" ? value.trim() : String(value ?? "").trim()
      return raw || "null"
    }
  }
}

export function serializeArgsToCandid(
  params: CandidParamSpec[],
  values: Record<string, unknown>
): string {
  if (params.length === 0) return "()"
  if (params.length === 1) {
    return `(\n  ${serializeValueToCandid(params[0].type, values[params[0].name])}\n)`
  }
  const lines = params.map((p) => `  ${serializeValueToCandid(p.type, values[p.name])}`)
  return `(\n${lines.join(",\n")}\n)`
}

export type TimestampUnit = "ns" | "ms" | "s"

const EXACT_TIME_FIELD_NAMES = new Set([
  "at",
  "date",
  "time",
  "timestamp",
  "expiry",
  "expires",
  "starts",
  "ends",
  "deadline",
  "until",
  "since",
  "created",
  "updated",
  "expiresat",
  "expireat",
  "startsat",
  "startat",
  "endsat",
  "endat",
  "createdat",
  "updatedat",
  "validuntil",
  "validfrom",
  "scheduledat",
  "scheduleat",
  "deletedat",
  "revokedat",
])

export function isTimestampFieldName(name?: string): boolean {
  if (!name) return false
  const trimmed = name.trim()
  if (!trimmed) return false
  if (EXACT_TIME_FIELD_NAMES.has(trimmed.toLowerCase())) return true
  if (/[a-z](At|Time|Date|Timestamp|Until|Deadline|Since)$/.test(trimmed)) return true
  if (/_(at|time|date|ts|until|deadline)$/i.test(trimmed)) return true
  return false
}

export function timestampToDate(raw: unknown, unit: TimestampUnit): Date | null {
  const text = typeof raw === "string" ? raw.trim() : String(raw ?? "").trim()
  if (!text || !/^-?\d+$/.test(text)) return null
  try {
    const val = BigInt(text)
    if (val <= 0n) return null
    const msBig =
      unit === "ns"
        ? val / 1_000_000n
        : unit === "s"
          ? val * 1_000n
          : val
    const ms = Number(msBig)
    if (!Number.isFinite(ms) || ms < 946_684_800_000 || ms > 32_503_680_000_000) {
      return null
    }
    const d = new Date(ms)
    return Number.isNaN(d.getTime()) ? null : d
  } catch {
    return null
  }
}

export function dateToTimestampString(date: Date, unit: TimestampUnit): string {
  const ms = BigInt(Math.trunc(date.getTime()))
  if (unit === "ns") return (ms * 1_000_000n).toString()
  if (unit === "s") return (ms / 1_000n).toString()
  return ms.toString()
}

const INT_BOUNDS: Record<string, [bigint, bigint]> = {
  nat8: [0n, 255n],
  nat16: [0n, 65535n],
  nat32: [0n, 4294967295n],
  nat64: [0n, 18446744073709551615n],
  int8: [-128n, 127n],
  int16: [-32768n, 32767n],
  int32: [-2147483648n, 2147483647n],
  int64: [-9223372036854775808n, 9223372036854775807n],
}

export function validateCandidPrimitive(prim: CandidPrim, raw: unknown): string | null {
  if (prim === "principal") {
    const text = typeof raw === "string" ? raw.trim() : ""
    if (!text) return null
    try {
      Principal.fromText(text)
      return null
    } catch {
      return "Invalid principal ID"
    }
  }

  if (prim.startsWith("nat")) {
    const text = typeof raw === "string" ? raw.trim() : String(raw ?? "").trim()
    if (!text) return "Required unsigned integer"
    if (!/^\d+$/.test(text)) return "Must be a non-negative integer"
    const bounds = INT_BOUNDS[prim]
    if (bounds) {
      const n = BigInt(text)
      if (n < bounds[0] || n > bounds[1]) {
        return `Must be between ${bounds[0]} and ${bounds[1]}`
      }
    }
    return null
  }

  if (prim.startsWith("int")) {
    const text = typeof raw === "string" ? raw.trim() : String(raw ?? "").trim()
    if (!text) return "Required integer"
    if (!/^-?\d+$/.test(text)) return "Must be a valid integer"
    const bounds = INT_BOUNDS[prim]
    if (bounds) {
      const n = BigInt(text)
      if (n < bounds[0] || n > bounds[1]) {
        return `Must be between ${bounds[0]} and ${bounds[1]}`
      }
    }
    return null
  }

  if (prim === "float32" || prim === "float64") {
    const text = typeof raw === "string" ? raw.trim() : String(raw ?? "").trim()
    if (!text) return "Required number"
    const n = Number(text)
    if (!Number.isFinite(n)) return "Must be a valid number"
    return null
  }

  return null
}

export function coerceRowValueForType(type: CandidTypeNode, raw: unknown): unknown {
  if (type.kind === "opt") {
    if (raw === null || raw === undefined) {
      return { enabled: false, value: defaultValueForType(type.inner) } satisfies CandidOptValue
    }
    return { enabled: true, value: coerceRowValueForType(type.inner, raw) } satisfies CandidOptValue
  }
  if (type.kind === "primitive") {
    if (type.prim === "bool") return Boolean(raw)
    if (type.prim === "null") return null
    if (typeof raw === "bigint") return raw.toString()
    return raw == null ? "" : String(raw)
  }
  if (type.kind === "variant" && raw && typeof raw === "object" && "__variant" in raw) {
    const rv = raw as { __variant: string; value?: unknown }
    const found = type.cases.find((c) => c.tag === rv.__variant)
    return {
      tag: found?.tag ?? rv.__variant,
      value: found?.type ? coerceRowValueForType(found.type, rv.value) : null,
    } satisfies CandidVariantValue
  }
  return defaultValueForType(type)
}
