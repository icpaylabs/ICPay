"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useSWRConfig } from "swr"
import { Icon } from "@/components/ui/icon"
import { ArrowLeftGlassIcon, BellGlassIcon, BookGlassIcon, CoinsGlassIcon, DeleteGlassIcon, FolderGlassIcon, KeyGlassIcon, EllipsisVerticalGlassIcon, PlugGlassIcon, RefreshCwGlassIcon, TriangleAlertGlassIcon } from "@thesvg/ui-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { AppPage } from "@/components/layout/dashboard/app-page"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { BucketFilesPanel } from "@/components/bucket/bucket-files-panel"
import { BucketFolderDialog } from "@/components/bucket/bucket-folder-dialog"
import { BucketUploadControl } from "@/components/bucket/bucket-upload-control"
import { BucketRenewDrawer } from "@/components/bucket/bucket-renew-drawer"
import { BucketApiKeysModal } from "@/components/bucket/bucket-api-keys-modal"
import { BucketConnectModal } from "@/components/bucket/bucket-connect-modal"
import { OnboardBucketAgentButton } from "@/components/bucket/onboard-bucket-agent-button"
import { BucketNotificationModal } from "@/components/bucket/bucket-notification-modal"
import { BucketStatsHeader } from "@/components/bucket/bucket-stats-header"
import {
  useBucketList,
  useBucketStats,
  useInvalidateBucketCache,
} from "@/hooks/bucket/useBucket"
import { useAuth } from "@/components/auth/auth-provider"
import { useRefreshWallet } from "@/hooks/wallet/useWalletData"
import {
  deleteBucket,
  deleteFile,
  bulkDeleteFiles,
  renewBucket,
  uploadFile,
  createFolder,
  deleteFolder,
  moveFile,
  bulkMoveFiles,
} from "@/services/bucket/bucket"
import type { BucketBillingPeriod, FileListPage, FilePathOp } from "@/services/bucket/types"
import { formatBytes, isBucketActive, isBucketFrozen, isBucketTombstoned } from "@/lib/bucket/bucket"
import { joinObjectPath, nestedPrefix, prefixSegments, apiListFolderPrefix } from "@/lib/bucket/folderPath"
import { clearLegacyBucketStorage } from "@/lib/bucket/legacyStorage"
import { useRewrittenLastSegment } from "@/lib/routing/rewrittenRoute"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/ui/utils"

