import Image from "next/image"
import { Icon } from "@/components/ui/icon"
import { ClockGlassIcon } from "@thesvg/ui-react"
import { BlogSocialShare } from "@/components/blog/blog-social-share"
import { BlogAskAi } from "@/components/blog/blog-ask-ai"

export function BlogAuthorMeta({
  publishedAt,
  readingMinutes,
  authorName = "ICPay",
  title,
  slug,
}: {
  publishedAt?: string
  readingMinutes?: number
  authorName?: string
  title?: string
  slug?: string
}) {
  const formattedDate = publishedAt
    ? new Date(publishedAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "September 10, 2026"

  return (
    <div className="border-y border-border/50 py-3.5 my-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative size-10 shrink-0 overflow-hidden rounded-full border border-border/70 bg-background/80 shadow-xs">
            <Image
              src="/images/logo/logo-256.webp"
              alt="ICPay"
              width={40}
              height={40}
              className="size-full object-contain p-1"
              priority
            />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-foreground tracking-tight">{authorName}</span>
              <span className="rounded-full border border-border/70 bg-transparent px-1.5 py-0.5 text-[9px] font-medium text-primary">
                Official
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">{formattedDate}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-full border border-border/50 bg-muted/30 px-3 py-1 text-xs text-muted-foreground">
            <Icon icon={ClockGlassIcon} className="size-3.5 text-primary" />
            <span>{readingMinutes ?? 7} min read</span>
          </div>

          <BlogSocialShare title={title} slug={slug} />
        </div>
      </div>

      <BlogAskAi title={title} slug={slug} />
    </div>
  )
}
