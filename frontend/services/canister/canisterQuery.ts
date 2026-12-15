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
  | { ok: true; output: string; durationMs: number }
  | { ok: false; error: string; durationMs: number }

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
      const text = this.readString()
      const bytes = Array.from(new TextEncoder().encode(text))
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

export function decodeCandidResult(bytes: Uint8Array, didText?: string | null): string {
  if (bytes.length < 4 || bytes[0] !== 0x44 || bytes[1] !== 0x49 || bytes[2] !== 0x44 || bytes[3] !== 0x4c) {
    return `blob "${Array.from(bytes).map((b) => `\\${b.toString(16).padStart(2, "0")}`).join("")}"`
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

  const decodeValue = (typeRef: number, indent: number): string => {
    const pad = "  ".repeat(indent)
    const nextPad = "  ".repeat(indent + 1)

    if (typeRef < 0) {
      switch (typeRef) {
        case -1:
          return "null"
        case -2:
          return r.readByte() !== 0 ? "true" : "false"
        case -3:
          return `${formatBigInt(r.readUleb())} : nat`
        case -4:
          return `${formatBigInt(r.readSleb())} : int`
        case -5:
          return `${r.readByte()} : nat8`
        case -6:
          return `${r.readUint16()} : nat16`
        case -7:
          return `${r.readUint32()} : nat32`
        case -8:
          return `${formatBigInt(r.readUint64())} : nat64`
        case -9:
          return `${r.readInt8()} : int8`
        case -10:
          return `${r.readInt16()} : int16`
        case -11:
          return `${r.readInt32()} : int32`
        case -12:
          return `${formatBigInt(r.readInt64())} : int64`
        case -13:
          return `${r.readFloat32()} : float32`
        case -14:
          return `${r.readFloat64()} : float64`
        case -15: {
          const len = Number(r.readUleb())
          const text = new TextDecoder().decode(r.readBytes(len))
          return JSON.stringify(text)
        }
        case -16:
          return "reserved"
        case -24: {
          const present = r.readByte()
          if (present !== 1) return "principal \"\""
          const len = Number(r.readUleb())
          const raw = r.readBytes(len)
          return `principal "${Principal.fromUint8Array(raw).toText()}"`
        }
        default:
          return `<type ${typeRef}>`
      }
    }

    const def = table[typeRef]
    if (!def) return `<unknown #${typeRef}>`

    if (def.kind === "prim") {
      return decodeValue(def.code, indent)
    }

    if (def.kind === "opt") {
      const present = r.readByte()
      if (present === 0) return "null"
      return `opt ${decodeValue(def.inner, indent)}`
    }

    if (def.kind === "vec") {
      const len = Number(r.readUleb())
      if (def.inner === -5) {
        const raw = r.readBytes(len)
        if (len === 0) return 'blob ""'
        const hex = Array.from(raw.slice(0, 64))
          .map((b) => `\\${b.toString(16).padStart(2, "0")}`)
          .join("")
        return len > 64 ? `blob "${hex}..." (${len} bytes)` : `blob "${hex}"`
      }
      if (len === 0) return "vec {}"
      const items: string[] = []
      for (let i = 0; i < len; i++) {
        items.push(`${nextPad}${decodeValue(def.inner, indent + 1)};`)
      }
      return `vec {\n${items.join("\n")}\n${pad}}`
    }

    if (def.kind === "record") {
      if (def.fields.length === 0) return "record {}"
      const lines = def.fields.map((f, idx) => {
        const label = hashMap.get(f.hash) ?? `${f.hash === idx ? idx : f.hash}`
        return `${nextPad}${label} = ${decodeValue(f.typeRef, indent + 1)};`
      })
      return `record {\n${lines.join("\n")}\n${pad}}`
    }

    if (def.kind === "variant") {
      const idx = Number(r.readUleb())
      const field = def.fields[idx]
      if (!field) return `variant { #${idx} }`
      const tag = hashMap.get(field.hash) ?? `${field.hash}`
      if (field.typeRef === -1) {
        return `variant { ${tag} }`
      }
      return `variant { ${tag} = ${decodeValue(field.typeRef, indent)} }`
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
            return `func "${p}".${m}`
          }
        }
        return "func"
      }
      const pTag = r.readByte()
      if (pTag === 1) {
        const pLen = Number(r.readUleb())
        return `service "${Principal.fromUint8Array(r.readBytes(pLen)).toText()}"`
      }
      return "service"
    }

    return "<unsupported>"
  }

  if (argTypes.length === 0) return "()"
  if (argTypes.length === 1) {
    return `(\n  ${decodeValue(argTypes[0], 1)},\n)`
  }
  const lines = argTypes.map((t) => `  ${decodeValue(t, 1)},`)
  return `(\n${lines.join("\n")}\n)`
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
