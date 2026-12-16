"use client"

import { useMemo } from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { useTheme } from "next-themes"
import type { COBEOptions } from "cobe"
import { Icon } from "@/components/ui/icon"
import { ArrowRightGlassIcon } from "@thesvg/ui-react"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { HeroSignOptions } from "@/components/public/hero-sign-options"
import { AnimatedShinyText } from "@/components/ui/animated-shiny-text"
import {
  DARK_GLOBE_CONFIG,
  Globe,
  LIGHT_GLOBE_CONFIG,
  type GlobeCountryNode,
  type GlobePaymentRoute,
} from "@/components/ui/globe"
import { TextureOverlay } from "@/components/ui/texture-overlay"

const HERO_GLOBE_NODES: GlobeCountryNode[] = [
  {
    id: "ch",
    country: "ch",
    name: "Switzerland",
    region: "Europe (CH-Zurich)",
    location: [47.3769, 8.5417],
    size: 0.08,
  },
  {
    id: "in",
    country: "in",
    name: "India",
    region: "South Asia (IN-Central)",
    location: [20.5937, 78.9629],
    size: 0.08,
  },
  {
    id: "us",
    country: "us",
    name: "United States",
    region: "North America (US-East)",
    location: [40.7128, -74.006],
    size: 0.08,
  },
  {
    id: "br",
    country: "br",
    name: "Brazil",
    region: "South America (SA-East)",
    location: [-23.5505, -46.6333],
    size: 0.08,
  },
  {
    id: "jp",
    country: "jp",
    name: "Japan",
    region: "Asia Pacific (AP-Northeast)",
    location: [35.6762, 139.6503],
    size: 0.08,
  },
  {
    id: "au",
    country: "au",
    name: "Australia",
    region: "Oceania (OC-East)",
    location: [-33.8688, 151.2093],
    size: 0.08,
  },
  {
    id: "za",
    country: "za",
    name: "South Africa",
    region: "Africa (AF-South)",
    location: [-26.2041, 28.0473],
    size: 0.08,
  },
]

const HERO_PAYMENT_ROUTES: GlobePaymentRoute[] = [
  { id: "ch-in", from: "ch", to: "in" },
  { id: "us-ch", from: "us", to: "ch" },
  { id: "in-jp", from: "in", to: "jp" },
  { id: "jp-au", from: "jp", to: "au" },
  { id: "br-us", from: "br", to: "us" },
  { id: "ch-za", from: "ch", to: "za" },
]

const EMPTY_COBE_MARKERS: COBEOptions["markers"] = []

export function LandingHero() {
  const t = useTranslations("publicSite.landing.hero")
  const { resolvedTheme } = useTheme()
  const { isAuthenticated, isLoading } = useAuth()

  const globeConfig = useMemo<COBEOptions>(() => {
    const base = resolvedTheme === "light" ? LIGHT_GLOBE_CONFIG : DARK_GLOBE_CONFIG
    return {
      ...base,
      markers: EMPTY_COBE_MARKERS,
    }
  }, [resolvedTheme])

  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-background">
      <TextureOverlay
        texture="dots"
        opacity={0.6}
        className="[mask-image:radial-gradient(ellipse_80%_70%_at_50%_40%,black_30%,transparent_100%)]"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-12 pb-16 md:px-6 md:pt-14 md:pb-20">
        <div className="mb-8 flex justify-center sm:mb-10">
          <Link
            href="/iccron"
            className="group inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 py-1 pl-1.5 pr-2 text-xs font-medium text-foreground shadow-xs backdrop-blur-xs transition-all duration-200 hover:border-border hover:bg-card hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary dark:bg-primary/20">
              {t("offerBadge")}
            </span>
            <AnimatedShinyText className="inline-flex items-center gap-1.5 text-xs">
              <span className="font-medium text-foreground">
                {t("offerTitle")}
              </span>
              <span className="hidden text-muted-foreground sm:inline">
                · {t("offerSubtitle")}
              </span>
            </AnimatedShinyText>
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-foreground transition-transform duration-200 group-hover:translate-x-0.5">
              <Icon icon={ArrowRightGlassIcon} className="size-3" />
            </span>
          </Link>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-7 lg:col-span-7">
            <h1 className="max-w-xl text-3xl leading-[1.12] tracking-tight bg-linear-to-b from-foreground via-foreground/90 to-foreground/45 bg-clip-text text-transparent sm:text-4xl md:text-5xl lg:text-[3.35rem] lg:leading-[1.06]">
              {t("title")}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground md:text-[17px]">
              {t("tagline")}
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              {!isLoading && isAuthenticated ? (
                <Button
                  size="lg"
                  nativeButton={false}
                  render={<Link href="/home" />}
                  className="h-12 gap-3 rounded-full pl-6 pr-2 text-sm font-medium"
                >
                  <span>{t("openWallet")}</span>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background text-primary transition-transform duration-200 group-hover/button:translate-x-0.5">
                    <Icon icon={ArrowRightGlassIcon} className="size-4" />
                  </span>
                </Button>
              ) : (
                <Button
                  size="lg"
                  nativeButton={false}
                  render={<Link href="/login" />}
                  className="h-12 gap-3 rounded-full pl-6 pr-2 text-sm font-medium"
                >
                  <span>{t("signIn")}</span>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background text-primary transition-transform duration-200 group-hover/button:translate-x-0.5">
                    <Icon icon={ArrowRightGlassIcon} className="size-4" />
                  </span>
                </Button>
              )}
            </div>
            <HeroSignOptions />
          </div>

          <div className="flex w-full items-center justify-center lg:col-span-5">
            <Globe
              countryNodes={HERO_GLOBE_NODES}
              paymentRoutes={HERO_PAYMENT_ROUTES}
              config={globeConfig}
              className="max-w-[460px]"
            />
          </div>
        </div>
    </div>
  </section>
  )
}