export function BucketDetail({ bucketId: bucketIdProp }: { bucketId?: string } = {}) {
  const t = useTranslations("bucket")
  const tNav = useTranslations("settings.sections")
  const router = useRouter()
  const searchParams = useSearchParams()
  const { identity } = useAuth()
  const refreshWallet = useRefreshWallet()
  const invalidateBucketCache = useInvalidateBucketCache()
  const { mutate } = useSWRConfig()

  const rawLastSegment = useRewrittenLastSegment()
  const bucketId =
    bucketIdProp ||
    searchParams.get("id") ||
    (rawLastSegment && rawLastSegment !== "id" && rawLastSegment !== "bucket" ? rawLastSegment : "")

  const { stats, isLoading: statsLoading, isValidating: statsValidating, refresh: refreshStats } = useBucketStats(bucketId || null)
  const { buckets, isLoading: bucketsLoading, isValidating: bucketsValidating, refresh: refreshBuckets } = useBucketList()
  const listBucket = buckets.find((b) => b.id === bucketId || b.name === bucketId)
  const isTombstoned = listBucket ? isBucketTombstoned(listBucket.status, listBucket.expiresAt) : false
  const [isManualRefreshing, setIsManualRefreshing] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [isDeletingBucket, setIsDeletingBucket] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [renewOpen, setRenewOpen] = useState(false)
  const [apiKeysOpen, setApiKeysOpen] = useState(false)
  const [connectOpen, setConnectOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [prefix, setPrefix] = useState("")
  const [folderOpen, setFolderOpen] = useState(false)

  const isCheckingCanister = isManualRefreshing || statsValidating || bucketsValidating

  const handleManualRefresh = useCallback(async () => {
    setIsManualRefreshing(true)
    try {
      await Promise.allSettled([refreshStats(), refreshBuckets()])
    } finally {
      setIsManualRefreshing(false)
    }
  }, [refreshStats, refreshBuckets])

  const handleDeleteBucket = useCallback(async () => {
    if (!listBucket && !bucketId) return
    const targetId = listBucket?.id || bucketId
    const targetName = listBucket?.name || bucketId
    setIsDeletingBucket(true)
    setDeleteError(null)
    try {
      const res = await deleteBucket(identity, targetId)
      if ("err" in res) {
        setDeleteError(res.err)
        setDeleteOpen(false)
        toast.error(res.err)
        return
      }
      await Promise.all([refreshBuckets(), invalidateBucketCache()])
      toast.success(`Bucket "${targetName}" deleted`)
      setDeleteOpen(false)
      router.replace("/bucket")
    } finally {
      setIsDeletingBucket(false)
    }
  }, [bucketId, identity, invalidateBucketCache, listBucket, refreshBuckets, router])

  useEffect(() => {
    if (!bucketId || stats || isTombstoned) return
    const timer = setInterval(() => {
      void refreshStats()
      void refreshBuckets()
    }, 10_000)
    return () => clearInterval(timer)
  }, [bucketId, stats, isTombstoned, refreshStats, refreshBuckets])

  const active = stats ? isBucketActive(stats.status) : false
  const canWrite = active
  const crumbs = prefixSegments(prefix)

  useEffect(() => {
    clearLegacyBucketStorage()
  }, [])

  useEffect(() => {
    if (stats?.name) {
      document.title = `${stats.name} — ICPay Cloud`
    } else if (listBucket?.name) {
      document.title = `${listBucket.name} — ICPay Cloud`
    } else {
      document.title = "Bucket — ICPay Cloud"
    }
  }, [stats?.name, listBucket?.name])

  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const refreshFolderListing = useCallback(async () => {
    if (!identity || !bucketId) return
    const folderPrefix = apiListFolderPrefix(prefix)
    const principal = identity.getPrincipal().toText()
    await mutate(
      (key) =>
        Array.isArray(key) &&
        ((key[0] === "bucket-files" && key[2] === folderPrefix) || key[0] === "bucket-all-files") &&
        key[1] === bucketId &&
        key[key.length - 1] === principal
    )
    await refreshStats()
  }, [identity, bucketId, prefix, mutate, refreshStats])

  const scheduleRefreshAfterUpload = useCallback(() => {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current)
    refreshTimerRef.current = setTimeout(() => {
      refreshTimerRef.current = null
      void refreshFolderListing()
    }, 300)
  }, [refreshFolderListing])

  const handleUpload = useCallback(
    async (
      file: File,
      path: string,
      contentType: string,
      onProgress?: (pct: number) => void
    ) => {
      const res = await uploadFile(identity, bucketId, path, file, onProgress, contentType)
      if ("err" in res) return res.err
      return null
    },
    [identity, bucketId]
  )

  const handleUploadSuccess = useCallback(() => {
    scheduleRefreshAfterUpload()
  }, [scheduleRefreshAfterUpload])

  const patchFolderListing = useCallback(
    (updater: (prev: FileListPage | undefined) => FileListPage | undefined, revalidate: boolean) => {
      if (!identity || !bucketId) return
      const folderPrefix = apiListFolderPrefix(prefix)
      const principal = identity.getPrincipal().toText()
      void mutate(
        (key) =>
          Array.isArray(key) &&
          key[0] === "bucket-files" &&
          key[1] === bucketId &&
          key[2] === folderPrefix &&
          key[key.length - 1] === principal,
        updater,
        { revalidate }
      )
    },
    [identity, bucketId, prefix, mutate]
  )

  const handleCreateFolder = useCallback(
    async (name: string) => {
      const path = joinObjectPath(prefix, `${name}/`)
      const res = await createFolder(identity, bucketId, path)
      if ("err" in res) throw new Error(res.err)
      patchFolderListing(
        (prev) =>
          prev && !prev.folders.includes(path)
            ? { ...prev, folders: [...prev.folders, path] }
            : prev,
        false
      )
      setPrefix(nestedPrefix(prefix, name))
      void refreshFolderListing()
    },
    [identity, bucketId, prefix, patchFolderListing, refreshFolderListing]
  )

  const handleDelete = async (path: string) => {
    const res = await deleteFile(identity, bucketId, path)
    if ("err" in res) return res.err
    patchFolderListing(
      (prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.filter((item) => item.path !== path),
              total: prev.total > 0n ? prev.total - 1n : 0n,
            }
          : prev,
      true
    )
    return null
  }

  const handleDeletePaths = async (paths: string[]) => {
    if (paths.length === 0) return null
    if (paths.length === 1) return handleDelete(paths[0])
    const res = await bulkDeleteFiles(identity, bucketId, paths)
    if ("err" in res) return res.err
    const removed = new Set(paths)
    patchFolderListing(
      (prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.filter((item) => !removed.has(item.path)),
              total:
                prev.total > BigInt(paths.length) ? prev.total - BigInt(paths.length) : 0n,
            }
          : prev,
      true
    )
    return null
  }

  const handleDeleteFolders = async (paths: string[]) => {
    for (const path of paths) {
      const res = await deleteFolder(identity, bucketId, path)
      if ("err" in res) {
        const lower = res.err.toLowerCase()
        if (!lower.includes("not found") && !lower.includes("does not exist")) {
          return res.err
        }
      }
    }
    const removedPrefixes = new Set(paths.map((p) => p.replace(/\/+$/, "")))
    patchFolderListing(
      (prev) =>
        prev
          ? {
              ...prev,
              folders: prev.folders.filter((f) => !removedPrefixes.has(f.replace(/\/+$/, ""))),
            }
          : prev,
      false
    )
    await invalidateBucketCache()
    return null
  }

  const handleMoveFile = async (sourcePath: string, destinationPath: string) => {
    const res = await moveFile(identity, bucketId, sourcePath, destinationPath)
    if ("err" in res) return res.err
    void refreshFolderListing()
    return null
  }

  const handleBulkMoveFiles = async (operations: FilePathOp[]) => {
    if (operations.length === 0) return null
    if (operations.length === 1) {
      return handleMoveFile(operations[0].source, operations[0].destination)
    }
    const res = await bulkMoveFiles(identity, bucketId, operations)
    if ("err" in res) return res.err
    void refreshFolderListing()
    return null
  }

  const [dragOverPrefix, setDragOverPrefix] = useState<string | null>(null)

  const handleDropToPrefix = async (e: React.DragEvent, targetPrefix: string) => {
    e.preventDefault()
    setDragOverPrefix(null)
    if (!canWrite) return

    let paths: string[] = []
    try {
      const raw = e.dataTransfer.getData("application/json")
      if (raw) {
        const data = JSON.parse(raw) as { paths?: string[] }
        if (data.paths) paths = data.paths
      }
    } catch {
      const text = e.dataTransfer.getData("text/plain")
      if (text) paths = [text]
    }
    if (paths.length === 0) {
      const text = e.dataTransfer.getData("text/plain")
      if (text) paths = [text]
    }
    if (paths.length === 0) return

    const operations: FilePathOp[] = []
    for (const sourcePath of paths) {
      const fileName = sourcePath.split("/").pop() ?? sourcePath
      const destinationPath = joinObjectPath(targetPrefix, fileName)
      if (sourcePath !== destinationPath) {
        operations.push({ source: sourcePath, destination: destinationPath })
      }
    }

    if (operations.length === 0) return

    const err = await handleBulkMoveFiles(operations)
    if (err) {
      toast.error(err)
    } else {
      const destName =
        targetPrefix === ""
          ? (bucketDisplayName ?? "root")
          : targetPrefix.replace(/\/$/, "").split("/").pop() ?? targetPrefix
      const label =
        operations.length === 1
          ? `Moved ${operations[0].source.split("/").pop()} to ${destName}`
          : `Moved ${operations.length} items to ${destName}`
      toast.success(label)
      void refreshFolderListing()
    }
  }

  const handleRenew = async (period: BucketBillingPeriod = "monthly", couponCode?: string) => {
    const res = await renewBucket(identity, bucketId, period, couponCode)
    if ("err" in res) return res.err
    refreshWallet()
    await Promise.all([refreshStats(), invalidateBucketCache()])
    return null
  }

  const sep = <BreadcrumbSeparator />

  const bucketDisplayName = stats?.name ?? listBucket?.name

  const trail = (
    <Breadcrumb>
      <BreadcrumbList className="text-sm">
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/bucket" />}>{t("back")}</BreadcrumbLink>
        </BreadcrumbItem>
        {sep}
        <BreadcrumbItem>
          {crumbs.length === 0 ? (
            <BreadcrumbPage className="truncate">
              {bucketDisplayName ?? (isTombstoned ? "Tombstoned" : t("notFound"))}
            </BreadcrumbPage>
          ) : (
            <BreadcrumbLink
              className={cn(
                "truncate transition-all",
                dragOverPrefix === "" && "rounded bg-primary/10 px-1.5 ring-2 ring-primary/80"
              )}
              render={<button type="button" />}
              onClick={() => setPrefix("")}
              onDragOver={(e) => {
                if (!canWrite) return
                e.preventDefault()
                e.dataTransfer.dropEffect = "move"
                if (dragOverPrefix !== "") setDragOverPrefix("")
              }}
              onDragLeave={(e) => {
                if (e.currentTarget.contains(e.relatedTarget as Node)) return
                if (dragOverPrefix === "") setDragOverPrefix(null)
              }}
              onDrop={(e) => void handleDropToPrefix(e, "")}
            >
              {bucketDisplayName ?? t("files")}
            </BreadcrumbLink>
          )}
        </BreadcrumbItem>
        {crumbs.map((name, i) => {
          const last = i === crumbs.length - 1
          const targetPrefix = `${crumbs.slice(0, i + 1).join("/")}/`
          return (
            <span key={`${name}-${i}`} className="contents">
              {sep}
              <BreadcrumbItem>
                {last ? (
                  <BreadcrumbPage className="truncate">{name}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    className={cn(
                      "truncate transition-all",
                      dragOverPrefix === targetPrefix && "rounded bg-primary/10 px-1.5 ring-2 ring-primary/80"
                    )}
                    render={<button type="button" />}
                    onClick={() => setPrefix(targetPrefix)}
                    onDragOver={(e) => {
                      if (!canWrite) return
                      e.preventDefault()
                      e.dataTransfer.dropEffect = "move"
                      if (dragOverPrefix !== targetPrefix) setDragOverPrefix(targetPrefix)
                    }}
                    onDragLeave={(e) => {
                      if (e.currentTarget.contains(e.relatedTarget as Node)) return
                      if (dragOverPrefix === targetPrefix) setDragOverPrefix(null)
                    }}
                    onDrop={(e) => void handleDropToPrefix(e, targetPrefix)}
                  >
                    {name}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </span>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )

  const headerActions = (
    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:justify-end">
      {stats ? (
        <OnboardBucketAgentButton
          bucketId={bucketId}
          bucketName={stats.name}
          isPublic={Boolean(stats.visibility && "open" in stats.visibility)}
        />
      ) : null}
      <ButtonGroup>
        {stats ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setConnectOpen(true)}
            className="gap-1.5"
          >
            <Icon icon={PlugGlassIcon} className="size-4" strokeWidth={1.75} />
            <span>Connect</span>
          </Button>
        ) : null}
        {canWrite ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setFolderOpen(true)}
            className="gap-1.5"
          >
            <Icon icon={FolderGlassIcon} className="size-4" strokeWidth={1.75} />
            <span>{t("createFolder")}</span>
          </Button>
        ) : null}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="outline"
                size="icon-sm"
                aria-label={tNav("more")}
                title={tNav("more")}
                className="shrink-0"
              />
            }
          >
            <Icon icon={EllipsisVerticalGlassIcon} className="size-4" strokeWidth={1.75} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            {stats ? (
              <>
                <DropdownMenuItem onClick={() => setNotifOpen(true)} className="gap-2">
                  <Icon icon={BellGlassIcon} className="size-4 text-muted-foreground" strokeWidth={1.75} />
                  <span>Alerts</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push(`/bucket/api?bucket=${encodeURIComponent(bucketId)}`)} className="gap-2">
                  <Icon icon={KeyGlassIcon} className="size-4 text-muted-foreground" strokeWidth={1.75} />
                  <span>{t("apiKeysShort")}</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            ) : null}
            <DropdownMenuItem onClick={() => router.push("/bucket/docs")} className="gap-2">
              <Icon
                icon={BookGlassIcon}
                className="size-4 text-muted-foreground"
                strokeWidth={1.75}
              />
              <span>{t("docs")}</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/bucket/pricing")} className="gap-2">
              <Icon
                icon={CoinsGlassIcon}
                className="size-4 text-muted-foreground"
                strokeWidth={1.75}
              />
              <span>{t("pricingLink")}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => void handleManualRefresh()} className="gap-2">
              <Icon
                icon={RefreshCwGlassIcon}
                className="size-4 text-muted-foreground"
                strokeWidth={1.75}
              />
              <span>{t("refresh")}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>

      {canWrite ? (
        <BucketUploadControl
          disabled={!canWrite}
          pathPrefix={prefix}
          remainingBytes={
            stats
              ? stats.capacity > stats.storageUsed
                ? stats.capacity - stats.storageUsed
                : 0n
              : undefined
          }
          onUpload={handleUpload}
          onSuccess={handleUploadSuccess}
        />
      ) : null}
    </div>
  )

  if (!bucketId || statsLoading || (bucketsLoading && !listBucket && !stats)) {
    return (
      <AppPage>
        <div className="flex items-center justify-between gap-2">
          {trail}
        </div>
        <div className="space-y-6">
          <div className="rounded-(--radius) border border-border/70 bg-card/60 p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="space-y-1.5">
                <Skeleton className="h-5 w-36 rounded-md" />
                <Skeleton className="h-3.5 w-64 rounded-md" />
              </div>
              <Skeleton className="h-8 w-24 rounded-(--radius)" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <Skeleton className="h-3 w-20 rounded-md" />
                <Skeleton className="h-3 w-28 rounded-md" />
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
          </div>
          <div className="rounded-(--radius) border border-border/70 bg-card/60 overflow-hidden shadow-xs">
            <div className="flex items-center justify-between border-b border-border/40 p-4">
              <Skeleton className="h-9 w-60 rounded-(--radius)" />
              <div className="flex gap-2">
                <Skeleton className="h-9 w-24 rounded-(--radius)" />
                <Skeleton className="h-9 w-24 rounded-(--radius)" />
              </div>
            </div>
            <div className="p-4 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <Skeleton className="size-8 rounded-lg" />
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-32 rounded-md" />
                      <Skeleton className="h-3 w-20 rounded-md" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-16 rounded-md" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </AppPage>
    )
  }

  if (!stats) {
    if (isTombstoned && listBucket) {
      return (
        <AppPage>
          <div className="flex items-center justify-between gap-2">
            {trail}
          </div>
          <Card className="border-border/80 bg-card/60">
            <CardHeader className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="destructive" className="font-mono text-[10px] tracking-wider uppercase">
                  Tombstoned
                </Badge>
                <span className="text-xs text-muted-foreground">Day 21+ Past Expiry</span>
              </div>
              <CardTitle className="flex items-center gap-2.5 text-lg font-semibold text-foreground">
                <Icon icon={TriangleAlertGlassIcon} className="size-5 text-destructive shrink-0" strokeWidth={1.75} />
                <span>{listBucket.name} — Bucket Permanently Purged</span>
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground leading-relaxed">
                This bucket reached Day 21+ without renewal. In strict compliance with Internet Computer canister storage and cycle conservation policy, all associated files and data chunks were permanently erased from canister memory and cannot be recovered.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-border/60 bg-muted/30 p-3.5 text-xs">
                <div>
                  <div className="text-muted-foreground">Bucket Name</div>
                  <div className="font-medium text-foreground mt-0.5">{listBucket.name}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Allocated Plan</div>
                  <div className="font-medium text-foreground mt-0.5">{formatBytes(listBucket.capacity)}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Identifier</div>
                  <div className="font-mono text-foreground mt-0.5 truncate" title={listBucket.id}>{listBucket.id}</div>
                </div>
              </div>
              {deleteError ? (
                <Alert variant="destructive">
                  <Icon icon={TriangleAlertGlassIcon} className="size-4" strokeWidth={1.75} />
                  <AlertDescription>{deleteError}</AlertDescription>
                </Alert>
              ) : null}
            </CardContent>
            <CardFooter className="flex flex-wrap items-center gap-2.5 border-t border-border/40 pt-4">
              <Button nativeButton={false} render={<Link href="/bucket" />}>
                <Icon icon={ArrowLeftGlassIcon} className="size-4 mr-1.5" strokeWidth={1.75} />
                <span>Back to Buckets</span>
              </Button>
              <Button
                variant="destructive"
                type="button"
                onClick={() => {
                  setDeleteError(null)
                  setDeleteOpen(true)
                }}
                disabled={isDeletingBucket}
                className="gap-1.5"
              >
                {isDeletingBucket ? (
                  <Spinner className="size-4" />
                ) : (
                  <Icon icon={DeleteGlassIcon} className="size-4" strokeWidth={1.75} />
                )}
                <span>{isDeletingBucket ? "Deleting..." : "Delete Bucket"}</span>
              </Button>
              <Button variant="outline" nativeButton={false} render={<Link href="/bucket/pricing" />}>
                <span>View Storage Plans</span>
              </Button>
            </CardFooter>
          </Card>
          <AlertDialog
            open={deleteOpen}
            onOpenChange={(open) => {
              if (!isDeletingBucket) setDeleteOpen(open)
            }}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete &ldquo;{listBucket.name}&rdquo;?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently remove this tombstoned bucket from your account and release its name. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <ButtonGroup>
                  <AlertDialogCancel disabled={isDeletingBucket}>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    disabled={isDeletingBucket}
                    className="gap-2"
                    onClick={(e) => {
                      e.preventDefault()
                      void handleDeleteBucket()
                    }}
                  >
                    {isDeletingBucket ? (
                      <>
                        <Spinner data-icon="inline-start" />
                        <span>Deleting...</span>
                      </>
                    ) : (
                      <>
                        <Icon icon={DeleteGlassIcon} className="size-4" strokeWidth={1.75} />
                        <span>Delete Bucket</span>
                      </>
                    )}
                  </AlertDialogAction>
                </ButtonGroup>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </AppPage>
      )
    }

    return (
      <AppPage>
        <div className="flex items-center justify-between gap-2">
          {trail}
        </div>
        <Card className="border-border/80 bg-card/60">
          <CardContent className="flex flex-col items-center justify-center p-8 text-center sm:p-12">
            <div className="mb-4 flex size-12 items-center justify-center rounded-(--radius) bg-destructive/10 text-destructive">
              <Icon icon={TriangleAlertGlassIcon} className="size-6" strokeWidth={1.75} />
            </div>
            <CardTitle className="text-lg font-semibold text-foreground">{t("notFound")}</CardTitle>
            <CardDescription className="mt-1.5 max-w-md text-sm text-muted-foreground">
              The requested bucket could not be found or loaded. It may have been permanently deleted, or you might not have read permission for this bucket.
            </CardDescription>
            {bucketId ? (
              <div className="mt-3 rounded-lg border border-border/60 bg-muted/40 px-3 py-1 font-mono text-xs text-muted-foreground">
                ID: {bucketId}
              </div>
            ) : null}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <Button nativeButton={false} render={<Link href="/bucket" />}>
                <Icon icon={ArrowLeftGlassIcon} className="size-4 mr-1.5" strokeWidth={1.75} />
                <span>Back to Buckets</span>
              </Button>
              <Button
                variant="outline"
                type="button"
                onClick={() => void handleManualRefresh()}
                disabled={isCheckingCanister}
                className="gap-1.5"
              >
                {isCheckingCanister ? (
                  <Spinner className="size-4" />
                ) : (
                  <Icon icon={RefreshCwGlassIcon} className="size-4" strokeWidth={1.75} />
                )}
                <span>{isCheckingCanister ? "Checking Canister..." : "Check Live Status"}</span>
              </Button>
              <Button variant="outline" nativeButton={false} render={<Link href="/bucket/pricing" />}>
                <span>View Storage Plans</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </AppPage>
    )
  }

  return (
    <AppPage>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {trail}
        {headerActions}
      </div>

      <BucketStatsHeader
        stats={stats}
        computedStorageUsed={stats?.storageUsed}
        computedFileCount={stats ? Number(stats.fileCount) : undefined}
        onRenew={() => setRenewOpen(true)}
        onRefresh={refreshStats}
      />

      {!canWrite && (() => {
        const frozen = isBucketFrozen(stats.status, stats.expiresAt)
        const tombstoned = isBucketTombstoned(stats.status, stats.expiresAt)
        if (tombstoned) {
          return (
            <Alert variant="destructive" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <Icon icon={TriangleAlertGlassIcon} className="size-5 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-xs font-semibold tracking-tight">Bucket Tombstoned (Day 31+)</div>
                  <AlertDescription className="text-xs">
                    This bucket has been deleted due to non-renewal. Data cannot be recovered.
                  </AlertDescription>
                </div>
              </div>
            </Alert>
          )
        }
        if (frozen) {
          return (
            <Alert className="border-warning/40 bg-warning/10 text-warning flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <Icon icon={TriangleAlertGlassIcon} className="size-5 shrink-0 text-warning mt-0.5" />
                <div className="space-y-1">
                  <div className="text-xs font-semibold tracking-tight text-warning">
                    Bucket Frozen (Day 8–30)
                  </div>
                  <AlertDescription className="text-xs text-foreground/85">
                    Grace period expired. All file downloads and uploads are frozen. Renew now before permanent deletion on Day 31.
                  </AlertDescription>
                </div>
              </div>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => setRenewOpen(true)}
                className="shrink-0 h-8 gap-1.5 text-xs font-semibold"
              >
                <Icon icon={RefreshCwGlassIcon} className="size-3.5" />
                <span>Renew to Unfreeze</span>
              </Button>
            </Alert>
          )
        }
        return (
          <Alert className="border-warning/30 bg-warning/10 text-warning flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Icon icon={TriangleAlertGlassIcon} className="size-5 shrink-0 text-warning mt-0.5" />
              <div className="space-y-1">
                <div className="text-xs font-semibold tracking-tight text-warning">
                  Plan Expired · Read-Only Grace Period (Day 1–7)
                </div>
                <AlertDescription className="text-xs text-foreground/85">
                  Your bucket plan has expired. Files remain accessible on CDN, but new uploads are blocked. Renew to restore full upload capabilities.
                </AlertDescription>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setRenewOpen(true)}
              className="shrink-0 h-8 gap-1.5 text-xs font-semibold"
            >
              <Icon icon={RefreshCwGlassIcon} className="size-3.5" />
              <span>Renew Bucket</span>
            </Button>
          </Alert>
        )
      })()}

      <BucketFilesPanel
        bucketId={bucketId}
        bucketName={stats.name}
        canWrite={canWrite}
        prefix={prefix}
        onPrefixChange={setPrefix}
        onDelete={handleDelete}
        onDeletePaths={handleDeletePaths}
        onDeleteFolders={handleDeleteFolders}
        onCreateFolder={() => setFolderOpen(true)}
        onMoveFile={handleMoveFile}
        onBulkMoveFiles={handleBulkMoveFiles}
      />

      <BucketFolderDialog
        open={folderOpen}
        onOpenChange={setFolderOpen}
        onCreate={handleCreateFolder}
      />

      <BucketRenewDrawer
        bucketId={bucketId}
        capacityBytes={stats?.capacity}
        open={renewOpen}
        onOpenChange={setRenewOpen}
        onRenew={handleRenew}
      />

      <BucketApiKeysModal
        bucketId={bucketId}
        open={apiKeysOpen}
        onOpenChange={setApiKeysOpen}
      />

      <BucketConnectModal
        bucketId={bucketId}
        stats={stats}
        open={connectOpen}
        onOpenChange={setConnectOpen}
        onOpenApiKeys={() => setApiKeysOpen(true)}
      />

      <BucketNotificationModal
        bucketId={bucketId}
        bucketName={stats?.name}
        open={notifOpen}
        onOpenChange={setNotifOpen}
      />
    </AppPage>
  )
}
