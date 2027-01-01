"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTranslations } from "next-intl"
import { ArrowRightGlassIcon, XGlassIcon } from "@thesvg/ui-react"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"

export function IccronOfferBanner() {
  const t = useTranslations("publicSite.iccron.offerBanner")
  const pathname = usePathname()
  const [dismissed, setDismissed] = useState(false)

  if (dismissed || !pathname?.startsWith("/iccron")) {
    return null
  }

  return (
    <div className="relative z-50 bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-xs md:px-6">
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center">
          <span className="rounded-full bg-background px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
            {t("badge")}
          </span>
          <span className="font-medium">
            {t("prefix")} <span className="font-mono font-semibold">$0.00025</span>{" "}
            <span className="font-mono line-through opacity-75">$0.0005</span> {t("perRun")}
          </span>
          <Button
            variant="outline"
            size="xs"
            nativeButton={false}
            render={<Link href="/cron" />}
            className="group rounded-full border-primary-foreground/45 bg-transparent px-3 font-semibold text-primary-foreground hover:border-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
          >
            <span>{t("buyNow")}</span>
            <Icon
              icon={ArrowRightGlassIcon}
              className="size-3 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Button>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => setDismissed(true)}
          aria-label={t("dismiss")}
          className="shrink-0 text-primary-foreground/80 hover:bg-primary-foreground/15 hover:text-primary-foreground"
        >
          <Icon icon={XGlassIcon} className="size-3.5" />
        </Button>
      </div>
    </div>
  )
}
