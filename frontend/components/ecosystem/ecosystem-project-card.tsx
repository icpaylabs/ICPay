"use client"

import { useState } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { motion } from "motion/react"
import { Icon } from "@/components/ui/icon"
import { CircleCheckGlassIcon, GlobeGlassIcon } from "@thesvg/ui-react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { EcosystemProjectSummary } from "@/services/ecosystem"

interface EcosystemProjectCardProps {
  project: EcosystemProjectSummary
  categoryLabel: string
  index?: number
  onSelect: (project: EcosystemProjectSummary) => void
}

export function EcosystemProjectCard({
  project,
  categoryLabel,
  index = 0,
  onSelect,
}: EcosystemProjectCardProps) {
  const t = useTranslations("ecosystem.directory")
  const [imgError, setImgError] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.25,
        delay: Math.min(index * 0.03, 0.24),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
    >
      <Card
        role="button"
        tabIndex={0}
        onClick={() => onSelect(project)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            onSelect(project)
          }
        }}
        className="group h-full cursor-pointer border-border/70 bg-card transition-colors duration-200 hover:border-border hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
      <CardHeader className="flex flex-row items-start gap-3 pb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-muted/40 overflow-hidden">
            {!imgError ? (
              <Image
                src={project.logo}
                alt={project.name}
                width={40}
                height={40}
                unoptimized
                className="size-full object-cover"
                onError={() => setImgError(true)}
              />
            ) : (
              <Icon icon={GlobeGlassIcon} className="size-5 text-muted-foreground" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate font-semibold text-base text-foreground group-hover:text-primary transition-colors">
                {project.name}
              </h3>
              {project.verified && (
                <Icon
                  icon={CircleCheckGlassIcon}
                  className="size-4 shrink-0 text-success"
                />
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5">
              <Badge variant="secondary" className="text-[11px] font-medium">
                {categoryLabel}
              </Badge>
              {project.featured && (
                <Badge variant="outline" className="text-[11px] font-medium">
                  {t("featured")}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <p className="line-clamp-2 text-sm text-muted-foreground leading-relaxed">
          {project.tagline}
        </p>
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[11px] text-muted-foreground">
            {project.canisterCount}{" "}
            {project.canisterCount === 1 ? t("canisterSingular") : t("canisterPlural")}
          </p>
          {(project.website || project.onchainUrl) && (
            <Button
              size="icon-sm"
              variant="ghost"
              className="size-7 text-muted-foreground hover:text-foreground"
              render={
                <a
                  href={project.website || project.onchainUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t("openWebsite", { name: project.name })}
                  onClick={(e) => e.stopPropagation()}
                />
              }
            >
              <Icon icon={GlobeGlassIcon} className="size-3.5" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
    </motion.div>
  )
}
