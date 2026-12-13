"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { motion, type Variants } from "motion/react"
import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/ui/code-block"
import { MotionList, MotionListItem } from "@/components/ui/motion-list"
import { Icon } from "@/components/ui/icon"
import { AnimatedShinyText } from "@/components/ui/animated-shiny-text"
import { ArrowRightGlassIcon } from "@thesvg/ui-react"

const INSTALL_TABS = [
  { label: "npm", code: "npm install icpay-cron", language: "bash" },
  { label: "pnpm", code: "pnpm add icpay-cron", language: "bash" },
  { label: "yarn", code: "yarn add icpay-cron", language: "bash" },
  { label: "bun", code: "bun add icpay-cron", language: "bash" },
]

const HERO_SNIPPET = `import {
  IcCronClient,
} from "icpay-cron"

const cron = new IcCronClient({
  apiKey: process.env.ICCRON_KEY,
})

await cron.createJob({
  label: "stripe-invoice-sync",
  cronExpression: "0 * * * *",
  target: {
    type: "HttpWebhook",
    url: "https://api.my-app.com/v1/sync",
  },
})`

const panelEntranceVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 350, damping: 30, delay: 0.08 },
  },
}

export function HeroSection() {
  const t = useTranslations("publicSite.iccron.hero")

  return (
    <section className="border-b border-border/60 bg-background py-14 md:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          <MotionList className="min-w-0 space-y-6 lg:col-span-6">
            <MotionListItem>
              <Link
                href="/cron"
                className="group inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 py-1 pl-1.5 pr-2 text-xs font-medium text-foreground shadow-xs backdrop-blur-xs transition-all duration-200 hover:border-border hover:bg-card hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary dark:bg-primary/20">
                  {t("badgeLive")}
                </span>
                <AnimatedShinyText className="inline-flex items-center gap-1.5 text-xs">
                  <span className="font-medium text-foreground">{t("badgeTitle")}</span>
                  <span className="hidden text-muted-foreground sm:inline">· {t("badgeFree")}</span>
                </AnimatedShinyText>
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-foreground transition-transform duration-200 group-hover:translate-x-0.5">
                  <Icon icon={ArrowRightGlassIcon} className="size-3" />
                </span>
              </Link>
            </MotionListItem>

            <MotionListItem>
              <h1 className="text-4xl font-extrabold tracking-tight text-balance text-foreground sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
                {t("title")}
              </h1>
            </MotionListItem>

            <MotionListItem>
              <p className="max-w-xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
                {t("subtitle")}
              </p>
            </MotionListItem>

            <MotionListItem>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    size="lg"
                    className="h-11 gap-2 rounded-full px-7 font-semibold shadow-sm"
                    nativeButton={false}
                    render={<Link href="/cron" />}
                  >
                    <span>{t("startFree")}</span>
                    <Icon icon={ArrowRightGlassIcon} className="size-4" />
                  </Button>
                </motion.div>
                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-11 rounded-full px-6 font-medium"
                    nativeButton={false}
                    render={<Link href="/cron/docs" />}
                  >
                    {t("readDocs")}
                  </Button>
                </motion.div>
              </div>
            </MotionListItem>

            <MotionListItem>
              <div className="grid grid-cols-3 gap-4 border-t border-border/60 pt-6 text-left sm:gap-6">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-baseline gap-1.5">
                    <p className="text-lg font-bold tracking-tight tabular-nums text-foreground sm:text-2xl">$0.00025</p>
                    <span className="text-xs tabular-nums text-muted-foreground line-through">$0.0005</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{t("statPerRun")}</p>
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-lg font-bold tracking-tight tabular-nums text-foreground sm:text-2xl">{t("statFree")}</p>
                  <p className="text-xs text-muted-foreground">{t("statFreeLabel")}</p>
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-lg font-bold tracking-tight tabular-nums text-foreground sm:text-2xl">{t("statTick")}</p>
                  <p className="text-xs text-muted-foreground">{t("statSubnet")}</p>
                </div>
              </div>
            </MotionListItem>
          </MotionList>

          <motion.div
            variants={panelEntranceVariants}
            initial="hidden"
            animate="visible"
            className="min-w-0 space-y-3 lg:col-span-6"
          >
            <CodeBlock tabs={INSTALL_TABS} />
            <CodeBlock code={HERO_SNIPPET} language="typescript" />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
