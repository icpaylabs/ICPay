import { cn } from "@/lib/ui/utils"

type ParticleBackgroundProps = {
  className?: string
  position?: "top" | "bottom" | "full"
  density?: "subtle" | "medium"
}

export function ParticleBackground({
  className,
  position = "top",
  density = "medium",
}: ParticleBackgroundProps) {
  const waveOpacity = density === "subtle" ? "opacity-35" : "opacity-60"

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
          "absolute inset-0 bg-[radial-gradient(circle,var(--border)_0.9px,transparent_0.9px)] bg-[size:10px_10px] opacity-30",
          position === "top" &&
            "[mask-image:linear-gradient(to_bottom,black_0%,transparent_75%)]",
          position === "bottom" &&
            "[mask-image:linear-gradient(to_top,black_0%,transparent_75%)]",
          position === "full" &&
            "[mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_85%)]"
        )}
      />

      <div
        className={cn(
          "absolute inset-x-0 bg-[radial-gradient(circle,var(--primary)_1.35px,transparent_1.35px)] bg-[size:7px_7px]",
          waveOpacity,
          position === "top" &&
            "top-0 h-28 [mask-image:radial-gradient(ellipse_26%_95%_at_12%_0%,black_25%,transparent_100%),radial-gradient(ellipse_22%_80%_at_38%_0%,black_15%,transparent_100%),radial-gradient(ellipse_28%_95%_at_64%_0%,black_25%,transparent_100%),radial-gradient(ellipse_20%_90%_at_94%_0%,black_25%,transparent_100%)]",
          position === "bottom" &&
            "bottom-0 h-28 [mask-image:radial-gradient(ellipse_26%_95%_at_12%_100%,black_25%,transparent_100%),radial-gradient(ellipse_22%_80%_at_38%_100%,black_15%,transparent_100%),radial-gradient(ellipse_28%_95%_at_64%_100%,black_25%,transparent_100%),radial-gradient(ellipse_20%_90%_at_94%_100%,black_25%,transparent_100%)]",
          position === "full" &&
            "inset-0 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_30%,black_15%,transparent_100%)]"
        )}
      />

      <div
        className={cn(
          "absolute inset-x-0 h-20 bg-gradient-to-b from-primary/10 via-primary/5 to-transparent blur-xl",
          position === "bottom" && "bottom-0 top-auto bg-gradient-to-t",
          position === "top" && "top-0"
        )}
      />
    </div>
  )
}
