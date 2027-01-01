"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import {
  blogCategories,
  blogPostPath,
  filterBlogPostsByCategory,
  type BlogPost,
} from "@/services/blog/blog"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

const POSTS_PER_PAGE = 9

function getPageNumbers(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const pages: Array<number | "ellipsis"> = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) pages.push("ellipsis")
  for (let i = start; i <= end; i++) pages.push(i)
  if (end < total - 1) pages.push("ellipsis")
  pages.push(total)

  return pages
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function CategoryBadge({ category }: { category: string }) {
  return (
    <span className="inline-flex w-fit rounded-full border border-border/70 bg-transparent px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
      {category}
    </span>
  )
}

function BlogFeaturedCard({ post }: { post: BlogPost }) {
  return (
    <Link
      href={blogPostPath(post.slug)}
      prefetch={false}
      className="group block rounded-2xl border border-border/60 bg-card p-6 transition-colors hover:border-border hover:bg-card/80 md:p-8"
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          {post.category && <CategoryBadge category={post.category} />}
          <span className="text-xs text-muted-foreground">
            {formatDate(post.publishedAt)} · {post.readingMinutes} min read
          </span>
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary md:text-3xl">
          {post.title}
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
          {post.description}
        </p>
      </div>
    </Link>
  )
}

function BlogGridCard({ post }: { post: BlogPost }) {
  return (
    <Link
      href={blogPostPath(post.slug)}
      prefetch={false}
      className="group flex h-full flex-col rounded-2xl border border-border/60 bg-card p-5 transition-colors hover:border-border hover:bg-card/80"
    >
      <div className="flex flex-1 flex-col gap-2.5">
        {post.category && <CategoryBadge category={post.category} />}
        <h3 className="line-clamp-2 text-base font-semibold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
          {post.title}
        </h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {post.description}
        </p>
        <p className="mt-auto pt-2 text-xs text-muted-foreground">
          {formatDate(post.publishedAt)} · {post.readingMinutes} min read
        </p>
      </div>
    </Link>
  )
}

export function BlogIndex({ posts }: { posts: BlogPost[] }) {
  const categories = useMemo(() => ["all", ...blogCategories()], [])
  const [activeCategory, setActiveCategory] = useState("all")
  const [page, setPage] = useState(1)

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>()
    counts.set("all", posts.length)
    for (const post of posts) {
      if (post.category) {
        counts.set(post.category, (counts.get(post.category) ?? 0) + 1)
      }
    }
    return counts
  }, [posts])

  const filteredPosts = useMemo(
    () => filterBlogPostsByCategory(posts, activeCategory),
    [posts, activeCategory]
  )

  const remainingPosts = useMemo(() => filteredPosts.slice(1), [filteredPosts])
  const totalPages = Math.max(1, Math.ceil(remainingPosts.length / POSTS_PER_PAGE))
  const currentPage = Math.min(page, totalPages)
  const featured = currentPage === 1 ? filteredPosts[0] : undefined
  const gridPosts = useMemo(
    () => remainingPosts.slice((currentPage - 1) * POSTS_PER_PAGE, currentPage * POSTS_PER_PAGE),
    [remainingPosts, currentPage]
  )
  const pageNumbers = useMemo(
    () => getPageNumbers(currentPage, totalPages),
    [currentPage, totalPages]
  )

  const handleCategoryChange = (value: string) => {
    setActiveCategory(value)
    setPage(1)
  }

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <div className="space-y-8">
      <header className="space-y-3 border-b border-border/50 pb-6">
        <Breadcrumb>
          <BreadcrumbList className="text-xs">
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Blog</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          ICPay Blog
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
          Engineering notes, security breakdowns, and guides for ICP, icBucket, and icCron.
        </p>
      </header>

      <Tabs value={activeCategory} onValueChange={handleCategoryChange} className="gap-6">
        <div className="-mx-4 overflow-x-auto px-4 no-scrollbar md:mx-0 md:px-0">
          <TabsList
            variant="line"
            className="inline-flex h-auto w-max min-w-full flex-nowrap justify-start gap-2 rounded-none bg-transparent p-0 md:flex-wrap md:gap-2"
          >
            {categories.map((category) => (
              <TabsTrigger
                key={category}
                value={category}
                className="inline-flex h-9 shrink-0 flex-none items-center gap-2 rounded-full border border-border/60 bg-transparent px-3.5 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:border-border hover:text-foreground data-active:border-primary data-active:bg-transparent data-active:text-primary"
              >
                <span>{category === "all" ? "All" : category}</span>
                <span className="rounded-full border border-border/70 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-muted-foreground">
                  {categoryCounts.get(category) ?? 0}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </Tabs>

      {featured && <BlogFeaturedCard post={featured} />}

      {gridPosts.length > 0 ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {gridPosts.map((post) => (
              <BlogGridCard key={post.slug} post={post} />
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination className="pt-4">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                  />
                </PaginationItem>

                {pageNumbers.map((item, idx) =>
                  item === "ellipsis" ? (
                    <PaginationItem key={`ellipsis-${idx}`}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  ) : (
                    <PaginationItem key={item}>
                      <PaginationLink
                        isActive={item === currentPage}
                        onClick={() => handlePageChange(item)}
                      >
                        {item}
                      </PaginationLink>
                    </PaginationItem>
                  )
                )}

                <PaginationItem>
                  <PaginationNext
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      ) : filteredPosts.length === 0 ? (
        <p className="text-sm text-muted-foreground">No posts in this category yet.</p>
      ) : null}
    </div>
  )
}
