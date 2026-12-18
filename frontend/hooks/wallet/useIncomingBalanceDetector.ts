"use client"

import { useEffect, useRef } from "react"
import { useSWRConfig } from "swr"
import { Principal } from "@icp-sdk/core/principal"
import { IcrcLedgerCanister } from "@icp-sdk/canisters/ledger/icrc"
import { useAuth } from "@/components/auth/auth-provider"
import { useDepositAddress, useTokenHoldings, useRefreshWallet } from "@/hooks/wallet/useWalletData"
import { custodialSubaccount, ICP_LEDGER_ID, ICPAY_LEDGER_ID, PINNED_LEDGER_IDS } from "@/services/tokens"
import { createAgent } from "@/services/icp"
import { LEDGER_QUERY_CONCURRENCY, mapWithConcurrency } from "@/lib/async/concurrency"
import { formatTokenAmount } from "@/lib/wallet/utils"
import { playSuccessChime } from "@/lib/ui/successChime"
import { toast } from "@/components/ui/toast"
import { syncDeposits } from "@/services/deposit/deposit"
import type { DashboardData, TransactionPublic } from "@/services/types"
import { idbDelete } from "@/lib/cache/idbCache"
import { cachedBalanceMap, setHoldingsBalances } from "@/lib/wallet/holdingsCache"
import { walletKey } from "@/lib/wallet/walletCache"

const POLL_INTERVAL_MS = 4000

export type BalanceCheckResult = {
  ledgerId: string
  symbol: string
  decimals: number
  delta: bigint
}

export function detectBalanceIncreases(
  previousMap: Map<string, bigint>,
  currentMap: Map<string, bigint>,
  metaMap: Map<string, { symbol: string; decimals: number }>
): BalanceCheckResult[] {
  const increases: BalanceCheckResult[] = []

  for (const [ledgerId, current] of currentMap.entries()) {
    const prev = previousMap.get(ledgerId)
    if (prev !== undefined && current > prev) {
      const delta = current - prev
      const meta = metaMap.get(ledgerId) ?? {
        symbol: ledgerId === ICP_LEDGER_ID ? "ICP" : ledgerId === ICPAY_LEDGER_ID ? "ICPAY" : "Tokens",
        decimals: 8,
      }
      increases.push({
        ledgerId,
        symbol: meta.symbol,
        decimals: meta.decimals,
        delta,
      })
    }
  }

  return increases
}

