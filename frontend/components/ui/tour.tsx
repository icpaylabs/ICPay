"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion, type Variants } from "motion/react"
import { useControllableState } from "@radix-ui/react-use-controllable-state"
import {
  ArrowLeftGlassIcon,
  ArrowRightGlassIcon,
  XGlassIcon,
} from "@thesvg/ui-react"

import { cn } from "@/lib/ui/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
} from "@/components/ui/field"
import { Icon } from "@/components/ui/icon"
import { Progress } from "@/components/ui/progress"
import { ShineBorder } from "@/components/ui/shine-border"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export type TourActionKind = "next" | "prev" | "dismiss" | "skip" | "custom"

export type TourPlacement =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "top-start"
  | "top-end"
  | "bottom-start"
  | "bottom-end"

export type TourTarget = Element | null | (() => Element | null) | string

export interface TourStepAction {
  action: TourActionKind
  label?: string
  variant?: React.ComponentProps<typeof Button>["variant"]
  disabled?: boolean
  onClick?: (context: TourContextValue) => void
}

export interface TourStepType {
  id: string
  type?: "dialog" | "tooltip"
  title?: React.ReactNode
  description?: React.ReactNode
  label?: React.ReactNode
  content?: React.ReactNode | ((context: TourContextValue) => React.ReactNode)
  target?: TourTarget
  placement?: TourPlacement
  sideOffset?: number
  spotlightPadding?: number
  spotlightRadius?: number
  allowTargetInteraction?: boolean
  skippable?: boolean
  actions?: TourStepAction[]
  onEnter?: () => void | Promise<void>
  onExit?: () => void
}

export interface TourContextValue {
  open: boolean
  active: boolean
  steps: TourStepType[]
  step: TourStepType | null
  stepIndex: number
  totalSteps: number
  progress: number
  isFirstStep: boolean
  isLastStep: boolean
  scope: "container" | "viewport"
  spotlight: boolean
  spotlightPadding: number
  spotlightRadius: number
  closeOnEscape: boolean
  closeOnOverlayClick: boolean
  containerRef: React.RefObject<HTMLDivElement | null>
  start: (startIndex?: number) => void
  stop: () => void
  dismiss: () => void
  complete: () => void
  next: () => void
  prev: () => void
  goTo: (index: number) => void
  setOpen: (open: boolean) => void
}

