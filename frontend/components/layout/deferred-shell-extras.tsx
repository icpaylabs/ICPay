"use client"

import dynamic from "next/dynamic"

const IncomingBalanceNotifier = dynamic(
  () =>
    import("@/components/wallet/incoming-balance-notifier").then(
      (m) => m.IncomingBalanceNotifier
    ),
  { ssr: false }
)

const Toaster = dynamic(
  () => import("@/components/ui/toast").then((m) => m.Toaster),
  { ssr: false }
)

export function DeferredShellExtras() {
  return (
    <>
      <IncomingBalanceNotifier />
      <Toaster />
    </>
  )
}