export function useIncomingBalanceDetector() {
  const { identity } = useAuth()
  const { mutate: swrMutate } = useSWRConfig()
  const { data: deposit } = useDepositAddress()
  const { holdings } = useTokenHoldings()
  const refreshWallet = useRefreshWallet()

  const custodian = deposit?.address.owner
  const previousBalancesRef = useRef<Map<string, bigint> | null>(null)
  const isPollingRef = useRef(false)
  const holdingsRef = useRef(holdings)

  useEffect(() => {
    holdingsRef.current = holdings
  }, [holdings])

  useEffect(() => {
    if (!identity || !custodian) {
      previousBalancesRef.current = null
      return
    }

    const principal = identity.getPrincipal()
    const subaccount = custodialSubaccount(principal)

    let isCancelled = false

    const poll = async () => {
      if (isCancelled || isPollingRef.current) return
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        return
      }

      isPollingRef.current = true

      try {
        const agent = await createAgent(identity)
        const currentHoldings = holdingsRef.current
        const metaMap = new Map<string, { symbol: string; decimals: number }>()

        metaMap.set(ICP_LEDGER_ID, { symbol: "ICP", decimals: 8 })
        metaMap.set(ICPAY_LEDGER_ID, { symbol: "ICPAY", decimals: 8 })
        metaMap.set("mxzaz-hqaaa-aaaar-qaada-cai", { symbol: "ckBTC", decimals: 8 })
        metaMap.set("ss2fx-dyaaa-aaaar-qacoq-cai", { symbol: "ckETH", decimals: 18 })
        metaMap.set("xevnm-gaaaa-aaaar-qafnq-cai", { symbol: "ckUSDC", decimals: 6 })
        metaMap.set("cngnf-vqaaa-aaaar-qag4q-cai", { symbol: "ckUSDT", decimals: 6 })

        const ledgerIdsSet = new Set<string>(PINNED_LEDGER_IDS)
        for (const h of currentHoldings) {
          ledgerIdsSet.add(h.ledgerId)
          metaMap.set(h.ledgerId, {
            symbol: h.symbol || "Tokens",
            decimals: h.decimals ?? 8,
          })
        }

        const ledgerIds = Array.from(ledgerIdsSet)

        const queryResults = await mapWithConcurrency(
          ledgerIds,
          LEDGER_QUERY_CONCURRENCY,
          async (ledgerId): Promise<[string, bigint | null]> => {
            try {
              const canister = IcrcLedgerCanister.create({
                agent,
                canisterId: Principal.fromText(ledgerId),
              })
              const bal = await canister.balance({
                owner: custodian,
                subaccount,
                certified: false,
              })
              return [ledgerId, bal]
            } catch {
              return [ledgerId, null]
            }
          }
        )

        if (isCancelled) return

        const currentMap = new Map<string, bigint>()
        for (const [id, bal] of queryResults) {
          if (bal !== null) {
            currentMap.set(id, bal)
          } else if (previousBalancesRef.current?.has(id)) {
            currentMap.set(id, previousBalancesRef.current.get(id)!)
          }
        }

        const syncLiveBalancesToCache = (p: string) => {
          setHoldingsBalances(p, currentMap)
          for (const [id, bal] of currentMap.entries()) {
            const tokenKey = walletKey(identity, "token-balance", id)
            if (tokenKey) void swrMutate(tokenKey, bal, { revalidate: false })
          }
          void swrMutate(
            (key) =>
              Array.isArray(key) &&
              key[0] === "token-balances" &&
              key[key.length - 1] === p,
            (prev?: Map<string, bigint>) => {
              const next = new Map(prev)
              for (const [id, bal] of currentMap.entries()) {
                next.set(id, bal)
              }
              return next
            },
            { revalidate: false }
          )
        }

        const p = identity.getPrincipal().toText()

        const handleIncreases = (increases: BalanceCheckResult[]) => {
          playSuccessChime()
          for (const inc of increases) {
            const formatted = formatTokenAmount(inc.delta, inc.decimals, 4)
            const title = `+${formatted} ${inc.symbol} Received successfully`
            const description = "Your balance has been updated."

            toast.success(title, {
              description,
              duration: 6000,
            })

            if (
              typeof window !== "undefined" &&
              "Notification" in window &&
              Notification.permission === "granted" &&
              localStorage.getItem("icpay_device_notifications") !== "false"
            ) {
              try {
                new Notification(title, {
                  body: description,
                  icon: "/images/logo/icpay-logo.png",
                })
              } catch {}
            }
          }

          syncLiveBalancesToCache(p)

          void Promise.allSettled(
            increases.map((inc) => syncDeposits(identity, inc.ledgerId))
          ).then((results) => {
            const newTxs: TransactionPublic[] = []
            for (const r of results) {
              if (r.status === "fulfilled" && "ok" in r.value) {
                newTxs.push(r.value.ok)
              }
            }
            if (newTxs.length > 0) {
              const dashKey = walletKey(identity, "dashboard", ICP_LEDGER_ID)
              if (dashKey) {
                void swrMutate(
                  dashKey,
                  (prev: DashboardData | undefined) => {
                    if (!prev) return prev
                    const existingIds = new Set(prev.recentTransactions.map((t) => t.id))
                    const fresh = newTxs.filter((t) => !existingIds.has(t.id))
                    if (fresh.length === 0) return prev
                    return {
                      ...prev,
                      recentTransactions: [...fresh, ...prev.recentTransactions].slice(0, 20),
                    }
                  },
                  { revalidate: false }
                )
              }
              for (const pageSize of ["20", "50"]) {
                const txKey = walletKey(identity, "transactions", "0", pageSize)
                if (txKey) {
                  void swrMutate(
                    txKey,
                    (prev: { items: TransactionPublic[]; total: bigint } | undefined) => {
                      if (!prev) return prev
                      const existingIds = new Set(prev.items.map((t) => t.id))
                      const fresh = newTxs.filter((t) => !existingIds.has(t.id))
                      if (fresh.length === 0) return prev
                      return {
                        items: [...fresh, ...prev.items].slice(0, Number(pageSize)),
                        total: prev.total + BigInt(fresh.length),
                      }
                    },
                    { revalidate: false }
                  )
                }
              }
            }
          }).finally(() => {
            if (typeof window !== "undefined") {
              try {
                localStorage.removeItem(`icpay:wallet:dashboard:${p}`)
              } catch {}
            }
            void idbDelete(`icpay:wallet:txs:${p}:0:20`)
            void idbDelete(`icpay:wallet:txs:${p}:0:50`)
            refreshWallet()
          })
        }

        if (previousBalancesRef.current === null) {
          previousBalancesRef.current = currentMap
          const cached = cachedBalanceMap(p)
          const hasDiff = Array.from(currentMap.entries()).some(
            ([id, bal]) => cached.get(id) !== bal
          )
          if (hasDiff) {
            syncLiveBalancesToCache(p)
          }
          if (cached.size > 0) {
            const initialIncreases = detectBalanceIncreases(cached, currentMap, metaMap)
            if (initialIncreases.length > 0) {
              handleIncreases(initialIncreases)
            }
          }
        } else {
          const increases = detectBalanceIncreases(
            previousBalancesRef.current,
            currentMap,
            metaMap
          )

          if (increases.length > 0) {
            handleIncreases(increases)
          }

          previousBalancesRef.current = currentMap
        }
      } catch {
      } finally {
        isPollingRef.current = false
      }
    }

    void poll()
    const timer = setInterval(() => {
      void poll()
    }, POLL_INTERVAL_MS)

    const handleVisibilityChange = () => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        void poll()
      }
    }

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibilityChange)
    }

    return () => {
      isCancelled = true
      clearInterval(timer)
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityChange)
      }
      isPollingRef.current = false
    }
  }, [identity, custodian, refreshWallet, swrMutate])
}
