"use client"

import { type CSSProperties, useSyncExternalStore } from "react"
import { XGlassIcon } from "@thesvg/ui-react"
import { Icon } from "@/components/ui/icon"
import { Button } from "@/components/ui/button"

const STORAGE_KEY = "icpay:hide-snow"
const SNOW_EVENT = "icpay:snow-change"

const FLAKES = Array.from({ length: 34 }, (_, i) => {
  const left = ((i * 37 + 11) % 98) + 1
  const size = 2 + (i % 4) * 0.75
  const duration = 10 + (i % 7) * 1.7
  const delay = -((i * 1.6) % duration)
  const drift = ((i % 5) - 2) * 16
  const opacity = 0.35 + (i % 4) * 0.16
  const blurred = i % 3 === 0
  return { id: i, left, size, duration, delay, drift, opacity, blurred }
})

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
  window.addEventListener(SNOW_EVENT, callback)
  window.addEventListener("storage", callback)
  return () => {
    window.removeEventListener(SNOW_EVENT, callback)
    window.removeEventListener("storage", callback)
  }
}

function hideSnow() {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(STORAGE_KEY, "1")
    window.dispatchEvent(new Event(SNOW_EVENT))
  } catch {
    return
  }
}

export function WinterSnow() {
  const hidden = useSyncExternalStore(subscribe, getSnapshot, () => true)

  if (hidden) return null

  return (
    <>
      <div
        aria-hidden="true"
        className="snow-frost pointer-events-none fixed inset-0 z-10 backdrop-blur-[0.5px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      >
        {FLAKES.map((flake) => (
          <span
            key={flake.id}
            className={`snow-fall absolute top-0 rounded-full bg-foreground/60 dark:bg-foreground/80 ${flake.blurred ? "blur-[0.5px]" : ""}`}
            style={
              {
                left: `${flake.left}%`,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                opacity: flake.opacity,
                "--snow-duration": `${flake.duration}s`,
                "--snow-delay": `${flake.delay}s`,
                "--snow-drift": `${flake.drift}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        size="xs"
        onClick={hideSnow}
        className="fixed right-4 bottom-4 z-40 h-7 gap-1.5 rounded-full border-border/60 bg-card/85 px-3 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur-md hover:bg-card hover:text-foreground"
      >
        <span>Hide snow</span>
        <Icon icon={XGlassIcon} className="size-3" strokeWidth={2} />
      </Button>
    </>
  )
}
