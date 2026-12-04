import type { Metadata } from "next"
import dynamic from "next/dynamic"
import {
  LandingAuthRedirect,
  LandingFeatures,
  LandingHero,
} from "@/components/public/landing"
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
const LandingCta = dynamic(() =>
  import("@/components/public/landing/landing-cta").then((m) => m.LandingCta)
)

export const metadata: Metadata = {
  title: "ICPay — Send ICP by Username",
  description:
    "ICPay is an ICP wallet that lets you send and receive Internet Computer tokens using a username. Sign in with Internet Identity, explore channels, and build with ICBucket and ICFalcon.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "ICPay — Send ICP by Username",
    description:
      "Internet Computer wallet, channels, on-chain storage, and developer tooling in one ecosystem.",
    type: "website",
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
      <LandingFeatures />
      <LandingProducts />
      <LandingHowItWorks />
      <LandingTrust />
      <LandingTransparency />
      <LandingDownloads />
      <LandingFaq />
      <LandingCta />
    </>
  )
}
