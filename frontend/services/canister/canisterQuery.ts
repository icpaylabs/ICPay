import {
  pollForResponse,
  QueryResponseStatus,
  type Identity,
} from "@icp-sdk/core/agent"
import { IDL } from "@icp-sdk/core/candid"
import { Principal } from "@icp-sdk/core/principal"
import { createAgent } from "@/services/icp"

export type CandidCallMode = "query" | "update"

export type ParsedCandidMethod = {
  name: string
  args: string
  returns: string
  mode: CandidCallMode
  signature: string
}

export type CanisterCallResult =
  | { ok: true; output: string; structured?: unknown; durationMs: number }
  | { ok: false; error: string; durationMs: number }

export type CandidResponseView =
  | {
      mode: "table"
      columns: string[]
      rows: Record<string, unknown>[]
      badge?: string
    }
  | {
      mode: "detail"
      record: Record<string, unknown>
      badge?: string
    }

export function candidHash(name: string): number {
  let h = 0
  for (let i = 0; i < name.length; i++) {
    h = (Math.imul(h, 223) + name.charCodeAt(i)) >>> 0
  }
  return h
}

export function buildFieldHashMap(didText?: string | null): Map<number, string> {
  const map = new Map<number, string>()
  const common = [
    "ok",
    "err",
    "Ok",
    "Err",
    "Monthly",
    "Yearly",
    "Any",
    "Public",
    "Private",
    "ACTIVE",
    "EXPIRED",
    "FROZEN",
    "TOMBSTONED",
    "SCHEDULED",
    "UNUSED",
    "USED",
  ]
  for (const word of common) {
    map.set(candidHash(word), word)
  }
  if (!didText) return map
  const matches = didText.match(/\b[A-Za-z_][A-Za-z0-9_]*\b/g)
  if (!matches) return map
  for (const ident of matches) {
    const h = candidHash(ident)
    if (!map.has(h)) map.set(h, ident)
  }
  return map
}

export function parseCandidMethods(didText?: string | null): ParsedCandidMethod[] {
  if (!didText) return []
  const cleaned = didText
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/[^\n]*/g, "")

  const serviceIdx = cleaned.search(/\bservice\b/)
  if (serviceIdx === -1) return []
  const braceStart = cleaned.indexOf("{", serviceIdx)
  if (braceStart === -1) return []

  let depth = 0
  let braceEnd = -1
  for (let i = braceStart; i < cleaned.length; i++) {
    if (cleaned[i] === "{") depth++
    else if (cleaned[i] === "}") {
      depth--
      if (depth === 0) {
        braceEnd = i
        break
      }
    }
  }
  if (braceEnd === -1) return []

  const body = cleaned.slice(braceStart + 1, braceEnd)
  const statements: string[] = []
  let current = ""
  let parenDepth = 0
  let curlyDepth = 0
  for (let i = 0; i < body.length; i++) {
    const ch = body[i]
    if (ch === "(") parenDepth++
    else if (ch === ")") parenDepth--
    else if (ch === "{") curlyDepth++
    else if (ch === "}") curlyDepth--
    if (ch === ";" && parenDepth === 0 && curlyDepth === 0) {
      if (current.trim()) statements.push(current.trim())
      current = ""
    } else {
      current += ch
    }
  }
  if (current.trim()) statements.push(current.trim())

  const methods: ParsedCandidMethod[] = []
  for (const stmt of statements) {
    const colonIdx = stmt.indexOf(":")
    if (colonIdx === -1) continue
    const rawName = stmt.slice(0, colonIdx).trim().replace(/^"|"$/g, "")
    const rest = stmt.slice(colonIdx + 1).trim()
    const arrowIdx = rest.indexOf("->")
    if (!rawName || arrowIdx === -1) continue
    const args = rest.slice(0, arrowIdx).trim().replace(/\s+/g, " ")
    const afterArrow = rest.slice(arrowIdx + 2).trim()
    const isQuery = /\bquery\b\s*$/.test(afterArrow)
    const returns = afterArrow
      .replace(/\b(query|oneway|composite_query)\b\s*$/, "")
      .trim()
      .replace(/\s+/g, " ")
    methods.push({
      name: rawName,
      args,
      returns,
      mode: isQuery ? "query" : "update",
      signature: `${args} -> ${returns}${isQuery ? " query" : ""}`,
    })
  }
  return methods.sort((a, b) => a.name.localeCompare(b.name))
}

