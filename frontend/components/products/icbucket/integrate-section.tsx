"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { motion } from "motion/react"
import { Icon } from "@/components/ui/icon"
import { CheckGlassOutlineIcon, CopyGlassIcon, ExternalLinkGlassIcon } from "@thesvg/ui-react"
import { LANDING_MEDIA } from "@/lib/public/landing-media"
import { HeroVideoDialog } from "@/components/ui/hero-video-dialog"
import { ShineBorder } from "@/components/ui/shine-border"
import { CodeBlock } from "@/components/ui/code-block"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MotionList, MotionListItem } from "@/components/ui/motion-list"
import { copyText } from "@/lib/wallet/utils"

const BUCKET_SDK_PACKAGES = [
  {
    name: "icpay-bucket",
    ecosystem: "npm / TypeScript",
    install: "npm i icpay-bucket",
    href: "https://www.npmjs.com/package/icpay-bucket",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/npm/npm-original-wordmark.svg",
  },
  {
    name: "icpay-bucket",
    ecosystem: "Python",
    install: "pip install icpay-bucket",
    href: "https://github.com/icpaylabs/icpay-pkg/tree/main/icbucket/py/icpay-bucket",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg",
  },
  {
    name: "icpay-bucket",
    ecosystem: "Go",
    install: "go get github.com/icpaylabs/icpay-pkg/icbucket/go/icpay-bucket",
    href: "https://github.com/icpaylabs/icpay-pkg/tree/main/icbucket/go/icpay-bucket",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/go/go-original.svg",
  },
  {
    name: "icpay-bucket",
    ecosystem: "Rust",
    install: "cargo add icpay-bucket",
    href: "https://github.com/icpaylabs/icpay-pkg/tree/main/icbucket/rust/icpay-bucket",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/rust/rust-original.svg",
    invertInDark: true,
  },
  {
    name: "icpay/bucket",
    ecosystem: "PHP",
    install: "composer require icpay/bucket",
    href: "https://github.com/icpaylabs/icpay-pkg/tree/main/icbucket/php/icpay-bucket",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/php/php-original.svg",
  },
  {
    name: "icpay_bucket",
    ecosystem: "Flutter / Dart",
    install: "flutter pub add icpay_bucket",
    href: "https://github.com/icpaylabs/icpay-pkg/tree/main/icbucket/flutter/icpay-bucket",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/flutter/flutter-original.svg",
  },
]

export function IntegrateSection() {
  const t = useTranslations("publicSite.icbucket.integrate")
  const [copiedPkg, setCopiedPkg] = useState<string | null>(null)
  const [npmVersion, setNpmVersion] = useState<string>("1.4.0")

  useEffect(() => {
    let active = true
    fetch("https://registry.npmjs.org/icpay-bucket/latest")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { version?: string } | null) => {
        if (active && data?.version) setNpmVersion(data.version)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const copyInstall = (cmd: string, ecosystem: string) => {
    void copyText(cmd)
    setCopiedPkg(ecosystem)
    setTimeout(() => setCopiedPkg(null), 1500)
  }

  return (
    <section className="border-b border-border/60 bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
        <div className="mb-10 flex flex-col gap-5 md:mb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              {t("eyebrow")}
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              {t("title")}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
              {t("subtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="https://www.npmjs.com/package/icpay-bucket"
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
                <span className="font-mono text-xs font-semibold text-foreground">npm: icpay-bucket</span>
                <Badge variant="outline" className="border-border/60 bg-muted/30 font-medium text-primary">
                  v{npmVersion}
                </Badge>
                <Icon icon={ExternalLinkGlassIcon} className="size-3 text-muted-foreground" />
              </Link>
            </motion.div>

            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="https://github.com/icpaylabs/icpay-pkg/tree/main/icbucket"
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
                <Icon icon={ExternalLinkGlassIcon} className="size-3 text-muted-foreground" />
              </Link>
            </motion.div>
          </div>
        </div>

        <div className="relative mx-auto max-w-5xl rounded-2xl mb-14">
          <ShineBorder
            className="rounded-2xl z-20"
            borderWidth={1.5}
            duration={12}
            shineColor={["#A07CFE", "#FE8FB5", "#FFBE7B"]}
          />
          <HeroVideoDialog
            animationStyle="from-center"
            videoSrc={LANDING_MEDIA.icbucketIntegrateVideo}
            thumbnailSrc={LANDING_MEDIA.icbucketIntegratePoster}
            thumbnailAlt={t("videoAriaLabel")}
            className="w-full drop-shadow-xl"
          />
        </div>

        {/* Interactive Developer Code Blocks */}
        <div className="mx-auto max-w-5xl space-y-8">
          {/* Multi-tab Package Manager Installation */}
          <div className="space-y-3">
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                Package Manager Installation
              </h3>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Install the official icBucket client for your favorite package manager or language.
              </p>
            </div>
            <CodeBlock
              tabs={[
                {
                  label: "npm",
                  code: "npm install icpay-bucket",
                  language: "bash",
                },
                {
                  label: "pnpm",
                  code: "pnpm add icpay-bucket",
                  language: "bash",
                },
                {
                  label: "yarn",
                  code: "yarn add icpay-bucket",
                  language: "bash",
                },
                {
                  label: "bun",
                  code: "bun add icpay-bucket",
                  language: "bash",
                },
                {
                  label: "cargo",
                  code: "cargo add icpay-bucket",
                  language: "bash",
                },
                {
                  label: "pip",
                  code: "pip install icpay-bucket",
                  language: "bash",
                },
              ]}
            />
          </div>

          {/* Quickstart Single Code Block */}
          <div className="space-y-3">
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                Quickstart Integration
              </h3>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Upload files directly to decentralized on-chain canisters with automatic edge CDN routing.
              </p>
            </div>
            <CodeBlock
              code={`import { ICBucket } from "icpay-bucket"

// Initialize on-chain storage client
const bucket = new ICBucket({
  bucketId: "my-app-assets",
  apiKey: process.env.ICBUCKET_API_KEY,
})

// Upload asset directly to the IC canister
const { publicUrl } = await bucket.uploadFile("banner.webp", fileBuffer, {
  contentType: "image/webp",
  visibility: "public",
})

console.log("Edge CDN URL:", publicUrl)
// Output: https://cdn.icpay.cloud/cloud/my-app-assets/banner.webp`}
              language="tsx"
            />
          </div>

          <div className="space-y-3">
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                API & Environment Configuration
              </h3>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Configure your environment variables and client options for production deployment.
              </p>
            </div>
            <CodeBlock
              tabs={[
                {
                  label: ".env.local",
                  code: `NEXT_PUBLIC_ICBUCKET_API_URL=https://cdn.icpay.cloud
ICBUCKET_API_KEY=icp_live_sec_994a8e2b
NEXT_PUBLIC_DEFAULT_BUCKET=my-app-assets`,
                  language: "bash",
                },
                {
                  label: "icbucket.config.ts",
                  code: `export const icBucketConfig = {
  cdnBase: "https://cdn.icpay.cloud",
  defaultBucket: "my-app-assets",
  maxUploadSizeBytes: 50 * 1024 * 1024,
  cacheControl: "public, max-age=31536000, immutable",
}`,
                  language: "typescript",
                },
              ]}
            />
          </div>
          <div className="space-y-3">
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                Official SDKs & Package Registries
              </h3>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Install icBucket directly from your language registry or browse the icpay-pkg source repository.
              </p>
            </div>
            <MotionList className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
              {BUCKET_SDK_PACKAGES.map((pkg) => (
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
        </div>
      </div>
    </section>
  )
}
