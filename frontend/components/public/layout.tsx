import { PublicFooterGate } from "@/components/public/footer-gate"
import { PublicNav } from "@/components/public/nav"
import { WinterSnow } from "@/components/public/winter-snow"
import { IccronOfferBanner } from "@/components/products/iccron/offer-banner"
import { cn } from "@/lib/ui/utils"

export type PublicLayoutVariant = "content" | "wide"

export function PublicLayout({
  children,
  variant = "content",
}: {
  children: React.ReactNode
  variant?: PublicLayoutVariant
}) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <WinterSnow />
      <IccronOfferBanner />
      <PublicNav />
      <main
        className={cn(
          "flex-1",
          variant === "content" &&
            "mx-auto w-full max-w-3xl px-4 py-8 md:px-6 md:py-12 lg:max-w-4xl",
          variant === "wide" && "w-full"
        )}
      >
        {children}
      </main>
      <PublicFooterGate />
    </div>
  )
}