type TypedValue = {
  type: IDL.Type
  value: unknown
}

class CandidArgParser {
  private pos = 0
  constructor(private readonly src: string) {}

  private skipWs() {
    while (this.pos < this.src.length && /\s/.test(this.src[this.pos])) {
      this.pos++
    }
  }

  private peek(): string {
    this.skipWs()
    return this.src[this.pos] ?? ""
  }

  private matchKeyword(kw: string): boolean {
    this.skipWs()
    if (!this.src.startsWith(kw, this.pos)) return false
    const next = this.src[this.pos + kw.length]
    if (next && /[A-Za-z0-9_]/.test(next)) return false
    this.pos += kw.length
    return true
  }

  private expect(ch: string) {
    this.skipWs()
    if (this.src[this.pos] !== ch) {
      throw new Error(`Expected '${ch}' at position ${this.pos}`)
    }
    this.pos++
  }

  private readIdent(): string {
    this.skipWs()
    if (this.src[this.pos] === '"') return this.readString()
    const start = this.pos
    while (this.pos < this.src.length && /[A-Za-z0-9_]/.test(this.src[this.pos])) {
      this.pos++
    }
    if (this.pos === start) {
      throw new Error(`Expected identifier at position ${this.pos}`)
    }
    return this.src.slice(start, this.pos)
  }

  private readString(): string {
    this.expect('"')
    let out = ""
    while (this.pos < this.src.length) {
      const ch = this.src[this.pos++]
      if (ch === '"') return out
      if (ch === "\\" && this.pos < this.src.length) {
        const esc = this.src[this.pos++]
        if (esc === "n") out += "\n"
        else if (esc === "r") out += "\r"
        else if (esc === "t") out += "\t"
        else out += esc
      } else {
        out += ch
      }
    }
    throw new Error("Unterminated string literal")
  }

  private readBlobBytes(): number[] {
    this.expect('"')
    const out: number[] = []
    while (this.pos < this.src.length) {
      const ch = this.src[this.pos++]
      if (ch === '"') return out
      if (ch === "\\" && this.pos < this.src.length) {
        const two = this.src.slice(this.pos, this.pos + 2)
        if (/^[0-9a-fA-F]{2}$/.test(two)) {
          out.push(parseInt(two, 16))
          this.pos += 2
          continue
        }
        const esc = this.src[this.pos++]
        if (esc === "n") out.push(0x0a)
        else if (esc === "r") out.push(0x0d)
        else if (esc === "t") out.push(0x09)
        else out.push(...new TextEncoder().encode(esc))
      } else {
        out.push(...new TextEncoder().encode(ch))
      }
    }
    throw new Error("Unterminated blob literal")
  }

  private readTypeAnnotation(): string | null {
    const saved = this.pos
    this.skipWs()
    if (this.src[this.pos] !== ":") {
      this.pos = saved
      return null
    }
    this.pos++
    return this.readIdent()
  }

