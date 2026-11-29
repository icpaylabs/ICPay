"use client"

import { useState } from "react"
import { LayoutGroup, motion } from "motion/react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MotionTabIndicator, MotionTabPanel } from "@/components/ui/motion-tabs"
import { Icon } from "@/components/ui/icon"
import { cn } from "@/lib/ui/utils"
import {
  CopyGlassIcon,
  CheckGlassOutlineIcon,
} from "@thesvg/ui-react"

const RECIPES = [
  {
    id: "yield",
    title: "Yield compounding",
    schedule: "0 0 * * *",
    scheduleLabel: "Daily at 00:00 UTC",
    targetType: "Candid canister call",
    endpoint: "swap_pool.harvest_and_reinvest()",
    description:
      "Automate liquidity pool reward collection and reinvestment without running an off-chain keeper bot or exposing a private key on a server.",
    samplePayload: `{\n  "action": "harvest_and_reinvest",\n  "pool_id": "icp_ckbtc_lp",\n  "min_return_e8s": 100000000\n}`,
  },
  {
    id: "backup",
    title: "Database backup",
    schedule: "0 2 * * *",
    scheduleLabel: "Daily at 02:00 UTC",
    targetType: "HTTPS webhook",
    endpoint: "POST https://api.example.com/v1/jobs/db-dump",
    description:
      "Trigger an automated database snapshot, encrypt it with AES-256, and stream it directly to decentralized object storage.",
    samplePayload: `{\n  "target": "s3://backups/prod-db.sql.gz",\n  "retention_days": 30\n}`,
  },
  {
    id: "cart",
    title: "Cart reminders",
    schedule: "*/30 * * * *",
    scheduleLabel: "Every 30 minutes",
    targetType: "HTTPS webhook",
    endpoint: "POST https://store.example.com/api/webhooks/abandoned",
    description:
      "Query checkout sessions idle for more than 1 hour and dispatch notifications through your email service provider.",
    samplePayload: `{\n  "idle_threshold_minutes": 60,\n  "coupon_code": "SAVE10",\n  "max_notifications": 100\n}`,
  },
  {
    id: "cycles",
    title: "Cycle top-up",
    schedule: "0 */6 * * *",
    scheduleLabel: "Every 6 hours",
    targetType: "Candid canister call",
    endpoint: "sentinel.check_runway_and_top_up()",
    description:
      "Monitor cycles balance across your canister fleet and automatically trigger top-up when balance drops below 30 days of runway.",
    samplePayload: `{\n  "canister_ids": ["6vbhm-nqaaa-aaaan-q6muq-cai"],\n  "min_cycles_threshold": 500000000000\n}`,
  },
]

export function UseCasesSection() {
  const [activeTab, setActiveTab] = useState(RECIPES[0].id)
  const [copied, setCopied] = useState(false)

  const activeRecipe = RECIPES.find((r) => r.id === activeTab) ?? RECIPES[0]

  const copyPayload = () => {
    navigator.clipboard.writeText(activeRecipe.samplePayload)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <section className="border-b border-border/60 bg-background py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="max-w-3xl space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl text-foreground">
            Example jobs
          </h2>
          <p className="text-base text-muted-foreground leading-relaxed text-pretty">
            Common schedules and the payload each one sends.
          </p>
        </div>

        <LayoutGroup id="iccron-usecases-tabs">
          <div
            role="tablist"
            aria-label="Example job templates"
            className="mt-8 inline-flex flex-wrap gap-1.5 rounded-2xl bg-muted/60 p-1.5 sm:rounded-4xl"
          >
            {RECIPES.map((recipe) => {
              const isSelected = activeTab === recipe.id
              return (
                <Button
                  key={recipe.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveTab(recipe.id)}
                  className={cn(
                    "relative isolate rounded-4xl px-3.5 text-xs font-medium hover:bg-transparent dark:hover:bg-transparent sm:text-sm",
                    isSelected
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {isSelected && (
                    <MotionTabIndicator
                      layoutId="iccron-usecase-tab-indicator"
                      className="rounded-4xl border border-border/70 bg-background shadow-xs dark:border-input dark:bg-input/40"
                    />
                  )}
                  <span>{recipe.title}</span>
                </Button>
              )
            })}
          </div>
        </LayoutGroup>

        <Card className="mt-6 gap-0 rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-6 md:p-8">
          <MotionTabPanel tabKey={activeRecipe.id}>
            <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
              <div className="min-w-0 space-y-4 lg:col-span-5">
                <div>
                  <Badge variant="outline" className="border-border/60 bg-muted/30 font-medium text-primary">
                    {activeRecipe.targetType}
                  </Badge>
                  <h3 className="mt-2.5 text-xl font-bold text-foreground">
                    {activeRecipe.title}
                  </h3>
                </div>

                <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
                  {activeRecipe.description}
                </p>

                <div className="space-y-2.5 rounded-xl border border-border/60 bg-muted/30 p-4 text-xs">
                  <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                    <span className="text-muted-foreground">Schedule:</span>
                    <span className="font-mono font-semibold text-foreground">{activeRecipe.schedule}</span>
                    <span className="text-muted-foreground">({activeRecipe.scheduleLabel})</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-muted-foreground">Target: </span>
                    <span className="font-mono text-foreground break-all">{activeRecipe.endpoint}</span>
                  </div>
                </div>
              </div>

              <div className="min-w-0 lg:col-span-7">
                <Card className="gap-0 overflow-hidden rounded-xl border border-border/80 bg-muted/20 py-0">
                  <div className="flex items-center justify-between border-b border-border/60 bg-muted/40 px-4 py-2.5">
                    <span className="font-mono text-xs text-muted-foreground">payload.json</span>
                    <motion.div whileTap={{ scale: 0.96 }}>
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={copyPayload}
                        aria-label={`Copy ${activeRecipe.title} JSON payload`}
                        className="gap-1.5 rounded-lg text-xs font-medium"
                      >
                        <Icon
                          icon={copied ? CheckGlassOutlineIcon : CopyGlassIcon}
                          className={copied ? "size-3.5 text-success" : "size-3.5"}
                        />
                        <span className={copied ? "text-success" : undefined}>
                          {copied ? "Copied" : "Copy"}
                        </span>
                      </Button>
                    </motion.div>
                  </div>
                  <pre className="overflow-x-auto bg-background/95 p-4 font-mono text-xs leading-relaxed text-foreground">
                    <code>{activeRecipe.samplePayload}</code>
                  </pre>
                </Card>
              </div>
            </div>
          </MotionTabPanel>
        </Card>
      </div>
    </section>
  )
}
