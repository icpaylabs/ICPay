"use client"

import type { ReactNode } from "react"
import { SWRConfig } from "swr"
import { SWR_CONFIG } from "@/constant/swr/config"

export function SwrProvider({ children }: { children: ReactNode }) {
  return <SWRConfig value={SWR_CONFIG.defaults}>{children}</SWRConfig>
}
