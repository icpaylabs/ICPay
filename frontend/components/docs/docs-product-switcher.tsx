"use client"

import Image from "next/image"
import { icbucketUrl } from "@/lib/icbucket/bucket"
import { useRouter } from "next/navigation"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"

type DocsProductId = "bucket" | "cron"

const DOCS_PRODUCTS: Record<
  DocsProductId,
  {
    label: string
    version: string
    href: string
    logo: string
  }
> = {
  bucket: {
    label: "ICBucket",
    version: "v1.0",
    href: "/bucket/docs",
    logo: icbucketUrl("images/logo/icbucket/icbucket.png"),
  },
  cron: {
    label: "icCron",
    version: "v1.0",
    href: "/cron/docs",
    logo: icbucketUrl("images/logo/iccron/iccron.png"),
  },
}

interface DocsProductSwitcherProps {
  current: DocsProductId
}

export function DocsProductSwitcher({ current }: DocsProductSwitcherProps) {
  const router = useRouter()
  const active = DOCS_PRODUCTS[current]

  const handleValueChange = (value: DocsProductId | null) => {
    if (!value || value === current) return
    router.push(DOCS_PRODUCTS[value].href)
  }

  return (
    <Select value={current} onValueChange={handleValueChange}>
      <SelectTrigger
        aria-label="Switch documentation product"
        className="h-auto w-full rounded-xl border-border/60 bg-card/50 px-2.5 py-2 text-sm font-semibold text-foreground hover:bg-muted/60 cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-card overflow-hidden">
            <Image
              src={active.logo}
              alt={active.label}
              width={28}
              height={28}
              className="size-5 object-contain"
            />
          </div>
          <span className="truncate">{active.label}</span>
          <span className="rounded border border-border/60 bg-muted/40 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
            {active.version}
          </span>
        </div>
      </SelectTrigger>
      <SelectContent align="start" className="min-w-[200px]">
        {(Object.entries(DOCS_PRODUCTS) as [DocsProductId, (typeof DOCS_PRODUCTS)[DocsProductId]][]).map(
          ([id, product]) => (
            <SelectItem key={id} value={id} className="cursor-pointer">
              <div className="flex items-center gap-2">
                <div className="flex size-5 shrink-0 items-center justify-center rounded border border-border/60 bg-card overflow-hidden">
                  <Image
                    src={product.logo}
                    alt={product.label}
                    width={20}
                    height={20}
                    className="size-3.5 object-contain"
                  />
                </div>
                <span className="font-medium">{product.label}</span>
                <span className="font-mono text-[10px] text-muted-foreground">
                  {product.version}
                </span>
              </div>
            </SelectItem>
          )
        )}
      </SelectContent>
    </Select>
  )
}
