import type { NextConfig } from "next"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { PHASE_PRODUCTION_BUILD } from "next/constants"

const frontendRoot = path.dirname(fileURLToPath(import.meta.url))

// Keyed on the build phase rather than NODE_ENV: both `next build` and
// `next start` run with NODE_ENV=production, and `next start` refuses to run
// against an "export" config. `next dev` is excluded for a second reason -- it
// treats generateStaticParams as the exhaustive param list for a dynamic route
// and 500s on anything else, which would break /icpverse/<name> locally.
// Static export is for the on-chain asset canister only (ICP_STATIC_EXPORT=1 in
// build-frontend.sh). Vercel keeps a normal Next build so /api/cloud can proxy
// cloud.icpay.app → *.raw.icp0.io/cloud/* with the correct upstream Host.
const staticExport = process.env.ICP_STATIC_EXPORT === "1"

const nextConfig = (phase: string): NextConfig => {
  const isStatic = staticExport && phase === PHASE_PRODUCTION_BUILD
  return {
    turbopack: {
      root: frontendRoot,
    },
    devIndicators: false,
    output: isStatic ? "export" : undefined,
    images: { unoptimized: true },
    experimental: {
      optimizePackageImports: [
        "@thesvg/ui-react",
        "@dev.icons/react",
        "motion",
        "recharts",
        "@icp-sdk/core",
        "zod",
      ],
    },
    ...(isStatic
      ? {}
      : {
          async rewrites() {
            return [
              {
                source: "/bucket/docs.md",
                destination: "/api/bucket/docs-raw",
              },
              {
                source: "/bucket/docs/:path*.md",
                destination: "/api/bucket/docs-raw/:path*",
              },
              {
                source: "/channels/join/:id",
                destination: "/channels/join?id=:id",
              },
              {
                source: "/channels/:id/:messageId(\\d+)",
                destination: "/channels?id=:id&messageId=:messageId",
              },
              {
                source: "/channels/:id((?!new$|join$).*)",
                destination: "/channels?id=:id",
              },
            ]
          },
        }),
  }
}

export default nextConfig


