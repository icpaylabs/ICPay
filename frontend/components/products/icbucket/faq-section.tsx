"use client"

import { useTranslations } from "next-intl"
import { motion } from "motion/react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const FAQ_IDS = [
  "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11",
] as const

export function FaqSection() {
  const t = useTranslations("publicSite.icbucket.faq")

  return (
    <section className="border-b border-border/60 bg-background">
      <div className="mx-auto max-w-3xl px-4 py-16 md:px-6 md:py-20">
        <div className="mb-8 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            FAQ
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {t("title")}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground md:text-base">{t("subtitle")}</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ type: "spring", stiffness: 340, damping: 28 }}
        >
          <Accordion className="bg-card">
            {FAQ_IDS.map((id, index) => (
              <AccordionItem key={id} value={`faq-${index}`}>
                <AccordionTrigger className="px-3 text-left text-sm font-medium">
                  {t(`items.${id}.question`)}
                </AccordionTrigger>
                <AccordionContent className="px-3 text-sm leading-relaxed text-muted-foreground">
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
