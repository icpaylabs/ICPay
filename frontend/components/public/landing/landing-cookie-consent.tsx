"use client"

import { useSyncExternalStore } from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { AnimatePresence, motion } from "motion/react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ShineBorder } from "@/components/ui/shine-border"

const STORAGE_KEY = "icpay-cookie-consent"
const CHANGE_EVENT = "icpay-cookie-consent-change"

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener("storage", onChange)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener("storage", onChange)
  }
}

function getSnapshot() {
  return window.localStorage.getItem(STORAGE_KEY)
}

function getServerSnapshot() {
  return "pending"
}

function saveChoice(choice: "all" | "essential") {
  window.localStorage.setItem(STORAGE_KEY, choice)
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function LandingCookieConsent() {
  const t = useTranslations("publicSite.landing.cookie")
  const choice = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const visible = choice === null

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="cookie-consent"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 350, damping: 30 }}
          className="fixed inset-x-4 bottom-4 z-50 sm:right-auto sm:bottom-6 sm:left-6 sm:w-[26rem]"
        >
          <Card
            role="dialog"
            aria-labelledby="cookie-consent-title"
            aria-describedby="cookie-consent-description"
            className="relative gap-6 overflow-hidden rounded-3xl border-border/80 bg-card p-6 shadow-2xl"
          >
            <ShineBorder
              borderWidth={1.5}
              duration={12}
              shineColor={["var(--primary)", "var(--accent)", "var(--primary)"]}
            />
            <div className="relative z-10 space-y-3">
              <h2
                id="cookie-consent-title"
                className="text-2xl font-medium tracking-tight text-card-foreground"
              >
                {t("title")}
              </h2>
              <p
                id="cookie-consent-description"
                className="text-sm leading-relaxed text-muted-foreground"
              >
                {t("description")}{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
                >
                  {t("learnMore")}
                </Link>
              </p>
            </div>
            <div className="relative z-10 flex flex-col gap-2.5">
              <Button
                size="lg"
                className="h-11 w-full text-sm font-semibold"
                onClick={() => saveChoice("all")}
              >
                {t("acceptAll")}
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-11 w-full text-sm font-semibold"
                onClick={() => saveChoice("essential")}
              >
                {t("rejectNonEssential")}
              </Button>
            </div>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
