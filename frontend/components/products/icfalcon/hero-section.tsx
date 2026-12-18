"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { useTheme } from "next-themes"
import { motion } from "motion/react"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon, CopyGlassIcon, CheckGlassOutlineIcon } from "@thesvg/ui-react"
import Image from "next/image"
import { PAGE_IMAGES } from "@/lib/public/page-images"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { AnimatedCounter } from "@/components/ui/animations"
import { Particles } from "@/components/ui/particles"
import { ShineBorder } from "@/components/ui/shine-border"

import { cn } from "@/lib/ui/utils"
import { GithubIcon, NextjsIcon, NpmIcon } from "@dev.icons/react"

export function HeroSection() {
  const t = useTranslations("publicSite.icfalcon.hero")
  const { resolvedTheme } = useTheme()
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState<"curl" | "npm">("curl")
  const color = resolvedTheme === "dark" ? "#ffffff" : "#000000"

  const curlCommand = "curl -sSL https://icpay.app/flc/install.sh | bash"
  const npmCommand = "npm create icfalcon@latest my-app"
  const activeCommand = activeTab === "curl" ? curlCommand : npmCommand

  const handleCopy = async () => {
    await navigator.clipboard.writeText(activeCommand)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <section className="relative flex min-h-[80vh] flex-col items-center justify-center overflow-hidden border-b border-border/60 bg-background px-4 py-16 text-center">
      <Particles
        className="absolute inset-0 z-0"
        quantity={120}
        ease={80}
        color={color}
        refresh
      />

      <div className="relative z-10 mx-auto max-w-5xl space-y-8">
        <div className="flex justify-center">
          <div className="relative mx-auto flex w-full max-w-[200px] sm:max-w-[240px] items-center justify-center">
            <Image
              src={PAGE_IMAGES.icfalcon.hero}
              alt={t("imageAlt")}
              title={t("imageAlt")}
              width={240}
              height={240}
              priority
              className="h-auto w-full max-w-[170px] sm:max-w-[210px] object-contain transition-transform duration-500 hover:scale-105"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs font-medium text-foreground shadow-xs">
            <span className="size-1.5 rounded-full bg-success" />
            <span>Motoko 1.6.0</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs font-medium text-foreground shadow-xs">
            <span className="size-1.5 rounded-full bg-primary" />
            <span>mo:core 2.6.1</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs font-medium text-foreground shadow-xs">
            <NextjsIcon size={13} className="size-3.5 shrink-0 rounded-full dark:invert" />
            <span>Next.js 15</span>
          </span>
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl leading-[1.12] tracking-tight bg-linear-to-b from-foreground via-foreground/90 to-foreground/45 bg-clip-text text-transparent sm:text-5xl md:text-6xl">
            {t("title")}
          </h1>
          <p className="text-lg text-muted-foreground sm:text-xl max-w-2xl mx-auto leading-relaxed">
            {t("subtitle")}
          </p>
        </div>

        <div className="mx-auto flex flex-col items-center space-y-3">
          <div className="flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 p-1 backdrop-blur-xs">
            <Button
              type="button"
              variant={activeTab === "curl" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTab("curl")}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold h-7 transition-all",
                activeTab === "curl"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              curl (One-Liner)
            </Button>
            <Button
              type="button"
              variant={activeTab === "npm" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTab("npm")}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold h-7 transition-all",
                activeTab === "npm"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              npm create
            </Button>
          </div>

          <div className="relative mx-auto flex w-full max-w-lg items-center justify-between gap-3 rounded-xl border border-border/60 bg-card/80 px-4 py-2.5 shadow-sm backdrop-blur-xs">
            <ShineBorder
              shineColor={["var(--primary)", "var(--accent)", "var(--success)"]}
              borderWidth={1.2}
              duration={12}
            />
            <span className="font-mono text-xs sm:text-sm text-foreground select-all tracking-tight truncate">
              {activeCommand}
            </span>
            <Button
              variant="ghost"
              size="icon"
              type="button"
              onClick={handleCopy}
              className="size-7 shrink-0 rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer transition-colors"
              aria-label={t("copyCommand")}
            >
              {copied ? (
                <Icon icon={CheckGlassOutlineIcon} className="size-4 text-success" strokeWidth={2.5} />
              ) : (
                <Icon icon={CopyGlassIcon} className="size-4 text-muted-foreground" />
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {activeTab === "curl" ? "One command to install and initialize on macOS / Linux / WSL" : t("installHint")}
          </p>
        </div>

        <div className="flex flex-col items-center gap-3.5 pt-6 sm:flex-row sm:justify-center">
          <Button
            size="lg"
            className="h-12 gap-3 rounded-full pl-6 pr-2 text-sm font-medium"
            nativeButton={false}
            render={
              <Link
                href="https://www.npmjs.com/package/create-icfalcon"
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            <NpmIcon size={16} />
            <span>{t("npm")}</span>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background text-primary transition-transform duration-200 group-hover/button:translate-x-0.5">
              <Icon icon={ArrowRightGlassIcon} className="size-4" />
            </span>
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="h-12 gap-2 rounded-full px-6 text-sm font-medium"
            nativeButton={false}
            render={
              <Link
                href="https://github.com/icpaylabs/icfalcon"
                target="_blank"
                rel="noopener noreferrer"
              >
                <GithubIcon size={16} className="dark:invert" />
                <span>GitHub</span>
              </Link>
            }
          />
          <Button
            variant="outline"
            size="lg"
            className="h-12 rounded-full px-6 text-sm font-medium"
            nativeButton={false}
            render={<Link href="/products/icFalcon/packages">{t("packages")}</Link>}
          />
        </div>

        <div className="mt-14 w-full border-t border-border/60 sm:mt-16">
          <div className="grid grid-cols-2 text-left md:grid-cols-4 md:divide-x md:divide-border/60">
            {[
              { value: 5500, suffix: "+", label: "npm downloads", accent: true },
              { value: 117, suffix: "+", label: "Motoko packages", accent: false },
              { value: 18, suffix: "+", label: "CLI releases", accent: false },
              { value: 100, suffix: "%", label: "Layered architecture", accent: false },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ type: "spring", stiffness: 340, damping: 28, delay: index * 0.05 }}
                className={index === 0 ? "py-6 pr-6" : "py-6 md:px-6"}
              >
                <div
                  className={
                    stat.accent
                      ? "text-4xl font-light tracking-tight tabular-nums text-primary md:text-5xl"
                      : "text-4xl font-light tracking-tight tabular-nums text-foreground md:text-5xl"
                  }
                >
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