export interface TourProps extends React.ComponentProps<"div"> {
  steps: TourStepType[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  stepIndex?: number
  defaultStepIndex?: number
  onStepChange?: (index: number, step: TourStepType) => void
  onComplete?: () => void
  onDismiss?: (stepIndex: number) => void
  scope?: "container" | "viewport"
  spotlight?: boolean
  spotlightPadding?: number
  spotlightRadius?: number
  closeOnEscape?: boolean
  closeOnOverlayClick?: boolean
  keyboardNavigation?: boolean
  scrollIntoView?: boolean
}

interface MeasuredBox {
  left: number
  top: number
  width: number
  height: number
  containerWidth: number
  containerHeight: number
}

type ResolvedSide = "top" | "bottom" | "left" | "right"

interface FloatingPosition {
  left: number
  top: number
  side: ResolvedSide
  arrowLeft?: number
  arrowTop?: number
}

const emptySubscribe = () => () => {}

const TOUR_SPRING = {
  type: "spring" as const,
  stiffness: 360,
  damping: 32,
  mass: 0.85,
}

const STEP_CONTENT_VARIANTS: Variants = {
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

const TourContext = React.createContext<TourContextValue | null>(null)

export function useTour() {
  const ctx = React.useContext(TourContext)
  if (!ctx) {
    throw new Error("useTour must be used within <Tour>")
  }
  return ctx
}

function resolveTargetElement(target?: TourTarget): Element | null {
  if (!target) return null
  if (typeof target === "string") {
    if (typeof document === "undefined") return null
    return document.querySelector(target)
  }
  if (typeof target === "function") {
    return target()
  }
  return target
}

function baseSide(placement: TourPlacement = "bottom"): ResolvedSide {
  if (placement.startsWith("top")) return "top"
  if (placement.startsWith("left")) return "left"
  if (placement.startsWith("right")) return "right"
  return "bottom"
}

function computeFloatingPosition(
  target: MeasuredBox,
  popupWidth: number,
  popupHeight: number,
  placement: TourPlacement,
  sideOffset: number
): FloatingPosition {
  const margin = 12
  const vw = target.containerWidth
  const vh = target.containerHeight
  const preferred = baseSide(placement)

  const fits = {
    top: target.top - sideOffset - popupHeight >= margin,
    bottom: target.top + target.height + sideOffset + popupHeight <= vh - margin,
    left: target.left - sideOffset - popupWidth >= margin,
    right: target.left + target.width + sideOffset + popupWidth <= vw - margin,
  }

  let side: ResolvedSide = preferred
  if (!fits[preferred]) {
    const opposite: Record<ResolvedSide, ResolvedSide> = {
      top: "bottom",
      bottom: "top",
      left: "right",
      right: "left",
    }
    const candidates: ResolvedSide[] = [opposite[preferred], "bottom", "top", "right", "left"]
    const fallback = candidates.find((candidate) => fits[candidate])
    if (fallback) {
      side = fallback
    }
  }

  const centerX = target.left + target.width / 2
  const centerY = target.top + target.height / 2

  let left = centerX - popupWidth / 2
  let top = centerY - popupHeight / 2

  if (placement.endsWith("-start")) {
    left = target.left
  } else if (placement.endsWith("-end")) {
    left = target.left + target.width - popupWidth
  }

  if (side === "top") {
    top = target.top - popupHeight - sideOffset
  } else if (side === "bottom") {
    top = target.top + target.height + sideOffset
  } else if (side === "left") {
    left = target.left - popupWidth - sideOffset
  } else {
    left = target.left + target.width + sideOffset
  }

  const maxLeft = Math.max(margin, vw - popupWidth - margin)
  const maxTop = Math.max(margin, vh - popupHeight - margin)
  const clampedLeft = Math.min(Math.max(margin, left), maxLeft)
  const clampedTop = Math.min(Math.max(margin, top), maxTop)

  const arrowLeft =
    side === "top" || side === "bottom"
      ? Math.min(Math.max(16, centerX - clampedLeft), Math.max(16, popupWidth - 16))
      : undefined
  const arrowTop =
    side === "left" || side === "right"
      ? Math.min(Math.max(16, centerY - clampedTop), Math.max(16, popupHeight - 16))
      : undefined

  return {
    left: clampedLeft,
    top: clampedTop,
    side,
    arrowLeft,
    arrowTop,
  }
}

export function Tour({
  steps,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  stepIndex: stepIndexProp,
  defaultStepIndex = 0,
  onStepChange,
  onComplete,
  onDismiss,
  scope = "container",
  spotlight = true,
  spotlightPadding = 8,
  spotlightRadius = 12,
  closeOnEscape = true,
  closeOnOverlayClick = true,
  keyboardNavigation = true,
  scrollIntoView = true,
  className,
  children,
  ...props
}: TourProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [open = false, setOpenState] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  })
  const [rawStepIndex = 0, setRawStepIndex] = useControllableState({
    prop: stepIndexProp,
    defaultProp: defaultStepIndex,
  })

  const totalSteps = steps.length
  const stepIndex = totalSteps > 0 ? Math.min(Math.max(0, rawStepIndex), totalSteps - 1) : 0
  const step = totalSteps > 0 ? steps[stepIndex] ?? null : null
  const active = Boolean(open && step)
  const isFirstStep = stepIndex === 0
  const isLastStep = totalSteps > 0 && stepIndex >= totalSteps - 1
  const progress = totalSteps > 0 ? Math.round(((stepIndex + 1) / totalSteps) * 100) : 0

