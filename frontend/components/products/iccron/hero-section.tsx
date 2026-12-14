"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { motion, type Variants } from "motion/react"
import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/ui/code-block"
import { MotionList, MotionListItem } from "@/components/ui/motion-list"
import { Icon } from "@/components/ui/icon"
import { AnimatedShinyText } from "@/components/ui/animated-shiny-text"
import {
  AnimatedCounter,
  MagneticButton,
  TiltCard,
  WordReveal,
} from "@/components/ui/animations"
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
                <WordReveal text={t("title")} />
              </h1>
            </MotionListItem>

            <MotionListItem>
              <p className="max-w-xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
                {t("subtitle")}
              </p>
            </MotionListItem>

            <MotionListItem>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <MagneticButton>
                  <Button
                    size="lg"
                    className="h-12 gap-3 rounded-full pl-6 pr-2 text-sm font-medium"
                    nativeButton={false}
                    render={<Link href="/cron" />}
                  >
                    <span>{t("startFree")}</span>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background text-primary transition-transform duration-200 group-hover/button:translate-x-0.5">
                      <Icon icon={ArrowRightGlassIcon} className="size-4" />
                    </span>
                  </Button>
                </MagneticButton>
                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 rounded-full px-6 text-sm font-medium"
                    nativeButton={false}
                    render={<Link href="/cron/docs" />}
                  >
                    {t("readDocs")}
                  </Button>
                </motion.div>
              </div>
            </MotionListItem>

            <MotionListItem>
              <div className="grid grid-cols-3 divide-x divide-border/60 border-t border-border/60 pt-6 text-left">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ type: "spring", stiffness: 340, damping: 28, delay: 0.05 }}
                  className="min-w-0 space-y-1 pr-4 sm:pr-6"
                >
                  <div className="flex flex-wrap items-baseline gap-1.5">
                    <p className="text-2xl font-light tracking-tight tabular-nums text-primary sm:text-3xl">
                      <AnimatedCounter value={0.00025} prefix="$" decimals={5} />
                    </p>
                    <span className="text-xs font-light tabular-nums text-muted-foreground line-through">$0.0005</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{t("statPerRun")}</p>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ type: "spring", stiffness: 340, damping: 28, delay: 0.1 }}
                  className="min-w-0 space-y-1 px-4 sm:px-6"
                >
                  <p className="text-2xl font-light tracking-tight tabular-nums text-foreground sm:text-3xl">{t("statFree")}</p>
                  <p className="text-xs text-muted-foreground">{t("statFreeLabel")}</p>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ type: "spring", stiffness: 340, damping: 28, delay: 0.15 }}
                  className="min-w-0 space-y-1 pl-4 sm:pl-6"
                >
                  <p className="text-2xl font-light tracking-tight tabular-nums text-foreground sm:text-3xl">{t("statTick")}</p>
                  <p className="text-xs text-muted-foreground">{t("statSubnet")}</p>
                </motion.div>
              </div>
            </MotionListItem>
          </MotionList>

          <motion.div
            variants={panelEntranceVariants}
            initial="hidden"
            animate="visible"
            className="min-w-0 lg:col-span-6"
          >
            <TiltCard maxTilt={5} className="space-y-3">
              <CodeBlock tabs={INSTALL_TABS} />
              <CodeBlock code={HERO_SNIPPET} language="typescript" />
            </TiltCard>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
