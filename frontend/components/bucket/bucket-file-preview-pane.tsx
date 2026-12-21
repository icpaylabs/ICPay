"use client"

import { useMemo, useState } from "react"
import useSWRImmutable from "swr/immutable"
import { useTranslations } from "next-intl"
import { Icon } from "@/components/ui/icon"
import { CopyGlassIcon, DeleteGlassIcon, DownloadGlassIcon, ExternalLinkGlassIcon, CheckGlassOutlineIcon } from "@thesvg/ui-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { LocaleFlag } from "@/components/i18n/locale-flag"
import { SubnetCountryFlags } from "@/components/canister/subnet-country-flags"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { BucketFileDeleteDialog } from "@/components/bucket/bucket-file-delete-dialog"
import { BucketFilePreviewImage } from "@/components/bucket/bucket-file-thumb"
import { BucketImageTransformPopover } from "@/components/bucket/bucket-image-transform-popover"
import { formatFileSize } from "@/components/bucket/bucket-card"
import {
  bucketCdnFileUrl,
  bucketRawFileUrl,
  mapBucketError,
  optionalText,
  toCdnUrl,
  toRawCanisterUrl,
} from "@/lib/bucket/bucket"
import { downloadBlob, fetchBucketFileBlob } from "@/lib/bucket/filePreview"
import { copyText } from "@/lib/wallet/utils"
import { BLOB_STORE_CANISTER_ID } from "@/lib/ic/constants"
import { resolveCanisterSubnetId } from "@/services/canister/subnetResolver"
import { fetchSubnetNodes, flagCountryCode, shortSubnetId } from "@/services/canister/subnetLocations"
import { useAuth } from "@/components/auth/auth-provider"
import { toast } from "@/components/ui/toast"
import type { FilePublic } from "@/services/bucket/types"

