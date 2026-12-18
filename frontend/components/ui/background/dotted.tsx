import { cn } from "@/lib/ui/utils"

type DottedBackgroundProps = {
  className?: string
  density?: "fine" | "normal" | "wide"
  fade?: "center" | "top" | "none"
  glow?: boolean
}

export function DottedBackground({
  className,
  density = "normal",
  fade = "center",
  glow = false,
}: DottedBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className
      )}
    >
      <div
        className={cn(
          "absolute inset-0 bg-[radial-gradient(circle,var(--border)_1px,transparent_1px)] opacity-60",
          density === "fine" && "bg-[size:12px_12px]",
          density === "normal" && "bg-[size:16px_16px]",
          density === "wide" && "bg-[size:24px_24px]",
          fade === "center" &&
            "[mask-image:radial-gradient(ellipse_80%_70%_at_50%_40%,black_30%,transparent_100%)]",
          fade === "top" &&
            "[mask-image:linear-gradient(to_bottom,black_0%,transparent_85%)]"
        )}
      />
      {glow ? (
        <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-primary/10 via-primary/5 to-transparent blur-2xl" />
      ) : null}
    </div>
  )
}