  private parseValue(): TypedValue {
    this.skipWs()
    const ch = this.peek()

    if (ch === '"') {
      const str = this.readString()
      this.readTypeAnnotation()
      return { type: IDL.Text, value: str }
    }

    if (this.matchKeyword("true")) {
      this.readTypeAnnotation()
      return { type: IDL.Bool, value: true }
    }

    if (this.matchKeyword("false")) {
      this.readTypeAnnotation()
      return { type: IDL.Bool, value: false }
    }

    if (this.matchKeyword("null")) {
      this.readTypeAnnotation()
      return { type: IDL.Opt(IDL.Null), value: [] }
    }

    if (this.matchKeyword("opt")) {
      const inner = this.parseValue()
      return { type: IDL.Opt(inner.type), value: [inner.value] }
    }

    if (this.matchKeyword("principal")) {
      const text = this.readString()
      return { type: IDL.Principal, value: Principal.fromText(text) }
    }

    if (this.matchKeyword("blob")) {
      const bytes = this.readBlobBytes()
      return { type: IDL.Vec(IDL.Nat8), value: bytes }
    }

    if (this.matchKeyword("variant")) {
      this.expect("{")
      const tag = this.readIdent()
      this.skipWs()
      let inner: TypedValue = { type: IDL.Null, value: null }
      if (this.peek() === "=") {
        this.pos++
        inner = this.parseValue()
      }
      if (this.peek() === ";") this.pos++
      this.expect("}")
      return {
        type: IDL.Variant({ [tag]: inner.type }),
        value: { [tag]: inner.value },
      }
    }

    if (this.matchKeyword("record")) {
      this.expect("{")
      const types: Record<string, IDL.Type> = {}
      const values: Record<string, unknown> = {}
      while (this.peek() !== "}" && this.pos < this.src.length) {
        const key = this.readIdent()
        this.expect("=")
        const tv = this.parseValue()
        types[key] = tv.type
        values[key] = tv.value
        if (this.peek() === ";") this.pos++
      }
      this.expect("}")
      return { type: IDL.Record(types), value: values }
    }

    if (this.matchKeyword("vec")) {
      this.expect("{")
      const items: TypedValue[] = []
      while (this.peek() !== "}" && this.pos < this.src.length) {
        items.push(this.parseValue())
        if (this.peek() === ";") this.pos++
      }
      this.expect("}")
      const itemType = items[0]?.type ?? IDL.Null
      return { type: IDL.Vec(itemType), value: items.map((i) => i.value) }
    }

    if (ch === "(") {
      this.pos++
      const inner = this.parseValue()
      this.expect(")")
      return inner
    }

    if (ch === "-" || ch === "+" || /[0-9]/.test(ch)) {
      const start = this.pos
      if (ch === "-" || ch === "+") this.pos++
      while (this.pos < this.src.length && /[0-9_.]/.test(this.src[this.pos])) {
        this.pos++
      }
      const raw = this.src.slice(start, this.pos).replaceAll("_", "")
      const ann = this.readTypeAnnotation()
      if (ann === "float64" || ann === "float32" || raw.includes(".")) {
        const num = Number(raw)
        return { type: ann === "float32" ? IDL.Float32 : IDL.Float64, value: num }
      }
      const big = BigInt(raw)
      if (ann === "int") return { type: IDL.Int, value: big }
      if (ann === "int64") return { type: IDL.Int64, value: big }
      if (ann === "int32") return { type: IDL.Int32, value: Number(big) }
      if (ann === "nat64") return { type: IDL.Nat64, value: big }
      if (ann === "nat32") return { type: IDL.Nat32, value: Number(big) }
      if (ann === "nat16") return { type: IDL.Nat16, value: Number(big) }
      if (ann === "nat8") return { type: IDL.Nat8, value: Number(big) }
      if (ann === "nat") return { type: IDL.Nat, value: big }
      return big < 0n ? { type: IDL.Int, value: big } : { type: IDL.Nat, value: big }
    }

    throw new Error(`Unexpected token '${ch}' at position ${this.pos}`)
  }

  parseTuple(): TypedValue[] {
    this.skipWs()
    if (!this.src.trim() || this.src.trim() === "()") return []
    const hasParens = this.peek() === "("
    if (hasParens) this.pos++
    const values: TypedValue[] = []
    while (this.pos < this.src.length) {
      this.skipWs()
      if (hasParens && this.peek() === ")") {
        this.pos++
        break
      }
      values.push(this.parseValue())
      this.skipWs()
      if (this.peek() === ",") {
        this.pos++
      } else if (hasParens) {
        this.expect(")")
        break
      } else {
        break
      }
    }
    return values
  }
}

export function encodeCandidArgs(argsText: string): Uint8Array {
  const parser = new CandidArgParser(argsText)
  const items = parser.parseTuple()
  return new Uint8Array(
    IDL.encode(
      items.map((i) => i.type),
      items.map((i) => i.value)
    )
  )
}

type WireType =
  | { kind: "prim"; code: number }
  | { kind: "opt"; inner: number }
  | { kind: "vec"; inner: number }
  | { kind: "record"; fields: Array<{ hash: number; typeRef: number }> }
  | { kind: "variant"; fields: Array<{ hash: number; typeRef: number }> }
  | { kind: "opaque"; label: string }

class WireReader {
  pos = 0
  private readonly view: DataView
  constructor(private readonly bytes: Uint8Array) {
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  }