  const setStepIndex = React.useCallback(
    (nextIndex: number) => {
      if (totalSteps === 0) return
      const clamped = Math.min(Math.max(0, nextIndex), totalSteps - 1)
      const prevStep = steps[stepIndex]
      const nextStep = steps[clamped]
      if (prevStep && clamped !== stepIndex) {
        prevStep.onExit?.()
      }
      setRawStepIndex(clamped)
      if (nextStep) {
        onStepChange?.(clamped, nextStep)
        void nextStep.onEnter?.()
      }
    },
    [onStepChange, setRawStepIndex, stepIndex, steps, totalSteps]
  )

  const start = React.useCallback(
    (startIndex = 0) => {
      if (totalSteps === 0) return
      const clamped = Math.min(Math.max(0, startIndex), totalSteps - 1)
      setRawStepIndex(clamped)
      setOpenState(true)
      const targetStep = steps[clamped]
      if (targetStep) {
        onStepChange?.(clamped, targetStep)
        void targetStep.onEnter?.()
      }
    },
    [onStepChange, setOpenState, setRawStepIndex, steps, totalSteps]
  )

  const stop = React.useCallback(() => {
    step?.onExit?.()
    setOpenState(false)
  }, [setOpenState, step])

  const dismiss = React.useCallback(() => {
    step?.onExit?.()
    setOpenState(false)
    onDismiss?.(stepIndex)
  }, [onDismiss, setOpenState, step, stepIndex])

  const complete = React.useCallback(() => {
    step?.onExit?.()
    setOpenState(false)
    onComplete?.()
  }, [onComplete, setOpenState, step])

  const next = React.useCallback(() => {
    if (isLastStep) {
      complete()
      return
    }
    setStepIndex(stepIndex + 1)
  }, [complete, isLastStep, setStepIndex, stepIndex])

  const prev = React.useCallback(() => {
    if (isFirstStep) return
    setStepIndex(stepIndex - 1)
  }, [isFirstStep, setStepIndex, stepIndex])

  const goTo = React.useCallback(
    (index: number) => {
      setStepIndex(index)
    },
    [setStepIndex]
  )

