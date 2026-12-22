"use client"

import * as React from "react"
import { AnimatePresence, motion, type Variants } from "motion/react"
import {
  CloudCheckGlassIcon,
  CloudGlassIcon,
  CoinsGlassIcon,
  CompassGlassIcon,
  DatabaseGlassIcon,
  GlobeGlassIcon,
  LockGlassIcon,
  MailGlassIcon,
} from "@thesvg/ui-react"
import { Badge } from "@/components/ui/badge"
import { Icon } from "@/components/ui/icon"
import {
  Tour,
  TourContent,
  TourDescription,
  TourField,
  TourFieldDescription,
  TourFieldGroup,
  TourFieldLabel,
  TourFooter,
  TourHeader,
  TourNextStep,
  TourPreviousStep,
  TourProgressBar,
  TourProgressText,
  TourSkip,
  TourTitle,
  type TourStepType,
  useTour,
} from "@/components/ui/tour"

export interface TourBucketCreateProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onOpenCreateDialog: (open: boolean) => void
  children: React.ReactNode
}

const HIGHLIGHT_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 400, damping: 30 },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: { duration: 0.12, ease: "easeOut" },
  },
}

function renderHighlightCard(stepId: string) {
  if (stepId === "welcome") {
    return (
      <TourFieldGroup className="gap-2 rounded-xl border border-border/60 bg-muted/30 p-3">
        <TourField className="gap-1">
          <TourFieldLabel className="gap-2 text-xs text-foreground">
            <Icon icon={CloudGlassIcon} className="size-3.5 text-primary" />
            Dedicated Storage Canister
          </TourFieldLabel>
          <TourFieldDescription className="text-xs leading-relaxed">
            Each icBucket deploys an isolated on-chain canister with S3-compatible API access and boundary CDN URLs.
          </TourFieldDescription>
        </TourField>
      </TourFieldGroup>
    )
  }

  if (stepId === "bucket-name") {
    return (
      <TourFieldGroup className="gap-2 rounded-xl border border-border/60 bg-muted/30 p-3">
        <TourField className="gap-1">
          <TourFieldLabel className="gap-2 text-xs text-foreground">
            <Icon icon={DatabaseGlassIcon} className="size-3.5 text-primary" />
            Formatting Rules
          </TourFieldLabel>
          <TourFieldDescription className="text-xs leading-relaxed">
            Use 3 to 48 lowercase letters, digits, or hyphens without leading or trailing dashes.
          </TourFieldDescription>
        </TourField>
      </TourFieldGroup>
    )
  }

  if (stepId === "bucket-visibility") {
    return (
      <TourFieldGroup className="gap-2.5 rounded-xl border border-border/60 bg-muted/30 p-3">
        <TourField className="gap-0.5">
          <TourFieldLabel className="gap-1.5 text-xs text-foreground">
            <Icon icon={GlobeGlassIcon} className="size-3.5 text-primary" />
            Public
          </TourFieldLabel>
          <TourFieldDescription className="text-xs">
            Direct CDN asset URLs ideal for web media, docs, and public static files.
          </TourFieldDescription>
        </TourField>
        <TourField className="gap-0.5">
          <TourFieldLabel className="gap-1.5 text-xs text-foreground">
            <Icon icon={LockGlassIcon} className="size-3.5 text-primary" />
            Private
          </TourFieldLabel>
          <TourFieldDescription className="text-xs">
            Protected objects served only through authenticated canister calls or API keys.
          </TourFieldDescription>
        </TourField>
      </TourFieldGroup>
    )
  }

  if (stepId === "bucket-billing") {
    return (
      <TourFieldGroup className="gap-2 rounded-xl border border-border/60 bg-muted/30 p-3">
        <TourField className="gap-1">
          <TourFieldLabel className="gap-2 text-xs text-foreground">
            <Icon icon={CoinsGlassIcon} className="size-3.5 text-primary" />
            Annual Savings
          </TourFieldLabel>
          <TourFieldDescription className="text-xs leading-relaxed">
            Annual billing covers 365 days with 2 months free compared to monthly renewals.
          </TourFieldDescription>
        </TourField>
      </TourFieldGroup>
    )
  }

  if (stepId === "bucket-email") {
    return (
      <TourFieldGroup className="gap-2 rounded-xl border border-border/60 bg-muted/30 p-3">
        <TourField className="gap-1">
          <TourFieldLabel className="gap-2 text-xs text-foreground">
            <Icon icon={MailGlassIcon} className="size-3.5 text-primary" />
            Automated Renewal Reminders
          </TourFieldLabel>
          <TourFieldDescription className="text-xs leading-relaxed">
            Get notified 3 days before expiry so hosted files stay online without interruption.
          </TourFieldDescription>
        </TourField>
      </TourFieldGroup>
    )
  }

  if (stepId === "bucket-submit") {
    return (
      <TourFieldGroup className="gap-2 rounded-xl border border-border/60 bg-muted/30 p-3">
        <TourField className="gap-1">
          <TourFieldLabel className="gap-2 text-xs text-foreground">
            <Icon icon={CloudCheckGlassIcon} className="size-3.5 text-success" />
            Ready to Provision
          </TourFieldLabel>
          <TourFieldDescription className="text-xs leading-relaxed">
            Payment settles directly from your ICPay wallet in a single step, then opens your new bucket explorer.
          </TourFieldDescription>
        </TourField>
      </TourFieldGroup>
    )
  }

  return null
}

