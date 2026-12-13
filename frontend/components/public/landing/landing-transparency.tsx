"use client"

import { useState } from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { motion, type Variants } from "motion/react"
import {
  CloudGlassIcon,
  CoinsGlassIcon,
  DatabaseGlassIcon,
  GlobeGlassIcon,
} from "@thesvg/ui-react"
import { Button } from "@/components/ui/button"
import { CopyIconIndicator } from "@/components/ui/copy-button"
import { TextureOverlay } from "@/components/ui/texture-overlay"

const CANISTER_LIST_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.02 },
  },
}

const CANISTER_ITEM_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 340, damping: 28 },
  },
}
import { copyText } from "@/lib/wallet/utils"
import {
  BACKEND_CANISTER_ID,
  BLOB_STORE_CANISTER_ID,
  FRONTEND_CANISTER_ID,
  TRADE_CANISTER_ID,
} from "@/lib/ic/constants"

type CanisterId = "backend" | "frontend" | "trade" | "bucket"

const CANISTERS: {
  id: CanisterId
  canisterId: string
  icon: typeof DatabaseGlassIcon
}[] = [
  { id: "backend", canisterId: BACKEND_CANISTER_ID, icon: DatabaseGlassIcon },
  { id: "frontend", canisterId: FRONTEND_CANISTER_ID, icon: GlobeGlassIcon },
  { id: "trade", canisterId: TRADE_CANISTER_ID, icon: CoinsGlassIcon },
  { id: "bucket", canisterId: BLOB_STORE_CANISTER_ID, icon: CloudGlassIcon },
]

export function LandingTransparency() {
  const t = useTranslations("publicSite.landing.transparency")
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopy = async (id: string) => {
    await copyText(id)
    setCopiedId(id)
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000)
  }

  return (
    <section className="border-b border-border/60 bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              {t("eyebrow")}
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight bg-linear-to-b from-foreground via-foreground/90 to-foreground/50 bg-clip-text text-transparent md:text-4xl">
              {t("title")}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
              {t("subtitle")}
            </p>
          </div>

          <Button
            size="default"
            nativeButton={false}
            render={<Link href="/transparency" />}
            className="w-fit shrink-0 rounded-full px-5 text-xs font-medium"
          >
            {t("reportCta")}
          </Button>
        </div>

        <motion.div
          variants={CANISTER_LIST_VARIANTS}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.05 }}
          className="grid gap-4 md:grid-cols-2"
        >
          {CANISTERS.map((item) => {
            const name = t(`items.${item.id}.name`)
            const description = t(`items.${item.id}.description`)
            const CanisterIcon = item.icon

            return (
              <motion.div
                key={item.id}
                variants={CANISTER_ITEM_VARIANTS}
                className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-border/75 bg-card p-5 shadow-xs transition-colors duration-200 hover:border-primary/40 sm:p-6"
              >
                <TextureOverlay
                  texture="dots"
                  opacity={0.35}
                  className="[mask-image:radial-gradient(ellipse_85%_80%_at_80%_20%,black_15%,transparent_100%)]"
                />
                <div className="relative z-10 flex h-full flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2.5">
                        <CanisterIcon className="size-5 shrink-0 text-primary" strokeWidth={1.75} />
                        <span className="text-base font-medium text-foreground">
                          {name}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                        <span className="size-1.5 rounded-full bg-success" />
                        <span>{t("live")}</span>
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                  </div>

                  <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-border/60 bg-muted/40 px-3 py-2">
                    <span className="font-mono text-xs tracking-wider text-muted-foreground truncate select-all">
                      {item.canisterId}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => void handleCopy(item.canisterId)}
                        aria-label={`Copy ${name} canister ID`}
                        className="size-6 rounded-full text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        <CopyIconIndicator copied={copiedId === item.canisterId} iconClassName="size-3.5" />
                      </Button>
                      <Button
                        size="xs"
                        variant="outline"
                        nativeButton={false}
                        render={
                          <a
                            href={`https://dashboard.internetcomputer.org/canister/${item.canisterId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          />
                        }
                        className="h-6 shrink-0 rounded-full px-2.5 text-[11px] font-medium"
                      >
                        {t("explorer")}
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
