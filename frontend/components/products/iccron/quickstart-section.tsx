"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { LayoutGroup, motion } from "motion/react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MotionList, MotionListItem } from "@/components/ui/motion-list"
import { MotionTabIndicator, MotionTabPanel } from "@/components/ui/motion-tabs"
import { Icon } from "@/components/ui/icon"
import { cn } from "@/lib/ui/utils"
import {
  CheckGlassOutlineIcon,
  CopyGlassIcon,
  ExternalLinkGlassIcon,
} from "@thesvg/ui-react"

const CODE_TABS = [
  {
    id: "sdk",
    label: "TypeScript",
    snippet: `import { IcCronClient } from "icpay-cron";

const client = new IcCronClient({
  apiKey: process.env.ICCRON_API_KEY,
});

const job = await client.createJob({
  label: "Hourly Database Sync",
  cronExpression: "0 * * * *",
  target: {
    type: "HttpWebhook",
    url: "https://api.my-app.com/v1/sync",
    method: "POST",
    headers: [
      ["X-Webhook-Secret", "env_prod_secret"],
    ],
  },
});

const logs = await client.getProjectLogs();`,
  },
  {
    id: "curl",
    label: "cURL",
    snippet: `curl -X POST "https://w2fxo-5qaaa-aaaan-q6zxq-cai.raw.icp0.io/api/v1/cron/jobs" \\
  -H "Authorization: Bearer icp_cron_8bc8dec2c4c1..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "label": "Hourly Database Sync",
    "cron_expression": "0 * * * *",
    "target": {
      "type": "HttpWebhook",
      "url": "https://api.my-app.com/v1/sync",
      "method": "POST",
      "headers": [["X-Webhook-Secret", "env_prod_secret"]]
    }
  }'`,
  },
  {
    id: "nextjs",
    label: "Next.js",
    snippet: `import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== \`Bearer \${process.env.ICCRON_SECRET}\`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await syncStripeInvoices();
  return NextResponse.json({ ok: true, timestamp: Date.now() });
}`,
  },
  {
    id: "motoko",
    label: "Motoko",
    snippet: `import IcCron "canister:w2fxo-5qaaa-aaaan-q6zxq-cai";

actor MyCanister {
  public func setupScheduler(projectId : Nat64) : async () {
    let _res = await IcCron.create_job({
      project_id = projectId;
      label = "Daily Harvest";
      cron_expression = "0 0 * * *";
      max_retries = ?10;
      target = #CanisterCall({
        canister_id = Principal.fromActor(this);
        method = "harvest_rewards";
        payload = blob "";
      });
    });
  };
};`,
  },
]

const SDK_PACKAGES = [
  {
    name: "icpay-cron",
    ecosystem: "npm / TypeScript",
    install: "npm i icpay-cron",
    href: "https://www.npmjs.com/package/icpay-cron",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/npm/npm-original-wordmark.svg",
  },
  {
    name: "icpay-cron",
    ecosystem: "Python",
    install: "pip install icpay-cron",
    href: "https://github.com/icpaylabs/icpay-pkg/tree/main/iccron/py/icpay-cron",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg",
  },
  {
    name: "icpay-cron",
    ecosystem: "Go",
    install: "go get github.com/icpaylabs/icpay-pkg/iccron/go/icpay-cron",
    href: "https://github.com/icpaylabs/icpay-pkg/tree/main/iccron/go/icpay-cron",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/go/go-original.svg",
  },
  {
    name: "icpay-cron",
    ecosystem: "Rust",
    install: "cargo add icpay-cron",
    href: "https://github.com/icpaylabs/icpay-pkg/tree/main/iccron/rust/icpay-cron",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/rust/rust-original.svg",
    invertInDark: true,
  },
  {
    name: "icpay/cron",
    ecosystem: "PHP",
    install: "composer require icpay/cron",
    href: "https://github.com/icpaylabs/icpay-pkg/tree/main/iccron/php/icpay-cron",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/php/php-original.svg",
  },
]

