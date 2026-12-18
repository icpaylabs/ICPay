"use client"

import Image from "next/image"
import { useMemo, useState } from "react"
import {
  CheckGlassOutlineIcon,
  CopyGlassIcon,
  ExternalLinkGlassIcon,
  SettingsGlassIcon,
} from "@thesvg/ui-react"
import { Icon } from "@/components/ui/icon"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FieldLabel } from "@/components/ui/field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { copyText } from "@/lib/wallet/utils"
import { toast } from "@/components/ui/toast"

const SIZE_PRESETS = ["256", "400", "700", "1200"] as const
const FIT_OPTIONS = ["cover", "contain", "scale-down", "crop", "pad"] as const
const POSITION_OPTIONS = ["center", "top", "bottom", "left", "right"] as const
const FORMAT_OPTIONS = ["webp", "avif", "auto", "jpeg", "png"] as const

export function BucketImageTransformPopover({
  cdnUrl,
  fileName,
}: {
  cdnUrl: string
  fileName: string
}) {
  const [open, setOpen] = useState(false)
  const [width, setWidth] = useState("400")
  const [height, setHeight] = useState("400")
  const [fit, setFit] = useState<string>("cover")
  const [position, setPosition] = useState<string>("center")
  const [format, setFormat] = useState<string>("webp")
  const [quality, setQuality] = useState("80")
  const [copied, setCopied] = useState(false)

  const transformedUrl = useMemo(() => {
    const url = new URL(cdnUrl)
    const w = Number(width)
    const h = Number(height)
    const q = Number(quality)
    if (Number.isInteger(w) && w >= 1 && w <= 2048) url.searchParams.set("w", String(w))
    if (Number.isInteger(h) && h >= 1 && h <= 2048) url.searchParams.set("h", String(h))
    if (fit) url.searchParams.set("fit", fit)
    if (position && position !== "center") url.searchParams.set("position", position)
    if (format) url.searchParams.set("format", format)
    if (Number.isInteger(q) && q >= 1 && q <= 100) url.searchParams.set("quality", String(q))
    return url.toString()
  }, [cdnUrl, width, height, fit, position, format, quality])

  const handleCopy = async () => {
    await copyText(transformedUrl)
    setCopied(true)
    toast.success("Transformed URL copied")
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="flex-1 justify-center gap-1.5 cursor-pointer"
          />
        }
      >
        <Icon icon={SettingsGlassIcon} className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
        <span>Custom</span>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        sideOffset={8}
        className="w-80 sm:w-96 gap-3 rounded-2xl border-border/70 bg-popover p-4 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">Custom CDN Transform</p>
            <p className="truncate text-xs text-muted-foreground">{fileName}</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => window.open(transformedUrl, "_blank", "noopener,noreferrer")}
            className="shrink-0 gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <Icon icon={ExternalLinkGlassIcon} className="size-3.5" strokeWidth={1.75} />
            <span>Open</span>
          </Button>
        </div>

        <div className="flex h-36 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-muted/30 p-2">
          <Image
            src={transformedUrl}
            alt={fileName}
            width={Number(width) || 256}
            height={Number(height) || 256}
            unoptimized
            className="max-h-full max-w-full rounded-lg object-contain"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {SIZE_PRESETS.map((preset) => (
            <Button
              key={preset}
              type="button"
              variant={width === preset && height === preset ? "secondary" : "outline"}
              size="xs"
              onClick={() => {
                setWidth(preset)
                setHeight(preset)
              }}
              className="flex-1 text-[11px] tabular-nums"
            >
              {preset}px
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="space-y-1">
            <FieldLabel htmlFor="cdn-w" className="text-[11px] text-muted-foreground">Width</FieldLabel>
            <Input
              id="cdn-w"
              type="number"
              min={1}
              max={2048}
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              className="h-8 text-xs tabular-nums"
            />
          </div>
          <div className="space-y-1">
            <FieldLabel htmlFor="cdn-h" className="text-[11px] text-muted-foreground">Height</FieldLabel>
            <Input
              id="cdn-h"
              type="number"
              min={1}
              max={2048}
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="h-8 text-xs tabular-nums"
            />
          </div>
          <div className="space-y-1">
            <FieldLabel htmlFor="cdn-q" className="text-[11px] text-muted-foreground">Quality</FieldLabel>
            <Input
              id="cdn-q"
              type="number"
              min={1}
              max={100}
              value={quality}
              onChange={(e) => setQuality(e.target.value)}
              className="h-8 text-xs tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="space-y-1">
            <FieldLabel className="text-[11px] text-muted-foreground">Fit</FieldLabel>
            <Select value={fit} onValueChange={(v) => { if (v) setFit(v) }}>
              <SelectTrigger size="sm" className="h-8 w-full text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FIT_OPTIONS.map((opt) => (
                  <SelectItem key={opt} value={opt} className="text-xs">
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <FieldLabel className="text-[11px] text-muted-foreground">Align</FieldLabel>
            <Select value={position} onValueChange={(v) => { if (v) setPosition(v) }}>
              <SelectTrigger size="sm" className="h-8 w-full text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {POSITION_OPTIONS.map((opt) => (
                  <SelectItem key={opt} value={opt} className="text-xs">
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <FieldLabel className="text-[11px] text-muted-foreground">Format</FieldLabel>
            <Select value={format} onValueChange={(v) => { if (v) setFormat(v) }}>
              <SelectTrigger size="sm" className="h-8 w-full text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FORMAT_OPTIONS.map((opt) => (
                  <SelectItem key={opt} value={opt} className="text-xs">
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-muted/40 p-2">
          <p className="min-w-0 flex-1 truncate font-mono text-[10.5px] text-muted-foreground select-all">
            {transformedUrl}
          </p>
          <Button
            type="button"
            variant="secondary"
            size="xs"
            onClick={() => void handleCopy()}
            className="shrink-0 gap-1"
          >
            {copied ? (
              <>
                <Icon icon={CheckGlassOutlineIcon} className="size-3.5 text-success" strokeWidth={2.5} />
                <span className="text-success">Copied</span>
              </>
            ) : (
              <>
                <Icon icon={CopyGlassIcon} className="size-3.5" strokeWidth={1.75} />
                <span>Copy</span>
              </>
            )}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
