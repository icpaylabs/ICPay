"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { motion } from "motion/react"
import {
  CheckGlassOutlineIcon,
  FileTextGlassIcon,
  GlobeGlassIcon,
} from "@thesvg/ui-react"
import { LocaleFlag } from "@/components/i18n/locale-flag"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"
import {
  Tour,
  TourContent,
  TourDescription,
  TourFooter,
  TourHeader,
  TourNextStep,
  TourPreviousStep,
  TourProgressBar,
  TourProgressText,
  TourSkip,
  TourTitle,
  type TourStepType,
} from "@/components/ui/tour"

const CHUNK_SIZE_BYTES = 1_048_576

const CONSENSUS_STEPS = [
  { label: "Caller Auth", detail: "Principal / API Key" },
  { label: "30d Quota", detail: "O(1) Reserve" },
  { label: "Region Write", detail: "mo:core/Region" },
  { label: "Subnet Seal", detail: "Certified Root" },
] as const

const REPLICA_NODES = [
  { country: "jp", city: "Tokyo", code: "JP" },
  { country: "de", city: "Frankfurt", code: "DE" },
  { country: "us", city: "Virginia", code: "US" },
  { country: "ch", city: "Zurich", code: "CH" },
  { country: "sg", city: "Singapore", code: "SG" },
  { country: "in", city: "Mumbai", code: "IN" },
  { country: "ca", city: "Vancouver", code: "CA" },
  { country: "gb", city: "London", code: "GB" },
] as const

type ChunkPacket = {
  index: number
  size: number
  hashPrefix: string
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
}

function toHexPrefix(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf)
  return Array.from(bytes.slice(0, 4))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

async function computePackets(file: File | null, fallbackSize: number): Promise<ChunkPacket[]> {
  const totalSize = file ? file.size : fallbackSize
  const totalChunks = Math.max(1, Math.ceil(totalSize / CHUNK_SIZE_BYTES))
  const count = Math.min(totalChunks, 6)
  const out: ChunkPacket[] = []

  for (let i = 0; i < count; i += 1) {
    const start = i * CHUNK_SIZE_BYTES
    const end = Math.min(start + CHUNK_SIZE_BYTES, totalSize)
    const size = Math.max(0, end - start)
    let hashPrefix = `${(0xa4 + i * 17).toString(16)}${(0x3f + i * 9).toString(16)}…`
    if (file && typeof crypto !== "undefined" && crypto.subtle) {
      const slice = await file.slice(start, end).arrayBuffer()
      const digest = await crypto.subtle.digest("SHA-256", slice)
      hashPrefix = `${toHexPrefix(digest)}…`
    }
    out.push({ index: i, size, hashPrefix })
  }
  return out
}

function VerticalTransferConnector({ active }: { active: boolean }) {
  return (
    <div className="relative flex flex-col items-center py-1">
      <div className="relative h-12 w-px border-l border-dashed border-primary/45">
        <motion.span
          animate={
            active
              ? { y: [0, 40], opacity: [0, 1, 1, 0] }
              : { y: 0, opacity: 0.4 }
          }
          transition={
            active
              ? { duration: 0.9, repeat: Infinity, ease: "linear" }
              : { duration: 0.2 }
          }
          className="absolute -left-[3.5px] top-0 size-1.5 rounded-full bg-primary shadow-xs"
        />
      </div>
    </div>
  )
}

