"use client"

import { Fragment, useState } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { motion } from "motion/react"
import { AwsS3, GoogleCloud, MicrosoftAzure } from "@dev.icons/react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { icbucketUrl } from "@/lib/icbucket/bucket"
import { cn } from "@/lib/ui/utils"

type ProviderKey = "icbucket" | "s3" | "gcs" | "azure"

type SpecRow = {
  id: string
  label: string
  values: Record<ProviderKey, string>
  advantage?: ProviderKey
}

type SpecGroup = {
  id: string
  title: string
  rows: SpecRow[]
}

type LabelKey = "icbucketColumn" | "s3Column" | "gcsColumn" | "azureColumn"

const PROVIDERS: { key: ProviderKey; labelKey: LabelKey }[] = [
  { key: "icbucket", labelKey: "icbucketColumn" },
  { key: "s3", labelKey: "s3Column" },
  { key: "gcs", labelKey: "gcsColumn" },
  { key: "azure", labelKey: "azureColumn" },
]

const SPEC_GROUPS: SpecGroup[] = [
  {
    id: "economics",
    title: "Economics & Billing",
    rows: [
      {
        id: "egress",
        label: "Egress Fees",
        values: {
          icbucket: "$0 / GB (Fair Use)",
          s3: "$0.09 / GB",
          gcs: "$0.12 / GB",
          azure: "$0.087 / GB",
        },
        advantage: "icbucket",
      },
      {
        id: "plans",
        label: "Billing Model",
        values: {
          icbucket: "30-Day Prepaid ICP",
          s3: "Metered Monthly Bill",
          gcs: "Metered Monthly Bill",
          azure: "Metered Monthly Bill",
        },
        advantage: "icbucket",
      },
      {
        id: "payment",
        label: "Payment Method",
        values: {
          icbucket: "ICP Ledger (No Card)",
          s3: "Credit Card / Invoice",
          gcs: "Credit Card / Invoice",
          azure: "Credit Card / Invoice",
        },
        advantage: "icbucket",
      },
    ],
  },
  {
    id: "sovereignty",
    title: "Architecture & Sovereignty",
    rows: [
      {
        id: "decentralized",
        label: "Infrastructure",
        values: {
          icbucket: "Replicated ICP Subnets",
          s3: "Centralized Region",
          gcs: "Centralized Region",
          azure: "Centralized Region",
        },
        advantage: "icbucket",
      },
      {
        id: "censorship",
        label: "Censorship & Lock-In",
        values: {
          icbucket: "Principal-Owned Canister",
          s3: "Vendor Account Terms",
          gcs: "Vendor Account Terms",
          azure: "Vendor Account Terms",
        },
        advantage: "icbucket",
      },
      {
        id: "verifiable",
        label: "On-Chain Verification",
        values: {
          icbucket: "Cryptographic State Proof",
          s3: "Provider Logs Only",
          gcs: "Provider Logs Only",
          azure: "Provider Logs Only",
        },
        advantage: "icbucket",
      },
    ],
  },
  {
    id: "developer",
    title: "Developer Experience",
    rows: [
      {
        id: "s3api",
        label: "SDK Compatibility",
        values: {
          icbucket: "S3-style TS / Py / Go SDK",
          s3: "Native S3 SDK",
          gcs: "GCS / S3 Interop",
          azure: "Azure Blob SDK",
        },
      },
      {
        id: "cdn",
        label: "Edge HTTPS Delivery",
        values: {
          icbucket: "Included (cdn.icpay.cloud)",
          s3: "CloudFront (Extra Cost)",
          gcs: "Cloud CDN (Extra Cost)",
          azure: "Azure CDN (Extra Cost)",
        },
        advantage: "icbucket",
      },
      {
        id: "auth",
        label: "API Key Scoping",
        values: {
          icbucket: "Scoped icp_ Keys + II",
          s3: "IAM Policies",
          gcs: "Service Accounts",
          azure: "SAS / Entra ID",
        },
      },
      {
        id: "chunks",
        label: "Large File Uploads",
        values: {
          icbucket: "2 MB Resumable Chunks",
          s3: "Multipart Upload",
          gcs: "Resumable Upload",
          azure: "Block Blob Chunks",
        },
      },
    ],
  },
]

function ProviderAvatar({ provider }: { provider: ProviderKey }) {
  if (provider === "icbucket") {
    return (
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border/70 bg-muted/40 p-0.5">
        <Image
          src={icbucketUrl("images/logo/icbucket/icbucket.png")}
          alt="ICBucket"
          width={16}
          height={16}
          className="size-3.5 object-contain"
        />
      </span>
    )
  }
  const DevIcon =
    provider === "s3"
      ? AwsS3
      : provider === "gcs"
        ? GoogleCloud
        : MicrosoftAzure
  return (
    <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border/70 bg-muted/40">
      <DevIcon className="size-3.5" />
    </span>
  )
}

