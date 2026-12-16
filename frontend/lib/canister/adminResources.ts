import type { CandidParamSpec } from "@/lib/canister/candidSchema"
import type { ParsedCandidMethod } from "@/services/canister/canisterQuery"

export type RowActionKind = "query" | "update" | "destructive"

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

type ResourceRule = {
  actions: Array<{
    label: string
    method: string
    kind: RowActionKind
    argMap: Record<string, string>
    autoExecuteQuery?: boolean
  }>
}

const ADMIN_RESOURCES: Record<string, ResourceRule> = {
  listBuckets: {
    actions: [
      { label: "Stats", method: "getBucketStats", kind: "query", argMap: { id: "id" }, autoExecuteQuery: true },
      { label: "Files", method: "listFiles", kind: "query", argMap: { bucketId: "id" } },
      { label: "Edit", method: "updateBucket", kind: "update", argMap: { bucketId: "id", name: "name", visibility: "visibility" } },
      { label: "Delete", method: "deleteBucket", kind: "destructive", argMap: { bucketId: "id" } },
    ],
  },
  listBucketCoupons: {
    actions: [
      { label: "Edit", method: "updateBucketCoupon", kind: "update", argMap: { code: "code" } },
      { label: "Disable", method: "disableBucketCoupon", kind: "destructive", argMap: { code: "code" } },
    ],
  },
  listApiKeys: {
    actions: [
      { label: "Revoke", method: "revokeApiKey", kind: "destructive", argMap: { keyId: "id" } },
    ],
  },
  listFiles: {
    actions: [
      { label: "Inspect", method: "getFile", kind: "query", argMap: { path: "path" } },
      { label: "Delete", method: "deleteFile", kind: "destructive", argMap: { path: "path" } },
    ],
  },
  admin_get_pro_perk_stats: {
    actions: [
      { label: "Check User", method: "admin_check_user_perk", kind: "query", argMap: { principal: "principal" }, autoExecuteQuery: true },
      { label: "Reset Perk", method: "admin_reset_user_perk", kind: "destructive", argMap: { principal: "principal" } },
    ],
  },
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
  "admin_reset",
  "admin_delete",
]

export function isDestructiveMethod(methodName: string): boolean {
  const lower = methodName.toLowerCase()
  return DESTRUCTIVE_PREFIXES.some((p) => lower.startsWith(p))
}

const ID_ALIAS_MAP: Record<string, string[]> = {
  id: ["id", "bucketId", "userId", "txId", "keyId", "tokenId", "canisterId", "uploadId"],
  bucketId: ["bucketId", "id"],
  userId: ["userId", "id"],
  principal: ["principal", "user", "owner", "target"],
  code: ["code", "couponCode", "id"],
  ledgerId: ["ledgerId", "tokenId", "id"],
  keyId: ["keyId", "id"],
  path: ["path", "filePath"],
  username: ["username", "name"],
  name: ["name", "bucketId", "id"],
}

function findMatchingRowKey(
  paramName: string,
  row: Record<string, unknown>
): string | null {
  if (paramName in row && row[paramName] != null) return paramName
  const lowerParam = paramName.toLowerCase()
  for (const rowKey of Object.keys(row)) {
    if (rowKey.toLowerCase() === lowerParam && row[rowKey] != null) return rowKey
    const aliases = ID_ALIAS_MAP[rowKey]
    if (aliases?.some((a) => a.toLowerCase() === lowerParam) && row[rowKey] != null) {
      return rowKey
    }
  }
  return null
}

function shortActionLabel(methodName: string): string {
  const lower = methodName.toLowerCase()
  if (lower.startsWith("delete") || lower.startsWith("remove")) return "Delete"
  if (lower.startsWith("disable")) return "Disable"
  if (lower.startsWith("revoke")) return "Revoke"
  if (lower.startsWith("cancel")) return "Cancel"
  if (lower.startsWith("purge")) return "Purge"
  if (lower.startsWith("update") || lower.startsWith("edit")) return "Edit"
  if (lower.startsWith("get")) return "Inspect"
  if (lower.startsWith("admin_reset")) return "Reset"
  return methodName
}

export function discoverRowActions(
  sourceMethodName: string,
  methods: ParsedCandidMethod[],
  paramSpecsByMethod: Map<string, CandidParamSpec[]>,
  sampleRow: Record<string, unknown>
): RowActionSpec[] {
  const methodMap = new Map(methods.map((m) => [m.name, m]))
  const configured = ADMIN_RESOURCES[sourceMethodName]
  const resolved: RowActionSpec[] = []
  const seenMethods = new Set<string>()

  if (configured) {
    for (const rule of configured.actions) {
      const m = methodMap.get(rule.method)
      if (!m) continue
      seenMethods.add(m.name)
      resolved.push({
        label: rule.label,
        method: m.name,
        kind: rule.kind,
        requiresTypedConfirm: rule.kind === "destructive",
        autoExecuteQuery: Boolean(rule.autoExecuteQuery),
        buildValues: (row, params) => {
          const vals: Record<string, unknown> = {}
          for (const [paramName, rowKey] of Object.entries(rule.argMap)) {
            if (rowKey in row) vals[paramName] = row[rowKey]
          }
          for (const p of params) {
            if (!(p.name in vals)) {
              const matched = findMatchingRowKey(p.name, row)
              if (matched) vals[p.name] = row[matched]
            }
          }
          return vals
        },
      })
    }
  }

  for (const m of methods) {
    if (seenMethods.has(m.name) || m.name === sourceMethodName) continue
    if (m.name.startsWith("list") || m.name.startsWith("_")) continue
    const params = paramSpecsByMethod.get(m.name) ?? []
    if (params.length === 0 || params.length > 3) continue
    const firstKey = findMatchingRowKey(params[0].name, sampleRow)
    if (!firstKey) continue
    const firstVal = sampleRow[firstKey]
    if (
      typeof firstVal !== "string" &&
      typeof firstVal !== "number" &&
      typeof firstVal !== "bigint"
    ) {
      continue
    }

    const kind: RowActionKind =
      m.mode === "query"
        ? "query"
        : isDestructiveMethod(m.name)
          ? "destructive"
          : "update"

    resolved.push({
      label: shortActionLabel(m.name),
      method: m.name,
      kind,
      requiresTypedConfirm: kind === "destructive",
      autoExecuteQuery: m.mode === "query" && params.length === 1,
      buildValues: (row, targetParams) => {
        const vals: Record<string, unknown> = {}
        for (const p of targetParams) {
          const mk = findMatchingRowKey(p.name, row)
          if (mk) vals[p.name] = row[mk]
        }
        return vals
      },
    })
  }

  const priority = { query: 0, update: 1, destructive: 2 }
  return resolved
    .sort((a, b) => priority[a.kind] - priority[b.kind])
    .slice(0, 6)
}
