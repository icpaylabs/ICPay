"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { flagCdnUrl, getMemoryCachedFlag, loadFlagDataUrl } from "@/lib/i18n/flag-cache"
import { cn } from "@/lib/ui/utils"

type LocaleFlagProps = {
  country: string
  label: string
  size?: "sm" | "md"
  className?: string
  priority?: boolean
}

const SIZES = {
  sm: { width: 16, height: 12 },
  md: { width: 18, height: 14 },
} as const

export function LocaleFlag({ country, label, size = "md", className, priority }: LocaleFlagProps) {
  const { width, height } = SIZES[size]
  const text = `${label} flag`
  const [resolved, setResolved] = useState<{ country: string; url: string } | null>(null)
  const memUrl = getMemoryCachedFlag(country)

  useEffect(() => {
    if (memUrl) return
    let cancelled = false
    void loadFlagDataUrl(country).then((url) => {
      if (!cancelled && url) {
        setResolved({ country, url })
      }
    })
    return () => {
      cancelled = true
    }
  }, [country, memUrl])

  const src = memUrl ?? (resolved?.country === country ? resolved.url : flagCdnUrl(country))

  return (
    <Image
      src={src}
      alt={text}
      title={text}
      width={width}
      height={height}
      unoptimized
      loading="eager"
      fetchPriority={priority ? "high" : "auto"}
      priority={priority}
      style={{ width: `${width}px`, height: `${height}px` }}
      className={cn("shrink-0 rounded-full bg-muted/60 object-cover", className)}
    />
  )
}