  React.useEffect(() => {
    if (!active || !scrollIntoView || scope !== "viewport") return
    const targetEl = resolveTargetElement(step?.target)
    if (targetEl instanceof HTMLElement) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" })
    }
  }, [active, scope, scrollIntoView, step])

  React.useEffect(() => {
    if (!active) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (closeOnEscape && event.key === "Escape") {
        event.preventDefault()
        dismiss()
      } else if (keyboardNavigation && event.key === "ArrowRight") {
        event.preventDefault()
        next()
      } else if (keyboardNavigation && event.key === "ArrowLeft" && !isFirstStep) {
        event.preventDefault()
        prev()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [active, closeOnEscape, dismiss, isFirstStep, keyboardNavigation, next, prev])

  const contextValue = React.useMemo<TourContextValue>(
    () => ({
      open,
      active,
      steps,
      step,
      stepIndex,
      totalSteps,
      progress,
      isFirstStep,
      isLastStep,
      scope,
      spotlight,
      spotlightPadding,
      spotlightRadius,
      closeOnEscape,
      closeOnOverlayClick,
      containerRef,
      start,
      stop,
      dismiss,
      complete,
      next,
      prev,
      goTo,
      setOpen: setOpenState,
    }),
    [
      active,
      closeOnEscape,
      closeOnOverlayClick,
      complete,
      dismiss,
      goTo,
      isFirstStep,
      isLastStep,
      next,
      open,
      prev,
      progress,
      scope,
      setOpenState,
      spotlight,
      spotlightPadding,
      spotlightRadius,
      start,
      step,
      stepIndex,
      steps,
      stop,
      totalSteps,
    ]
  )

  return (
    <TourContext.Provider value={contextValue}>
      <div
        ref={containerRef}
        data-slot="tour"
        data-state={active ? "open" : "closed"}
        className={cn(
          "relative",
          scope === "container" && "w-fit max-w-full overflow-hidden rounded-xl",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </TourContext.Provider>
  )
}

export interface TourTriggerProps extends Omit<React.ComponentProps<typeof Button>, "onClick"> {
  asChild?: boolean
  startIndex?: number
  tooltip?: React.ReactNode
  onClick?: React.MouseEventHandler<HTMLElement>
}

export function TourTrigger({
  asChild = false,
  startIndex = 0,
  tooltip,
  onClick,
  children,
  ...props
}: TourTriggerProps) {
  const { start } = useTour()

  const handleClick: React.MouseEventHandler<HTMLElement> = (event) => {
    onClick?.(event)
    if (!event.defaultPrevented) {
      start(startIndex)
    }
  }

  let triggerElement: React.ReactElement

  if (asChild && React.isValidElement<Record<string, unknown>>(children)) {
    const childOnClick = children.props.onClick as React.MouseEventHandler<HTMLElement> | undefined
    triggerElement = React.cloneElement(children, {
      "data-slot": "tour-trigger",
      onClick: (event: React.MouseEvent<HTMLElement>) => {
        childOnClick?.(event)
        handleClick(event)
      },
    })
  } else {
    triggerElement = (
      <Button
        type="button"
        data-slot="tour-trigger"
        onClick={handleClick as React.MouseEventHandler<HTMLButtonElement>}
        {...props}
      >
        {children ?? "Start tour"}
      </Button>
    )
  }

  if (!tooltip) return triggerElement

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={triggerElement} />
        <TooltipContent>{tooltip}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export interface TourContentProps
  extends Omit<
    React.ComponentProps<"div">,
    | "onAnimationStart"
    | "onDrag"
    | "onDragEnd"
    | "onDragStart"
    | "onDragEnter"
    | "onDragLeave"
    | "onDragOver"
    | "onDrop"
  > {
  showCloseButton?: boolean
  showArrow?: boolean
  showShineBorder?: boolean
  portal?: boolean
}

export function TourContent({
  className,
  children,
  showCloseButton = true,
  showArrow = true,
  showShineBorder = true,
  portal,
  ...props
}: TourContentProps) {
  const {
    active,
    step,
    stepIndex,
    scope,
    spotlight,
    spotlightPadding,
    spotlightRadius,
    closeOnOverlayClick,
    containerRef,
    dismiss,
  } = useTour()

  const context = useTour()
  const popupRef = React.useRef<HTMLDivElement>(null)
  const [measured, setMeasured] = React.useState<MeasuredBox | null>(null)
  const [popupSize, setPopupSize] = React.useState<{ width: number; height: number }>({
    width: 352,
    height: 220,
  })
  const [, setTargetTick] = React.useState(0)
  const maskId = React.useId()
  const isClient = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  const effectiveScope = portal ? "viewport" : scope
  const targetElement = active ? resolveTargetElement(step?.target) : null
  const awaitsTarget = Boolean(active && step?.target && step.type !== "dialog" && !targetElement)
  const isTooltipStep = Boolean(step && (step.type === "tooltip" || (!step.type && targetElement)) && targetElement)

  React.useEffect(() => {
    if (!active || !step?.target || targetElement) return

    let activeEffect = true
    const checkTarget = () => {
      if (!activeEffect) return
      const resolved = resolveTargetElement(step.target)
      if (resolved) {
        if (resolved instanceof HTMLElement && effectiveScope === "viewport") {
          resolved.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" })
        }
        setTargetTick((tick) => tick + 1)
      }
    }

    const frame = requestAnimationFrame(checkTarget)
    const observer = new MutationObserver(checkTarget)
    observer.observe(document.body, { childList: true, subtree: true })

    return () => {
      activeEffect = false
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [active, effectiveScope, step, targetElement])

  React.useEffect(() => {
    if (!active) return

    let activeEffect = true
    let settleFrame = 0
    const settleUntil = performance.now() + 280

    const measure = () => {
      if (!activeEffect) return
      const container = containerRef.current
      const containerRect =
        effectiveScope === "container" && container
          ? container.getBoundingClientRect()
          : {
              left: 0,
              top: 0,
              width: window.innerWidth,
              height: window.innerHeight,
            }

      if (targetElement) {
        const rect = targetElement.getBoundingClientRect()
        const nextBox: MeasuredBox = {
          left: rect.left - containerRect.left,
          top: rect.top - containerRect.top,
          width: rect.width,
          height: rect.height,
          containerWidth: containerRect.width,
          containerHeight: containerRect.height,
        }
        setMeasured((prev) => {
          if (
            prev &&
            Math.abs(prev.left - nextBox.left) < 0.5 &&
            Math.abs(prev.top - nextBox.top) < 0.5 &&
            Math.abs(prev.width - nextBox.width) < 0.5 &&
            Math.abs(prev.height - nextBox.height) < 0.5 &&
            Math.abs(prev.containerWidth - nextBox.containerWidth) < 0.5 &&
            Math.abs(prev.containerHeight - nextBox.containerHeight) < 0.5
          ) {
            return prev
          }
          return nextBox
        })
      } else if (!awaitsTarget) {
        const centerBox: MeasuredBox = {
          left: containerRect.width / 2,
          top: containerRect.height / 2,
          width: 0,
          height: 0,
          containerWidth: containerRect.width,
          containerHeight: containerRect.height,
        }
        setMeasured((prev) => {
          if (
            prev &&
            prev.width === 0 &&
            prev.height === 0 &&
            Math.abs(prev.containerWidth - centerBox.containerWidth) < 0.5 &&
            Math.abs(prev.containerHeight - centerBox.containerHeight) < 0.5
          ) {
            return prev
          }
          return centerBox
        })
      }

      if (popupRef.current) {
        const pRect = popupRef.current.getBoundingClientRect()
        if (pRect.width > 0 && pRect.height > 0) {
          setPopupSize((prev) => {
            if (
              Math.abs(prev.width - pRect.width) < 0.5 &&
              Math.abs(prev.height - pRect.height) < 0.5
            ) {
              return prev
            }
            return { width: pRect.width, height: pRect.height }
          })
        }
      }
    }

    const runSettleLoop = () => {
      measure()
      if (activeEffect && performance.now() < settleUntil) {
        settleFrame = requestAnimationFrame(runSettleLoop)
      }
    }

    const focusFrame = requestAnimationFrame(() => {
      if (popupRef.current && !popupRef.current.contains(document.activeElement)) {
        popupRef.current.focus({ preventScroll: true })
      }
    })

    settleFrame = requestAnimationFrame(runSettleLoop)
    const resizeObserver = new ResizeObserver(measure)
    if (containerRef.current) resizeObserver.observe(containerRef.current)
    if (targetElement) resizeObserver.observe(targetElement)
    if (popupRef.current) resizeObserver.observe(popupRef.current)
    window.addEventListener("resize", measure)
    window.addEventListener("scroll", measure, true)
    window.addEventListener("transitionend", measure, true)
    window.addEventListener("animationend", measure, true)

    return () => {
      activeEffect = false
      cancelAnimationFrame(focusFrame)
      cancelAnimationFrame(settleFrame)
      resizeObserver.disconnect()
      window.removeEventListener("resize", measure)
      window.removeEventListener("scroll", measure, true)
      window.removeEventListener("transitionend", measure, true)
      window.removeEventListener("animationend", measure, true)
    }
  }, [active, awaitsTarget, containerRef, effectiveScope, stepIndex, targetElement])

  const padding = step?.spotlightPadding ?? spotlightPadding
  const radius = step?.spotlightRadius ?? spotlightRadius
  const hasSpotlightTarget = Boolean(
    active && step && spotlight && isTooltipStep && measured && measured.width > 0
  )

  const cutout =
    hasSpotlightTarget && measured
      ? {
          x: Math.max(0, measured.left - padding),
          y: Math.max(0, measured.top - padding),
          width: measured.width + padding * 2,
          height: measured.height + padding * 2,
        }
      : null

  const floating =
    active && step && isTooltipStep && measured
      ? computeFloatingPosition(
          measured,
          popupSize.width,
          popupSize.height,
          step.placement ?? "bottom",
          step.sideOffset ?? 12
        )
      : null

  const fallbackWidth =
    typeof window !== "undefined" ? Math.min(352, window.innerWidth - 24) : 352
  const fallbackX =
    typeof window !== "undefined" ? Math.max(12, (window.innerWidth - fallbackWidth) / 2) : 12
  const fallbackY =
    typeof window !== "undefined" ? Math.max(12, (window.innerHeight - popupSize.height) / 2) : 12

  const cardX = floating
    ? floating.left
    : measured
      ? Math.max(12, (measured.containerWidth - popupSize.width) / 2)
      : fallbackX
  const cardY = floating
    ? floating.top
    : measured
      ? Math.max(12, (measured.containerHeight - popupSize.height) / 2)
      : fallbackY

  const stepBody = step
    ? typeof step.content === "function"
      ? step.content(context)
      : step.content
    : null

  if (!isClient) return null

  const layer = (
    <AnimatePresence>
      {active && step && (
        <motion.div
          key="tour-layer"
          data-slot="tour-layer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className={cn(
            effectiveScope === "viewport"
              ? "fixed inset-0 z-60"
              : "absolute inset-0 z-40",
            "pointer-events-none"
          )}
        >
          <div
            onClick={() => {
              if (closeOnOverlayClick) dismiss()
            }}
            className={cn(
              "absolute inset-0",
              step.allowTargetInteraction ? "pointer-events-none" : "pointer-events-auto"
            )}
          >
            <svg
              aria-hidden="true"
              className="size-full text-foreground/45 dark:text-background/75"
            >
              <defs>
                <mask id={maskId}>
                  <rect x="0" y="0" width="100%" height="100%" fill="white" />
                  {cutout && (
                    <motion.rect
                      initial={false}
                      animate={{
                        x: cutout.x,
                        y: cutout.y,
                        width: cutout.width,
                        height: cutout.height,
                      }}
                      transition={TOUR_SPRING}
                      rx={radius}
                      ry={radius}
                      fill="black"
                    />
                  )}
                </mask>
              </defs>
              <rect
                x="0"
                y="0"
                width="100%"
                height="100%"
                fill="currentColor"
                mask={`url(#${maskId})`}
              />
            </svg>
          </div>

          {cutout && (
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{
                x: cutout.x,
                y: cutout.y,
                width: cutout.width,
                height: cutout.height,
              }}
              transition={TOUR_SPRING}
              style={{ left: 0, top: 0, borderRadius: radius }}
              className="pointer-events-none absolute border-2 border-primary/70 shadow-sm ring-4 ring-primary/15"
            />
          )}

          <motion.div
            ref={popupRef}
            tabIndex={-1}
            role="dialog"
            aria-modal={isTooltipStep ? "false" : "true"}
            data-slot="tour-content"
            data-type={isTooltipStep ? "tooltip" : "dialog"}
            initial={false}
            animate={
              measured
                ? { opacity: 1, scale: 1, x: cardX, y: cardY }
                : { opacity: 0, scale: 0.96, x: cardX, y: cardY }
            }
            transition={measured ? TOUR_SPRING : { duration: 0 }}
            style={{ left: 0, top: 0 }}
            className={cn(
              "pointer-events-auto absolute z-10 w-[min(22rem,calc(100%-1.5rem))] rounded-2xl border border-border/80 bg-popover p-5 text-sm text-popover-foreground shadow-2xl outline-none",
              !measured && "pointer-events-none",
              className
            )}
            {...props}
          >
            {showShineBorder && (
              <ShineBorder
                borderWidth={1.5}
                duration={10}
                shineColor={["var(--primary)", "var(--accent)", "var(--primary)"]}
                className="z-20"
              />
            )}

            {showArrow && floating && (
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{
                  left:
                    floating.side === "top" || floating.side === "bottom"
                      ? (floating.arrowLeft ?? 24) - 6
                      : floating.side === "right"
                        ? -6
                        : popupSize.width - 7,
                  top:
                    floating.side === "left" || floating.side === "right"
                      ? (floating.arrowTop ?? 24) - 6
                      : floating.side === "bottom"
                        ? -6
                        : popupSize.height - 7,
                }}
                transition={TOUR_SPRING}
                className={cn(
                  "pointer-events-none absolute z-10 size-3 rotate-45 border-border/80 bg-popover",
                  floating.side === "bottom" && "border-t border-l",
                  floating.side === "top" && "border-r border-b",
                  floating.side === "left" && "border-t border-r",
                  floating.side === "right" && "border-b border-l"
                )}
              />
            )}

            {showCloseButton && (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={dismiss}
                aria-label="Dismiss tour"
                className="absolute top-3 right-3 z-30 text-muted-foreground hover:text-foreground"
              >
                <Icon icon={XGlassIcon} className="size-3.5" />
              </Button>
            )}

            <div className="relative z-10 flex flex-col gap-4">
              {children ?? (
                <>
                  <TourHeader>
                    <TourProgressText />
                    <TourTitle />
                    <TourDescription />
                  </TourHeader>
                  {stepBody}
                  <TourFooter />
                </>
              )}
              {children && stepBody}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  if (effectiveScope === "viewport") {
    return createPortal(layer, document.body)
  }

  return layer
}

export function TourHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <FieldGroup
      data-slot="tour-header"
      className={cn("gap-2 pr-6", className)}
      {...props}
    />
  )
}

export function TourTitle({
  className,
  children,
  ...props
}: React.ComponentProps<typeof FieldLegend>) {
  const { step } = useTour()

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={step?.id ?? "title"}
        variants={STEP_CONTENT_VARIANTS}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        <FieldLegend
          variant="legend"
          data-slot="tour-title"
          className={cn("mb-0 font-heading text-base font-semibold tracking-tight text-foreground", className)}
          {...props}
        >
          {children ?? step?.title}
        </FieldLegend>
      </motion.div>
    </AnimatePresence>
  )
}

export function TourDescription({
  className,
  children,
  ...props
}: React.ComponentProps<typeof FieldDescription>) {
  const { step } = useTour()
  const content = children ?? step?.description
  if (!content) return null

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={step?.id ?? "desc"}
        variants={STEP_CONTENT_VARIANTS}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        <FieldDescription
          data-slot="tour-description"
          className={cn("text-sm leading-relaxed text-muted-foreground", className)}
          {...props}
        >
          {content}
        </FieldDescription>
      </motion.div>
    </AnimatePresence>
  )
}

export function TourProgressText({
  className,
  showStepLabel = true,
  children,
  ...props
}: React.ComponentProps<"div"> & { showStepLabel?: boolean }) {
  const { step, stepIndex, totalSteps } = useTour()
  if (totalSteps === 0) return null

  return (
    <div
      data-slot="tour-progress-text"
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    >
      <Badge variant="outline" className="border-border/60 bg-muted/30 font-medium text-primary">
        {children ?? `${showStepLabel ? "Step " : ""}${stepIndex + 1} of ${totalSteps}`}
      </Badge>
      {step?.label ? (
        <span className="text-xs font-medium text-muted-foreground">{step.label}</span>
      ) : null}
    </div>
  )
}

export function TourProgressBar({
  className,
  ...props
}: Omit<React.ComponentProps<typeof Progress>, "value">) {
  const { progress } = useTour()

  return (
    <Progress
      data-slot="tour-progress-bar"
      value={progress}
      className={cn("w-full", className)}
      {...props}
    />
  )
}

export function TourFooter({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="tour-footer"
      className={cn("flex items-center justify-between gap-2 pt-1", className)}
      {...props}
    >
      {children ?? <TourActions />}
    </div>
  )
}

export function TourPreviousStep({
  className,
  children,
  variant = "outline",
  size = "sm",
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const context = useTour()
  const { step, isFirstStep, prev } = context
  const prevAction = step?.actions?.find((a) => a.action === "prev")

  if (step?.actions && !prevAction) {
    return <span aria-hidden="true" />
  }

  return (
    <Button
      type="button"
      data-slot="tour-previous-step"
      variant={prevAction?.variant ?? variant}
      size={size}
      disabled={prevAction?.disabled ?? isFirstStep}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        if (prevAction?.onClick) {
          prevAction.onClick(context)
        } else {
          prev()
        }
      }}
      className={cn("group/tour-prev gap-1.5", className)}
      {...props}
    >
      <Icon
        icon={ArrowLeftGlassIcon}
        className="size-3.5 transition-transform duration-200 group-hover/tour-prev:-translate-x-0.5"
      />
      <span>{children ?? prevAction?.label ?? "Back"}</span>
    </Button>
  )
}

