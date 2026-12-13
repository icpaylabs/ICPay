"use client"

import Image from "next/image"
import { useTranslations } from "next-intl"
import { motion, type Variants } from "motion/react"
import { Card, CardContent } from "@/components/ui/card"
import { MotionList, MotionListItem } from "@/components/ui/motion-list"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const cardEntranceVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 350, damping: 30 },
  },
}

interface SdkBenchmarkRow {
  sdk: string
  runtime: string
  iconUrl: string
  invertInDark?: boolean
  call1: string
  call2: string
  call3: string
  average: string
  warmest: string
  transport: string
}

const BENCHMARK_ROWS: SdkBenchmarkRow[] = [
  {
    sdk: "npm (Node.js)",
    runtime: "icpay-cron",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg",
    call1: "1,010.9",
    call2: "243.6",
    call3: "254.2",
    average: "502.9",
    warmest: "243.6",
    transport: "fetch (keep-alive)",
  },
  {
    sdk: "Rust",
    runtime: "icpay-cron",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/rust/rust-original.svg",
    invertInDark: true,
    call1: "1,195.6",
    call2: "322.3",
    call3: "229.2",
    average: "582.4",
    warmest: "229.2",
    transport: "reqwest::Client (pooled)",
  },
  {
    sdk: "Go",
    runtime: "icpay-cron-go",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/go/go-original.svg",
    call1: "1,122.2",
    call2: "512.1",
    call3: "161.4",
    average: "598.6",
    warmest: "161.4",
    transport: "http.Client (pooled)",
  },
  {
    sdk: "PHP",
    runtime: "icpay/cron",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/php/php-original.svg",
    call1: "600.2",
    call2: "788.8",
    call3: "499.7",
    average: "629.6",
    warmest: "499.7",
    transport: "curl_init per request",
  },
  {
    sdk: "Python",
    runtime: "icpay-cron",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg",
    call1: "1,333.4",
    call2: "1,223.2",
    call3: "782.8",
    average: "1,113.1",
    warmest: "782.8",
    transport: "urllib.request (new socket)",
  },
]

export function SdkBenchmarkSection() {
  const t = useTranslations("publicSite.iccron.benchmark")

  return (
    <section className="border-b border-border/60 bg-background py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="max-w-3xl space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-balance text-foreground sm:text-4xl">
            {t("title")}
          </h2>
          <p className="text-base text-muted-foreground leading-relaxed text-pretty">
            {t("subtitle")}
          </p>
        </div>

        <motion.div
          variants={cardEntranceVariants}
          initial="hidden"
          animate="visible"
          className="mt-8"
        >
          <Card className="gap-0 overflow-hidden rounded-2xl py-0 border border-border/70 bg-card shadow-sm">
            <CardContent className="p-0">
              <MotionList className="grid divide-y divide-border/50 sm:grid-cols-2 sm:gap-px sm:divide-y-0 sm:bg-border/50 lg:hidden">
                {BENCHMARK_ROWS.map((row) => (
                  <MotionListItem key={row.sdk} className="space-y-3 bg-card p-4 sm:last:col-span-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border/70 bg-background p-1">
                          <Image
                            src={row.iconUrl}
                            alt={row.sdk}
                            width={16}
                            height={16}
                            unoptimized
                            className={row.invertInDark ? "size-4 object-contain dark:invert" : "size-4 object-contain"}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground">{row.sdk}</p>
                          <p className="truncate font-mono text-xs text-muted-foreground">{row.transport}</p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-xs font-bold tabular-nums text-foreground">{row.warmest} ms</p>
                        <p className="text-xs text-muted-foreground">{t("warmest")}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-2 rounded-lg bg-muted/30 p-2.5 text-center font-mono text-xs tabular-nums">
                      <div>
                        <p className="text-xs text-muted-foreground">{t("call1")}</p>
                        <p className="text-foreground">{row.call1}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">{t("call2")}</p>
                        <p className="text-foreground">{row.call2}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">{t("call3")}</p>
                        <p className="text-foreground">{row.call3}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">{t("avg")}</p>
                        <p className="font-semibold text-foreground">{row.average}</p>
                      </div>
                    </div>
                  </MotionListItem>
                ))}
              </MotionList>

              <div className="hidden w-full overflow-x-auto lg:block">
                <Table className="w-full min-w-[720px]">
                  <caption className="sr-only">
                    {t("caption")}
                  </caption>
                  <TableHeader>
                    <TableRow className="border-b border-border/70 bg-muted/40 hover:bg-muted/40">
                      <TableHead scope="col" className="py-3.5 pl-6 text-left text-xs font-semibold uppercase tracking-wider text-balance text-muted-foreground">
                        {t("colSdk")}
                      </TableHead>
                      <TableHead scope="col" className="text-left text-xs font-semibold uppercase tracking-wider text-balance text-muted-foreground">
                        {t("colTransport")}
                      </TableHead>
                      <TableHead scope="col" className="text-right text-xs font-semibold uppercase tracking-wider text-balance text-muted-foreground tabular-nums">
                        {t("colCall1")}
                      </TableHead>
                      <TableHead scope="col" className="text-right text-xs font-semibold uppercase tracking-wider text-balance text-muted-foreground tabular-nums">
                        {t("colCall2")}
                      </TableHead>
                      <TableHead scope="col" className="text-right text-xs font-semibold uppercase tracking-wider text-balance text-muted-foreground tabular-nums">
                        {t("colCall3")}
                      </TableHead>
                      <TableHead scope="col" className="text-right text-xs font-semibold uppercase tracking-wider text-balance text-muted-foreground tabular-nums">
                        {t("colAvg")}
                      </TableHead>
                      <TableHead scope="col" className="pr-6 text-right text-xs font-semibold uppercase tracking-wider text-balance text-muted-foreground tabular-nums">
                        {t("colWarmest")}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {BENCHMARK_ROWS.map((row) => (
                      <TableRow
                        key={row.sdk}
                        className="border-b border-border/50 transition-colors hover:bg-muted/30 last:border-b-0"
                      >
                        <TableCell className="py-3.5 pl-6">
                          <div className="flex items-center gap-3">
                            <div className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border/70 bg-background p-1">
                              <Image
                                src={row.iconUrl}
                                alt={row.sdk}
                                width={16}
                                height={16}
                                unoptimized
                                className={row.invertInDark ? "size-4 object-contain dark:invert" : "size-4 object-contain"}
                              />
                            </div>
                            <span className="text-xs font-semibold text-foreground">
                              {row.sdk}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs font-mono text-muted-foreground">
                          {row.transport}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums text-muted-foreground">
                          {row.call1}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums text-muted-foreground">
                          {row.call2}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums text-muted-foreground">
                          {row.call3}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs font-semibold tabular-nums text-foreground">
                          {row.average}
                        </TableCell>
                        <TableCell className="pr-6 text-right font-mono text-xs font-semibold tabular-nums text-foreground">
                          {row.warmest}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}
