import type { ReactNode } from "react"
import Link from "next/link"
import { CodeBlock } from "@/components/ui/code-block"
import { CronDocHubCards } from "@/lib/cron/docs/doc-hub-cards"
import { CronCodeTabs } from "@/lib/cron/docs/code-tabs"
import { cn } from "@/lib/ui/utils"

function extractCode(children: ReactNode): string {
  if (typeof children === "string") return children.trim()
  if (Array.isArray(children)) return children.map(extractCode).join("").trim()
  if (children && typeof children === "object" && "props" in children) {
    const props = children.props as { children?: ReactNode }
    return extractCode(props.children ?? "")
  }
  return ""
}

function extractLanguage(children: ReactNode): string {
  if (children && typeof children === "object" && "props" in children) {
    const props = children.props as { className?: string }
    if (props.className && typeof props.className === "string") {
      const match = props.className.match(/language-([a-zA-Z0-9_-]+)/)
      if (match) return match[1]
    }
  }
  return "bash"
}

function resolveCronHref(href?: string): string {
  if (!href) return "#"
  if (
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("//") ||
    href.startsWith("mailto:") ||
    href.startsWith("#")
  ) {
    return href
  }
  let clean = href.replace(/\.mdx?$/, "")
  clean = clean.replace(/^\.\.\//, "").replace(/^\.\//, "")
  if (!clean.startsWith("/cron/docs") && !clean.startsWith("/")) {
    clean = `/cron/docs/${clean}`
  }
  return clean
}

function MdxPre({ children }: { children?: ReactNode }) {
  const code = extractCode(children)
  if (!code) return <pre>{children}</pre>
  const language = extractLanguage(children)
  return <CodeBlock code={code} language={language} className="my-5" />
}

function MdxTable({ children }: { children?: ReactNode }) {
  return (
    <div className="my-6 overflow-x-auto rounded-xl border border-border/60 bg-card">
      <table className="w-full text-sm">{children}</table>
    </div>
  )
}

function MdxThead({ children }: { children?: ReactNode }) {
  return <thead className="border-b border-border/60 bg-muted/50 text-left font-medium">{children}</thead>
}

function MdxTh({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th className={cn("px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground", className)}>
      {children}
    </th>
  )
}

function MdxTd({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cn("border-b border-border/40 px-4 py-3 text-sm text-foreground", className)}>{children}</td>
}

function MdxBlockquote({ children }: { children?: ReactNode }) {
  return (
    <blockquote className="my-4 rounded-r-lg border-l-2 border-primary/60 bg-primary/5 px-4 py-3 text-sm text-foreground">
      {children}
    </blockquote>
  )
}

function MdxA({ href, children, ...props }: { href?: string; children?: ReactNode; [key: string]: unknown }) {
  const resolved = resolveCronHref(href)
  const isExternal = resolved.startsWith("http://") || resolved.startsWith("https://")
  if (isExternal) {
    return (
      <a
        href={resolved}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-primary underline underline-offset-4 hover:opacity-80"
        {...props}
      >
        {children}
      </a>
    )
  }
  return (
    <Link href={resolved} className="font-medium text-primary underline underline-offset-4 hover:opacity-80" {...props}>
      {children}
    </Link>
  )
}

export const cronMdxComponents = {
  DocHubCards: CronDocHubCards,
  CronDocHubCards,
  CodeTabs: CronCodeTabs,
  CronCodeTabs,
  h1: () => null,
  h2: ({ children, id }: { children?: ReactNode; id?: string }) => (
    <h2
      id={id}
      className="group mt-10 mb-4 flex scroll-mt-20 items-center justify-between border-b border-border/40 pb-2 text-xl font-semibold tracking-tight text-foreground md:text-2xl"
    >
      <span>{children}</span>
      {id && (
        <a
          href={`#${id}`}
          aria-label={`Link to ${children}`}
          className="ml-2 text-sm font-normal text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100"
        >
          #
        </a>
      )}
    </h2>
  ),
  h3: ({ children, id }: { children?: ReactNode; id?: string }) => (
    <h3
      id={id}
      className="group mt-6 mb-2 flex scroll-mt-20 items-center justify-between text-base font-semibold tracking-tight text-foreground md:text-lg"
    >
      <span>{children}</span>
      {id && (
        <a
          href={`#${id}`}
          aria-label={`Link to ${children}`}
          className="ml-2 text-xs font-normal text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100"
        >
          #
        </a>
      )}
    </h3>
  ),
  h4: ({ children, id }: { children?: ReactNode; id?: string }) => (
    <h4 id={id} className="mt-5 mb-2 scroll-mt-20 text-sm font-semibold text-foreground">
      {children}
    </h4>
  ),
  p: ({ children }: { children?: ReactNode }) => (
    <p className="my-4 text-sm leading-relaxed text-muted-foreground md:text-base">{children}</p>
  ),
  ul: ({ children }: { children?: ReactNode }) => (
    <ul className="my-4 list-disc space-y-2 pl-6 text-sm text-muted-foreground md:text-base">{children}</ul>
  ),
  ol: ({ children }: { children?: ReactNode }) => (
    <ol className="my-4 list-decimal space-y-2 pl-6 text-sm text-muted-foreground md:text-base">{children}</ol>
  ),
  li: ({ children }: { children?: ReactNode }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }: { children?: ReactNode }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  code: ({ children }: { children?: ReactNode }) => (
    <code className="rounded-md border border-border/50 bg-muted/60 px-1.5 py-0.5 font-mono text-[0.875em] text-foreground">
      {children}
    </code>
  ),
  hr: () => <hr className="my-8 border-border/50" />,
  pre: MdxPre,
  table: MdxTable,
  thead: MdxThead,
  th: MdxTh,
  td: MdxTd,
  blockquote: MdxBlockquote,
  a: MdxA,
}
