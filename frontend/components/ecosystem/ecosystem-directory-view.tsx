"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { useTheme } from "next-themes"
import { AnimatePresence, motion } from "motion/react"
import { Icon } from "@/components/ui/icon"
import { ArrowRightIcon, SearchGlassIcon } from "@thesvg/ui-react"
import { AnimatedShinyText } from "@/components/ui/animated-shiny-text"
import { Particles } from "@/components/ui/particles"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  useEcosystemCategory,
  useEcosystemIndex,
  useEcosystemPage,
  useEcosystemProject,
  useEcosystemSearchIndex,
  type EcosystemProjectSummary,
} from "@/services/ecosystem"
import { EcosystemProjectCard } from "@/components/ecosystem/ecosystem-project-card"
import { EcosystemProjectDetail } from "@/components/ecosystem/ecosystem-project-detail"

const PAGE_SIZE = 24
const CATEGORY_KEYS = new Set([
  "payments",
  "defi",
  "infrastructure",
  "social",
  "nft",
  "ai",
  "tooling",
  "wallets",
  "gaming",
  "dao",
] as const)

type EcosystemCategoryKey =
  | "payments"
  | "defi"
  | "infrastructure"
  | "social"
  | "nft"
  | "ai"
  | "tooling"
  | "wallets"
  | "gaming"
  | "dao"