function TourBucketStepHighlights() {
  const { step } = useTour()
  const card = step ? renderHighlightCard(step.id) : null

  return (
    <AnimatePresence mode="wait" initial={false}>
      {card && step && (
        <motion.div
          key={step.id}
          variants={HIGHLIGHT_VARIANTS}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {card}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function TourBucketCreate({
  open,
  onOpenChange,
  onOpenCreateDialog,
  children,
}: TourBucketCreateProps) {
  const steps = React.useMemo<TourStepType[]>(
    () => [
      {
        id: "welcome",
        type: "dialog",
        label: "icBucket Tour",
        title: (
          <span className="inline-flex items-center gap-2">
            <Icon icon={CompassGlassIcon} className="size-4 text-primary" />
            <span>How to create an icBucket</span>
          </span>
        ),
        description:
          "Follow this quick interactive walkthrough to configure and launch encrypted, S3-compatible on-chain storage.",
        onEnter: () => onOpenCreateDialog(false),
        actions: [{ action: "next", label: "Start tour" }],
      },
      {
        id: "new-bucket",
        type: "tooltip",
        label: "Trigger",
        placement: "bottom-end",
        target: '[data-tour="bucket-create-trigger"]',
        title: "Open the bucket creator",
        description:
          "Click + New bucket anytime to launch a dedicated EOP storage canister.",
        onEnter: () => onOpenCreateDialog(false),
        actions: [
          { action: "prev", label: "Back" },
          { action: "next", label: "Open form" },
        ],
      },
      {
        id: "bucket-name",
        type: "tooltip",
        label: "Identity",
        placement: "right",
        target: '[data-tour="bucket-create-name"]',
        title: "Name your bucket",
        description:
          "Choose a unique slug for your bucket URL and workspace dashboard.",
        onEnter: () => onOpenCreateDialog(true),
        actions: [
          { action: "prev", label: "Back" },
          { action: "next", label: "Next" },
        ],
      },
      {
        id: "bucket-capacity",
        type: "tooltip",
        label: "Storage",
        placement: "right",
        target: '[data-tour="bucket-create-capacity"]',
        title: "Pick storage capacity",
        description:
          "Select from 1 GB up to 500 GB. Eligible Pro usernames automatically unlock their free annual storage perk.",
        onEnter: () => onOpenCreateDialog(true),
        actions: [
          { action: "prev", label: "Back" },
          { action: "next", label: "Next" },
        ],
      },
      {
        id: "bucket-visibility",
        type: "tooltip",
        label: "Access",
        placement: "right",
        target: '[data-tour="bucket-create-visibility"]',
        title: "Choose bucket visibility",
        description:
          "Decide whether uploaded files are publicly readable over CDN or restricted to authorized requests.",
        onEnter: () => onOpenCreateDialog(true),
        actions: [
          { action: "prev", label: "Back" },
          { action: "next", label: "Next" },
        ],
      },
      {
        id: "bucket-billing",
        type: "tooltip",
        label: "Plan",
        placement: "right",
        target: '[data-tour="bucket-create-billing"]',
        title: "Select billing cycle",
        description:
          "Switch between a 30-day Monthly cycle and a 365-day Annual cycle depending on your project needs.",
        onEnter: () => onOpenCreateDialog(true),
        actions: [
          { action: "prev", label: "Back" },
          { action: "next", label: "Next" },
        ],
      },
      {
        id: "bucket-email",
        type: "tooltip",
        label: "Alerts",
        placement: "right",
        target: '[data-tour="bucket-create-email"]',
        title: "Add an optional alert email",
        description:
          "Add an address to receive automated 3-day expiry reminders before a renewal window closes.",
        onEnter: () => onOpenCreateDialog(true),
        actions: [
          { action: "prev", label: "Back" },
          { action: "next", label: "Next" },
        ],
      },
      {
        id: "bucket-submit",
        type: "tooltip",
        label: "Deploy",
        placement: "top",
        target: '[data-tour="bucket-create-submit"]',
        title: "Review price & create",
        description:
          "Confirm your ICP total, then submit to deploy your canister immediately.",
        onEnter: () => onOpenCreateDialog(true),
        actions: [
          { action: "prev", label: "Back" },
          { action: "next", label: "Finish tour" },
        ],
      },
    ],
    [onOpenCreateDialog]
  )

  return (
    <Tour
      steps={steps}
      open={open}
      onOpenChange={onOpenChange}
      scope="viewport"
      spotlightPadding={8}
      spotlightRadius={14}
      closeOnOverlayClick={false}
      onComplete={() => onOpenCreateDialog(true)}
      onDismiss={() => onOpenCreateDialog(false)}
    >
      {children}
      <TourContent>
        <TourHeader>
          <div className="flex items-center justify-between gap-2">
            <TourProgressText />
            <Badge variant="outline" className="border-border/70 bg-transparent text-primary text-[10px] font-medium">
              Interactive Guide
            </Badge>
          </div>
          <TourProgressBar className="mt-1" />
          <TourTitle />
          <TourDescription />
        </TourHeader>
        <TourBucketStepHighlights />
        <TourFooter>
          <TourSkip />
          <div className="ml-auto flex items-center gap-2">
            <TourPreviousStep />
            <TourNextStep />
          </div>
        </TourFooter>
      </TourContent>
    </Tour>
  )
}
