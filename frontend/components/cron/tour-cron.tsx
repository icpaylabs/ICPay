"use client"

import * as React from "react"
import { AnimatePresence, motion, type Variants } from "motion/react"
import {
  CircleCheckGlassIcon,
  ClockGlassIcon,
  CoinsGlassIcon,
  CompassGlassIcon,
  KeyGlassIcon,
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

export interface TourCronProps {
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
            <Icon icon={ClockGlassIcon} className="size-3.5 text-primary" />
            Sub-Second Canister Timers
          </TourFieldLabel>
          <TourFieldDescription className="text-xs leading-relaxed">
            icCron runs replicated timers on the Internet Computer to trigger HTTPS webhooks and canister calls with zero server upkeep.
          </TourFieldDescription>
        </TourField>
      </TourFieldGroup>
    )
  }

  if (stepId === "cron-quota") {
    return (
      <TourFieldGroup className="gap-2 rounded-xl border border-border/60 bg-muted/30 p-3">
        <TourField className="gap-1">
          <TourFieldLabel className="gap-2 text-xs text-foreground">
            <Icon icon={CoinsGlassIcon} className="size-3.5 text-primary" />
            Pay-As-You-Go Credits
          </TourFieldLabel>
          <TourFieldDescription className="text-xs leading-relaxed">
            Use 60 free monthly runs first, then top up prepaid execution packs with ICP only when your volume grows.
          </TourFieldDescription>
        </TourField>
      </TourFieldGroup>
    )
  }

  if (stepId === "cron-api") {
    return (
      <TourFieldGroup className="gap-2 rounded-xl border border-border/60 bg-muted/30 p-3">
        <TourField className="gap-1">
          <TourFieldLabel className="gap-2 text-xs text-foreground">
            <Icon icon={KeyGlassIcon} className="size-3.5 text-primary" />
            Zero-Trust Scoping
          </TourFieldLabel>
          <TourFieldDescription className="text-xs leading-relaxed">
            API keys are SHA-256 hashed before storage and strictly scoped to a single project namespace.
          </TourFieldDescription>
        </TourField>
      </TourFieldGroup>
    )
  }

  if (stepId === "cron-project-name") {
    return (
      <TourFieldGroup className="gap-2 rounded-xl border border-border/60 bg-muted/30 p-3">
        <TourField className="gap-1">
          <TourFieldLabel className="gap-2 text-xs text-foreground">
            <Icon icon={CircleCheckGlassIcon} className="size-3.5 text-success" />
            Ready to Schedule
          </TourFieldLabel>
          <TourFieldDescription className="text-xs leading-relaxed">
            Once created, add Discord/Telegram webhooks, Next.js API triggers, or inter-canister calls inside your project workspace.
          </TourFieldDescription>
        </TourField>
      </TourFieldGroup>
    )
  }

  return null
}

function TourCronStepHighlights() {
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

export function TourCron({
  open,
  onOpenChange,
  onOpenCreateDialog,
  children,
}: TourCronProps) {
  const steps = React.useMemo<TourStepType[]>(
    () => [
      {
        id: "welcome",
        type: "dialog",
        label: "icCron Tour",
        title: (
          <span className="inline-flex items-center gap-2">
            <Icon icon={CompassGlassIcon} className="size-4 text-primary" />
            <span>How to automate with icCron</span>
          </span>
        ),
        description:
          "Follow this quick interactive walkthrough to manage execution credits, organize projects, and deploy on-chain cron jobs.",
        onEnter: () => onOpenCreateDialog(false),
        actions: [{ action: "next", label: "Start tour" }],
      },
      {
        id: "cron-quota",
        type: "tooltip",
        label: "Quota",
        placement: "bottom",
        target: '[data-tour="cron-quota"]',
        title: "Track monthly free runs & credits",
        description:
          "Monitor your 60 free monthly executions alongside any prepaid credit packs remaining on your account.",
        onEnter: () => onOpenCreateDialog(false),
        actions: [
          { action: "prev", label: "Back" },
          { action: "next", label: "Next" },
        ],
      },
      {
        id: "cron-topup",
        type: "tooltip",
        label: "Credits",
        placement: "bottom-end",
        target: '[data-tour="cron-topup"]',
        title: "Top up execution packs",
        description:
          "Purchase prepaid execution packs anytime with ICP — no monthly subscriptions or seat fees.",
        onEnter: () => onOpenCreateDialog(false),
        actions: [
          { action: "prev", label: "Back" },
          { action: "next", label: "Next" },
        ],
      },
      {
        id: "cron-api",
        type: "tooltip",
        label: "Automation",
        placement: "bottom-end",
        target: '[data-tour="cron-api"]',
        title: "Programmatic API keys",
        description:
          "Open API to create project-scoped keys for scheduling or triggering jobs from CI/CD, Vercel, or backend scripts.",
        onEnter: () => onOpenCreateDialog(false),
        actions: [
          { action: "prev", label: "Back" },
          { action: "next", label: "Next" },
        ],
      },
      {
        id: "cron-new-project",
        type: "tooltip",
        label: "Trigger",
        placement: "bottom-end",
        target: '[data-tour="cron-new-project"]',
        title: "Create a cron project",
        description:
          "Click + New Project to group related webhooks, canister calls, and API keys under one namespace.",
        onEnter: () => onOpenCreateDialog(false),
        actions: [
          { action: "prev", label: "Back" },
          { action: "next", label: "Open form" },
        ],
      },
      {
        id: "cron-project-name",
        type: "tooltip",
        label: "Deploy",
        placement: "bottom",
        target: '[data-tour="cron-project-name"]',
        title: "Name & launch your project",
        description:
          "Enter a project name and submit to open your workspace and configure your first recurring schedule.",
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
        <TourCronStepHighlights />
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