export function WorkflowDiagram() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [pickedFile, setPickedFile] = useState<File | null>(null)
  const [demoMeta, setDemoMeta] = useState<{ name: string; size: number }>({
    name: "sample-archive.tar",
    size: 5_662_310,
  })
  const [packets, setPackets] = useState<ChunkPacket[]>([])
  const [processedCount, setProcessedCount] = useState(0)
  const [activeStage, setActiveStage] = useState<number>(4)
  const [runId, setRunId] = useState(0)
  const [tourOpen, setTourOpen] = useState(false)

  const tourSteps = useMemo<TourStepType[]>(
    () => [
      {
        id: "wf-file",
        type: "tooltip",
        label: "Input",
        placement: "bottom",
        target: '[data-tour="wf-file"]',
        title: "Choose a local file",
        description:
          "Select any file from your device to preview real 1 MiB packet slicing and SHA-256 hashing locally with zero network calls.",
      },
      {
        id: "wf-chunks",
        type: "tooltip",
        label: "Upload",
        placement: "bottom",
        target: '[data-tour="wf-chunks"]',
        title: "Parallel Chunk Upload",
        description:
          "Files are split into 1 MiB packets and streamed up to 6× concurrently directly to icp_blob_store.",
      },
      {
        id: "wf-consensus",
        type: "tooltip",
        label: "Consensus",
        placement: "bottom",
        target: '[data-tour="wf-consensus"]',
        title: "Consensus Chain & State Commit",
        description:
          "The subnet verifies caller identity, reserves 30-day upload quota, writes to mo:core/Region, and seals the certified root.",
      },
      {
        id: "wf-nodes",
        type: "tooltip",
        label: "Replication",
        placement: "top",
        target: '[data-tour="wf-nodes"]',
        title: "Multi-Country Node Replication",
        description:
          "Your file is replicated in stable memory across independent nodes in multiple countries.",
      },
      {
        id: "wf-cdn",
        type: "tooltip",
        label: "Delivery",
        placement: "top",
        target: '[data-tour="wf-cdn"]',
        title: "Your Bucket CDN",
        description:
          "Served instantly over HTTPS at 0 cycles via canister http_request queries and edge caching.",
      },
    ],
    []
  )

  const totalChunks = useMemo(
    () => Math.max(1, Math.ceil(demoMeta.size / CHUNK_SIZE_BYTES)),
    [demoMeta.size]
  )

  useEffect(() => {
    let cancelled = false
    void computePackets(pickedFile, demoMeta.size).then((next) => {
      if (!cancelled) setPackets(next)
    })
    return () => {
      cancelled = true
    }
  }, [pickedFile, demoMeta.size, runId])

  useEffect(() => {
    if (packets.length === 0) return
    const timers: ReturnType<typeof setTimeout>[] = []
    packets.forEach((_, idx) => {
      timers.push(setTimeout(() => setProcessedCount(idx + 1), 220 + idx * 130))
    })
    timers.push(setTimeout(() => setActiveStage(1), 200))
    timers.push(setTimeout(() => setActiveStage(2), 350 + packets.length * 130))
    timers.push(setTimeout(() => setActiveStage(3), 1050 + packets.length * 130))
    timers.push(setTimeout(() => setActiveStage(4), 1750 + packets.length * 130))
    return () => timers.forEach(clearTimeout)
  }, [packets, runId])

  const triggerReplay = (file?: File) => {
    if (file) {
      setPickedFile(file)
      setDemoMeta({ name: file.name, size: file.size })
    }
    setProcessedCount(0)
    setActiveStage(0)
    setRunId((n) => n + 1)
  }

  return (
    <Tour
      steps={tourSteps}
      open={tourOpen}
      onOpenChange={setTourOpen}
      scope="viewport"
      spotlightPadding={8}
      spotlightRadius={16}
    >
      <section className="border-b border-border/60 bg-background py-14 md:py-20">
        <div className="mx-auto max-w-4xl px-4 md:px-6 space-y-10">
        <div className="space-y-3">
          <Badge variant="outline" className="border-border/70 bg-transparent text-primary">
            icBucket Architecture
          </Badge>
          <h1 className="text-3xl tracking-tight text-foreground sm:text-4xl md:text-5xl">
            How Your File Reaches On-Chain Consensus
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Pick any local file below to see real 1 MiB packet slicing, SHA-256 hashing,
            consensus commitment, and multi-country replication—100% locally in your browser.
          </p>
        </div>

        <div className="flex flex-col items-stretch">
          <div
            data-tour="wf-file"
            className="rounded-2xl border border-border/70 bg-background p-5 md:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border/70 bg-background text-primary">
                  <Icon icon={FileTextGlassIcon} className="size-4" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-foreground">Your File (Local Demo)</h2>
                    <Badge variant="outline" className="border-border/70 bg-transparent text-primary text-[10px]">
                      No Upload Sent
                    </Badge>
                  </div>
                  <p className="truncate font-mono text-xs text-muted-foreground">
                    {demoMeta.name} · {formatBytes(demoMeta.size)} · {totalChunks}{" "}
                    {totalChunks === 1 ? "chunk" : "chunks"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const picked = e.target.files?.[0]
                    if (picked && picked.size > 0) {
                      triggerReplay(picked)
                    }
                    e.target.value = ""
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => inputRef.current?.click()}
                >
                  Choose
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setTourOpen(true)}
                >
                  Tour
                </Button>
              </div>
            </div>
          </div>

          <VerticalTransferConnector active={activeStage >= 0} />

          <div
            data-tour="wf-chunks"
            className={`rounded-2xl border border-dashed p-5 md:p-6 space-y-4 transition-colors duration-300 ${
              activeStage >= 1
                ? "border-primary/50 bg-card/60"
                : "border-border/70 bg-card/30 opacity-75"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-full border border-dashed border-primary/60 text-xs font-semibold text-primary">
                1
              </span>
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Parallel Chunk Upload
                </h2>
                <p className="text-xs text-muted-foreground">
                  Slices {demoMeta.name} into {totalChunks} × 1 MiB{" "}
                  {totalChunks === 1 ? "packet" : "packets"} ({processedCount}/
                  {packets.length || Math.min(totalChunks, 6)} hashed)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
              {packets.map((packet) => {
                const done = packet.index < processedCount
                return (
                  <motion.div
                    key={`${runId}-${packet.index}`}
                    initial={{ opacity: 0.45, scale: 0.96 }}
                    animate={done ? { opacity: 1, scale: 1 } : { opacity: 0.55, scale: 0.97 }}
                    transition={{ duration: 0.2 }}
                    className={`flex flex-col gap-1 rounded-xl border border-dashed px-3 py-2 ${
                      done
                        ? "border-primary/50 bg-background/90"
                        : "border-border/60 bg-background/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[11px] font-medium text-foreground">
                        Pkt {packet.index}
                      </span>
                      <span
                        className={`size-1.5 rounded-full ${done ? "bg-success" : "bg-muted-foreground/40"}`}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {formatBytes(packet.size)}
                    </span>
                    <span className="font-mono text-[9.5px] text-primary truncate">
                      {done ? packet.hashPrefix : "hashing…"}
                    </span>
                  </motion.div>
                )
              })}
            </div>
            {totalChunks > 6 ? (
              <p className="font-mono text-[11px] text-muted-foreground">
                +{totalChunks - 6} additional 1 MiB packets streamed in the same 6× parallel pool
              </p>
            ) : null}
          </div>

          <VerticalTransferConnector active={activeStage >= 1} />

          <div
            data-tour="wf-consensus"
            className={`rounded-2xl border border-dashed p-5 md:p-6 space-y-5 transition-colors duration-300 ${
              activeStage >= 2
                ? "border-primary/50 bg-card/60 shadow-xs"
                : "border-border/70 bg-card/30 opacity-75"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-full border border-dashed border-primary/60 text-xs font-semibold text-primary">
                2
              </span>
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Consensus Chain &amp; State Commit
                </h2>
                <p className="text-xs text-muted-foreground">
                  Verified across subnet nodes before committing to stable memory
                </p>
              </div>
            </div>

            <div className="relative grid grid-cols-2 gap-4 sm:grid-cols-4">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-6 left-[12.5%] right-[12.5%] hidden h-px border-t border-dashed border-primary/40 sm:block"
              />
              {CONSENSUS_STEPS.map((item, idx) => (
                <motion.div
                  key={`${runId}-${item.label}`}
                  initial={{ opacity: 0.45 }}
                  animate={activeStage >= 2 ? { opacity: 1 } : { opacity: 0.45 }}
                  transition={{ duration: 0.25, delay: idx * 0.08 }}
                  className="relative z-10 flex flex-col items-center text-center gap-2"
                >
                  <span className="flex size-12 items-center justify-center rounded-full border border-dashed border-primary/50 bg-background">
                    <Icon icon={CheckGlassOutlineIcon} className="size-4 text-success" />
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-foreground">{item.label}</p>
                    <p className="font-mono text-[10.5px] text-muted-foreground">{item.detail}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <VerticalTransferConnector active={activeStage >= 2} />

          <div
            data-tour="wf-nodes"
            className={`rounded-2xl border border-dashed p-5 md:p-6 space-y-4 transition-colors duration-300 ${
              activeStage >= 3
                ? "border-primary/50 bg-card/60"
                : "border-border/70 bg-card/30 opacity-75"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-full border border-dashed border-primary/60 text-xs font-semibold text-primary">
                3
              </span>
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Multi-Country Node Replication
                </h2>
                <p className="text-xs text-muted-foreground">
                  Stored in mo:core/Region stable memory across independent nodes
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {REPLICA_NODES.map((node, idx) => (
                <motion.div
                  key={`${runId}-${node.country}`}
                  initial={{ opacity: 0.45 }}
                  animate={activeStage >= 3 ? { opacity: 1 } : { opacity: 0.45 }}
                  transition={{ duration: 0.2, delay: idx * 0.04 }}
                  className="flex flex-col gap-2 rounded-xl border border-border/70 bg-background/80 px-3 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <LocaleFlag
                        country={node.country}
                        label={node.city}
                        size="sm"
                        className="shrink-0 rounded-[2px]"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-foreground">{node.city}</p>
                        <p className="font-mono text-[10px] text-muted-foreground">{node.code}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Icon icon={GlobeGlassIcon} className="size-3 text-muted-foreground" />
                      <span className="size-1.5 rounded-full bg-success" />
                    </div>
                  </div>
                  <p className="truncate border-t border-dashed border-border/60 pt-1.5 font-mono text-[10px] text-primary">
                    {demoMeta.name}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          <VerticalTransferConnector active={activeStage >= 3} />

          <div
            data-tour="wf-cdn"
            className={`rounded-2xl border border-border/70 bg-background p-5 md:p-6 space-y-3 transition-opacity duration-300 ${
              activeStage >= 4 ? "opacity-100" : "opacity-75"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-full border border-border/70 bg-background text-xs font-semibold text-primary">
                4
              </span>
              <div>
                <h2 className="text-sm font-semibold text-foreground">Your Bucket CDN</h2>
                <p className="text-xs text-muted-foreground">
                  Instant global delivery at 0 cycles
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border/60 bg-background px-3.5 py-2.5">
              <p className="truncate font-mono text-xs text-foreground">
                {`https://cdn.icpay.cloud/my-bucket/${demoMeta.name}`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
      <TourContent>
        <TourHeader>
          <div className="flex items-center justify-between gap-2">
            <TourProgressText />
            <Badge variant="outline" className="border-border/70 bg-transparent text-primary text-[10px]">
              Workflow Guide
            </Badge>
          </div>
          <TourProgressBar className="mt-1" />
          <TourTitle />
          <TourDescription />
        </TourHeader>
        <TourFooter>
          <TourSkip />
          <div className="ml-auto flex items-center gap-2">
            <TourPreviousStep />
            <TourNextStep />
          </div>
        </TourFooter>
      </TourContent>
    </Tour>
  )
}
