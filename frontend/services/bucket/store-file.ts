import type { Identity } from "@icp-sdk/core/agent"
import { call, type Outcome } from "@/services/client"
import type { WalletActor } from "@/services/wallet"
import { getStorageActor } from "@/services/bucket/storage-actor"
import { isVideoExtension, pathExtension } from "@/lib/bucket/allowedFiles"
import { guessFileMime } from "@/lib/bucket/bucket"
import { runPool } from "@/lib/bucket/runPool"
import {
  BUCKET_UPLOAD_SINGLE_MAX,
  readFileChunk,
  uploadChunkCount,
  UPLOAD_CHUNK_CONCURRENCY,
} from "@/lib/bucket/uploadChunk"

export type StoreFileOptions = {
  bucketId: string
  path: string
  contentType?: string
  apiKey?: string
  storageCanisterId?: string
  onProgress?: (pct: number) => void
}

async function cancelUpload(actor: WalletActor, uploadId: string) {
  try {
    await actor.cancelUpload(uploadId)
  } catch {}
}

async function sendChunks(
  actor: WalletActor,
  uploadId: string,
  file: File,
  onProgress?: (pct: number) => void
): Promise<Outcome<null>> {
  const total = uploadChunkCount(file.size)
  const indexes = Array.from({ length: total }, (_, i) => i)
  let completed = 0
  let failure: string | null = null

  await runPool(indexes, UPLOAD_CHUNK_CONCURRENCY, async (index) => {
    if (failure) return
    const bytes = await readFileChunk(file, index, total)
    let lastErr: string | null = null
    for (let attempt = 0; attempt < 4; attempt += 1) {
      if (failure) return
      try {
        const res = (await actor.uploadFileChunkIndexed(
          uploadId,
          BigInt(index),
          bytes
        )) as Outcome<bigint>
        if ("err" in res) {
          if (res.err.toLowerCase().includes("duplicate")) {
            lastErr = null
            break
          }
          lastErr = res.err
          break
        }
        lastErr = null
        break
      } catch (e) {
        lastErr = e instanceof Error ? e.message : String(e)
        if (attempt < 3) {
          const delay = Math.min(1000 * Math.pow(2, attempt) + Math.random() * 500, 6000)
          await new Promise((resolve) => setTimeout(resolve, delay))
        }
      }
    }
    if (lastErr) {
      failure = lastErr
      return
    }
    completed += 1
    onProgress?.(5 + Math.round((completed / total) * 85))
  })

  if (failure) {
    await cancelUpload(actor, uploadId)
    return { err: failure }
  }
  return { ok: null }
}

async function uploadSmall(
  actor: WalletActor,
  file: File,
  options: StoreFileOptions,
  contentType: string
): Promise<Outcome<string>> {
  if (file.size > BUCKET_UPLOAD_SINGLE_MAX) {
    return { err: "File too large for single upload — use chunked upload" }
  }
  options.onProgress?.(20)
  const bytes = new Uint8Array(await file.arrayBuffer())
  options.onProgress?.(50)
  const res = (await actor.uploadFile(
    options.bucketId,
    options.path,
    bytes,
    contentType,
    options.apiKey ? [options.apiKey] : []
  )) as Outcome<string>
  options.onProgress?.(100)
  return res
}

export async function storeFile(
  identity: Identity | undefined,
  file: File,
  options: StoreFileOptions
): Promise<Outcome<string>> {
  const contentType = options.contentType ?? guessFileMime(file)
  const pathExt = pathExtension(options.path)
  const fileExt = pathExtension(file.name)
  const lowerMime = contentType.toLowerCase()
  if (
    (pathExt && isVideoExtension(pathExt)) ||
    (fileExt && isVideoExtension(fileExt)) ||
    lowerMime.startsWith("video/") ||
    lowerMime === "audio/wav" ||
    lowerMime === "audio/x-wav"
  ) {
    return { err: "Video and WAV uploads are blocked" }
  }

  if (file.size === 0) {
    return { err: "File is empty — 0-byte uploads are not allowed" }
  }

  return call(identity, "Upload failed", async (actor) => {
    options.onProgress?.(2)

    try {
      const direct = await actor.beginDirectUpload(
        options.bucketId,
        options.path,
        contentType,
        BigInt(file.size),
        options.apiKey ? [options.apiKey] : []
      )
      if ("ok" in direct && direct.ok) {
        const { uploadId, blobStoreId, chunkSize } = direct.ok
        options.onProgress?.(5)
        try {
          const storage = await getStorageActor(blobStoreId, identity)
          const size = Number(chunkSize) || 1_048_576
          const total = Math.max(1, Math.ceil(file.size / size))
          const indexes = Array.from({ length: total }, (_, i) => i)
          let completed = 0
          let failure: string | null = null

          await runPool(indexes, UPLOAD_CHUNK_CONCURRENCY, async (index) => {
            if (failure) return
            const start = index * size
            const end = Math.min(start + size, file.size)
            const bytes = new Uint8Array(await file.slice(start, end).arrayBuffer())
            let lastErr: string | null = null
            for (let attempt = 0; attempt < 4; attempt += 1) {
              if (failure) return
              try {
                const ok = await storage.putChunk(uploadId, BigInt(index), bytes)
                if (ok) {
                  lastErr = null
                  break
                }
                lastErr = "Blob store rejected chunk"
                break
              } catch (e) {
                lastErr = e instanceof Error ? e.message : String(e)
              }
              if (attempt < 3) {
                const delay = Math.min(1000 * Math.pow(2, attempt) + Math.random() * 500, 6000)
                await new Promise((resolve) => setTimeout(resolve, delay))
              }
            }
            if (lastErr) {
              failure = lastErr
              return
            }
            completed += 1
            options.onProgress?.(5 + Math.round((completed / total) * 85))
          })

          if (failure) {
            try {
              await actor.cancelDirectUpload(uploadId)
            } catch {}
            return { err: failure }
          }

          options.onProgress?.(92)
          const done = (await actor.completeDirectUpload(
            uploadId,
            options.apiKey ? [options.apiKey] : []
          )) as Outcome<string>
          if ("err" in done) {
            try {
              await actor.cancelDirectUpload(uploadId)
            } catch {}
            return done
          }
          options.onProgress?.(100)
          return done
        } catch (e) {
          try {
            await actor.cancelDirectUpload(uploadId)
          } catch {}
          throw e
        }
      }
      if (
        !direct.err.includes("only supported for public buckets") &&
        !direct.err.includes("Direct upload unavailable")
      ) {
        return direct
      }
    } catch {
      if (file.size <= BUCKET_UPLOAD_SINGLE_MAX) {
        return uploadSmall(actor, file, options, contentType)
      }
    }

    if (file.size <= BUCKET_UPLOAD_SINGLE_MAX) {
      return uploadSmall(actor, file, options, contentType)
    }

    const begin = (await actor.beginFileUpload(
      options.bucketId,
      options.path,
      contentType,
      BigInt(file.size),
      options.apiKey ? [options.apiKey] : []
    )) as Outcome<string>
    if ("err" in begin) return begin

    options.onProgress?.(5)

    try {
      const chunks = await sendChunks(actor, begin.ok, file, options.onProgress)
      if ("err" in chunks) return chunks

      options.onProgress?.(92)
      const done = (await actor.completeFileUpload(
        begin.ok,
        options.apiKey ? [options.apiKey] : []
      )) as Outcome<string>
      if ("err" in done) {
        await cancelUpload(actor, begin.ok)
        return done
      }
      options.onProgress?.(100)
      return done
    } catch (e) {
      await cancelUpload(actor, begin.ok)
      throw e
    }
  })
}
