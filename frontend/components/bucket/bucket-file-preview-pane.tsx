"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { Icon } from "@/components/ui/icon"
import { CopyGlassIcon, DeleteGlassIcon, DownloadGlassIcon, ExternalLinkGlassIcon, CheckGlassOutlineIcon } from "@thesvg/ui-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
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
    </div>
  )
}

