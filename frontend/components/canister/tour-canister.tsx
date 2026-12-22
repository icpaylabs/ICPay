"use client"

import * as React from "react"
import { AnimatePresence, motion, type Variants } from "motion/react"
import {
  BotGlassIcon,
  CircleCheckGlassIcon,
  CompassGlassIcon,
  KeyGlassIcon,
  LayersGlassIcon,
  LinkGlassIcon,
  PackageGlassIcon,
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

export interface TourCanisterProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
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
            <Icon icon={PackageGlassIcon} className="size-3.5 text-primary" />
            Sovereign Controller Access
          </TourFieldLabel>
          <TourFieldDescription className="text-xs leading-relaxed">
            Every canister action runs directly from your browser using Internet Identity — your keys never leave your device.
          </TourFieldDescription>
        </TourField>
      </TourFieldGroup>
    )
  }

  if (stepId === "canister-principal") {
    return (
      <TourFieldGroup className="gap-2 rounded-xl border border-border/60 bg-muted/30 p-3">
        <TourField className="gap-1">
          <TourFieldLabel className="gap-2 text-xs text-foreground">
            <Icon icon={KeyGlassIcon} className="size-3.5 text-primary" />
            Direct IC Management
          </TourFieldLabel>
          <TourFieldDescription className="text-xs leading-relaxed">
            Add this principal as a controller on any existing canister to inspect cycles, snapshots, and settings here.
          </TourFieldDescription>
        </TourField>
      </TourFieldGroup>
    )
  }

  if (stepId === "canister-onboard") {
    return (
      <TourFieldGroup className="gap-2 rounded-xl border border-border/60 bg-muted/30 p-3">
        <TourField className="gap-1">
          <TourFieldLabel className="gap-2 text-xs text-foreground">
            <Icon icon={BotGlassIcon} className="size-3.5 text-primary" />
            Agent Ready
          </TourFieldLabel>
          <TourFieldDescription className="text-xs leading-relaxed">
            Share scoped CLI instructions so coding agents can inspect and manage your canisters without exposing root keys.
          </TourFieldDescription>
        </TourField>
      </TourFieldGroup>
    )
  }

  if (stepId === "canister-link") {
    return (
      <TourFieldGroup className="gap-2 rounded-xl border border-border/60 bg-muted/30 p-3">
        <TourField className="gap-1">
          <TourFieldLabel className="gap-2 text-xs text-foreground">
            <Icon icon={LinkGlassIcon} className="size-3.5 text-primary" />
            Instant Dashboard Sync
          </TourFieldLabel>
          <TourFieldDescription className="text-xs leading-relaxed">
            Linked canisters appear in your workspace with live cycles status, memory health, and snapshot controls.
          </TourFieldDescription>
        </TourField>
      </TourFieldGroup>
    )
  }

  if (stepId === "canister-create") {
    return (
      <TourFieldGroup className="gap-2 rounded-xl border border-border/60 bg-muted/30 p-3">
        <TourField className="gap-1">
          <TourFieldLabel className="gap-2 text-xs text-foreground">
            <Icon icon={CircleCheckGlassIcon} className="size-3.5 text-success" />
            0.5 ICP Minimum
          </TourFieldLabel>
          <TourFieldDescription className="text-xs leading-relaxed">
            Covers the 500B cycle creation fee via the official CMC on your chosen subnet with your Internet Identity as controller.
          </TourFieldDescription>
        </TourField>
      </TourFieldGroup>
    )
  }

  if (stepId === "canister-projects") {
    return (
      <TourFieldGroup className="gap-2 rounded-xl border border-border/60 bg-muted/30 p-3">
        <TourField className="gap-1">
          <TourFieldLabel className="gap-2 text-xs text-foreground">
            <Icon icon={LayersGlassIcon} className="size-3.5 text-primary" />
            Real-Time Monitoring
          </TourFieldLabel>
          <TourFieldDescription className="text-xs leading-relaxed">
            Switch between grid and list views to check cycle runway, open detailed controls, or top up cycles in one click.
          </TourFieldDescription>
        </TourField>
      </TourFieldGroup>
    )
  }

  return null
}

function TourCanisterStepHighlights() {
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

export function TourCanister({
  open,
  onOpenChange,
  children,
}: TourCanisterProps) {
  const steps = React.useMemo<TourStepType[]>(
    () => [
      {
        id: "welcome",
        type: "dialog",
        label: "Canister Tour",
        title: (
          <span className="inline-flex items-center gap-2">
            <Icon icon={CompassGlassIcon} className="size-4 text-primary" />
            <span>Manage &amp; deploy IC canisters</span>
          </span>
        ),
        description:
          "Follow this quick interactive walkthrough to inspect your controller principal, link existing canisters, or launch new ones on-chain.",
        actions: [{ action: "next", label: "Start tour" }],
      },
      {
        id: "canister-principal",
        type: "tooltip",
        label: "Identity",
        placement: "bottom",
        target: '[data-tour="canister-principal"]',
        title: "Your controller principal",
        description:
          "This Internet Identity principal verifies ownership and authorizes management calls to your canisters.",
        actions: [
          { action: "prev", label: "Back" },
          { action: "next", label: "Next" },
        ],
      },
      {
        id: "canister-onboard",
        type: "tooltip",
        label: "AI Agent",
        placement: "bottom-end",
        target: '[data-tour="canister-onboard"]',
        title: "Onboard an autonomous agent",
        description:
          "Generate setup instructions so coding agents can inspect and manage canisters safely.",
        actions: [
          { action: "prev", label: "Back" },
          { action: "next", label: "Next" },
        ],
      },
      {
        id: "canister-link",
        type: "tooltip",
        label: "Import",
        placement: "bottom-end",
        target: '[data-tour="canister-link"]',
        title: "Link an existing canister",
        description:
          "Already deployed with dfx? Click Link to paste a canister ID and verify your controller access.",
        actions: [
          { action: "prev", label: "Back" },
          { action: "next", label: "Next" },
        ],
      },
      {
        id: "canister-create",
        type: "tooltip",
        label: "Deploy",
        placement: "bottom-end",
        target: '[data-tour="canister-create"]',
        title: "Create a new canister",
        description:
          "Mint cycles from ICP via the official Cycles Minting Canister and deploy a fresh canister with zero CLI setup.",
        actions: [
          { action: "prev", label: "Back" },
          { action: "next", label: "Next" },
        ],
      },
      {
        id: "canister-projects",
        type: "tooltip",
        label: "Workspace",
        placement: "top",
        target: '[data-tour="canister-projects"]',
        title: "Monitor status & top up cycles",
        description:
          "Browse your canisters in grid or list view to inspect cycle balances, snapshots, or top up anytime.",
        actions: [
          { action: "prev", label: "Back" },
          { action: "next", label: "Finish tour" },
        ],
      },
    ],
    []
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
        <TourCanisterStepHighlights />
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
