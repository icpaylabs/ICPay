"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useMemo } from "react"
import { ArrowLeftGlassIcon } from "@thesvg/ui-react"
import { BlogSidebar } from "@/components/blog/blog-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Icon } from "@/components/ui/icon"
import { BLOG_POSTS } from "@/services/blog/blog"

export function BlogLayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isArticle = pathname.startsWith("/blog/") && pathname !== "/blog" && pathname !== "/blog/"
  const slug = isArticle ? pathname.replace(/^\/blog\/?/, "").split("/")[0] : ""

  const currentPost = useMemo(() => {
    if (!slug) return null
    return BLOG_POSTS.find((p) => p.slug === slug) ?? null
  }, [slug])

  const suggestions = useMemo(() => {
    if (!slug) return []
    const others = BLOG_POSTS.filter((p) => p.slug !== slug)
    if (currentPost?.category) {
      const sameCategory = others.filter((p) => p.category === currentPost.category)
      const otherCategory = others.filter((p) => p.category !== currentPost.category)
      return [...sameCategory, ...otherCategory].slice(0, 8)
    }
    return others.slice(0, 8)
  }, [slug, currentPost])

  const categoriesWithCounts = useMemo(() => {
    const map = new Map<string, number>()
    for (const post of BLOG_POSTS) {
      if (post.category) {
        map.set(post.category, (map.get(post.category) ?? 0) + 1)
      }
    }
    return Array.from(map.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
  }, [])

  if (!isArticle) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6 md:py-12">
        {children}
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 md:py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-4">
        <Breadcrumb>
          <BreadcrumbList className="text-xs">
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/blog">Blog</BreadcrumbLink>
            </BreadcrumbItem>
            {currentPost?.category && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <span className="font-medium text-primary">{currentPost.category}</span>
                </BreadcrumbItem>
              </>
            )}
            {currentPost?.title && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="max-w-48 truncate sm:max-w-xs md:max-w-md">
                    {currentPost.title}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>

        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <Icon icon={ArrowLeftGlassIcon} className="size-3.5" />
          <span>All articles</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <main className="min-w-0 lg:col-span-8">
          <div className="rounded-2xl border border-border/60 bg-card/40 p-6 shadow-xs backdrop-blur-xs sm:p-8 md:p-10">
            <div className="mx-auto max-w-3xl">{children}</div>
          </div>
        </main>

        <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-4">
          <div className="rounded-2xl border border-border/60 bg-card/40 shadow-xs backdrop-blur-xs">
            <BlogSidebar
              suggestions={suggestions}
              categoriesWithCounts={categoriesWithCounts}
            />
          </div>
        </aside>
      </div>
    </div>
  )
}
