import { cn } from "@/lib/ui/utils"

type TextureBackgroundProps = {
  className?: string
  variant?: "dots" | "grid"
}

export function TextureBackground({
  className,
  variant = "dots",
}: TextureBackgroundProps) {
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
          "absolute inset-0 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_40%,black_30%,transparent_100%)]",
          variant === "dots" &&
            "bg-[radial-gradient(circle,var(--border)_1px,transparent_1px)] bg-[size:18px_18px] opacity-55",
          variant === "grid" &&
            "bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:36px_36px] opacity-30"
        )}
      />
    </div>
  )
}