  readByte(): number {
    if (this.pos >= this.bytes.length) throw new Error("Unexpected end of DIDL buffer")
    return this.bytes[this.pos++]
  }

  readBytes(len: number): Uint8Array {
    if (this.pos + len > this.bytes.length) throw new Error("Unexpected end of DIDL bytes")
    const slice = this.bytes.subarray(this.pos, this.pos + len)
    this.pos += len
    return slice
  }

  readUleb(): bigint {
    let result = 0n
    let shift = 0n
    while (true) {
      const b = this.readByte()
      result |= BigInt(b & 0x7f) << shift
      if ((b & 0x80) === 0) break
      shift += 7n
    }
    return result
  }

  readSleb(): bigint {
    let result = 0n
    let shift = 0n
    let b = 0
    while (true) {
      b = this.readByte()
      result |= BigInt(b & 0x7f) << shift
      shift += 7n
      if ((b & 0x80) === 0) break
    }
    if ((b & 0x40) !== 0) {
      result |= -(1n << shift)
    }
    return result
  }

  readUint16(): number {
    const v = this.view.getUint16(this.pos, true)
    this.pos += 2
    return v
  }

  readUint32(): number {
    const v = this.view.getUint32(this.pos, true)
    this.pos += 4
    return v
  }

  readUint64(): bigint {
    const v = this.view.getBigUint64(this.pos, true)
    this.pos += 8
    return v
  }

  readInt8(): number {
    const v = this.view.getInt8(this.pos)
    this.pos += 1
    return v
  }

  readInt16(): number {
    const v = this.view.getInt16(this.pos, true)
    this.pos += 2
    return v
  }

  readInt32(): number {
    const v = this.view.getInt32(this.pos, true)
    this.pos += 4
    return v
  }

  readInt64(): bigint {
    const v = this.view.getBigInt64(this.pos, true)
    this.pos += 8
    return v
  }

  readFloat32(): number {
    const v = this.view.getFloat32(this.pos, true)
    this.pos += 4
    return v
  }

  readFloat64(): number {
    const v = this.view.getFloat64(this.pos, true)
    this.pos += 8
    return v
  }
}

function formatBigInt(n: bigint): string {
  const neg = n < 0n
  const digits = (neg ? -n : n).toString()
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, "_")
  return neg ? `-${grouped}` : grouped
}

type DecodedNode =
  | { kind: "null" }
  | { kind: "reserved" }
  | { kind: "bool"; value: boolean }
  | { kind: "bigint"; prim: string; value: bigint }
  | { kind: "number"; prim: string; value: number }
  | { kind: "text"; value: string }
  | { kind: "principal"; value: string }
  | { kind: "opt"; value: DecodedNode | null }
  | { kind: "blob"; bytes: Uint8Array }
  | { kind: "vec"; items: DecodedNode[] }
  | { kind: "record"; fields: Array<{ label: string; value: DecodedNode }> }
  | { kind: "variant"; tag: string; value: DecodedNode | null }
  | { kind: "raw"; text: string }

