"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { motion, type Variants } from "motion/react"
import { CodeGlassIcon, DatabaseGlassIcon, GlobeGlassIcon, SocialXGlassIcon, ShieldGlassIcon, UsersCollaborationGlassIcon } from "@thesvg/ui-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TextureOverlay } from "@/components/ui/texture-overlay"
import { ICPAY_CANISTERS, TRUST_LINK_DEFS } from "@/lib/public/trust-links"

const TRUST_GRID_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.02 },
  },
}

const TRUST_ITEM_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 340, damping: 28 },
  },
}

const TRUST_ICONS: Record<string, typeof CodeGlassIcon> = {
  github: CodeGlassIcon,
  backendCanister: DatabaseGlassIcon,
  transparency: ShieldGlassIcon,
  x: SocialXGlassIcon,
  linkedin: UsersCollaborationGlassIcon,
  frontendCanister: GlobeGlassIcon,
}

export function LandingTrust() {
  const t = useTranslations("publicSite.landing.trust") as (
    key: string,
    values?: Record<string, string | number>
  ) => string

  const trustLinks = TRUST_LINK_DEFS.map((def) => {
    const canisterId =
      def.id === "backendCanister"
        ? ICPAY_CANISTERS.backend
        : def.id === "frontendCanister"
          ? ICPAY_CANISTERS.frontend
          : undefined

    return {
      ...def,
      label: t(`items.${def.id}.label`),
      description: canisterId
        ? t(`items.${def.id}.description`, { canisterId })
        : t(`items.${def.id}.description`),
    }
  })

  return (
    <section className="border-b border-border/60 bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
        <div className="mb-10 max-w-2xl space-y-2">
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

        <motion.div
          variants={TRUST_GRID_VARIANTS}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.05 }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {trustLinks.map((item) => {
            const TrustIcon = TRUST_ICONS[item.id] ?? ShieldGlassIcon
            const content = (
              <Card className="relative h-full overflow-hidden border-border/60 bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md">
                <TextureOverlay
                  texture="dots"
                  opacity={0.35}
                  className="[mask-image:radial-gradient(ellipse_90%_80%_at_75%_20%,black_20%,transparent_100%)]"
                />
                <CardHeader className="relative z-10 pb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <TrustIcon
                      className="size-5 shrink-0 text-primary transition-transform duration-200 group-hover:scale-105"
                      strokeWidth={1.75}
                    />
                    <CardTitle className="truncate text-base font-semibold leading-snug transition-colors group-hover:text-primary">
                      {item.label}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="relative z-10">
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            )

            if (item.external) {
              return (
                <motion.div key={item.id} variants={TRUST_ITEM_VARIANTS} className="h-full">
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block h-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {content}
                  </a>
                </motion.div>
              )
            }

            return (
              <motion.div key={item.id} variants={TRUST_ITEM_VARIANTS} className="h-full">
                <Link
                  href={item.href}
                  className="group block h-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {content}
                </Link>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
