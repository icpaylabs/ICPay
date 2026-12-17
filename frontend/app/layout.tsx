import { Geist_Mono } from "next/font/google"
import type { Metadata, Viewport } from "next"
import { VercelAnalytics } from "@/components/analytics/vercel-analytics"
import "./globals.css"
import { ThemeProvider, ThemeColorScript } from "@/components/theme-provider"
import { MotionProvider } from "@/components/motion-provider"
import { AuthProvider } from "@/components/auth/auth-provider"
import { SwrProvider } from "@/components/swr-provider"
import { LocaleProvider } from "@/components/i18n/locale-provider"
import { AutoLocale } from "@/components/i18n/auto-locale"
import { FiatProvider } from "@/components/fiat/fiat-provider"
import { BalanceVisibilityProvider } from "@/components/wallet/balance-visibility-provider"
import { cn } from "@/lib/ui/utils"
import { SiteAnalytics } from "@/components/analytics/site-analytics"
import { DeferredShellExtras } from "@/components/layout/deferred-shell-extras"
import { SITE_VERIFICATION } from "@/lib/public/site-verification"

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  preload: false,
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://icpay.app"
const title = "ICPay — Send ICP by Username"
const description =
  "Send and receive ICP tokens by username with Internet Identity—no seed phrase required. Explore channels, on-chain storage, and developer tools."

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s — ICPay" },
  description,
  applicationName: "ICPay",
  keywords: [
    "ICP wallet",
    "send ICP by username",
    "Internet Computer wallet",
    "ICP transfer",
    "Internet Identity wallet",
    "ICRC-1 wallet",
    "crypto wallet no seed phrase",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "ICPay",
    title,
    description,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "ICPay — send ICP by username" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
    "max-video-preview": -1,
    "max-image-preview": "large",
    "max-snippet": -1,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180" }],
  },
  verification: {
    google: SITE_VERIFICATION.google,
    yandex: SITE_VERIFICATION.yandex,
    other: {
      ...(SITE_VERIFICATION.bing ? { "msvalidate.01": SITE_VERIFICATION.bing } : {}),
      ...(SITE_VERIFICATION.baidu ? { "baidu-site-verification": SITE_VERIFICATION.baidu } : {}),
    },
  },
}

export const viewport: Viewport = {
  // No themeColor here on purpose. React hoists metadata tags and owns them, so
  // a runtime edit gets reverted, and a prefers-color-scheme tag would keep
  // matching the OS instead of the class toggle the app actually uses.
  // themeColorScript + ThemeColorSync own the single tag instead.
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "ICPay",
      url: siteUrl,
      logo: `${siteUrl}/icon.png`,
      sameAs: [
        "https://x.com/IcpayOfficial",
        "https://github.com/icpaylabs/ICPay",
        "https://www.linkedin.com/company/icpayofficial",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "ICPay",
      url: siteUrl,
      publisher: { "@id": `${siteUrl}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${siteUrl}/blog?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "WebApplication",
      name: "ICPay",
      url: siteUrl,
      description,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: [
        "Send ICP by username",
        "Receive ICP to a personal deposit address",
        "Internet Identity sign-in without a seed phrase",
        "Transaction history with on-chain block links",
        "On-chain cloud storage with ICBucket",
      ],
      sameAs: [
        "https://x.com/IcpayOfficial",
        "https://github.com/icpaylabs/ICPay",
        "https://www.linkedin.com/company/icpayofficial",
      ],
    },
  ],
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans")}
    >
      <head>
        <link rel="preconnect" href="https://icp0.io" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://icp0.io" />
        <link rel="preconnect" href="https://ic0.app" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://ic0.app" />
        <link rel="preconnect" href="https://cdn.icpay.cloud" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://cdn.icpay.cloud" />
        <ThemeColorScript />
        {/* Auto-recover once if a stale browser cache requests a removed chunk after deploy. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var k="icpay_chunk_reload";function recover(){try{var prev=Number(sessionStorage.getItem(k)||"0");if(Date.now()-prev<30000)return;sessionStorage.setItem(k,String(Date.now()));}catch(e){}location.reload();}window.addEventListener("error",function(e){var t=e&&e.target;if(t&&t.tagName==="SCRIPT"&&t.src&&t.src.indexOf("/_next/static/")!==-1)recover();},true);window.addEventListener("unhandledrejection",function(e){var r=e&&e.reason;var msg=r&&r.message?String(r.message):"";if((r&&r.name==="ChunkLoadError")||msg.indexOf("Loading chunk")!==-1||msg.indexOf("dynamically imported module")!==-1)recover();});})();`,
          }}
        />
        {/* IC asset canister only — skip on Vercel so login LCP is not blocked. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var h=location.hostname;if(h.indexOf(".icp0.io")===-1&&h.indexOf(".ic0.app")===-1&&h!=="icpay.cloud"&&h!=="www.icpay.cloud")return;document.write('<script src="/onchain-shell.js"><\\/script>');})();`,
          }}
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider>
          <LocaleProvider>
            <AutoLocale />
            <FiatProvider>
              <BalanceVisibilityProvider>
                <SwrProvider>
                  <MotionProvider>
                    <AuthProvider>
                      {children}
                      <DeferredShellExtras />
                    </AuthProvider>
                  </MotionProvider>
                </SwrProvider>
              </BalanceVisibilityProvider>
            </FiatProvider>
          </LocaleProvider>
        </ThemeProvider>
        <SiteAnalytics />
        <VercelAnalytics />
      </body>
    </html>
  )
}