function decodeCandidWire(bytes: Uint8Array, didText?: string | null): DecodedNode[] | null {
  if (
    bytes.length < 4 ||
    bytes[0] !== 0x44 ||
    bytes[1] !== 0x49 ||
    bytes[2] !== 0x44 ||
    bytes[3] !== 0x4c
  ) {
    return null
  }

  const hashMap = buildFieldHashMap(didText)
  const r = new WireReader(bytes)
  r.pos = 4

  const tableLen = Number(r.readUleb())
  const table: WireType[] = []

  for (let i = 0; i < tableLen; i++) {
    const op = Number(r.readSleb())
    if (op === -18) {
      table.push({ kind: "opt", inner: Number(r.readSleb()) })
    } else if (op === -19) {
      table.push({ kind: "vec", inner: Number(r.readSleb()) })
    } else if (op === -20 || op === -21) {
      const count = Number(r.readUleb())
      const fields: Array<{ hash: number; typeRef: number }> = []
      for (let f = 0; f < count; f++) {
        const hash = Number(r.readUleb())
        const typeRef = Number(r.readSleb())
        fields.push({ hash, typeRef })
      }
      table.push({ kind: op === -20 ? "record" : "variant", fields })
    } else if (op === -22) {
      const argLen = Number(r.readUleb())
      for (let a = 0; a < argLen; a++) r.readSleb()
      const retLen = Number(r.readUleb())
      for (let a = 0; a < retLen; a++) r.readSleb()
      const annLen = Number(r.readUleb())
      r.readBytes(annLen)
      table.push({ kind: "opaque", label: "func" })
    } else if (op === -23) {
      const mLen = Number(r.readUleb())
      for (let m = 0; m < mLen; m++) {
        const nameLen = Number(r.readUleb())
        r.readBytes(nameLen)
        r.readSleb()
      }
      table.push({ kind: "opaque", label: "service" })
    } else {
      table.push({ kind: "prim", code: op })
    }
  }

  const argCount = Number(r.readUleb())
  const argTypes: number[] = []
  for (let i = 0; i < argCount; i++) {
    argTypes.push(Number(r.readSleb()))
  }

  const decodeValue = (typeRef: number): DecodedNode => {
    if (typeRef < 0) {
      switch (typeRef) {
        case -1:
          return { kind: "null" }
        case -2:
          return { kind: "bool", value: r.readByte() !== 0 }
        case -3:
          return { kind: "bigint", prim: "nat", value: r.readUleb() }
        case -4:
          return { kind: "bigint", prim: "int", value: r.readSleb() }
        case -5:
          return { kind: "number", prim: "nat8", value: r.readByte() }
        case -6:
          return { kind: "number", prim: "nat16", value: r.readUint16() }
        case -7:
          return { kind: "number", prim: "nat32", value: r.readUint32() }
        case -8:
          return { kind: "bigint", prim: "nat64", value: r.readUint64() }
        case -9:
          return { kind: "number", prim: "int8", value: r.readInt8() }
        case -10:
          return { kind: "number", prim: "int16", value: r.readInt16() }
        case -11:
          return { kind: "number", prim: "int32", value: r.readInt32() }
        case -12:
          return { kind: "bigint", prim: "int64", value: r.readInt64() }
        case -13:
          return { kind: "number", prim: "float32", value: r.readFloat32() }
        case -14:
          return { kind: "number", prim: "float64", value: r.readFloat64() }
        case -15: {
          const len = Number(r.readUleb())
          const text = new TextDecoder().decode(r.readBytes(len))
          return { kind: "text", value: text }
        }
        case -16:
          return { kind: "reserved" }
        case -24: {
          const present = r.readByte()
          if (present !== 1) return { kind: "principal", value: "" }
          const len = Number(r.readUleb())
          const raw = r.readBytes(len)
          return { kind: "principal", value: Principal.fromUint8Array(raw).toText() }
        }
        default:
          return { kind: "raw", text: `<type ${typeRef}>` }
      }
    }

    const def = table[typeRef]
    if (!def) return { kind: "raw", text: `<unknown #${typeRef}>` }

    if (def.kind === "prim") {
      return decodeValue(def.code)
    }

    if (def.kind === "opt") {
      const present = r.readByte()
      return { kind: "opt", value: present === 0 ? null : decodeValue(def.inner) }
    }

    if (def.kind === "vec") {
      const len = Number(r.readUleb())
      if (def.inner === -5) {
        return { kind: "blob", bytes: r.readBytes(len) }
      }
      const items: DecodedNode[] = []
      for (let i = 0; i < len; i++) {
        items.push(decodeValue(def.inner))
      }
      return { kind: "vec", items }
    }

    if (def.kind === "record") {
      return {
        kind: "record",
        fields: def.fields.map((f, idx) => ({
          label: hashMap.get(f.hash) ?? `${f.hash === idx ? idx : f.hash}`,
          value: decodeValue(f.typeRef),
        })),
      }
    }

    if (def.kind === "variant") {
      const idx = Number(r.readUleb())
      const field = def.fields[idx]
      if (!field) return { kind: "raw", text: `variant { #${idx} }` }
      const tag = hashMap.get(field.hash) ?? `${field.hash}`
      return {
        kind: "variant",
        tag,
        value: field.typeRef === -1 ? null : decodeValue(field.typeRef),
      }
    }

    if (def.kind === "opaque") {
      if (def.label === "func") {
        const tag = r.readByte()
        if (tag === 1) {
          const pTag = r.readByte()
          if (pTag === 1) {
            const pLen = Number(r.readUleb())
            const p = Principal.fromUint8Array(r.readBytes(pLen)).toText()
            const mLen = Number(r.readUleb())
            const m = new TextDecoder().decode(r.readBytes(mLen))
            return { kind: "raw", text: `func "${p}".${m}` }
          }
        }
        return { kind: "raw", text: "func" }
      }
      const pTag = r.readByte()
      if (pTag === 1) {
        const pLen = Number(r.readUleb())
        return { kind: "raw", text: `service "${Principal.fromUint8Array(r.readBytes(pLen)).toText()}"` }
      }
      return { kind: "raw", text: "service" }
    }

    return { kind: "raw", text: "<unsupported>" }
  }

  return argTypes.map((t) => decodeValue(t))
}

