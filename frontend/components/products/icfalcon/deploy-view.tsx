"use client"

import { useSyncExternalStore } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion } from "motion/react"
import { Icon } from "@/components/ui/icon"
import {
  ArrowDownGlassIcon,
  ArrowRightGlassIcon,
  CpuGlassIcon,
  DownloadGlassIcon,
  ExternalLinkGlassIcon,
  LayersGlassIcon,
  RocketGlassIcon,
  ShieldCheckGlassIcon,
  TerminalGlassIcon,
} from "@thesvg/ui-react"
import {
  AngularIcon,
  AstroIcon,
  CreateReactApp,
  DockerIcon,
  Docusaurus,
  Gatsby,
  GithubIcon,
  Html5,
  NextjsIcon,
  NuxtIcon,
  RemixIcon,
  SvelteKit,
  TypescriptIcon,
  Vite,
} from "@dev.icons/react"
import { AnimatedShinyText } from "@/components/ui/animated-shiny-text"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PAGE_IMAGES } from "@/lib/public/page-images"
import { cn } from "@/lib/ui/utils"

const FALCONCLOUD_RELEASES = {
  page: "https://falconcloud-releases.icpay-app.workers.dev",
  macArm64Dmg: "https://falconcloud-releases.icpay-app.workers.dev/latest/mac-arm64.dmg",
  macArm64Zip: "https://falconcloud-releases.icpay-app.workers.dev/latest/mac-arm64.zip",
  windowsX64: "https://falconcloud-releases.icpay-app.workers.dev/latest/win-x64.exe",
  github: "https://github.com/icpaylabs/falconcloud",
} as const

const FRAMEWORKS = [
  { name: "Next.js", icon: NextjsIcon },
  { name: "Vite", icon: Vite },
  { name: "React", icon: CreateReactApp },
  { name: "Astro", icon: AstroIcon },
  { name: "Nuxt", icon: NuxtIcon },
  { name: "SvelteKit", icon: SvelteKit },
  { name: "Angular", icon: AngularIcon },
  { name: "Gatsby", icon: Gatsby },
  { name: "Docusaurus", icon: Docusaurus },
  { name: "Remix", icon: RemixIcon },
  { name: "HTML5", icon: Html5 },
  { name: "Motoko & TS", icon: TypescriptIcon },
] as const

const WALKTHROUGH_STEPS = [
  {
    step: "01 · Overview & Repo Import",
    title: "Paste Any GitHub Repository or Upload a ZIP",
    subheading: "Zero Motoko boilerplate required for frontend apps.",
    description:
      "Connect your GitHub account or paste any public or private repository URL. Monitor total projects, live on-chain deployments, and your local SQLite + runner status from one clean workspace.",
    image: "/images/falconcloud/overview.jpg",
    alt: "FalconCloud Overview dashboard showing GitHub repository import and deployment pipeline",
  },
  {
    step: "02 · Stack Detector & .env Vault",
    title: "Auto-Detect Frameworks, Motoko Backends & Monorepos",
    subheading: "AES-256-GCM encrypted secrets with built-in leak scanning.",
    description:
      "FalconCloud scans apps/*, packages/*, frontend/, and backend/src/main.mo (dfx.json, icp.yaml, falcon.yaml, mops.toml) to configure single-canister or dual-canister deployments automatically while keeping your .env keys encrypted.",
    image: "/images/falconcloud/new-project.jpg",
    alt: "FalconCloud New Project screen auto-detecting Next.js frontend and Motoko backend canister",
  },
  {
    step: "03 · Isolated Build Runner",
    title: "Next.js Static Auto-Adapt & Live SSE Build Logs",
    subheading: "Lockfile-hashed caching and ephemeral sandbox cleanup.",
    description:
      "Every build runs in an isolated sandbox with automatic static-export adaptation, vercel.json and netlify.toml header translation into .ic-assets.json5, real-time SSE phase logs, and instant .log download.",
    image: "/images/falconcloud/live-logs.jpg",
    alt: "FalconCloud live SSE build and on-chain upload logs with phase filters",
  },
  {
    step: "04 · ICP QR Checkout & Mainnet",
    title: "Deterministic ICP QR Checkout & SHA-256 Batch Upload",
    subheading: "Pay-per-deploy via ICP QR or Operator Cycles — no credit cards.",
    description:
      "Derives unique 32-byte subaccounts and Account IDs per deploy, verifies balances via @icp-sdk/core, mints cycles, and uploads only changed chunks to ICP Mainnet with 1-click rollbacks and custom ACME SSL domains.",
    image: "/images/falconcloud/icp-checkout.jpg",
    alt: "FalconCloud ICP QR Checkout showing exact ICP amount, cycles quote, and live build logs",
  },
] as const

