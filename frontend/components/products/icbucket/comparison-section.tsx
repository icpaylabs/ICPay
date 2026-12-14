"use client"

import { useTranslations } from "next-intl"
import { motion } from "motion/react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Icon } from "@/components/ui/icon"
import { CircleCheckGlassIcon, XGlassIcon } from "@thesvg/ui-react"

const FEATURE_MATRIX = [
  { id: "0", icbucket: true, s3: false, gcs: false, azure: false },
  { id: "1", icbucket: true, s3: false, gcs: false, azure: false },
  { id: "2", icbucket: true, s3: false, gcs: false, azure: false },
  { id: "3", icbucket: true, s3: false, gcs: false, azure: false },
  { id: "4", icbucket: true, s3: false, gcs: false, azure: false },
  { id: "5", icbucket: true, s3: false, gcs: false, azure: false },
  { id: "6", icbucket: true, s3: true, gcs: false, azure: false },
  { id: "7", icbucket: true, s3: true, gcs: true, azure: true },
  { id: "8", icbucket: true, s3: true, gcs: true, azure: true },
  { id: "9", icbucket: true, s3: true, gcs: true, azure: true },
] as const

function FeatureCheck() {
  return <Icon icon={CircleCheckGlassIcon} className="size-5 text-primary" strokeWidth={1.75} />
}

function FeatureCross() {
  return <Icon icon={XGlassIcon} className="size-5 text-muted-foreground/60" strokeWidth={1.75} />
}

export function ComparisonSection() {
  const t = useTranslations("publicSite.icbucket.comparison")

  return (
    <section className="border-b border-border/60 bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
        <div className="mb-10 max-w-2xl space-y-2 md:mb-12">
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {t("title")}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground md:text-base">{t("subtitle")}</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ type: "spring", stiffness: 340, damping: 28 }}
          className="overflow-x-auto rounded-2xl border border-border/60 bg-card shadow-sm"
        >
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50 border-b border-border/60">
                <TableHead className="w-[280px] text-left px-5 py-4 font-bold text-foreground">{t("featureColumn")}</TableHead>
                <TableHead className="text-center font-bold text-foreground">{t("icbucketColumn")}</TableHead>
                <TableHead className="text-center font-bold text-muted-foreground">{t("s3Column")}</TableHead>
                <TableHead className="text-center font-bold text-muted-foreground">{t("gcsColumn")}</TableHead>
                <TableHead className="text-center font-bold text-muted-foreground">{t("azureColumn")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {FEATURE_MATRIX.map((feature) => (
                <TableRow key={feature.id} className="border-b border-border/60 last:border-b-0 hover:bg-muted/20">
                  <TableCell className="text-left px-5 py-3.5 font-medium text-foreground">
                    {t(`features.${feature.id}`)}
                  </TableCell>
                  <TableCell className="text-center py-3.5 bg-primary/5">
                    <div className="flex justify-center">
                      {feature.icbucket ? <FeatureCheck /> : <FeatureCross />}
                    </div>
                  </TableCell>
                  <TableCell className="text-center py-3.5">
                    <div className="flex justify-center">
                      {feature.s3 ? <FeatureCheck /> : <FeatureCross />}
                    </div>
                  </TableCell>
                  <TableCell className="text-center py-3.5">
                    <div className="flex justify-center">
                      {feature.gcs ? <FeatureCheck /> : <FeatureCross />}
                    </div>
                  </TableCell>
                  <TableCell className="text-center py-3.5">
                    <div className="flex justify-center">
                      {feature.azure ? <FeatureCheck /> : <FeatureCross />}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </motion.div>
      </div>
    </section>
  )
}
