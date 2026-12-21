import type { MetadataRoute } from "next"
import { BLOG_POSTS } from "@/services/blog/blog"
import { CHARITY_CAMPAIGNS } from "@/lib/public/charity/campaigns"

export const dynamic = "force-static"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://icpay.app"

// Signed-in wallet routes. They render nothing for an anonymous crawler, so
// indexing them would publish a set of empty pages. /u is the export shell
// behind public payment links: it carries no handle of its own.
const PRIVATE = [
  "/wallet",
  "/bucket",
  "/cron",
  "/deposit",
  "/withdraw",
  "/transfer",
  "/transactions",
  "/profile",
  "/menu",
  "/username",
  "/icpverse",
  "/u",
  "/channels/new",
  "/home",
  "/trade",
  "/swap",
  "/governance",
  "/analytics",
  "/launch",
  "/icpay",
  "/yourname",
  "/hello.txt",
  "/1",
]

const BLOG_PUBLIC = BLOG_POSTS.map((post) => `/blog/${post.slug}`)
const CHARITY_PUBLIC = ["/charity", ...CHARITY_CAMPAIGNS.map((campaign) => campaign.href)]

// Public and crawlable. Listed explicitly rather than relying on Allow: / so
// that a new private route added above cannot silently shadow one of them.
const PUBLIC = [
  "/",
  "/about",
  "/faq",
  "/roadmap",
  "/brand-protection",
  "/terms",
  "/privacy",
  "/transparency",
  "/login",
  "/llms.txt",
  "/llms-full.txt",
  "/icbucket",
  "/icbucket/pricing",
  "/icbucket/workflow",
  "/bucket/docs",
  "/bucket/docs/",
  "/iccron",
  "/iccron/pricing",
  "/iccron/security",
  "/iccron/llm.txt",
  "/cron/docs",
  "/cron/docs/",
  "/icfalcon",
  "/canister/tools",
  "/canister/manage",
  "/canister/create",
  "/canister/cycles",
  "/canister/snapshots",
  "/token/create",
  "/topup",
  "/blog",
  "/channels",
  "/ecosystem",
  "/ecosystem/submit",
  ...CHARITY_PUBLIC,
  ...BLOG_PUBLIC,
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: PUBLIC, disallow: PRIVATE },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "Claude-User",
          "Claude-SearchBot",
          "anthropic-ai",
          "PerplexityBot",
          "Perplexity-User",
          "Google-Extended",
          "Applebot",
          "Applebot-Extended",
          "GrokBot",
          "Bytespider",
          "CCBot",
          "meta-externalagent",
          "cohere-ai",
          "Amazonbot",
          "DuckAssistBot",
          "YandexAdditional",
          "Bravebot",
          "Baiduspider",
          "Yeti",
          "SeznamBot",
          "Qwantify",
          "FacebookBot",
        ],
        allow: PUBLIC,
        disallow: PRIVATE,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  }
}
