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
        className="h-auto w-full border-0 bg-transparent px-1 py-1 text-base font-semibold text-foreground shadow-none hover:bg-muted/40 cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Image
            src={active.logo}
            alt={active.label}
            width={24}
            height={24}
            className="size-6 shrink-0 object-contain"
          />
          <span className="truncate">{active.label}</span>
        </div>
      </SelectTrigger>
      <SelectContent align="start" className="min-w-[200px]">
        {(Object.entries(DOCS_PRODUCTS) as [DocsProductId, (typeof DOCS_PRODUCTS)[DocsProductId]][]).map(
          ([id, product]) => (
            <SelectItem key={id} value={id} className="cursor-pointer">
              <div className="flex items-center gap-2">
                <Image
                  src={product.logo}
                  alt={product.label}
                  width={16}
                  height={16}
                  className="size-4 shrink-0 object-contain"
                />
                <span className="font-medium">{product.label}</span>
              </div>
            </SelectItem>
          )
        )}
      </SelectContent>
    </Select>
  )
}
