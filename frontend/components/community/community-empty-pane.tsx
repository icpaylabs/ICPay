"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { CommunityIcon } from "@/components/community/community-icon"
import { Button } from "@/components/ui/button"

export function CommunityEmptyPane() {
  const t = useTranslations("community")

  return (
    <div className="flex h-full flex-col items-center justify-center bg-muted/10 px-6 text-center">
      <div className="flex max-w-sm flex-col items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <CommunityIcon name="community" size={22} />
        </div>
        <div className="space-y-1">
          <p className="text-base font-semibold tracking-tight text-foreground">
            {t("selectTitle")}
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">{t("selectHint")}</p>
        </div>
        <Button size="sm" className="mt-1 rounded-xl" nativeButton={false} render={<Link href="/channels/new" />}>
          {t("newChannel")}
        </Button>
      </div>
    </div>
  )
}