export function QuickstartSection() {
  const t = useTranslations("publicSite.iccron.quickstart")
  const [activeTab, setActiveTab] = useState(CODE_TABS[0].id)
  const [copied, setCopied] = useState(false)
  const [copiedPkg, setCopiedPkg] = useState<string | null>(null)
  const [npmVersion, setNpmVersion] = useState<string>("1.0.2")
  const [githubTag, setGithubTag] = useState<string>("v1.9.3")

  useEffect(() => {
    let active = true
    fetch("https://registry.npmjs.org/icpay-cron/latest")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { version?: string } | null) => {
        if (active && data?.version) setNpmVersion(data.version)
      })
      .catch(() => {})

    fetch("https://api.github.com/repos/icpaylabs/ICPay/tags?per_page=1")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Array<{ name?: string }> | null) => {
        const latest = Array.isArray(data) ? data[0]?.name : undefined
        if (active && latest) setGithubTag(latest)
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [])

  const activeSnippet = CODE_TABS.find((t) => t.id === activeTab) ?? CODE_TABS[0]

  const copyCode = () => {
    navigator.clipboard.writeText(activeSnippet.snippet)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const copyInstall = (installCmd: string, name: string) => {
    navigator.clipboard.writeText(installCmd)
    setCopiedPkg(name)
    setTimeout(() => setCopiedPkg(null), 2000)
  }

  return (
    <section className="border-b border-border/60 bg-background py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="space-y-3">
          <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl text-foreground">
            {t("title")}
          </h2>
          <p className="max-w-2xl text-base text-muted-foreground leading-relaxed text-pretty">
            {t("subtitle")}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="https://www.npmjs.com/package/icpay-cron"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-2.5 rounded-full border border-border/70 bg-card/80 px-3.5 text-xs font-medium text-foreground shadow-2xs backdrop-blur-xs transition-all hover:border-primary/50 hover:bg-card hover:text-primary"
              >
                <div className="flex size-5 shrink-0 items-center justify-center">
                  <Image
                    src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/npm/npm-original-wordmark.svg"
                    alt="npm"
                    width={16}
                    height={16}
                    unoptimized
                    className="size-4 object-contain"
                  />
                </div>
                <span className="font-mono text-xs font-semibold text-foreground">npm: icpay-cron</span>
                <Badge variant="outline" className="border-border/60 bg-muted/30 font-medium text-primary">
                  v{npmVersion}
                </Badge>
                <Icon icon={ExternalLinkGlassIcon} className="size-3 text-muted-foreground" />
              </Link>
            </motion.div>

            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="https://github.com/icpaylabs/icpay-pkg/tree/main/iccron"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-2.5 rounded-full border border-border/70 bg-card/80 px-3.5 text-xs font-medium text-foreground shadow-2xs backdrop-blur-xs transition-all hover:border-primary/50 hover:bg-card hover:text-primary"
              >
                <div className="flex size-5 shrink-0 items-center justify-center">
                  <Image
                    src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg"
                    alt="GitHub"
                    width={16}
                    height={16}
                    unoptimized
                    className="size-4 object-contain dark:invert"
                  />
                </div>
                <span className="font-mono text-xs font-semibold text-foreground">GitHub: icpay-pkg</span>
                <Badge variant="outline" className="border-border/60 bg-muted/30 font-medium text-primary">
                  {githubTag}
                </Badge>
                <Icon icon={ExternalLinkGlassIcon} className="size-3 text-muted-foreground" />
              </Link>
            </motion.div>
          </div>
        </div>

        <div className="mt-8">
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/80 bg-card py-0 shadow-sm">
            <div className="flex items-center justify-between gap-2 border-b border-border/60 bg-muted/40 px-3 py-2.5 sm:px-4">
              <LayoutGroup id="iccron-quickstart-tabs">
                <div role="tablist" aria-label="Quickstart code examples" className="flex min-w-0 gap-1 overflow-x-auto">
                  {CODE_TABS.map((tab) => {
                    const isSelected = activeTab === tab.id
                    return (
                      <Button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        size="xs"
                        variant="ghost"
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                          "relative isolate shrink-0 rounded-4xl px-2.5 text-xs font-medium hover:bg-transparent dark:hover:bg-transparent",
                          isSelected
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {isSelected && (
                          <MotionTabIndicator
                            layoutId="iccron-quickstart-tab-indicator"
                            className="rounded-4xl border border-border/70 bg-background shadow-xs dark:border-input dark:bg-input/40"
                          />
                        )}
                        <span>{tab.label}</span>
                      </Button>
                    )
                  })}
                </div>
              </LayoutGroup>

              <motion.div whileTap={{ scale: 0.96 }} className="shrink-0">
                <Button
                  variant="outline"
                  size="xs"
                  onClick={copyCode}
                  aria-label={`Copy ${activeSnippet.label} code`}
                  className="gap-1.5 rounded-lg px-2.5 text-xs font-medium"
                >
                  {copied ? (
                    <>
                      <Icon icon={CheckGlassOutlineIcon} className="size-3.5 text-success" strokeWidth={2.5} />
                      <span className="hidden font-medium text-success sm:inline">{t("copied")}</span>
                    </>
                  ) : (
                    <>
                      <Icon icon={CopyGlassIcon} className="size-3.5" strokeWidth={2} />
                      <span className="hidden sm:inline">{t("copy")}</span>
                    </>
                  )}
                </Button>
              </motion.div>
            </div>

            <div className="bg-background/95 p-4 sm:p-6">
              <MotionTabPanel tabKey={activeSnippet.id}>
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-foreground sm:text-[13px]">
                  <code>{activeSnippet.snippet}</code>
                </pre>
              </MotionTabPanel>
            </div>
          </Card>
        </div>

        <MotionList className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          {SDK_PACKAGES.map((pkg) => (
            <MotionListItem key={pkg.ecosystem} whileHover={{ y: -2 }}>
              <Card className="flex h-full min-w-0 flex-col justify-between gap-4 rounded-2xl border border-border/70 bg-card/70 p-4 transition-colors hover:border-primary/50 hover:bg-card">
                <div className="flex items-center gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-background p-1.5 shadow-2xs">
                    <Image
                      src={pkg.iconUrl}
                      alt={pkg.ecosystem}
                      width={18}
                      height={18}
                      unoptimized
                      className={pkg.invertInDark ? "size-4 object-contain dark:invert" : "size-4 object-contain"}
                    />
                  </div>
                  <div className="min-w-0">
                    <Link
                      href={pkg.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
                    >
                      {pkg.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">{pkg.ecosystem}</p>
                  </div>
                </div>

                <motion.div whileTap={{ scale: 0.985 }}>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => copyInstall(pkg.install, pkg.ecosystem)}
                    aria-label={`Copy install command: ${pkg.install}`}
                    className="flex h-auto min-h-11 w-full items-center justify-between gap-2 whitespace-normal rounded-lg border-border/60 bg-muted/60 px-3 py-2 text-left font-mono text-xs font-normal text-foreground hover:border-border hover:bg-muted"
                  >
                    <span className="min-w-0 break-all leading-snug">{pkg.install}</span>
                    {copiedPkg === pkg.ecosystem ? (
                      <Icon icon={CheckGlassOutlineIcon} className="size-3.5 shrink-0 text-success" strokeWidth={2.5} />
                    ) : (
                      <Icon icon={CopyGlassIcon} className="size-3.5 shrink-0 text-muted-foreground" />
                    )}
                  </Button>
                </motion.div>
              </Card>
            </MotionListItem>
          ))}
        </MotionList>
      </div>
    </section>
  )
}
