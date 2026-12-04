# PageSpeed Insights & SEO Audit Report — `https://icpay.app`

**Date:** 2026-12-04  
**Device:** Desktop (PageSpeed Insights / Lighthouse)  
**Target URL:** `https://icpay.app`

---

## 1. Baseline Scores & Core Web Vitals

| Category / Metric | Baseline | Status |
|---|---|---|
| **Performance** | `82` | Needs Optimization |
| **Accessibility** | `100` | Passing |
| **Best Practices** | `100` | Passing |
| **SEO** | `69` | Blocked (`Disallow: /$`) |
| **Agentic Browsing** | `3/3` | Passing |
| **First Contentful Paint (FCP)** | `0.3 s` | Good |
| **Largest Contentful Paint (LCP)** | `2.6 s` | Needs Improvement |
| **Total Blocking Time (TBT)** | `160 ms` | Moderate |
| **Cumulative Layout Shift (CLS)** | `0` | Good |

---

## 2. Issues Found & Remediation Status

| # | Issue | Impact / Est. Savings | Root Cause | Remediation |
|---|---|---|---|---|
| 1 | **Page is blocked from indexing (`robots.txt:128:0`)** | SEO `69` + missing Google Search snippet & favicon | `"/$"` in `PRIVATE` inside `frontend/app/robots.ts` emitted `Disallow: /$` | **Fixed** (PR #73) — removed `"/$"` from `PRIVATE` |
| 2 | **Mismatched favicon `sizes` metadata** | Google Search favicon discovery | `frontend/app/layout.tsx` declared `sizes: "32x32"` on `192x192` `icon.png` | **Fixed** (PR #73) — updated to `192x192` + `512x512` |
| 3 | **Oversized hero mockup (`hero-mockup.png`)** | `1,407.8 KiB` (`1,385.9 KiB` savings), LCP `2.6 s` | `1024x1536` PNG displayed at `300x450` | **Fixed** — converted to `600x900` `hero-mockup.webp` (`57 KB`) + `fetchPriority="high"` |
| 4 | **Initial LCP `animate-in fade-in` + `fetchpriority=high`** | Delays LCP paint & triggers non-composited animation | `LandingHeroPreview` wrapped LCP `<Image>` in `animate-in fade-in` | **Fixed** — removed initial fade-in wrapper and added `fetchPriority="high"` |
| 5 | **Oversized product card avatars** | `1,235.6 KiB` (`icfalcon.png` 619 KiB, `icbucket.png` 609 KiB, `logo-256.webp` 7.5 KiB) | `2000x2000` PNGs rendered at `28x28` | **Fixed** — generated `64x64` WebP avatars (`1.3–2.1 KB` each) |
| 6 | **Cloudinary `productCard` width** | `10.6 KiB` est. savings | `w_600` transform for `454x256` card | **Fixed** — tightened `CLOUDINARY_TRANSFORMS.productCard` to `w_480` |
| 7 | **Unused JS (`130 KiB`) & 5 long main-thread tasks** | TBT `160 ms`, hydration work | Below-the-fold landing sections (`motion/react`, etc.) bundled eagerly | **Fixed** — dynamic-imported below-the-fold sections in `app/(public)/page.tsx` |
| 8 | **Render-blocking CSS (`47.7 KiB`, `260 ms`)** | CSS critical path | Standard Next.js static export CSS chunks (`globals.css`) | **Accepted** — minimal `47.7 KiB` payload (`0.3 s` FCP) |
| 9 | **Forced reflow (`42 ms`) & Legacy JS (`14 KiB`)** | Minor main-thread work | Third-party / Next.js runtime & browser polyfills | **Tracked** — reduced via below-the-fold lazy loading |