export function BucketFilePreviewPane({
  bucketId,
  bucketName,
  file,
  canWrite,
  onDelete,
  onDeleted,
}: {
  bucketId: string
  bucketName?: string
  file: FilePublic
  canWrite: boolean
  onDelete: (path: string) => Promise<string | null>
  onDeleted?: () => void
}) {
  const t = useTranslations("bucket")
  const { identity } = useAuth()
  const [copiedMode, setCopiedMode] = useState<"cdn" | "raw" | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [downloadError, setDownloadError] = useState<string | null>(null)
  const [replicationOpen, setReplicationOpen] = useState(false)

  const { data: subnetId } = useSWRImmutable(
    ["canister-subnet", BLOB_STORE_CANISTER_ID],
    () => resolveCanisterSubnetId(BLOB_STORE_CANISTER_ID, identity)
  )
  const { data: subnetNodes = [], isLoading: nodesLoading } = useSWRImmutable(
    subnetId ? ["subnet-nodes", subnetId] : null,
    () => fetchSubnetNodes(subnetId!)
  )
  const replicatedCountries = useMemo(() => {
    const set = new Set<string>()
    for (const n of subnetNodes) {
      if (n.countryCode) set.add(n.countryCode)
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [subnetNodes])

  const fileName = file.path.split("/").pop() ?? file.path
  const publicRaw = optionalText(file.publicUrl)
  const isPublic = publicRaw !== null

  const cdnUrl = bucketName
    ? bucketCdnFileUrl(bucketName, file.path)
    : publicRaw
      ? toCdnUrl(publicRaw)
      : null

  const rawUrl = bucketName
    ? bucketRawFileUrl(bucketName, file.path)
    : publicRaw
      ? toRawCanisterUrl(publicRaw)
      : null

  const handleCopy = async (url: string | null, mode: "cdn" | "raw") => {
    if (!url) return
    await copyText(url)
    setCopiedMode(mode)
    toast.success("Successfully copied")
    setTimeout(() => setCopiedMode(null), 2000)
  }

  const handleOpen = () => {
    const targetUrl = cdnUrl ?? rawUrl
    if (targetUrl) {
      window.open(targetUrl, "_blank", "noopener,noreferrer")
    }
  }

  const handleDownload = async () => {
    setDownloading(true)
    setDownloadError(null)
    try {
      const blob = await fetchBucketFileBlob({
        publicUrl: rawUrl ?? cdnUrl,
        identity,
        bucketId,
        path: file.path,
        contentType: file.contentType,
      })
      downloadBlob(blob, fileName)
    } catch {
      setDownloadError(t("downloadFailed"))
    } finally {
      setDownloading(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    setDeleteError(null)
    try {
      const err = await onDelete(file.path)
      setDeleteOpen(false)
      if (err) {
        setDeleteError(mapBucketError(err, t))
      } else {
        onDeleted?.()
      }
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <DrawerHeader className="border-b pb-4 text-left">
        <DrawerTitle className="truncate" title={fileName}>
          {fileName}
        </DrawerTitle>
        <DrawerDescription>
          {formatFileSize(file.size)} · {file.contentType}
          {isPublic ? ` · ${t("public")}` : ` · ${t("private")}`}
        </DrawerDescription>
      </DrawerHeader>

      <div className="flex min-h-0 flex-1 items-center justify-center px-4 py-3">
        <BucketFilePreviewImage
          bucketId={bucketId}
          file={file}
          className="h-full max-h-full w-full"
        />
      </div>

      {isPublic && cdnUrl ? (
        <div className="mx-4 mb-2 rounded-xl border border-border/70 bg-card/60 p-2.5 backdrop-blur-xs">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-medium text-foreground">CDN Link</span>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => void handleCopy(cdnUrl, "cdn")}
              className="h-5 gap-1.5 px-2 font-mono text-[10px] text-muted-foreground hover:text-foreground cursor-pointer"
            >
              {copiedMode === "cdn" ? (
                <>
                  <Icon icon={CheckGlassOutlineIcon} className="size-3.5 text-success" strokeWidth={2.5} />
                  <span className="text-success font-medium">Copied</span>
                </>
              ) : (
                <>
                  <Icon icon={CopyGlassIcon} className="size-3 text-muted-foreground" />
                  <span>Copy</span>
                </>
              )}
            </Button>
          </div>
          <p className="font-mono text-[10.5px] text-muted-foreground truncate select-all">{cdnUrl}</p>
        </div>
      ) : null}

      <div className="mx-4 mb-2 rounded-xl border border-border/70 bg-card/60 p-2.5 backdrop-blur-xs space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-medium text-foreground">On-Chain Storage</span>
            {replicatedCountries.length > 0 ? (
              <SubnetCountryFlags countries={replicatedCountries} max={4} />
            ) : null}
          </div>
          {subnetId ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setReplicationOpen(true)}
              className="h-5 px-2 text-[10.5px] font-medium text-primary hover:text-primary cursor-pointer"
            >
              {subnetNodes.length > 0 ? `${subnetNodes.length} Nodes` : "View Nodes"}
            </Button>
          ) : null}
        </div>
        <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[10.5px]">
          <span className="text-muted-foreground">Canister</span>
          <span className="font-mono text-foreground truncate select-all">{BLOB_STORE_CANISTER_ID}</span>
          {subnetId ? (
            <>
              <span className="text-muted-foreground">Subnet</span>
              <span className="font-mono text-muted-foreground truncate select-all">{subnetId}</span>
            </>
          ) : null}
          <span className="text-muted-foreground">File ID</span>
          <span className="font-mono text-muted-foreground truncate select-all">{file.id}</span>
        </div>
      </div>

      {deleteError && (
        <Alert variant="destructive" className="mx-4 mb-2">
          <AlertDescription>{deleteError}</AlertDescription>
        </Alert>
      )}
      {downloadError && (
        <Alert variant="destructive" className="mx-4 mb-2">
          <AlertDescription>{downloadError}</AlertDescription>
        </Alert>
      )}

      <DrawerFooter className="border-t pt-4">
        <div className="flex flex-col gap-2">
          <ButtonGroup className="w-full flex">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={downloading}
              onClick={handleDownload}
              className="flex-1 justify-center gap-1.5"
            >
              <Icon icon={DownloadGlassIcon} className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
              <span>{downloading ? "Downloading…" : t("download")}</span>
            </Button>

            {isPublic && (cdnUrl || rawUrl) ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="flex-1 justify-center gap-1.5 cursor-pointer"
                    >
                      {copiedMode ? (
                        <>
                          <Icon icon={CheckGlassOutlineIcon} className="size-4 text-success" strokeWidth={2.5} />
                          <span className="truncate text-success font-medium">Copied</span>
                        </>
                      ) : (
                        <>
                          <Icon icon={CopyGlassIcon} className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                          <span className="truncate">{t("copyUrl")}</span>
                        </>
                      )}
                    </Button>
                  }
                />
                <DropdownMenuContent
                  align="end"
                  className="w-72 p-1.5 rounded-2xl border-border/70 bg-popover/95 backdrop-blur-md shadow-2xl"
                >
                  <DropdownMenuItem
                    onClick={() => handleCopy(cdnUrl, "cdn")}
                    className="flex flex-col items-start p-2 rounded-xl cursor-pointer hover:bg-accent/80 transition-colors"
                  >
                    <div className="flex flex-col min-w-0 w-full">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-xs text-foreground">Copy CDN Link</span>
                        <span className="rounded bg-success/15 px-1 py-0.2 text-[9px] font-medium text-success">
                          Recommended
                        </span>
                      </div>
                      <span className="text-[10px] text-muted-foreground">Fast edge cache · cdn.icpay.cloud</span>
                      <span className="mt-1 font-mono text-[10px] text-foreground/80 truncate">{cdnUrl}</span>
                    </div>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="my-1" />

                  <DropdownMenuItem
                    onClick={() => handleCopy(rawUrl, "raw")}
                    className="flex flex-col items-start p-2 rounded-xl cursor-pointer hover:bg-accent/80 transition-colors"
                  >
                    <div className="flex flex-col min-w-0 w-full">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-xs text-foreground">Copy Raw Canister Link</span>
                        <span className="rounded bg-muted px-1 py-0.2 text-[9px] font-medium text-muted-foreground">
                          On-Chain
                        </span>
                      </div>
                      <span className="text-[10px] text-muted-foreground">Direct canister · raw.icp0.io</span>
                      <span className="mt-1 font-mono text-[10px] text-muted-foreground truncate">{rawUrl}</span>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </ButtonGroup>

          <ButtonGroup className="w-full flex">
            {isPublic && cdnUrl && file.contentType.startsWith("image/") ? (
              <BucketImageTransformPopover cdnUrl={cdnUrl} fileName={fileName} />
            ) : isPublic && (cdnUrl || rawUrl) ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleOpen}
                className="flex-1 justify-center gap-1.5"
              >
                <Icon icon={ExternalLinkGlassIcon} className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                <span>{t("openInNewTab")}</span>
              </Button>
            ) : null}

            {canWrite ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={deleting}
                onClick={() => setDeleteOpen(true)}
                className="flex-1 justify-center gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30"
              >
                <Icon icon={DeleteGlassIcon} className="size-4 shrink-0 text-destructive" strokeWidth={1.75} />
                <span>{t("delete")}</span>
              </Button>
            ) : null}
          </ButtonGroup>
        </div>
      </DrawerFooter>

      <BucketFileDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        fileName={fileName}
        deleting={deleting}
        onConfirm={handleDelete}
      />

      <Dialog open={replicationOpen} onOpenChange={setReplicationOpen}>
        <DialogContent className="flex max-h-[85dvh] w-full max-w-[calc(100vw-2rem)] min-w-0 flex-col overflow-hidden sm:max-w-lg">
          <DialogHeader className="min-w-0 shrink-0">
            <DialogTitle className="truncate pr-6">{fileName}</DialogTitle>
            <DialogDescription>
              This file is replicated in stable memory across {subnetNodes.length || "multiple"} Internet Computer nodes
              {replicatedCountries.length > 0 ? ` in ${replicatedCountries.length} countries` : ""}.
            </DialogDescription>
          </DialogHeader>
          <div className="flex min-h-0 min-w-0 flex-1 flex-col space-y-3 overflow-hidden">
            <div className="grid shrink-0 grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 rounded-xl border border-border/70 bg-card/60 p-3 text-xs">
              <span className="text-muted-foreground">Canister</span>
              <span className="min-w-0 truncate font-mono text-foreground select-all">{BLOB_STORE_CANISTER_ID}</span>
              {subnetId ? (
                <>
                  <span className="text-muted-foreground">Subnet</span>
                  <span className="min-w-0 truncate font-mono text-muted-foreground select-all">{subnetId}</span>
                </>
              ) : null}
              <span className="text-muted-foreground">File ID</span>
              <span className="min-w-0 truncate font-mono text-muted-foreground select-all">{file.id}</span>
            </div>

            <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
              {nodesLoading ? (
                <p className="py-6 text-center text-xs text-muted-foreground">Loading subnet nodes…</p>
              ) : subnetNodes.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">Node list unavailable right now.</p>
              ) : (
                subnetNodes.map((node) => (
                  <div
                    key={node.nodeId}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/70 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {node.countryCode ? (
                        <LocaleFlag
                          country={flagCountryCode(node.countryCode)}
                          label={node.countryCode}
                          size="sm"
                          className="shrink-0 rounded-[2px]"
                        />
                      ) : null}
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate">{node.dcName}</p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {node.region} · {node.provider}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-[10.5px] text-muted-foreground">
                        {shortSubnetId(node.nodeId)}
                      </span>
                      <span
                        className={
                          node.status === "UP"
                            ? "size-2 rounded-full bg-success"
                            : "size-2 rounded-full bg-warning"
                        }
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

