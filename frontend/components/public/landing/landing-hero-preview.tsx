"use client"

import { useState } from "react"
import { icbucketUrl } from "@/lib/icbucket/bucket"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { LANDING_MEDIA } from "@/lib/public/landing-media"
import { cn } from "@/lib/ui/utils"

type PreviewView = "mobile" | "desktop"

const VIEWS: PreviewView[] = ["mobile", "desktop"]

export function LandingHeroPreview() {
  const t = useTranslations("publicSite.landing.hero")
  const [view, setView] = useState<PreviewView>("mobile")
  const isMobile = view === "mobile"

  return (
    <div className="flex w-full flex-col">
      <div
        className={cn(
          "relative mx-auto w-full transition-all duration-300 ease-out",
          isMobile ? "max-w-[280px] sm:max-w-[300px]" : "max-w-full"
        )}
      >
        <div key={view}>
          {isMobile ? (
            <picture>
              <source
                media="(max-width: 639px)"
                srcSet={icbucketUrl("images/pages/landing/hero-mockup-mobile.webp")}
              />
              <img
                src={LANDING_MEDIA.heroMockup}
                alt={t("imageAlt")}
                title={t("imageAlt")}
                width={490}
                height={735}
                fetchPriority="high"
                decoding="async"
                className="w-full rounded-lg"
                style={{ height: "auto" }}
              />
            </picture>
          ) : (
            <Image
              src={LANDING_MEDIA.heroDesktop}
              alt={t("imageAltDesktop")}
              title={t("imageAltDesktop")}
              width={1152}
              height={647}
              priority
              sizes="(max-width: 1024px) 100vw, 600px"
              className="w-full rounded-lg"
              style={{ height: "auto" }}
            />
          )}
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <div
          className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/80 p-1 shadow-xs backdrop-blur-xs"
          role="tablist"
          aria-label={t("previewTabsLabel")}
        >
          {VIEWS.map((id) => {
            const active = view === id
            return (
              <Button
                key={id}
                type="button"
                variant={active ? "default" : "ghost"}
                size="sm"
                role="tab"
                aria-selected={active}
                onClick={() => setView(id)}
                className={cn(
                  "h-8 rounded-full px-4 text-xs font-medium transition-all duration-200 cursor-pointer",
                  active
                    ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:bg-transparent hover:text-foreground"
                )}
              >
                {t(id === "mobile" ? "previewMobile" : "previewDesktop")}
              </Button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