export function EcosystemDirectoryView() {
  const t = useTranslations("ecosystem.directory")
  const tCategories = useTranslations("ecosystem.categories")
  const router = useRouter()
  const searchParams = useSearchParams()
  const { resolvedTheme } = useTheme()
  const [query, setQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [page, setPage] = useState(1)
  const particleColor = resolvedTheme === "dark" ? "#ffffff" : "#000000"

  const activeId = searchParams.get("id")
  const isSearching = query.trim().length > 0
  const isCategoryMode = !isSearching && selectedCategory !== "all"

  const { index, error: indexError, isLoading: indexLoading, refresh } =
    useEcosystemIndex()
  const { data: pageDataA, isLoading: pageLoadingA } = useEcosystemPage(
    page * 2 - 1,
    !activeId && selectedCategory === "all"
  )
  const rawTotalPages = pageDataA?.totalPages ?? index?.totalPages ?? 1
  const { data: pageDataB, isLoading: pageLoadingB } = useEcosystemPage(
    page * 2,
    !activeId && selectedCategory === "all" && rawTotalPages >= page * 2
  )
  const { data: categoryData, isLoading: categoryLoading } =
    useEcosystemCategory(selectedCategory, !activeId && selectedCategory !== "all")
  const {
    data: searchList,
    isLoading: searchLoading,
    isValidating: searchValidating,
    refresh: refreshSearch,
  } = useEcosystemSearchIndex(!activeId && isSearching)
  const lastRefreshedTotalRef = useRef<number | null>(null)

  useEffect(() => {
    const total = index?.stats.totalProjects
    if (
      !isSearching ||
      !total ||
      !searchList ||
      searchValidating ||
      searchList.length >= total ||
      lastRefreshedTotalRef.current === total
    ) {
      return
    }
    lastRefreshedTotalRef.current = total
    void refreshSearch()
  }, [isSearching, index?.stats.totalProjects, searchList, searchValidating, refreshSearch])
  const {
    data: activeProject,
    error: projectError,
    isLoading: projectLoading,
  } = useEcosystemProject(activeId)

  const categoryLabels = useMemo(() => {
    const map: Record<string, string> = {}
    for (const c of index?.categories ?? []) {
      map[c.id] = CATEGORY_KEYS.has(c.id as EcosystemCategoryKey)
        ? tCategories(c.id as EcosystemCategoryKey)
        : c.label
    }
    return map
  }, [index, tCategories])

  const { pagedProjects, totalPages, currentPage, isGridLoading } = useMemo(() => {
    if (isSearching) {
      const q = query.trim().toLowerCase()
      const qCompact = q.replace(/[\s\-_]+/g, "")
      const matches = (value?: string) => {
        if (!value) return false
        const lower = value.toLowerCase()
        if (lower.includes(q)) return true
        return qCompact.length > 0 && lower.replace(/[\s\-_]+/g, "").includes(qCompact)
      }
      const mergedMap = new Map<string, EcosystemProjectSummary>()
      for (const p of searchList ?? []) {
        mergedMap.set(p.id, p)
      }
      for (const p of categoryData?.projects ?? []) {
        mergedMap.set(p.id, p)
      }
      for (const p of pageDataA?.projects ?? []) {
        mergedMap.set(p.id, p)
      }
      for (const p of pageDataB?.projects ?? []) {
        mergedMap.set(p.id, p)
      }
      const searchableProjects = Array.from(mergedMap.values())
      const filtered = searchableProjects.filter((p) => {
        if (selectedCategory !== "all" && p.category !== selectedCategory) {
          return false
        }
        return (
          matches(p.name) ||
          matches(p.tagline) ||
          p.tags?.some((t) => matches(t)) ||
          p.canisterIds?.some((cid) => matches(cid))
        )
      })
      const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
      const cur = Math.min(page, pages)
      return {
        pagedProjects: filtered.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE),
        totalPages: pages,
        currentPage: cur,
        isGridLoading: searchLoading && searchableProjects.length === 0,
      }
    }

    if (isCategoryMode) {
      const list = categoryData?.projects ?? []
      const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
      const cur = Math.min(page, pages)
      return {
        pagedProjects: list.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE),
        totalPages: pages,
        currentPage: cur,
        isGridLoading: categoryLoading && !categoryData,
      }
    }

    const combined = [
      ...(pageDataA?.projects ?? []),
      ...(rawTotalPages >= page * 2 ? (pageDataB?.projects ?? []) : []),
    ]
    return {
      pagedProjects: combined,
      totalPages: Math.max(1, Math.ceil(rawTotalPages / 2)),
      currentPage: page,
      isGridLoading:
        (pageLoadingA && !pageDataA) ||
        (rawTotalPages >= page * 2 && pageLoadingB && !pageDataB),
    }
  }, [
    isSearching,
    isCategoryMode,
    query,
    selectedCategory,
    page,
    searchList,
    searchLoading,
    categoryData,
    categoryLoading,
    pageDataA,
    pageLoadingA,
    pageDataB,
    pageLoadingB,
    rawTotalPages,
  ])

  const handleQueryChange = (value: string) => {
    setQuery(value)
    setPage(1)
  }

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category)
    setPage(1)
  }

  const handleSelectProject = (project: EcosystemProjectSummary) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("id", project.id)
    router.push(`/ecosystem?${params.toString()}`)
  }

  const handleBack = () => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete("id")
    const qs = params.toString()
    router.push(qs ? `/ecosystem?${qs}` : "/ecosystem")
  }

  if (activeId) {
    if (projectLoading && !activeProject) {
      return (
        <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:py-14">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-56 w-full rounded-xl" />
          <div className="grid gap-6 lg:grid-cols-3">
            <Skeleton className="h-48 rounded-xl lg:col-span-2" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
        </div>
      )
    }

    if (projectError || !activeProject) {
      return (
        <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-4">
          <h1 className="text-2xl font-bold text-foreground">
            {t("projectNotFound")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("projectNotFoundDesc", { id: activeId })}
          </p>
          <Button type="button" onClick={handleBack}>
            {t("backToExplorer")}
          </Button>
        </div>
      )
    }

    return (
      <EcosystemProjectDetail
        project={activeProject}
        categoryLabel={
          categoryLabels[activeProject.category] ?? activeProject.category
        }
        onBack={handleBack}
      />
    )
  }

  if (indexLoading && !index) {
    return (
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:py-14">
        <div className="mx-auto max-w-2xl space-y-4 text-center">
          <Skeleton className="mx-auto h-7 w-48 rounded-full" />
          <Skeleton className="mx-auto h-11 w-80 max-w-full" />
          <Skeleton className="mx-auto h-5 w-96 max-w-full" />
        </div>
        <Skeleton className="mx-auto h-10 max-w-xl rounded-lg" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-border/60 bg-card p-6 space-y-4"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-xl" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-16" />
                </div>
              </div>
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-3 w-20" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (indexError && !index) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-4">
        <h1 className="text-2xl font-bold text-foreground">
          {t("unableToLoad")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t("unableToLoadDesc")}
        </p>
        <Button type="button" onClick={() => void refresh()}>
          {t("retry")}
        </Button>
      </div>
    )
  }

  const activeIndex = index!

  return (
    <div className="relative overflow-hidden">
      <Particles
        className="pointer-events-none absolute inset-0 z-0"
        quantity={90}
        ease={80}
        color={particleColor}
        refresh
      />
      <div className="relative z-10 mx-auto max-w-6xl space-y-8 px-4 py-10 sm:py-14">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-5 text-center"
        >
          <div className="flex justify-center">
            <Link
              href="/ecosystem/submit"
              className="group inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 py-1 pl-1.5 pr-2 text-xs font-medium text-foreground shadow-xs backdrop-blur-xs transition-all duration-200 hover:border-border hover:bg-card hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary dark:bg-primary/20">
                {t("openRegistry")}
              </span>
              <AnimatedShinyText className="inline-flex items-center gap-1.5 text-xs">
                <span className="font-medium text-foreground">
                  {t("submitYourDapp")}
                </span>
              </AnimatedShinyText>
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-foreground transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRightIcon className="size-3" />
              </span>
            </Link>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl leading-[1.12] tracking-tight sm:text-5xl bg-linear-to-b from-foreground via-foreground/90 to-foreground/45 bg-clip-text text-transparent">
              {t("title")}
            </h1>
            <p className="mx-auto max-w-2xl text-sm text-muted-foreground sm:text-base">
              {t("subtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
            <span>{t("platformsCount", { count: activeIndex.stats.totalProjects })}</span>
            <span>·</span>
            <span>{t("canistersCount", { count: activeIndex.stats.totalCanisters })}</span>
            <Button size="sm" render={<Link href="/ecosystem/submit" />}>
              {t("listYourPlatform")}
            </Button>
          </div>
        </motion.section>

        <section className="space-y-4">
          <h2 className="sr-only">{t("browsePlatforms")}</h2>
          <div className="relative mx-auto max-w-xl">
            <Icon
              icon={SearchGlassIcon}
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={selectedCategory === "all" ? "default" : "outline"}
              onClick={() => handleCategoryChange("all")}
            >
              {t("allFilter", { count: activeIndex.stats.totalProjects })}
            </Button>
            {activeIndex.categories.map((cat) => {
              const count = activeIndex.stats.categoryCounts[cat.id] ?? 0
              if (count === 0) return null
              return (
                <Button
                  key={cat.id}
                  type="button"
                  size="sm"
                  variant={selectedCategory === cat.id ? "default" : "outline"}
                  onClick={() => handleCategoryChange(cat.id)}
                >
                  {categoryLabels[cat.id] ?? cat.label} ({count})
                </Button>
              )
            })}
          </div>
        </section>

        {isGridLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl border border-border/60 bg-card p-6 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 rounded-xl" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                </div>
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-3 w-20" />
              </div>
            ))}
          </div>
        ) : pagedProjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center space-y-2">
            <p className="text-sm font-medium text-foreground">
              {t("noMatchingTitle")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("noMatchingHint")}
            </p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.section
              key={`${selectedCategory}-${currentPage}-${query}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="space-y-6"
            >
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pagedProjects.map((project, index) => (
                  <EcosystemProjectCard
                    key={project.id}
                    project={project}
                    index={index}
                    categoryLabel={
                      categoryLabels[project.category] ?? project.category
                    }
                    onSelect={handleSelectProject}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    {t("previous")}
                  </Button>
                  <span className="text-xs text-muted-foreground">
                    {t("pageOf", { current: currentPage, total: totalPages })}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    {t("next")}
                  </Button>
                </div>
              )}
            </motion.section>
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}
