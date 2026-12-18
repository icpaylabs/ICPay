"use client"

import Link from "next/link"
import { Icon } from "@/components/ui/icon"
import { DatabaseGlassIcon, FolderGlassIcon, ShieldGlassIcon, UserGlassIcon } from "@thesvg/ui-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { DottedBackground } from "@/components/ui/background/dotted"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  blogPostPath,
  type BlogPost,
} from "@/services/blog/blog"

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function BlogSidebar({
  suggestions,
  categoriesWithCounts,
}: {
  suggestions: BlogPost[]
  categoriesWithCounts: { category: string; count: number }[]
}) {
  return (
    <div className="space-y-5 p-4 sm:p-5">
      <Card className="relative overflow-hidden border-border/60 bg-card shadow-none">
        <DottedBackground density="fine" fade="top" className="opacity-45" />
        <CardContent className="relative z-10 space-y-4 p-5">
          <div className="space-y-1.5">
            <h3 className="text-base font-semibold tracking-tight text-foreground">
              Get started with ICPay
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Send &amp; receive ICP with your unique username. Passkey biometric login via Internet
              Identity, zero seed phrases, and real on-chain custody.
            </p>
          </div>

          <ul className="space-y-2 text-xs text-muted-foreground">
            <li className="flex items-center gap-2">
              <Icon icon={UserGlassIcon} className="size-3.5 shrink-0 text-primary" />
              <span>Instant @username sends</span>
            </li>
            <li className="flex items-center gap-2">
              <Icon icon={ShieldGlassIcon} className="size-3.5 shrink-0 text-primary" />
              <span>Zero seed phrases required</span>
            </li>
            <li className="flex items-center gap-2">
              <Icon icon={DatabaseGlassIcon} className="size-3.5 shrink-0 text-primary" />
              <span>ICRC-1 &amp; canister management</span>
            </li>
          </ul>

          <div className="space-y-2 pt-1">
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href="/login" />}
              className="w-full font-medium"
            >
              Get started
            </Button>
            <div className="text-center">
              <Link
                href="/about"
                className="text-[11px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
              >
                Learn how ICPay works →
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator className="bg-border/60" />

      {/* Suggested / Related Articles */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
            Suggested Reading
          </h4>
          <Link
            href="/blog"
            className="text-xs text-primary underline-offset-2 hover:underline"
          >
            All posts
          </Link>
        </div>

        {/* Scrollable list of suggestions */}
        <ScrollArea className="max-h-[300px] w-full pr-2.5">
          <div className="space-y-2.5">
            {suggestions.map((post) => (
              <Link
                key={post.slug}
                href={blogPostPath(post.slug)}
                className="group block rounded-xl border border-border/40 bg-card/60 p-3 transition-colors hover:border-border hover:bg-card hover:shadow-xs"
              >
                {post.category && (
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                    {post.category}
                  </span>
                )}
                <h5 className="line-clamp-2 text-xs font-semibold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
                  {post.title}
                </h5>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {formatDate(post.publishedAt)} · {post.readingMinutes} min read
                </p>
              </Link>
            ))}
          </div>
        </ScrollArea>
      </div>

      <Separator className="bg-border/60" />

      {/* Topics & Categories */}
      <div className="space-y-3">
        <div className="flex items-center gap-1.5">
          <Icon icon={FolderGlassIcon} className="size-3.5 text-muted-foreground" />
          <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
            Explore Topics
          </h4>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categoriesWithCounts.map(({ category, count }) => (
            <Link
              key={category}
              href="/blog"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-muted/40 px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
            >
              <span>{category}</span>
              <span className="rounded-full bg-border/50 px-1.5 py-0.2 text-[9px] text-foreground/70">
                {count}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
