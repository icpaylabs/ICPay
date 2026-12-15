"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { Icon } from "@/components/ui/icon"
import { PlusGlassIcon, BookGlassIcon, CloudGlassIcon, CompassGlassIcon, KeyGlassIcon, SearchGlassIcon } from "@thesvg/ui-react"
import { AppPage } from "@/components/layout/dashboard/app-page"
import { BucketCard } from "@/components/bucket/bucket-card"
import { BucketCreateForm } from "@/components/bucket/bucket-create-form"
import { TourBucketCreate } from "@/components/bucket/tour-bucket-create"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Card } from "@/components/ui/card"
import { TourTrigger } from "@/components/ui/tour"
import { ShineBorder } from "@/components/ui/shine-border"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useAuth } from "@/components/auth/auth-provider"
import { useBucketList, useInvalidateBucketCache } from "@/hooks/bucket/useBucket"
import { clearLegacyBucketStorage } from "@/lib/bucket/legacyStorage"
import { useRefreshWallet, useProPerkStatus } from "@/hooks/wallet/useWalletData"
import { isBucketActive } from "@/lib/bucket/bucket"
import { createBucket } from "@/services/bucket/bucket"
import { registerBucketEmail } from "@/services/notifier/notifier"
import type { BucketBillingPeriod } from "@/services/bucket/types"

type FilterTab = "all" | "active" | "expired"

export function BucketListPanel() {
  const t = useTranslations("bucket")
  const tCommon = useTranslations("common")
  const tGov = useTranslations("governance")
  const tAnalytics = useTranslations("analytics")
  const router = useRouter()
  const { identity } = useAuth()
  const refreshWallet = useRefreshWallet()
  const { refresh: refreshProPerk } = useProPerkStatus()
  const invalidateBucketCache = useInvalidateBucketCache()
  const { buckets, isLoading, refresh } = useBucketList()
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<FilterTab>("all")
  const searchParams = useSearchParams()
  const [createOpen, setCreateOpen] = useState(
    searchParams.get("create") === "1" || searchParams.get("create") === "true"
  )
  const [tourOpen, setTourOpen] = useState(false)

  useEffect(() => {
    clearLegacyBucketStorage()
  }, [])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return buckets.filter((bucket) => {
      const active = isBucketActive(bucket.status)
      if (filter === "active" && !active) return false
      if (filter === "expired" && active) return false
      if (!needle) return true
      return bucket.name.toLowerCase().includes(needle) || bucket.id.toLowerCase().includes(needle)
    })
  }, [buckets, filter, query])

  const handleCreate = async (
    name: string,
    capacityGB: number,
    visibility: Parameters<typeof createBucket>[3],
    period: BucketBillingPeriod = "monthly",
    alertEmail?: string,
    couponCode?: string
  ): Promise<string | null> => {
    const result = await createBucket(identity, name, capacityGB, visibility, period, couponCode)
    if ("err" in result) return result.err
    if (alertEmail && alertEmail.trim()) {
      void registerBucketEmail(identity, result.ok, alertEmail.trim())
    }
    refreshWallet()
    void refreshProPerk()
    await Promise.all([refresh(), invalidateBucketCache()])
    setCreateOpen(false)
    router.push(`/bucket?id=${encodeURIComponent(result.ok)}`)
    return null
  }

  return (
    <TourBucketCreate
      open={tourOpen}
      onOpenChange={setTourOpen}
      onOpenCreateDialog={setCreateOpen}
    >
      <AppPage
        title={t("title")}
        description={t("subtitle")}
        actions={
          <>
            <ButtonGroup>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs font-medium"
                nativeButton={false}
                render={<Link href="/bucket/api" />}
              >
                <Icon icon={KeyGlassIcon} className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                <span>API</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs font-medium"
                nativeButton={false}
                render={<Link href="/bucket/docs" />}
              >
                <Icon icon={BookGlassIcon} className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                <span>Docs</span>
              </Button>
              <TourTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 text-xs font-medium"
                >
                  <Icon icon={CompassGlassIcon} className="size-3.5 text-primary" strokeWidth={1.75} />
                  <span>{t("docs")}</span>
                </Button>
              </TourTrigger>
            </ButtonGroup>
            <Button
              size="sm"
              data-tour="bucket-create-trigger"
              onClick={() => setCreateOpen(true)}
              className="gap-1.5"
            >
              <Icon icon={PlusGlassIcon} className="size-4" strokeWidth={1.75} />
              {t("createCta")}
            </Button>
          </>
        }
      >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Icon
            icon={SearchGlassIcon}
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tCommon("search")}
            className="pl-10"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <ButtonGroup>
          {(["all", "active", "expired"] as const).map((tab) => (
            <Button
              key={tab}
              type="button"
              size="sm"
              variant={filter === tab ? "secondary" : "outline"}
              onClick={() => setFilter(tab)}
            >
              {tab === "all" ? tGov("filter.all") : tab === "active" ? t("active") : t("expired")}
            </Button>
          ))}
        </ButtonGroup>
        <Button variant="outline" size="sm" nativeButton={false} render={<Link href="/bucket/pricing" />}>
          {t("pricingLink")}
        </Button>
      </div>

      {isLoading && buckets.length === 0 ? (
        <Card className="overflow-hidden py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("name")}</TableHead>
                <TableHead>{t("visibility")}</TableHead>
                <TableHead>{t("usage")}</TableHead>
                <TableHead>{tAnalytics("colStatus")}</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Skeleton className="size-4 shrink-0 rounded" />
                      <Skeleton className="h-4 w-32 rounded-md" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1.5">
                      <Skeleton className="h-3.5 w-24 rounded-md" />
                      <Skeleton className="h-1.5 w-28 rounded-full" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-3.5 w-24 rounded-md" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="size-4 rounded" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : filtered.length === 0 ? (
        <Empty className="rounded-(--radius) border border-dashed py-14">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon icon={CloudGlassIcon} className="size-6 text-muted-foreground" strokeWidth={1.75} />
            </EmptyMedia>
            <EmptyTitle>{t("empty")}</EmptyTitle>
            <EmptyDescription>{t("emptyHint")}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={() => setCreateOpen(true)} className="gap-1.5">
              <Icon icon={PlusGlassIcon} className="size-4" strokeWidth={1.75} />
              {t("createCta")}
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <Card className="overflow-hidden py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("name")}</TableHead>
                <TableHead>{t("visibility")}</TableHead>
                <TableHead>{t("usage")}</TableHead>
                <TableHead>{tAnalytics("colStatus")}</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((bucket) => (
                <BucketCard key={bucket.id} bucket={bucket} onRefresh={refresh} />
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog
        open={createOpen}
        onOpenChange={(nextOpen) => {
          setCreateOpen(nextOpen)
          if (!nextOpen && tourOpen) setTourOpen(false)
        }}
        modal={!tourOpen}
        disablePointerDismissal={tourOpen}
      >
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto overflow-x-hidden">
          <ShineBorder
            className="z-0 pointer-events-none"
            borderWidth={1.5}
            duration={12}
            shineColor={["var(--primary)", "var(--accent)", "var(--primary)"]}
          />
          <div className="relative z-10 flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>{t("formTitle")}</DialogTitle>
              <DialogDescription>{t("formSubtitle")}</DialogDescription>
            </DialogHeader>
            <BucketCreateForm onCreate={handleCreate} />
          </div>
        </DialogContent>
      </Dialog>
    </AppPage>
  </TourBucketCreate>
  )
}
