"use client"

import { useEffect, useRef, useSyncExternalStore } from "react"
import { XGlassIcon } from "@thesvg/ui-react"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"

const STORAGE_KEY = "icpay:hide-2027-confetti"
const CONFETTI_EVENT = "icpay:confetti-change"

const COLORS = [
  "#facc15",
  "#fde047",
  "#38bdf8",
  "#f472b6",
  "#34d399",
  "#a78bfa",
  "#fb7185",
  "#ffffff",
]

const GOLD_COLORS = ["#facc15", "#fde047", "#fef08a", "#f59e0b", "#ffffff"]

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  alpha: number
  decay: number
  gravity: number
  kind: "spark" | "confetti"
  tilt: number
  tiltSpeed: number
  trail: Array<{ x: number; y: number }>
}

type TextSpark = {
  x: number
  y: number
  tx: number
  ty: number
  size: number
  color: string
  alpha: number
  phase: number
  bornAt: number
}

function sampleTextPoints(text: string, canvasWidth: number, canvasHeight: number): Array<{ x: number; y: number }> {
  const off = document.createElement("canvas")
  const fontSize = Math.max(46, Math.min(92, Math.floor(canvasWidth * 0.08)))
  off.width = Math.ceil(fontSize * 3.2)
  off.height = Math.ceil(fontSize * 1.4)
  const octx = off.getContext("2d")
  if (!octx) return []

  octx.fillStyle = "#ffffff"
  octx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`
  octx.textAlign = "center"
  octx.textBaseline = "middle"
  octx.fillText(text, off.width / 2, off.height / 2)

  const data = octx.getImageData(0, 0, off.width, off.height).data
  const step = canvasWidth < 640 ? 4 : 3
  const anchorX = canvasWidth < 640 ? canvasWidth * 0.5 : Math.min(260, canvasWidth * 0.18)
  const anchorY = canvasWidth < 640 ? canvasHeight * 0.18 : Math.min(180, canvasHeight * 0.22)
  const pts: Array<{ x: number; y: number }> = []

  for (let py = 0; py < off.height; py += step) {
    for (let px = 0; px < off.width; px += step) {
      const a = data[(py * off.width + px) * 4 + 3]
      if (a > 128) {
        pts.push({
          x: anchorX - off.width / 2 + px,
          y: anchorY - off.height / 2 + py,
        })
      }
    }
  }
  return pts
}

function getSnapshot(): boolean {
  if (typeof window === "undefined") return true
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1"
  } catch {
    return false
  }
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {}
  window.addEventListener(CONFETTI_EVENT, callback)
  window.addEventListener("storage", callback)
  return () => {
    window.removeEventListener(CONFETTI_EVENT, callback)
    window.removeEventListener("storage", callback)
  }
}

function hideConfetti() {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(STORAGE_KEY, "1")
    window.dispatchEvent(new Event(CONFETTI_EVENT))
  } catch {
    return
  }
}

export function Confetti() {
  const hidden = useSyncExternalStore(subscribe, getSnapshot, () => true)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (hidden) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reducedMotion) return

    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const onResize = () => {
      if (!canvas) return
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener("resize", onResize)

    const particles: Particle[] = []
    const textSparks: TextSpark[] = []

    const spawnFirework = (cx: number, cy: number) => {
      const palette = [
        COLORS[Math.floor(Math.random() * COLORS.length)],
        COLORS[Math.floor(Math.random() * COLORS.length)],
        "#fde047",
      ]
      const count = 46
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25
        const speed = 1.6 + Math.random() * 4.4
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.5 + Math.random() * 1.8,
          color: palette[i % palette.length],
          alpha: 1,
          decay: 0.011 + Math.random() * 0.01,
          gravity: 0.045,
          kind: "spark",
          tilt: 0,
          tiltSpeed: 0,
          trail: [],
        })
      }

      for (let i = 0; i < 16; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = 1.2 + Math.random() * 3.2
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          size: 4 + Math.random() * 4,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          alpha: 0.95,
          decay: 0.007 + Math.random() * 0.006,
          gravity: 0.055,
          kind: "confetti",
          tilt: Math.random() * Math.PI,
          tiltSpeed: (Math.random() - 0.5) * 0.16,
          trail: [],
        })
      }
    }

    const spawn2027Text = () => {
      textSparks.length = 0
      const pts = sampleTextPoints("2027", width, height)
      const originX = width < 640 ? width * 0.5 : Math.min(260, width * 0.18)
      const originY = width < 640 ? height * 0.18 : Math.min(180, height * 0.22)
      const now = performance.now()
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i]
        textSparks.push({
          x: originX + (Math.random() - 0.5) * 40,
          y: originY + (Math.random() - 0.5) * 40,
          tx: pt.x,
          ty: pt.y,
          size: 1.3 + Math.random() * 1.4,
          color: GOLD_COLORS[i % GOLD_COLORS.length],
          alpha: 0,
          phase: Math.random() * Math.PI * 2,
          bornAt: now,
        })
      }
    }

    spawnFirework(width * 0.22, height * 0.24)
    spawnFirework(width * 0.78, height * 0.22)
    const introTimer = window.setTimeout(() => {
      spawnFirework(width * 0.5, height * 0.2)
    }, 450)
    const textTimer = window.setTimeout(() => {
      spawn2027Text()
    }, 750)

    let lastBurst = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      ctx.clearRect(0, 0, width, height)

      if (now - lastBurst > 2600 && particles.length < 220) {
        lastBurst = now
        spawnFirework(
          width * (0.15 + Math.random() * 0.7),
          height * (0.14 + Math.random() * 0.32),
        )
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        if (p.kind === "spark") {
          p.trail.push({ x: p.x, y: p.y })
          if (p.trail.length > 5) p.trail.shift()
        }

        p.vx *= 0.985
        p.vy = p.vy * 0.985 + p.gravity
        p.x += p.vx
        p.y += p.vy
        p.tilt += p.tiltSpeed
        p.alpha -= p.decay

        if (p.alpha <= 0.02) {
          particles.splice(i, 1)
          continue
        }

        ctx.save()
        ctx.globalAlpha = Math.max(0, p.alpha)

        if (p.kind === "spark") {
          if (p.trail.length > 1) {
            ctx.beginPath()
            ctx.moveTo(p.trail[0].x, p.trail[0].y)
            for (let t = 1; t < p.trail.length; t++) {
              ctx.lineTo(p.trail[t].x, p.trail[t].y)
            }
            ctx.strokeStyle = p.color
            ctx.lineWidth = p.size * 0.85
            ctx.lineCap = "round"
            ctx.stroke()
          }
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
          ctx.fillStyle = p.color
          ctx.fill()
        } else {
          ctx.translate(p.x, p.y)
          ctx.rotate(p.tilt)
          ctx.fillStyle = p.color
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55)
        }

        ctx.restore()
      }

      for (let i = textSparks.length - 1; i >= 0; i--) {
        const s = textSparks[i]
        const age = now - s.bornAt
        s.x += (s.tx - s.x) * 0.1
        s.y += (s.ty - s.y) * 0.1

        if (age < 400) {
          s.alpha = Math.min(1, age / 400)
        } else if (age > 6500) {
          s.alpha -= 0.015
        } else {
          s.alpha = 0.7 + 0.3 * Math.sin(now * 0.008 + s.phase)
        }

        if (s.alpha <= 0.02) {
          textSparks.splice(i, 1)
          continue
        }

        ctx.save()
        ctx.globalAlpha = Math.max(0, s.alpha)
        ctx.shadowColor = "#facc15"
        ctx.shadowBlur = 6
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
        ctx.fillStyle = s.color
        ctx.fill()
        ctx.restore()
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.clearTimeout(introTimer)
      window.clearTimeout(textTimer)
      window.cancelAnimationFrame(rafId)
      window.removeEventListener("resize", onResize)
    }
  }, [hidden])

  if (hidden) return null

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10"
      />
      <Button
        type="button"
        variant="outline"
        size="xs"
        onClick={hideConfetti}
        aria-label="Hide 2027 fireworks"
        className="fixed bottom-4 right-4 z-40 rounded-full bg-card/85 backdrop-blur-md shadow-xs text-muted-foreground hover:text-foreground"
      >
        <span>Hide 2027</span>
        <Icon icon={XGlassIcon} className="size-3" />
      </Button>
    </>
  )
}
