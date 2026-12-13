"use client"

import { useTranslations } from "next-intl"
import { motion, type Variants } from "motion/react"
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion"

const faqEntranceVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 350, damping: 30 },
  },
}

const FAQ_KEYS = ["0", "1", "2", "3", "4", "5"] as const

export function FaqSection() {
  const t = useTranslations("publicSite.iccron.faq")

  return (
    <section className="border-b border-border/60 bg-background py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="max-w-3xl space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl text-foreground">
            {t("title")}
          </h2>
          <p className="text-base text-muted-foreground leading-relaxed text-pretty">
            {t("subtitle")}
          </p>
        </div>

        <motion.div
          variants={faqEntranceVariants}
          initial="hidden"
          animate="visible"
          className="mt-8"
        >
          <Accordion defaultValue={["item-0"]} className="rounded-2xl border border-border/80 bg-card/60">
            {FAQ_KEYS.map((key) => (
              <AccordionItem key={key} value={`item-${key}`}>
                <AccordionTrigger className="px-5 text-sm font-bold text-foreground hover:no-underline">
                  {t(`items.${key}.q`)}
                </AccordionTrigger>
                <AccordionContent className="px-5 text-sm leading-relaxed text-muted-foreground">
                  {t(`items.${key}.a`)}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  )
}
