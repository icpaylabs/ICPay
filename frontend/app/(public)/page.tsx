import type { Metadata } from "next"
import dynamic from "next/dynamic"
import {
  LandingAuthRedirect,
  LandingCookieConsent,
  LandingFeatures,
  LandingHero,
} from "@/components/public/landing"
import { ScrollFocus } from "@/components/ui/animations"
import { LANDING_MEDIA } from "@/lib/public/landing-media"

const LandingProducts = dynamic(() =>
  import("@/components/public/landing/landing-products").then((m) => m.LandingProducts)
)
const LandingHowItWorks = dynamic(() =>
  import("@/components/public/landing/landing-how-it-works").then((m) => m.LandingHowItWorks)
)
const LandingTrust = dynamic(() =>
  import("@/components/public/landing/landing-trust").then((m) => m.LandingTrust)
)
const LandingTransparency = dynamic(() =>
  import("@/components/public/landing/landing-transparency").then((m) => m.LandingTransparency)
)
const LandingDownloads = dynamic(() =>
  import("@/components/public/landing/landing-downloads").then((m) => m.LandingDownloads)
)
const LandingFaq = dynamic(() =>
  import("@/components/public/landing/landing-faq").then((m) => m.LandingFaq)
)
const LandingStats = dynamic(() =>
  import("@/components/public/landing/landing-stats").then((m) => m.LandingStats)
)

export const metadata: Metadata = {
  title: "ICPay — Send ICP by Username",
  description:
    "Send and receive ICP tokens by username with Internet Identity—no seed phrase required. Explore channels, on-chain storage, and developer tools.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "ICPay — Send ICP by Username",
    description:
      "Internet Computer wallet, channels, on-chain storage, and developer tooling in one ecosystem.",
    type: "website",
    url: "/",
    siteName: "ICPay",
    images: [
      {
        url: LANDING_MEDIA.ogImage,
        width: 1200,
        height: 630,
        alt: "ICPay",
      },
    ],
  },
}

export default function LandingPage() {
  return (
    <>
      <LandingAuthRedirect />
      <LandingHero />
      <ScrollFocus>
        <LandingStats />
      </ScrollFocus>
      <LandingFeatures />
      <ScrollFocus>
        <LandingProducts />
      </ScrollFocus>
      <LandingHowItWorks />
      <ScrollFocus>
        <LandingTrust />
      </ScrollFocus>
      <ScrollFocus>
        <LandingTransparency />
      </ScrollFocus>
      <ScrollFocus>
        <LandingDownloads />
      </ScrollFocus>
      <ScrollFocus>
        <LandingFaq />
      </ScrollFocus>
      <LandingCookieConsent />
    </>
  )
}
