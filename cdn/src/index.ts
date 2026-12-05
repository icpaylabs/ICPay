interface Env {
  ORIGIN_URL: string
}

const CACHE_TTL_SECONDS = 2_592_000 // 30 days
const MAX_DIMENSION = 2048

const FIT_MAP: Record<string, RequestInitCfPropertiesImage["fit"]> = {
  cover: "cover",
  contain: "contain",
  "scale-down": "scale-down",
  inside: "scale-down",
  outside: "cover",
  fill: "cover",
  crop: "crop",
  pad: "pad",
}

const FORMAT_ALLOWLIST = new Set(["auto", "webp", "avif", "jpeg", "png"])
const GRAVITY_ALLOWLIST = new Set(["center", "top", "bottom", "left", "right"])

function parseIntClamped(raw: string | null, min: number, max: number): number | undefined {
  if (!raw) return undefined
  const n = Number(raw)
  if (!Number.isFinite(n) || !Number.isInteger(n)) return undefined
  if (n < min || n > max) return undefined
  return n
}

function parseDpr(raw: string | null): number | undefined {
  if (!raw) return undefined
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 1 || n > 3) return undefined
  return n
}

function buildImageOptions(params: URLSearchParams): {
  image?: RequestInitCfPropertiesImage
  isAutoFormat: boolean
} {
  const width = parseIntClamped(params.get("w") ?? params.get("width"), 1, MAX_DIMENSION)
  const height = parseIntClamped(params.get("h") ?? params.get("height"), 1, MAX_DIMENSION)
  const quality = parseIntClamped(params.get("quality"), 1, 100)
  const rawFit = params.get("fit")?.toLowerCase()
  const fit = rawFit ? FIT_MAP[rawFit] : undefined
  const rawFormat = params.get("format")?.toLowerCase()
  const format = rawFormat && FORMAT_ALLOWLIST.has(rawFormat) ? rawFormat : undefined
  const rawPos = params.get("position")?.toLowerCase()
  const gravity = rawPos && GRAVITY_ALLOWLIST.has(rawPos) ? rawPos : undefined
  const dpr = parseDpr(params.get("dpr"))

  if (!width && !height && !quality && !fit && !format && !gravity && !dpr) {
    return { isAutoFormat: false }
  }

  const image: RequestInitCfPropertiesImage = {}
  if (width !== undefined) image.width = width
  if (height !== undefined) image.height = height
  if (quality !== undefined) image.quality = quality
  if (fit !== undefined) image.fit = fit
  if (format !== undefined && format !== "auto") {
    image.format = format as RequestInitCfPropertiesImage["format"]
  }
  if (gravity !== undefined) {
    image.gravity = gravity as RequestInitCfPropertiesImage["gravity"]
  }
  if (dpr !== undefined) image.dpr = dpr

  return { image, isAutoFormat: format === "auto" }
}

function corsHeaders(varyAccept: boolean): Headers {
  const headers = new Headers()
  headers.set("Access-Control-Allow-Origin", "*")
  headers.set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS")
  headers.set("Access-Control-Max-Age", "86400")
  if (varyAccept) headers.set("Vary", "Accept")
  return headers
}

const worker: ExportedHandler<Env> = {
  async fetch(request, env): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(false) })
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405 })
    }

    const url = new URL(request.url)

    if (url.pathname === "/" || url.pathname === "/health") {
      return Response.json(
        { status: "ok", service: "icpay-cdn" },
        { headers: corsHeaders(false) }
      )
    }

    if (!url.pathname.startsWith("/cloud/")) {
      return new Response("Not Found", { status: 404, headers: corsHeaders(false) })
    }

    const originUrl = new URL(url.pathname, env.ORIGIN_URL)
    const { image, isAutoFormat } = buildImageOptions(url.searchParams)

    const cfOptions: RequestInitCfProperties = {
      cacheEverything: true,
      cacheTtl: CACHE_TTL_SECONDS,
    }

    if (image) {
      if (isAutoFormat) {
        const accept = request.headers.get("Accept") ?? ""
        if (accept.includes("image/avif")) image.format = "avif"
        else if (accept.includes("image/webp")) image.format = "webp"
      }
      cfOptions.image = image
    }

    const upstream = await fetch(originUrl.toString(), {
      method: request.method,
      headers: {
        Accept: request.headers.get("Accept") ?? "*/*",
      },
      cf: cfOptions,
    })

    const headers = new Headers(upstream.headers)
    headers.set("Access-Control-Allow-Origin", "*")
    headers.set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS")

    if (upstream.ok) {
      const originCache = headers.get("Cache-Control") ?? ""
      if (!originCache.includes("private") && !originCache.includes("no-store")) {
        headers.set("Cache-Control", `public, max-age=${CACHE_TTL_SECONDS}, immutable`)
      }
    }

    if (isAutoFormat) {
      const existingVary = headers.get("Vary")
      headers.set("Vary", existingVary ? `${existingVary}, Accept` : "Accept")
    }

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers,
    })
  },
}

export default worker
