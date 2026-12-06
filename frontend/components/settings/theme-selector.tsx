"use client"

import { useSyncExternalStore } from "react"
import { useTheme } from "next-themes"
import { useTranslations } from "next-intl"
import { Icon } from "@/components/ui/icon"
import { SunGlassIcon, MoonGlassIcon } from "@thesvg/ui-react"
import { Switch } from "@/components/ui/switch"

const emptySubscribe = () => () => {}

export function ThemeSelector() {
  const { resolvedTheme, setTheme } = useTheme()
  const t = useTranslations("theme")
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false)
  const dark = mounted ? resolvedTheme !== "light" : true

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card/60 px-4 py-3.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
        <Icon icon={dark ? MoonGlassIcon : SunGlassIcon} className="size-4.5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">{t("label")}</p>
        <p className="truncate text-xs text-muted-foreground">{t("description")}</p>
      </div>
      <Switch
        checked={dark}
        onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
        aria-label={t("dark")}
        className="shrink-0"
      />
    </div>
  )
}