function formatDecodedNode(node: DecodedNode, indent: number): string {
  const pad = "  ".repeat(indent)
  const nextPad = "  ".repeat(indent + 1)

  switch (node.kind) {
    case "null":
      return "null"
    case "reserved":
      return "reserved"
    case "bool":
      return node.value ? "true" : "false"
    case "bigint":
      return `${formatBigInt(node.value)} : ${node.prim}`
    case "number":
      return `${node.value} : ${node.prim}`
    case "text":
      return JSON.stringify(node.value)
    case "principal":
      return `principal ${JSON.stringify(node.value)}`
    case "opt":
      return node.value === null ? "null" : `opt ${formatDecodedNode(node.value, indent)}`
    case "blob": {
      const len = node.bytes.length
      if (len === 0) return 'blob ""'
      const hex = Array.from(node.bytes.slice(0, 64))
        .map((b) => `\\${b.toString(16).padStart(2, "0")}`)
        .join("")
      return len > 64 ? `blob "${hex}..." (${len} bytes)` : `blob "${hex}"`
    }
    case "vec": {
      if (node.items.length === 0) return "vec {}"
      const items = node.items.map((item) => `${nextPad}${formatDecodedNode(item, indent + 1)};`)
      return `vec {\n${items.join("\n")}\n${pad}}`
    }
    case "record": {
      if (node.fields.length === 0) return "record {}"
      const lines = node.fields.map(
        (f) => `${nextPad}${f.label} = ${formatDecodedNode(f.value, indent + 1)};`
      )
      return `record {\n${lines.join("\n")}\n${pad}}`
    }
    case "variant":
      if (node.value === null) return `variant { ${node.tag} }`
      return `variant { ${node.tag} = ${formatDecodedNode(node.value, indent)} }`
    case "raw":
      return node.text
  }
}

function nodeToJs(node: DecodedNode): unknown {
  switch (node.kind) {
    case "null":
    case "reserved":
      return null
    case "bool":
    case "text":
    case "principal":
    case "number":
    case "bigint":
      return node.value
    case "opt":
      return node.value === null ? null : nodeToJs(node.value)
    case "blob":
      return `blob (${node.bytes.length} bytes)`
    case "vec":
      return node.items.map(nodeToJs)
    case "record": {
      const obj: Record<string, unknown> = {}
      for (const f of node.fields) {
        obj[f.label] = nodeToJs(f.value)
      }
      return obj
    }
    case "variant":
      return {
        __variant: node.tag,
        value: node.value === null ? null : nodeToJs(node.value),
      }
    case "raw":
      return node.text
  }
}

export function decodeCandidResult(bytes: Uint8Array, didText?: string | null): string {
  const nodes = decodeCandidWire(bytes, didText)
  if (!nodes) {
    return `blob "${Array.from(bytes).map((b) => `\\${b.toString(16).padStart(2, "0")}`).join("")}"`
  }
  if (nodes.length === 0) return "()"
  if (nodes.length === 1) {
    return `(\n  ${formatDecodedNode(nodes[0], 1)},\n)`
  }
  const lines = nodes.map((n) => `  ${formatDecodedNode(n, 1)},`)
  return `(\n${lines.join("\n")}\n)`
}

export function decodeCandidStructured(bytes: Uint8Array, didText?: string | null): unknown {
  const nodes = decodeCandidWire(bytes, didText)
  if (!nodes || nodes.length === 0) return null
  if (nodes.length === 1) return nodeToJs(nodes[0])
  return nodes.map(nodeToJs)
}