const USE_CASES = [
  {
    icon: RocketGlassIcon,
    title: "Decentralized Frontend & SPA Hosting",
    description:
      "Host Next.js, Vite, React, Astro, Nuxt, SvelteKit, Angular, Gatsby, Docusaurus, or static HTML sites 100% on-chain with certified HTTPS at *.icp0.io.",
  },
  {
    icon: CpuGlassIcon,
    title: "Full-Stack & Backend-Only ICP Apps",
    description:
      "Deploy Motoko backend canisters (dfx.json, icp.yaml, falcon.yaml, backend/src/main.mo, mops.toml) alongside frontend canisters or standalone with Candid UI.",
  },
  {
    icon: LayersGlassIcon,
    title: "Monorepo Sub-App Deployments",
    description:
      "Deploy apps/web, packages/web, frontend/, docs/, or site/ from Turborepo, pnpm, yarn, bun, or npm workspaces with automatic root lockfile discovery.",
  },
  {
    icon: ShieldCheckGlassIcon,
    title: "Zero-Lock-In Canister Ownership",
    description:
      "Export Ed25519 controller .pem identities, manage canister controllers, create/restore on-chain snapshots, and attach custom domains with ACME SSL.",
  },
] as const

const WORKSPACES = [
  {
    name: "apps/web",
    role: "Next.js App Router dashboard, REST/SSE API routes, ICP QR checkout, onboarding & updater",
  },
  {
    name: "apps/runner",
    role: "Isolated git clone, Next.js static auto-adapter, lockfile cache, Motoko compiler & ICP deployer",
  },
  {
    name: "apps/desktop",
    role: "Electron desktop wrapper for macOS Apple Silicon (arm64) & Windows (x64) with electron-updater",
  },
  {
    name: "packages/db",
    role: "Drizzle ORM 3NF SQLite schema (8 tables), migrations & AES-256-GCM encrypted secret vault",
  },
  {
    name: "packages/stack-detector",
    role: "Framework, monorepo & Motoko backend detector, Next.js static audit & secret-leak scanner",
  },
  {
    name: "packages/icp-deployer",
    role: "Deterministic subaccount & Account ID derivation, @icp-sdk/core verifier & batch uploader",
  },
] as const

const emptySubscribe = () => () => {}

function getDetectedOs(): "mac" | "windows" {
  if (typeof window === "undefined") return "mac"
  const ua = window.navigator.userAgent.toLowerCase()
  return ua.includes("win") ? "windows" : "mac"
}

