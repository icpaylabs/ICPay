import * as React from "react"
import { cn } from "@/lib/ui/utils"

export type TextureType =
  | "dots"
  | "grid"
  | "noise"
  | "crosshatch"
  | "diagonal"
  | "scatteredDots"
  | "halftone"
  | "triangular"
  | "chevron"
  | "paperGrain"
  | "horizontalLines"
  | "verticalLines"

export interface TextureOverlayProps extends React.ComponentProps<"div"> {
  texture: TextureType
  opacity?: number
}

const TEXTURE_STYLES: Record<TextureType, React.CSSProperties> = {
  dots: {
    backgroundImage:
      "radial-gradient(circle at center, var(--border) 1px, transparent 1px)",
    backgroundSize: "16px 16px",
  },
  grid: {
    backgroundImage:
      "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
    backgroundSize: "24px 24px",
  },
  noise: {
    backgroundImage:
      "radial-gradient(var(--border) 1px, transparent 0), radial-gradient(var(--muted-foreground) 0.5px, transparent 0)",
    backgroundSize: "12px 12px",
    backgroundPosition: "0 0, 6px 6px",
  },
  crosshatch: {
    backgroundImage:
      "repeating-linear-gradient(45deg, var(--border) 0, var(--border) 1px, transparent 0, transparent 12px), repeating-linear-gradient(-45deg, var(--border) 0, var(--border) 1px, transparent 0, transparent 12px)",
  },
  diagonal: {
    backgroundImage:
      "repeating-linear-gradient(-45deg, var(--border) 0, var(--border) 1px, transparent 0, transparent 12px)",
  },
  scatteredDots: {
    backgroundImage:
      "radial-gradient(var(--border) 1px, transparent 1px), radial-gradient(var(--border) 1px, transparent 1px)",
    backgroundSize: "24px 24px",
    backgroundPosition: "0 0, 12px 12px",
  },
  halftone: {
    backgroundImage:
      "radial-gradient(circle at center, var(--border) 1.5px, transparent 1.5px)",
    backgroundSize: "10px 10px",
  },
  triangular: {
    backgroundImage:
      "linear-gradient(30deg, var(--border) 1px, transparent 1px), linear-gradient(150deg, var(--border) 1px, transparent 1px)",
    backgroundSize: "20px 34px",
  },
  chevron: {
    backgroundImage:
      "linear-gradient(135deg, var(--border) 25%, transparent 25%), linear-gradient(225deg, var(--border) 25%, transparent 25%)",
    backgroundSize: "24px 24px",
  },
  paperGrain: {
    backgroundImage:
      "repeating-radial-gradient(circle at 0 0, transparent 0, var(--border) 1px, transparent 2px, transparent 8px)",
    backgroundSize: "16px 16px",
  },
  horizontalLines: {
    backgroundImage:
      "repeating-linear-gradient(to bottom, var(--border) 0, var(--border) 1px, transparent 1px, transparent 12px)",
  },
  verticalLines: {
    backgroundImage:
      "repeating-linear-gradient(to right, var(--border) 0, var(--border) 1px, transparent 1px, transparent 12px)",
  },
}

export function TextureOverlay({
  texture,
  opacity = 1,
  className,
  style,
  ...props
}: TextureOverlayProps) {
  return (
    <div
      aria-hidden="true"
      data-slot="texture-overlay"
      style={{
        ...TEXTURE_STYLES[texture],
        opacity,
        ...style,
      }}
      className={cn("pointer-events-none absolute inset-0", className)}
      {...props}
    />
  )
}
