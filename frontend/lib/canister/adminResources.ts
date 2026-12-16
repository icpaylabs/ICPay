import {
  coerceRowValueForType,
  defaultValueForType,
  type CandidParamSpec,
} from "@/lib/canister/candidSchema"
import type {
  CandidCallMode,
  ParsedCandidMethod,
} from "@/services/canister/canisterQuery"

export type RowActionKind = "query" | "update" | "destructive"

export type MethodVerb = {
  tag: "QRY" | "POST" | "PUT" | "DEL"
  label: string
  description: string
  tone: string
}

export type RowActionSpec = {
  label: string
  method: string
  kind: RowActionKind
  requiresTypedConfirm?: boolean
  buildValues: (
    row: Record<string, unknown>,
    params: CandidParamSpec[]
  ) => Record<string, unknown>
  autoExecuteQuery?: boolean
}

const DESTRUCTIVE_PREFIXES = [
  "delete",
  "remove",
  "disable",
  "revoke",
  "cancel",
  "purge",
  "reset",
  "unregister",
  "ban",
  "destroy",
  "drop",
  "terminate",
  "close",
  "archive",
  "admin_reset",
  "admin_delete",
  "admin_remove",
  "admin_revoke",
  "admin_ban",
]

export function isDestructiveMethod(methodName: string): boolean {
  const lower = methodName.toLowerCase()
  return DESTRUCTIVE_PREFIXES.some((p) => lower.startsWith(p))
}

export function classifyMethodVerb(
  name: string,
  mode: CandidCallMode
): MethodVerb {
  if (mode === "query") {
    return {
      tag: "QRY",
      label: "QRY · Query",
      description: "Read-only call · 0 cycles",
      tone: "text-success",
    }
  }
  if (isDestructiveMethod(name)) {
    return {
      tag: "DEL",
      label: "DEL · Delete",
      description: "Destructive state mutation · confirmation required",
      tone: "text-destructive",
    }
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
    return {
      tag: "PUT",
      label: "PUT · Update",
      description: "Updates existing canister state",
      tone: "text-info",
    }
  }
  return {
    tag: "POST",
    label: "POST · Action",
    description: "Creates or executes canister mutation",
    tone: "text-warning",
  }
}

export function discoverCreateActionForTable(
  sourceMethodName: string,
  methods: ParsedCandidMethod[]
): ParsedCandidMethod | null {
  const stem = extractEntityStem(sourceMethodName)
  if (!stem || stem.length < 3) return null
  const createPrefixes = ["create", "add", "new", "register", "mint", "launch"]
  for (const m of methods) {
    if (m.mode !== "update") continue
    const lower = m.name.toLowerCase()
    const norm = lower.replace(/[^a-z0-9]/g, "")
    if (createPrefixes.some((p) => norm === `${p}${stem}`)) {
      return m
    }
  }
  for (const m of methods) {
    if (m.mode !== "update") continue
    const norm = m.name.toLowerCase().replace(/[^a-z0-9]/g, "")
    if (createPrefixes.some((p) => norm.startsWith(p) && norm.includes(stem))) {
      return m
    }
  }
  return null
}

function normalizeToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "")
}

function singularizeToken(word: string): string {
  if (word.endsWith("ies") && word.length > 4) return `${word.slice(0, -3)}y`
  if (/(ses|xes|zes|ches|shes)$/.test(word) && word.length > 4) {
    return word.slice(0, -2)
  }
  if (word.endsWith("s") && !word.endsWith("ss") && word.length > 3) {
    return word.slice(0, -1)
  }
  return word
}

export function extractEntityStem(methodName: string): string {
  const cleaned = methodName
    .replace(/^admin_+/i, "")
    .replace(/^(get_all_|getall|fetch_all_|fetchall|list_all_|listall)/i, "")
    .replace(/^(list_|list|get_|get|fetch_|fetch|find_|find|search_|search|browse_|browse)/i, "")
    .replace(/(_list|_stats|_info|_summary)$/i, "")
    .replace(/(List|Stats|Info|Summary)$/i, "")
  const norm = normalizeToken(cleaned)
  return singularizeToken(norm)
}