export function TourNextStep({
  className,
  children,
  variant = "default",
  size = "sm",
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const context = useTour()
  const { step, isLastStep, next, dismiss } = context
  const primaryAction = step?.actions?.find(
    (a) => a.action === "next" || a.action === "dismiss"
  )

  const handlePress: NonNullable<React.ComponentProps<typeof Button>["onClick"]> = (
    event
  ) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    if (primaryAction?.onClick) {
      primaryAction.onClick(context)
      return
    }
    if (primaryAction?.action === "dismiss") {
      dismiss()
      return
    }
    next()
  }

  const label = children ?? primaryAction?.label ?? (isLastStep ? "Done" : "Next")

  return (
    <Button
      type="button"
      data-slot="tour-next-step"
      variant={primaryAction?.variant ?? variant}
      size={size}
      disabled={primaryAction?.disabled}
      onClick={handlePress}
      className={cn("group/tour-next ml-auto gap-1.5", className)}
      {...props}
    >
      <span>{label}</span>
      {primaryAction?.action !== "dismiss" && !isLastStep && (
        <Icon
          icon={ArrowRightGlassIcon}
          className="size-3.5 transition-transform duration-200 group-hover/tour-next:translate-x-0.5"
        />
      )}
    </Button>
  )
}

export function TourSkip({
  className,
  children,
  variant = "ghost",
  size = "sm",
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { step, dismiss } = useTour()
  if (step?.skippable === false) return null

  return (
    <Button
      type="button"
      data-slot="tour-skip"
      variant={variant}
      size={size}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) dismiss()
      }}
      className={cn("text-muted-foreground hover:text-foreground", className)}
      {...props}
    >
      {children ?? "Skip"}
    </Button>
  )
}

