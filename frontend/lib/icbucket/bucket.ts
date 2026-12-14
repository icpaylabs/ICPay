import { getBucketCdnBase } from "@/lib/bucket/cdn"

export const ICBUCKET_ID =
  process.env.NEXT_PUBLIC_ICBUCKET_ID?.trim() || "aimes"

export function icbucketUrl(path: string): string {
  const cleanPath = path.replace(/^\/+/, "")
  return `${getBucketCdnBase()}/cloud/${ICBUCKET_ID}/${cleanPath}`
}