const UNIVERSAL_ALIAS_GROUPS: string[][] = [
  ["principal", "owner", "account", "caller", "user", "target", "member", "author", "sender", "recipient"],
  ["id", "uuid", "uid", "itemId"],
  ["key", "apikey", "keyid", "token"],
  ["code", "coupon", "couponcode", "invite", "voucher"],
  ["name", "title", "handle", "username", "slug", "label"],
  ["path", "filepath", "key", "objectkey"],
  ["hash", "txhash", "txid", "digest"],
]

function isScalarRowValue(value: unknown): boolean {
  return (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "bigint" ||
    typeof value === "boolean"
  )
}

function findMatchingRowKey(
  paramName: string,
  row: Record<string, unknown>,
  sourceStem: string
): string | null {
  if (paramName in row && row[paramName] != null) return paramName

  const paramNorm = normalizeToken(paramName)
  const rowKeys = Object.keys(row).filter((k) => row[k] != null)

  for (const rk of rowKeys) {
    if (normalizeToken(rk) === paramNorm) return rk
  }

  if (sourceStem) {
    const paramWithoutId = paramNorm.endsWith("id") ? paramNorm.slice(0, -2) : ""
    const stemMatchesParam =
      paramNorm === `${sourceStem}id` ||
      paramNorm === sourceStem ||
      (paramWithoutId.length >= 3 && sourceStem.endsWith(paramWithoutId))

    if (stemMatchesParam) {
      for (const rk of rowKeys) {
        if (normalizeToken(rk) === "id") return rk
      }
    }

    if (paramNorm === "id") {
      for (const rk of rowKeys) {
        const rkNorm = normalizeToken(rk)
        if (rkNorm === `${sourceStem}id` || rkNorm === sourceStem) return rk
      }
    }
  }

  for (const group of UNIVERSAL_ALIAS_GROUPS) {
    if (!group.includes(paramNorm)) continue
    for (const alias of group) {
      const hit = rowKeys.find((rk) => normalizeToken(rk) === alias)
      if (hit) return hit
    }
  }

  return null
}

function buildValuesForParams(
  params: CandidParamSpec[],
  row: Record<string, unknown>,
  sourceStem: string
): Record<string, unknown> {
  const out: Record<string, unknown> = {}

  if (params.length === 1 && params[0].type.kind === "record") {
    const recType = params[0].type
    const inner: Record<string, unknown> = {}
    for (const f of recType.fields) {
      const mk = findMatchingRowKey(f.name, row, sourceStem)
      inner[f.name] = mk
        ? coerceRowValueForType(f.type, row[mk])
        : defaultValueForType(f.type)
    }
    out[params[0].name] = inner
    return out
  }

  for (const p of params) {
    const mk = findMatchingRowKey(p.name, row, sourceStem)
    out[p.name] = mk
      ? coerceRowValueForType(p.type, row[mk])
      : defaultValueForType(p.type)
  }
  return out
}

function splitMethodWords(methodName: string): string[] {
  return methodName
    .replace(/^admin_+/i, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[_\s]+/)
    .filter(Boolean)
}

function titleCase(word: string): string {
  if (!word) return ""
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
}

function formatActionLabel(methodName: string, sourceStem: string): string {
  const words = splitMethodWords(methodName)
  if (words.length === 0) return methodName
  const first = words[0].toLowerCase()

  const mappedVerb: Record<string, string> = {
    get: "Inspect",
    inspect: "Inspect",
    check: "Check",
    read: "Read",
    fetch: "Inspect",
    update: "Edit",
    edit: "Edit",
    modify: "Edit",
    rename: "Rename",
    toggle: "Toggle",
    enable: "Enable",
    activate: "Activate",
    approve: "Approve",
    delete: "Delete",
    remove: "Delete",
    disable: "Disable",
    deactivate: "Disable",
    revoke: "Revoke",
    cancel: "Cancel",
    purge: "Purge",
    reset: "Reset",
    ban: "Ban",
    unban: "Unban",
    close: "Close",
    archive: "Archive",
    list: "List",
  }

  const meaningful = words.filter((w) => {
    const wn = singularizeToken(w.toLowerCase())
    return wn !== sourceStem && wn !== "user"
  })

  if (first === "list" && words.length > 1) {
    return words.slice(1).map(titleCase).join(" ")
  }

  const labelVerb = mappedVerb[first] ?? titleCase(words[0])
  if (meaningful.length <= 1) return labelVerb

  const rest = meaningful.slice(1)
  if (rest.length === 1) {
    const r = rest[0].toLowerCase()
    if (["stats", "status", "details", "info", "perk", "files", "keys", "members"].includes(r)) {
      if (first === "get" || first === "check") return titleCase(rest[0])
      return `${labelVerb} ${titleCase(rest[0])}`
    }
  }
  return `${labelVerb} ${rest.slice(0, 2).map(titleCase).join(" ")}`
}