export function FalconCloudDeployView() {
  const detectedOs = useSyncExternalStore(emptySubscribe, getDetectedOs, () => "mac")

  const primaryDownload =
    detectedOs === "windows"
      ? {
          label: "Download for Windows (x64)",
          subtitle: "latest/win-x64.exe · Cloudflare R2 CDN · Auto-updates",
          href: FALCONCLOUD_RELEASES.windowsX64,
          icon: PAGE_IMAGES.downloads.windows,
        }
      : {
          label: "Download for macOS (Apple Silicon)",
          subtitle: "latest/mac-arm64.dmg · Cloudflare R2 CDN · Auto-updates",
          href: FALCONCLOUD_RELEASES.macArm64Dmg,
          icon: PAGE_IMAGES.downloads.macos,
        }

  return (
    <div className="relative overflow-hidden bg-background">
      <div className="mx-auto max-w-6xl px-4 pt-14 pb-20 md:px-6 md:pt-20 md:pb-28 space-y-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center space-y-6"
        >
          <div className="flex items-center justify-center">
            <a
              href={FALCONCLOUD_RELEASES.github}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 py-1 pl-1.5 pr-2 text-xs font-medium text-foreground shadow-xs backdrop-blur-xs transition-all duration-200 hover:border-border hover:bg-card hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary dark:bg-primary/20">
                MIT Open Source
              </span>
              <AnimatedShinyText className="inline-flex items-center gap-1.5 text-xs">
                <span className="font-medium text-foreground">FalconCloud</span>
                <span className="hidden text-muted-foreground sm:inline">
                  · 100% TypeScript GitHub-to-ICP Mainnet Deployer
                </span>
              </AnimatedShinyText>
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-foreground transition-transform duration-200 group-hover:translate-x-0.5">
                <Icon icon={ArrowRightGlassIcon} className="size-3" />
              </span>
            </a>
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Self-Hostable GitHub-to-ICP Mainnet Deployer
            </h1>
            <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Built 100% in TypeScript with Next.js App Router, SQLite / Drizzle ORM,
              @icp-sdk/core, and Electron. Paste any GitHub repo or upload a ZIP, encrypt .env
              secrets, watch live SSE build logs, and deploy to Internet Computer Mainnet.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
            <div className="inline-flex items-center rounded-full border border-border/80 bg-card p-1 shadow-md transition-colors hover:border-primary/50">
              <Button
                size="lg"
                className="rounded-full px-7 font-semibold shadow-sm cursor-pointer"
                nativeButton={false}
                render={
                  <a href={primaryDownload.href} target="_blank" rel="noopener noreferrer" />
                }
              >
                <Image
                  src={primaryDownload.icon}
                  alt=""
                  width={20}
                  height={20}
                  className={cn(
                    "size-5 object-contain",
                    detectedOs === "mac" && "dark:invert"
                  )}
                />
                <span>{primaryDownload.label}</span>
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-11 rounded-full cursor-pointer hover:bg-muted"
                      aria-label="Choose FalconCloud platform download"
                    >
                      <Icon icon={ArrowDownGlassIcon} className="size-4" />
                    </Button>
                  }
                />
                <DropdownMenuContent align="end" className="w-72 p-2">
                  <DropdownMenuItem
                    render={
                      <a
                        href={FALCONCLOUD_RELEASES.macArm64Dmg}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-between py-2"
                      />
                    }
                  >
                    <span>macOS Apple Silicon (.dmg)</span>
                    <Icon icon={DownloadGlassIcon} className="size-3.5 text-muted-foreground" />
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    render={
                      <a
                        href={FALCONCLOUD_RELEASES.macArm64Zip}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-between py-2"
                      />
                    }
                  >
                    <span>macOS Apple Silicon (.zip)</span>
                    <Icon icon={DownloadGlassIcon} className="size-3.5 text-muted-foreground" />
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    render={
                      <a
                        href={FALCONCLOUD_RELEASES.windowsX64}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-between py-2"
                      />
                    }
                  >
                    <span>Windows x64 (.exe Installer)</span>
                    <Icon icon={DownloadGlassIcon} className="size-3.5 text-muted-foreground" />
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    render={
                      <a
                        href={FALCONCLOUD_RELEASES.page}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-between py-2"
                      />
                    }
                  >
                    <span>All Releases (Cloudflare CDN)</span>
                    <Icon icon={ExternalLinkGlassIcon} className="size-3.5 text-muted-foreground" />
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <Button
              variant="outline"
              size="lg"
              className="rounded-full"
              nativeButton={false}
              render={
                <a
                  href={FALCONCLOUD_RELEASES.github}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <GithubIcon size={16} className="dark:invert" />
              <span>GitHub (MIT)</span>
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">{primaryDownload.subtitle}</p>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {FRAMEWORKS.map((framework) => {
              const FrameworkIcon = framework.icon
              return (
                <Badge
                  key={framework.name}
                  variant="secondary"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 font-normal"
                >
                  <FrameworkIcon className="size-3.5 shrink-0" />
                  <span>{framework.name}</span>
                </Badge>
              )
            })}
          </div>
        </motion.div>

        <section className="space-y-14">
          <div className="mx-auto max-w-2xl text-center space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              End-to-End On-Chain Deployment Walkthrough
            </h2>
            <p className="text-sm text-muted-foreground">
              From GitHub repository detection and encrypted secrets to live SSE build logs and ICP
              QR checkout.
            </p>
          </div>

          <div className="space-y-16">
            {WALKTHROUGH_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className={cn(
                  "flex flex-col gap-8 items-center",
                  idx % 2 === 1 ? "lg:flex-row-reverse" : "lg:flex-row"
                )}
              >
                <div className="w-full lg:w-5/12 space-y-3">
                  <Badge variant="outline" className="font-mono text-xs text-primary">
                    {item.step}
                  </Badge>
                  <h3 className="text-2xl font-bold tracking-tight text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm font-medium text-foreground">{item.subheading}</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>

                <div className="w-full lg:w-7/12">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    width={1600}
                    height={1000}
                    className="h-auto w-full rounded-xl object-contain"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="space-y-8"
        >
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Built for Teams, Agencies &amp; Solo Builders
            </h2>
            <p className="text-sm text-muted-foreground">
              Deploy frontends, Motoko backends, monorepo workspaces, and custom domains from one
              place.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {USE_CASES.map((useCase) => (
              <Card key={useCase.title} className="p-6 space-y-3 border-border bg-card">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon icon={useCase.icon} className="size-5" />
                </div>
                <h3 className="text-lg font-semibold text-card-foreground">{useCase.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {useCase.description}
                </p>
              </Card>
            ))}
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="space-y-8"
        >
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Quick Start: Desktop, Node.js or Docker
            </h2>
            <p className="text-sm text-muted-foreground">
              Run the native desktop app or self-host the dashboard and runner on any machine.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <Card className="p-6 flex flex-col justify-between gap-4 border-border bg-card">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-primary">
                  <Icon icon={DownloadGlassIcon} className="size-4" />
                  <span className="text-xs font-semibold uppercase tracking-wider">Option A</span>
                </div>
                <h3 className="text-base font-semibold text-card-foreground">
                  Desktop App (macOS &amp; Windows)
                </h3>
                <p className="text-sm text-muted-foreground">
                  Install the Electron app with Cloudflare R2 CDN auto-updates and local SQLite
                  storage.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Button
                  size="sm"
                  className="w-full"
                  nativeButton={false}
                  render={
                    <a
                      href={FALCONCLOUD_RELEASES.macArm64Dmg}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                >
                  <span>macOS (.dmg)</span>
                  <Icon icon={DownloadGlassIcon} className="size-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  nativeButton={false}
                  render={
                    <a
                      href={FALCONCLOUD_RELEASES.windowsX64}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                >
                  <span>Windows (.exe)</span>
                  <Icon icon={DownloadGlassIcon} className="size-3.5" />
                </Button>
              </div>
            </Card>

            <Card className="p-6 flex flex-col justify-between gap-4 border-border bg-card">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-primary">
                  <Icon icon={TerminalGlassIcon} className="size-4" />
                  <span className="text-xs font-semibold uppercase tracking-wider">Option B</span>
                </div>
                <h3 className="text-base font-semibold text-card-foreground">
                  Local Node.js (Node 20+)
                </h3>
                <p className="text-sm text-muted-foreground">
                  Dashboard at localhost:3000 (wizard at /?onboarding=1) and runner at
                  localhost:4001.
                </p>
              </div>
              <pre className="overflow-x-auto rounded-lg border border-border bg-muted/50 p-3 font-mono text-xs text-foreground">
                {`cp .env.example .env\nnpm install && npm run build\nnpm start`}
              </pre>
            </Card>

            <Card className="p-6 flex flex-col justify-between gap-4 border-border bg-card">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-primary">
                  <DockerIcon className="size-4" />
                  <span className="text-xs font-semibold uppercase tracking-wider">Option C</span>
                </div>
                <h3 className="text-base font-semibold text-card-foreground">Docker Compose</h3>
                <p className="text-sm text-muted-foreground">
                  Spin up the web dashboard and isolated build runner together in containers.
                </p>
              </div>
              <pre className="overflow-x-auto rounded-lg border border-border bg-muted/50 p-3 font-mono text-xs text-foreground">
                {`cp .env.example .env\ndocker compose up --build`}
              </pre>
            </Card>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="space-y-6"
        >
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Monorepo Architecture
            </h2>
            <p className="text-sm text-muted-foreground">
              Clean TypeScript workspace separation across UI, runner, desktop shell, and packages.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WORKSPACES.map((ws) => (
              <Card key={ws.name} className="p-5 space-y-2 border-border bg-card">
                <code className="text-xs font-semibold text-primary">{ws.name}</code>
                <p className="text-sm leading-relaxed text-muted-foreground">{ws.role}</p>
              </Card>
            ))}
          </div>
        </motion.section>

        <Card className="p-6 flex flex-col items-start justify-between gap-4 border-border bg-card sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-card-foreground">
              Ready to deploy your repository to ICP Mainnet?
            </h3>
            <p className="text-sm text-muted-foreground">
              Download FalconCloud Desktop or explore the ICFalcon Motoko framework.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/icfalcon" />}
            >
              Explore ICFalcon
            </Button>
            <Button
              nativeButton={false}
              render={
                <a
                  href={FALCONCLOUD_RELEASES.page}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <span>All Downloads</span>
              <Icon icon={ExternalLinkGlassIcon} className="size-4" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
