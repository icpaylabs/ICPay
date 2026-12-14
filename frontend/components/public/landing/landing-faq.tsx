"use client"

import { useTranslations } from "next-intl"
import { motion } from "motion/react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const FAQ_IDS = ["0", "1", "2", "3", "4", "5"] as const

export function LandingFaq() {
  const t = useTranslations("publicSite.landing.faq")

  return (
    <section className="border-b border-border/60 bg-background">
      <div className="mx-auto max-w-3xl px-4 py-16 md:px-6 md:py-20">
        <div className="mb-8 space-y-2 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            {t("eyebrow")}
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight bg-linear-to-b from-foreground via-foreground/90 to-foreground/50 bg-clip-text text-transparent md:text-4xl">{t("title")}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground md:text-base">{t("subtitle")}</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ type: "spring", stiffness: 340, damping: 28 }}
        >
          <Accordion className="rounded-2xl border border-border/60 bg-card px-4 py-1 shadow-xs">
            {FAQ_IDS.map((id, index) => (
              <AccordionItem key={id} value={`faq-${index}`}>
                <AccordionTrigger className="px-2 py-4 text-left text-sm font-semibold text-foreground">
                  {t(`items.${id}.question`)}
                </AccordionTrigger>
                <AccordionContent className="px-2 pb-4 text-sm leading-relaxed text-muted-foreground">
                  {t(`items.${id}.answer`)}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  )
}