function matchMethodAgainstRow(
  method: ParsedCandidMethod,
  params: CandidParamSpec[],
  row: Record<string, unknown>,
  sourceStem: string
): { matched: boolean; score: number } {
  if (params.length === 0 || params.length > 6) {
    return { matched: false, score: 0 }
  }

  let matchedKey: string | null = null
  let firstParamName = ""
  let isRecordWrapper = false

  if (params.length === 1 && params[0].type.kind === "record") {
    isRecordWrapper = true
    for (const f of params[0].type.fields) {
      const mk = findMatchingRowKey(f.name, row, sourceStem)
      if (mk && isScalarRowValue(row[mk])) {
        matchedKey = mk
        firstParamName = f.name
        break
      }
    }
  } else {
    firstParamName = params[0].name
    const mk = findMatchingRowKey(firstParamName, row, sourceStem)
    if (mk && isScalarRowValue(row[mk])) {
      matchedKey = mk
    }
  }

  if (!matchedKey) return { matched: false, score: 0 }

  const mNorm = normalizeToken(method.name)
  const isChildListMethod =
    method.name.toLowerCase().startsWith("list") ||
    method.name.toLowerCase().startsWith("getall")

  if (isChildListMethod) {
    const explicitParentParam =
      sourceStem.length >= 3 &&
      normalizeToken(firstParamName).includes(sourceStem)
    if (!explicitParentParam) {
      return { matched: false, score: 0 }
    }
  }

  let score = 10
  if (sourceStem && mNorm.includes(sourceStem)) score += 100
  if (sourceStem && singularizeToken(normalizeToken(firstParamName).replace(/id$/, "")) === sourceStem) {
    score += 40
  }
  if (!isRecordWrapper && params.length === 1) score += 20
  if (normalizeToken(matchedKey) === "id" || normalizeToken(matchedKey) === "principal") {
    score += 10
  }

  return { matched: true, score }
}

export function discoverRowActions(
  sourceMethodName: string,
  methods: ParsedCandidMethod[],
  paramSpecsByMethod: Map<string, CandidParamSpec[]>,
  sampleRow: Record<string, unknown>
): RowActionSpec[] {
  const sourceStem = extractEntityStem(sourceMethodName)
  const candidates: Array<{ spec: RowActionSpec; score: number }> = []

  for (const m of methods) {
    if (m.name === sourceMethodName || m.name.startsWith("_")) continue
    const params = paramSpecsByMethod.get(m.name) ?? []
    const { matched, score } = matchMethodAgainstRow(
      m,
      params,
      sampleRow,
      sourceStem
    )
    if (!matched) continue

    const kind: RowActionKind =
      m.mode === "query"
        ? "query"
        : isDestructiveMethod(m.name)
          ? "destructive"
          : "update"

    candidates.push({
      score,
      spec: {
        label: formatActionLabel(m.name, sourceStem),
        method: m.name,
        kind,
        requiresTypedConfirm: kind === "destructive",
        autoExecuteQuery: m.mode === "query" && params.length === 1,
        buildValues: (row, targetParams) =>
          buildValuesForParams(targetParams, row, sourceStem),
      },
    })
  }

  const kindPriority: Record<RowActionKind, number> = {
    query: 0,
    update: 1,
    destructive: 2,
  }

  return candidates
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      return kindPriority[a.spec.kind] - kindPriority[b.spec.kind]
    })
    .slice(0, 6)
    .map((entry) => entry.spec)
}
