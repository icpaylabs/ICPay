"use client"

import { usePathname } from "next/navigation"
import {
  ClaudeIcon,
  GoogleIcon,
  GrokIcon,
  OpenaiIcon,
  PerplexityIcon,
} from "@dev.icons/react"

const AI_PROVIDERS = [
  {
    id: "chatgpt",
    label: "ChatGPT",
    Icon: OpenaiIcon,
    buildUrl: (prompt: string) => `https://chatgpt.com/?q=${prompt}`,
  },
  {
    id: "claude",
    label: "Claude",
    Icon: ClaudeIcon,
    buildUrl: (prompt: string) => `https://claude.ai/new?q=${prompt}`,
  },
  {
    id: "grok",
    label: "Grok",
    Icon: GrokIcon,
    buildUrl: (prompt: string) => `https://grok.com/?q=${prompt}`,
  },
  {
    id: "perplexity",
    label: "Perplexity",
    Icon: PerplexityIcon,
    buildUrl: (prompt: string) => `https://www.perplexity.ai/search?q=${prompt}`,
  },
  {
    id: "google",
    label: "Google AI",
    Icon: GoogleIcon,
    buildUrl: (prompt: string) => `https://www.google.com/search?udm=50&q=${prompt}`,
  },
] as const

export function BlogAskAi({
  title,
  slug,
}: {
  title?: string
  slug?: string
}) {
  const pathname = usePathname()
  const resolvedSlug =
    slug ||
    (pathname?.startsWith("/blog/") && pathname !== "/blog" && pathname !== "/blog/"
      ? pathname.replace(/^\/blog\/?/, "").split("/")[0]
      : "")

  const articleUrl = resolvedSlug
    ? `https://icpay.app/blog/${resolvedSlug}`
    : "https://icpay.app/blog"

  const promptText = title
    ? `Read and summarize "${title}" at ${articleUrl}`
    : `Read and summarize this ICPay article: ${articleUrl}`
  const encodedPrompt = encodeURIComponent(promptText)

  return (
    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/40">
      <span className="text-xs font-medium text-muted-foreground mr-1">Ask AI:</span>
      {AI_PROVIDERS.map(({ id, label, Icon: ProviderIcon, buildUrl }) => (
        <a
          key={id}
          href={buildUrl(encodedPrompt)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/80 px-3 py-1 text-xs font-medium text-foreground shadow-2xs transition-colors hover:border-primary/50 hover:bg-primary/10 hover:text-primary"
        >
          <ProviderIcon className="size-3.5 shrink-0" />
          <span>{label}</span>
        </a>
      ))}
    </div>
  )
}