export function TourActions({ className, ...props }: React.ComponentProps<"div">) {
  const context = useTour()
  const { step, next, prev, dismiss, complete } = context
  const actions = step?.actions ?? [
    ...(context.isFirstStep ? [] : [{ action: "prev" as const, label: "Back" }]),
    {
      action: context.isLastStep ? ("dismiss" as const) : ("next" as const),
      label: context.isLastStep ? "Done" : "Next",
    },
  ]

  return (
    <div
      data-slot="tour-actions"
      className={cn("flex w-full items-center justify-end gap-2", className)}
      {...props}
    >
      {actions.map((item, idx) => {
        const defaultVariant =
          item.action === "prev" || item.action === "skip" ? "outline" : "default"

        return (
          <Button
            key={`${item.action}-${idx}`}
            type="button"
            size="sm"
            variant={item.variant ?? defaultVariant}
            disabled={item.disabled}
            onClick={() => {
              if (item.onClick) {
                item.onClick(context)
                return
              }
              if (item.action === "prev") prev()
              else if (item.action === "next") next()
              else if (item.action === "dismiss" || item.action === "skip") dismiss()
              else complete()
            }}
          >
            {item.label ?? item.action}
          </Button>
        )
      })}
    </div>
  )
}

export {
  Field as TourField,
  FieldDescription as TourFieldDescription,
  FieldGroup as TourFieldGroup,
  FieldLabel as TourFieldLabel,
  FieldLegend as TourFieldLegend,
}
