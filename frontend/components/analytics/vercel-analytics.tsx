"use client"

import { Analytics } from "@vercel/analytics/next"
import { useSyncExternalStore } from "react"

const emptySubscribe = () => () => {}

function isVercelHost(): boolean {
  if (typeof window === "undefined") return false
  const host = window.location.hostname
  return (
    host === "icpay.app" ||
    host.endsWith(".icpay.app") ||
    host.endsWith(".vercel.app")
  )
}

export function VercelAnalytics() {
  const enabled = useSyncExternalStore(
    emptySubscribe,
    isVercelHost,
    () => false
  )
  if (!enabled) return null
  return <Analytics />
}
