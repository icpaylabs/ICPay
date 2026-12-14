"use client"

import Image from "next/image"
import { icbucketUrl } from "@/lib/icbucket/bucket"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { motion, type Variants } from "motion/react"
import { ArrowRightGlassIcon } from "@thesvg/ui-react"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"
import { TextureOverlay } from "@/components/ui/texture-overlay"

const PRODUCT_GRID_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.02 },
  },
}

const PRODUCT_CARD_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 340, damping: 28 },
  },
}

export function LandingProducts() {
  const t = useTranslations("publicSite.landing.products")

  const products = [
    {
      id: "wallet",
      href: "/login",
      image: "/images/logo/logo-256.webp",
    },
    {
      id: "icbucket",
      href: "/icbucket",
      image: icbucketUrl("images/logo/icbucket/icbucket.png"),
    },
    {
      id: "icfalcon",
      href: "/icfalcon",
      image: icbucketUrl("images/logo/icfalcon/icfalcon.png"),
    },
    {
      id: "iccron",
      href: "/iccron",
      image: icbucketUrl("images/logo/iccron/iccron.png"),
    },
  ] as const

  return (
    <section className="border-b border-border/60 bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
        <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              {t("eyebrow")}
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight bg-linear-to-b from-foreground via-foreground/90 to-foreground/50 bg-clip-text text-transparent md:text-4xl">
              {t("title")}
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
            {t("subtitle")}
          </p>
        </div>

        <motion.div
          variants={PRODUCT_GRID_VARIANTS}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.05 }}
          className="grid gap-6 md:grid-cols-2"
        >
          {products.map((product) => {
            const title = t(`items.${product.id}.title`)
            const description = t(`items.${product.id}.description`)
            const cta = t(`items.${product.id}.cta`)

            return (
              <motion.div
                key={product.id}
                variants={PRODUCT_CARD_VARIANTS}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border/75 bg-card p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg md:p-6"
              >
                <TextureOverlay
                  texture="dots"
                  opacity={0.55}
                  className="[mask-image:radial-gradient(ellipse_90%_85%_at_65%_35%,black_25%,transparent_100%)]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 size-48 rounded-full bg-primary/8 opacity-60 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
                />

                <div className="relative z-10 flex justify-center py-2">
                  <Image
                    src={product.image}
                    alt={title}
                    width={112}
                    height={112}
                    className="size-20 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105 md:size-24"
                  />
                </div>

                <div className="relative z-10 mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div className="max-w-sm space-y-1.5">
                    <h3 className="text-lg font-bold tracking-tight text-card-foreground">
                      {title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                  </div>

                  <Button
                    size="default"
                    nativeButton={false}
                    render={<Link href={product.href} />}
                    className="h-11 shrink-0 gap-3 rounded-full pl-5 pr-1.5 text-xs font-medium"
                  >
                    <span>{cta}</span>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background text-primary transition-transform duration-200 group-hover/button:translate-x-0.5">
                      <Icon icon={ArrowRightGlassIcon} className="size-3.5" />
                    </span>
                  </Button>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