function isPlainRecord(v: unknown): v is Record<string, unknown> {
  return (
    Boolean(v) &&
    typeof v === "object" &&
    !Array.isArray(v) &&
    !("__variant" in (v as Record<string, unknown>))
  )
}

function collectColumns(rows: Record<string, unknown>[]): string[] {
  const cols: string[] = []
  const seen = new Set<string>()
  for (const row of rows.slice(0, 20)) {
    for (const key of Object.keys(row)) {
      if (!seen.has(key)) {
        seen.add(key)
        cols.push(key)
      }
    }
  }
  return cols
}

export function extractResponseView(structured: unknown): CandidResponseView | null {
  if (structured == null) return null
  let current: unknown = structured
  let badge: string | undefined

  if (
    current &&
    typeof current === "object" &&
    "__variant" in (current as Record<string, unknown>)
  ) {
    const v = current as { __variant: string; value?: unknown }
    badge = v.__variant
    if (v.__variant.toLowerCase() === "err") return null
    current = v.value ?? null
    if (current === null) {
      return { mode: "detail", record: { status: v.__variant }, badge }
    }
  }

  if (Array.isArray(current)) {
    if (current.length > 0 && isPlainRecord(current[0])) {
      const rows = current.filter(isPlainRecord)
      return { mode: "table", columns: collectColumns(rows), rows, badge }
    }
    if (current.length > 0) {
      const rows = current.map((item, idx) => ({ index: idx + 1, value: item }))
      return { mode: "table", columns: ["index", "value"], rows, badge }
    }
    return { mode: "table", columns: [], rows: [], badge }
  }

  if (isPlainRecord(current)) {
    for (const fieldVal of Object.values(current)) {
      if (Array.isArray(fieldVal) && fieldVal.length > 0 && isPlainRecord(fieldVal[0])) {
        const rows = fieldVal.filter(isPlainRecord)
        return { mode: "table", columns: collectColumns(rows), rows, badge }
      }
    }
    if (Object.keys(current).length > 0) {
      return { mode: "detail", record: current, badge }
    }
    return null
  }

  return { mode: "detail", record: { value: current }, badge }
}

export async function executeCanisterCall(params: {
  identity?: Identity
  canisterId: string
  methodName: string
  argsText: string
  mode: CandidCallMode
  didText?: string | null
}): Promise<CanisterCallResult> {
  const started = performance.now()
  try {
    const cleanMethod = params.methodName.trim()
    if (!cleanMethod) {
      return { ok: false, error: "Enter a method name to call.", durationMs: 0 }
    }
    const arg = encodeCandidArgs(params.argsText)
    const agent = await createAgent(params.identity)
    const canisterPrincipal = Principal.fromText(params.canisterId)

    if (params.mode === "query") {
      const res = await agent.query(canisterPrincipal, {
        methodName: cleanMethod,
        arg,
      })
      const durationMs = Math.round(performance.now() - started)
      if (res.status === QueryResponseStatus.Replied) {
        const raw = new Uint8Array(res.reply.arg)
        return {
          ok: true,
          output: decodeCandidResult(raw, params.didText),
          structured: decodeCandidStructured(raw, params.didText),
          durationMs,
        }
      }
      return {
        ok: false,
        error: res.reject_message || `Rejected (code ${res.reject_code})`,
        durationMs,
      }
    }

    const { requestId, response } = await agent.call(canisterPrincipal, {
      methodName: cleanMethod,
      arg,
    })
    if (!response.ok) {
      return {
        ok: false,
        error: response.statusText || `HTTP ${response.status}`,
        durationMs: Math.round(performance.now() - started),
      }
    }
    const polled = await pollForResponse(agent, { canisterId: canisterPrincipal }, requestId)
    const durationMs = Math.round(performance.now() - started)
    const raw = new Uint8Array(polled.reply)
    return {
      ok: true,
      output: decodeCandidResult(raw, params.didText),
      structured: decodeCandidStructured(raw, params.didText),
      durationMs,
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return {
      ok: false,
      error: message,
      durationMs: Math.round(performance.now() - started),
    }
  }
}