function getDeltaLabel(
  row: SpecRow,
  provider: ProviderKey,
  baseline: ProviderKey
): { text: string; tone: "baseline" | "same" | "better" | "diff" } {
  if (provider === baseline) {
    return { text: "Baseline", tone: "baseline" }
  }
  const val = row.values[provider]
  const baseVal = row.values[baseline]
  if (val === baseVal) {
    return { text: "= Same", tone: "same" }
  }
  if (row.advantage === provider) {
    return { text: "↑ Advantage", tone: "better" }
  }
  return { text: "⇄ Different", tone: "diff" }
}

export function ComparisonSection() {
  const t = useTranslations("publicSite.icbucket.comparison")
  const [baseline, setBaseline] = useState<ProviderKey>("s3")

  const baselineLabel = t(
    PROVIDERS.find((p) => p.key === baseline)?.labelKey ?? "s3Column"
  )

  return (
    <section className="border-b border-border/60 bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
        <div className="mb-10 max-w-2xl space-y-2 md:mb-12">
          <h2 className="text-3xl tracking-tight text-foreground sm:text-4xl">
            {t("title")}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
            {t("subtitle")}
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ type: "spring", stiffness: 340, damping: 28 }}
          className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 bg-muted/20 px-5 py-3.5">
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-muted-foreground">
                Compare against
              </span>
              <Select
                value={baseline}
                onValueChange={(value) => setBaseline(value as ProviderKey)}
              >
                <SelectTrigger className="h-8 w-48 rounded-lg border-border/70 bg-background text-xs font-medium">
                  <SelectValue>
                    <span className="flex items-center gap-2">
                      <ProviderAvatar provider={baseline} />
                      <span>{baselineLabel}</span>
                    </span>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {PROVIDERS.map((provider) => (
                    <SelectItem key={provider.key} value={provider.key}>
                      <span className="flex items-center gap-2">
                        <ProviderAvatar provider={provider.key} />
                        <span>{t(provider.labelKey)}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="text-xs text-muted-foreground">
              Every difference is against {baselineLabel}.
            </p>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border/60 bg-muted/30 hover:bg-muted/30">
                  <TableHead className="w-[220px] px-5 py-4 text-left text-xs font-medium text-muted-foreground">
                    Spec
                  </TableHead>
                  {PROVIDERS.map((provider) => {
                    const isBase = provider.key === baseline
                    return (
                      <TableHead
                        key={provider.key}
                        className={cn(
                          "min-w-[175px] border-l border-border/50 px-5 py-4 text-left align-top",
                          isBase && "bg-muted/40"
                        )}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <ProviderAvatar provider={provider.key} />
                            <span
                              className={cn(
                                "text-sm font-semibold",
                                provider.key === "icbucket"
                                  ? "text-primary"
                                  : "text-foreground"
                              )}
                            >
                              {t(provider.labelKey)}
                            </span>
                          </div>
                          {isBase ? (
                            <span className="inline-flex rounded-full border border-border/80 bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                              Baseline
                            </span>
                          ) : null}
                        </div>
                      </TableHead>
                    )
                  })}
                </TableRow>
              </TableHeader>
              <TableBody>
                {SPEC_GROUPS.map((group) => (
                  <Fragment key={group.id}>
                    <TableRow className="border-b border-border/60 bg-muted/20 hover:bg-muted/20">
                      <TableCell
                        colSpan={5}
                        className="px-5 py-2 text-xs font-medium text-muted-foreground"
                      >
                        {group.title}
                      </TableCell>
                    </TableRow>
                    {group.rows.map((row) => (
                      <TableRow
                        key={row.id}
                        className="border-b border-border/50 last:border-b-0 hover:bg-muted/15"
                      >
                        <TableCell className="px-5 py-3.5 text-sm font-medium text-foreground">
                          {row.label}
                        </TableCell>
                        {PROVIDERS.map((provider) => {
                          const isBase = provider.key === baseline
                          const delta = getDeltaLabel(row, provider.key, baseline)
                          return (
                            <TableCell
                              key={provider.key}
                              className={cn(
                                "border-l border-border/50 px-5 py-3.5 align-top",
                                isBase && "bg-muted/30"
                              )}
                            >
                              <div className="space-y-0.5">
                                <p className="text-sm font-medium text-foreground">
                                  {row.values[provider.key]}
                                </p>
                                <p
                                  className={cn(
                                    "text-[11px]",
                                    delta.tone === "better"
                                      ? "font-medium text-primary"
                                      : "text-muted-foreground"
                                  )}
                                >
                                  {delta.text}
                                </p>
                              </div>
                            </TableCell>
                          )
                        })}
                      </TableRow>
                    ))}
                  </Fragment>
                ))}
              </TableBody>
            </Table>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
