"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { useTheme } from "next-themes"
import { motion } from "motion/react"
import { toast } from "@/components/ui/sonner"
import { Icon } from "@/components/ui/icon"
import {
  BookOpenGlassIcon,
  CheckGlassOutlineIcon,
  CircleCheckGlassIcon,
  CopyGlassIcon,
  ExternalLinkGlassIcon,
  GlobeGlassIcon,
} from "@thesvg/ui-react"
import { Discord, GithubIcon, Telegram, Twitter } from "@dev.icons/react"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"
import { Particles } from "@/components/ui/particles"
import { ShineBorder } from "@/components/ui/shine-border"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import type { EcosystemProject } from "@/services/ecosystem"

interface EcosystemProjectDetailProps {
  project: EcosystemProject
  categoryLabel: string
  onBack: () => void
}

export function EcosystemProjectDetail({
  project,
  categoryLabel,
  onBack,
}: EcosystemProjectDetailProps) {
  const t = useTranslations("ecosystem.detail")
  const { resolvedTheme } = useTheme()
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [imgError, setImgError] = useState(false)
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null)
  const particleColor = resolvedTheme === "dark" ? "#ffffff" : "#000000"

  useEffect(() => {
    const previous = document.title
    document.title = `${project.name} — ICP Ecosystem Explorer | ICPay`
    return () => {
      document.title = previous
    }
  }, [project.name])

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(text)
      toast.success(t("copiedToast", { label }))
      setTimeout(() => setCopiedId((prev) => (prev === text ? null : prev)), 1500)
    } catch {
      toast.error(t("copyFailed"))
    }
  }

  const socialEntries = project.socials
    ? Object.entries(project.socials).filter(([, url]) => Boolean(url))
    : []
  const showcaseList = project.showcaseImages?.slice(0, 9) ?? []
  const activeShowcaseUrl =
    activeImageIndex !== null ? showcaseList[activeImageIndex] ?? null : null

  return (
    <div className="relative overflow-hidden">
      <Particles
        className="pointer-events-none absolute inset-0 z-0"
        quantity={70}
        ease={80}
        color={particleColor}
        refresh
      />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto max-w-5xl space-y-6 px-4 py-10 sm:py-14"
      >
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                render={
                  <button
                    type="button"
                    onClick={onBack}
                    className="cursor-pointer transition-colors hover:text-foreground"
                  />
                }
              >
                {t("explorer")}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <span className="text-muted-foreground">{categoryLabel}</span>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="font-medium text-foreground">
                {project.name}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <Card className="border-border/70 bg-card/85 shadow-sm backdrop-blur-sm">
          <CardContent className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4 min-w-0">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-border/60 bg-muted/40 overflow-hidden shadow-xs">
                  {!imgError ? (
                    <Image
                      src={project.logo}
                      alt={project.name}
                      width={64}
                      height={64}
                      unoptimized
                      className="size-full object-cover"
                      onError={() => setImgError(true)}
                    />
                  ) : (
                    <Icon
                      icon={GlobeGlassIcon}
                      className="size-7 text-muted-foreground"
                    />
                  )}
                </div>
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl bg-linear-to-b from-foreground via-foreground/90 to-foreground/60 bg-clip-text text-transparent">
                      {project.name}
                    </h1>
                    {project.verified && (
                      <Icon
                        icon={CircleCheckGlassIcon}
                        className="size-5 shrink-0 text-success"
                      />
                    )}
                    <Badge variant="secondary">{categoryLabel}</Badge>
                    <Badge variant="outline" className="capitalize">
                      {project.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground sm:text-base leading-relaxed">
                    {project.tagline}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="relative inline-flex overflow-hidden rounded-lg">
                  <ShineBorder
                    borderWidth={1.5}
                    duration={8}
                    shineColor={["var(--primary)", "var(--accent)", "var(--success)"]}
                  />
                  <Button
                    variant="outline"
                    className="relative z-10 border-transparent bg-card/80 hover:bg-card"
                    render={
                      <a
                        href={project.onchainUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                  >
                    <span>{t("onChain")}</span>
                  </Button>
                </div>
                {project.website && project.website !== project.onchainUrl && (
                  <Button
                    variant="outline"
                    render={
                      <a
                        href={project.website}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                  >
                    <span>{t("website")}</span>
                    <Icon icon={ExternalLinkGlassIcon} className="size-3.5" />
                  </Button>
                )}
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {t("overview")}
              </h2>
              <p className="text-sm leading-relaxed text-foreground/90 sm:text-base">
                {project.description}
              </p>
            </div>
          </CardContent>
        </Card>

        {showcaseList.length > 0 && (
          <Card className="border-border/70 bg-card/85 shadow-sm backdrop-blur-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{t("showcase")}</CardTitle>
              <CardDescription className="text-xs">
                {t("showcaseDesc")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {showcaseList.map((imgUrl, idx) => (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className="group relative block w-full cursor-pointer overflow-hidden rounded-2xl border border-border/70 bg-muted/20 aspect-video shadow-xs transition-all duration-200 hover:border-border hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Image
                      src={imgUrl}
                      alt={`${project.name} showcase ${idx + 1}`}
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border-border/70 bg-card/85 backdrop-blur-xs lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">
                {t("canistersHeading", { count: project.canisters.length })}
              </CardTitle>
              <CardDescription className="text-xs">
                {t("canistersDesc")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {project.canisters.map((canister) => (
                <div
                  key={canister.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/20 px-4 py-3 transition-colors hover:border-border hover:bg-muted/35"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-foreground">
                        {canister.name}
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        {canister.role}
                      </Badge>
                    </div>
                    <p className="truncate font-mono text-xs text-muted-foreground">
                      {canister.id}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => handleCopy(canister.id, t("canisterIdLabel"))}
                      aria-label={t("copyAria", { value: canister.id })}
                    >
                      <Icon
                        icon={
                          copiedId === canister.id
                            ? CheckGlassOutlineIcon
                            : CopyGlassIcon
                        }
                        className="size-3.5"
                      />
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      render={
                        <a
                          href={`https://dashboard.internetcomputer.org/canister/${canister.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t("viewIcDashboardAria", { id: canister.id })}
                        />
                      }
                    >
                      <Icon icon={ExternalLinkGlassIcon} className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-border/70 bg-card/85 backdrop-blur-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{t("details")}</CardTitle>
              <CardDescription className="text-xs">
                {t("detailsDesc")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("onChainGateway")}
                </h3>
                <div className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-2">
                  <span className="truncate font-mono text-xs text-foreground">
                    {project.onchainUrl}
                  </span>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => handleCopy(project.onchainUrl, t("onChainUrlLabel"))}
                    aria-label={t("copyOnChainUrlAria")}
                  >
                    <Icon
                      icon={
                        copiedId === project.onchainUrl
                          ? CheckGlassOutlineIcon
                          : CopyGlassIcon
                      }
                      className="size-3.5"
                    />
                  </Button>
                </div>
              </div>

              {socialEntries.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {t("communitySource")}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {socialEntries.map(([key, url]) => (
                      <Button
                        key={key}
                        size="sm"
                        variant="outline"
                        render={
                          <a
                            href={url as string}
                            target="_blank"
                            rel="noopener noreferrer"
                          />
                        }
                      >
                        {key === "github" && (
                          <GithubIcon size={14} className="dark:invert" />
                        )}
                        {key === "x" && <Twitter size={14} />}
                        {key === "discord" && <Discord size={14} />}
                        {key === "telegram" && <Telegram size={14} />}
                        {key === "docs" && (
                          <Icon icon={BookOpenGlassIcon} className="size-3.5" />
                        )}
                        <span className="capitalize">{key}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {project.tags && project.tags.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {t("tags")}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="text-[11px]"
                      >
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </motion.div>

      <Dialog
        open={activeImageIndex !== null}
        onOpenChange={(open) => !open && setActiveImageIndex(null)}
      >
        <DialogContent className="max-w-4xl border-border/70 bg-card p-3 sm:p-4">
          <DialogTitle className="sr-only">
            {t("showcaseDialogTitle", { name: project.name })}
          </DialogTitle>
          {activeShowcaseUrl && activeImageIndex !== null && (
            <div className="space-y-3">
              <div className="relative overflow-hidden rounded-xl border border-border/60 bg-muted/20 aspect-video">
                <Image
                  src={activeShowcaseUrl}
                  alt={`${project.name} showcase ${activeImageIndex + 1}`}
                  fill
                  unoptimized
                  className="object-contain"
                />
              </div>
              {showcaseList.length > 1 && (
                <div className="flex items-center justify-between">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={activeImageIndex <= 0}
                    onClick={() =>
                      setActiveImageIndex((i) =>
                        i !== null ? Math.max(0, i - 1) : 0
                      )
                    }
                  >
                    {t("previous")}
                  </Button>
                  <span className="text-xs text-muted-foreground">
                    {activeImageIndex + 1} / {showcaseList.length}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={activeImageIndex >= showcaseList.length - 1}
                    onClick={() =>
                      setActiveImageIndex((i) =>
                        i !== null
                          ? Math.min(showcaseList.length - 1, i + 1)
                          : 0
                      )
                    }
                  >
                    {t("next")}
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
