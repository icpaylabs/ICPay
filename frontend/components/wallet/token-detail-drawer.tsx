"use client"

import { useState } from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { Icon } from "@/components/ui/icon"
import { XGlassIcon } from "@thesvg/ui-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer"
import { TokenLogo } from "@/components/token/token-logo"
import { TokenFiatHint } from "@/components/token/token-fiat-hint"
import { TokenStandardsBadge } from "@/components/token/token-standards-badge"
import { useBalanceVisibility } from "@/components/wallet/balance-visibility-provider"
import { useIsMobile } from "@/hooks/use-mobile"
import { formatTokenAmount, copyText, resolveTokenDisplayName } from "@/lib/wallet/utils"
import { icrc1Account } from "@/lib/wallet/accountId"
import {
  useDepositAddress,
  useSelfCustodyBalance,
} from "@/hooks/wallet/useWalletData"
import { useChainKeyDeposit } from "@/hooks/wallet/useChainKeyDeposit"
import { useTokenRegistry } from "@/lib/token/registry"
import { resolveTokenIcon } from "@/lib/token/icon"
import { isChainKeyLedger } from "@/services/chainkey/deposits"
import { CKBTC_LEDGER_ID } from "@/services/chainkey/constants"
import { ICP_LEDGER_ID, type TokenHolding } from "@/services/tokens"
import { useAuth } from "@/components/auth/auth-provider"
import { SelfCustodyCard } from "@/components/wallet/self-custody-card"
import { TokenHistoryList } from "@/components/token/token-history-list"
import { BtcWithdrawalList } from "@/components/chainkey/btc-withdrawal-list"
import {
  DepositAddressCard,
  DepositQrBlock,
} from "@/components/deposit/deposit-address-card"
import { ChainKeyDepositPanel } from "@/components/chainkey/chain-key-deposit-panel"

type TokenDetailDrawerProps = {
  token: TokenHolding | null
  open: boolean
  onOpenChange: (open: boolean) => void
  initialTab?: "activity" | "deposit"
}

export function TokenDetailDrawer({
  token,
  open,
  onOpenChange,
  initialTab = "activity",
}: TokenDetailDrawerProps) {
  const t = useTranslations("token")
  const isMobile = useIsMobile()
  const { identity } = useAuth()
  const registry = useTokenRegistry()
  const { hidden } = useBalanceVisibility()

  const [activeTab, setActiveTab] = useState<"activity" | "deposit">(initialTab)

  const selfCustody = useSelfCustodyBalance(token?.ledgerId || null)
  const { data: deposit, isLoading: depositLoading } = useDepositAddress()
  const { deposit: chainKeyDeposit } = useChainKeyDeposit(token?.ledgerId || null)

  if (!token) return null

  const tokenIcon = resolveTokenIcon(token.ledgerId, token.logo, registry)
  const displayName = resolveTokenDisplayName(token.symbol, token.name)
  const icrcAddress = deposit
    ? icrc1Account(deposit.address.owner, deposit.address.subaccount[0])
    : ""
  const isIcp = token.ledgerId === ICP_LEDGER_ID

  const handleClose = () => {
    onOpenChange(false)
  }

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        if (!next) handleClose()
        else onOpenChange(next)
      }}
      showSwipeHandle={isMobile}
      swipeDirection={isMobile ? "down" : "right"}
    >
      <DrawerContent className="max-h-[min(100dvh,720px)] sm:max-h-none sm:max-w-md md:max-w-lg border-border/60 bg-card p-0 focus:outline-none">
        <div className="flex shrink-0 items-center justify-between border-b border-border/60 px-5 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <TokenLogo token={token} className="size-6 shrink-0" />
            <div className="min-w-0">
              <DrawerTitle className="truncate text-sm font-semibold text-foreground">
                {displayName !== token.symbol
                  ? `${displayName} (${token.symbol})`
                  : token.symbol}
              </DrawerTitle>
              <DrawerDescription className="sr-only">
                {token.symbol} on-chain token drawer
              </DrawerDescription>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="size-8 shrink-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            onClick={handleClose}
            aria-label="Close drawer"
          >
            <Icon icon={XGlassIcon} className="size-4" strokeWidth={2} />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-6">
          <div className="flex flex-col items-center gap-2 text-center pt-1">
                  <TokenLogo token={token} className="size-16 shadow-xs" />
                  <div className="space-y-0.5">
                    <p className="text-3xl font-extrabold tracking-tight tabular-nums text-foreground sm:text-4xl">
                      {hidden ? "••••••" : formatTokenAmount(token.balance, token.decimals, token.decimals)}
                    </p>
                    <p className="text-xs font-medium text-muted-foreground">
                      {displayName} · {token.symbol}
                    </p>
                  </div>
                  <TokenFiatHint
                    ledgerId={token.ledgerId}
                    amount={token.balance}
                    decimals={token.decimals}
                    className="text-sm font-medium text-muted-foreground tabular-nums"
                  />
                  <div className="pt-0.5">
                    <TokenStandardsBadge ledgerId={token.ledgerId} />
                  </div>
                </div>

                <div className="pt-1">
                  <ButtonGroup className="w-full">
                    <Button
                      variant="default"
                      size="sm"
                      nativeButton={false}
                      render={
                        <Link
                          href={`/transfer?token=${encodeURIComponent(token.ledgerId)}`}
                          prefetch
                          onClick={handleClose}
                        />
                      }
                      className="flex-1 h-9 text-xs font-semibold cursor-pointer"
                    >
                      {t("send")}
                    </Button>

                    <Button
                      variant={activeTab === "deposit" ? "secondary" : "outline"}
                      size="sm"
                      type="button"
                      onClick={() => setActiveTab(activeTab === "deposit" ? "activity" : "deposit")}
                      className="flex-1 h-9 text-xs font-semibold cursor-pointer border-border/80"
                    >
                      {t("deposit")}
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      nativeButton={false}
                      render={<Link href={`/trade?from=${encodeURIComponent(token.ledgerId)}`} prefetch />}
                      className="flex-1 h-9 text-xs font-semibold cursor-pointer border-border/80"
                    >
                      {t("swap")}
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      nativeButton={false}
                      render={
                        <a
                          href={`https://app.icpswap.com/swap?input=ryjl3-tyaaa-aaaaa-aaaba-cai&output=${encodeURIComponent(token.ledgerId)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                      className="flex-1 h-9 text-xs font-semibold cursor-pointer border-border/80"
                    >
                      Market
                    </Button>
                  </ButtonGroup>
                </div>

                <Tabs
                  value={activeTab}
                  onValueChange={(val) => setActiveTab(val as "activity" | "deposit")}
                  className="w-full pt-1"
                >
                  <TabsList className="grid w-full grid-cols-2 rounded-xl bg-muted/50 p-1">
                    <TabsTrigger
                      value="activity"
                      className="rounded-lg py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      {t("historyTitle")}
                    </TabsTrigger>
                    <TabsTrigger
                      value="deposit"
                      className="rounded-lg py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      {t("depositTitle")}
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="activity" className="mt-4 space-y-4">
                    {selfCustody !== undefined && selfCustody > 0n && (
                      <SelfCustodyCard token={token} balance={selfCustody} />
                    )}

                    {token.ledgerId === CKBTC_LEDGER_ID ? (
                      <BtcWithdrawalList ledgerId={token.ledgerId} />
                    ) : null}

                    <div className="rounded-(--radius) border border-border/60 bg-muted/15 overflow-hidden">
                      <TokenHistoryList key={token.ledgerId} token={token} />
                    </div>
                  </TabsContent>

                  <TabsContent value="deposit" className="mt-4 space-y-4">
                    {depositLoading || !icrcAddress ? (
                      <div className="flex flex-col items-center gap-4 rounded-(--radius) border border-border/60 bg-card p-6 shadow-xs">
                        <Skeleton className="size-44 rounded-(--radius)" />
                        <div className="w-full space-y-2">
                          <Skeleton className="h-3.5 w-24 rounded-md" />
                          <Skeleton className="h-10 w-full rounded-(--radius)" />
                        </div>
                        <Skeleton className="h-3.5 w-56 rounded-md" />
                      </div>
                    ) : chainKeyDeposit ? (
                      <Tabs defaultValue="icpay" className="w-full gap-0">
                        <TabsList variant="line" className="w-full justify-center border-b border-border">
                          <TabsTrigger value="icpay" className="flex-1 text-xs">
                            {t("depositIcpayTab")}
                          </TabsTrigger>
                          <TabsTrigger value="native" className="flex-1 text-xs">
                            {chainKeyDeposit.asset}
                          </TabsTrigger>
                        </TabsList>
                        <TabsContent value="icpay" className="mt-4 space-y-3">
                          <DepositAddressCard
                            accountId={isIcp ? deposit?.accountId : undefined}
                            icrcAddress={icrcAddress}
                            principal={identity?.getPrincipal().toText()}
                            logo={tokenIcon}
                            onCopy={copyText}
                          />
                        </TabsContent>
                        <TabsContent value="native" className="mt-4 space-y-3">
                          <p className="text-center text-xs leading-relaxed text-muted-foreground">
                            {t("depositNativeNote", {
                              asset: chainKeyDeposit.asset,
                              network: chainKeyDeposit.asset === "BTC" ? "Bitcoin" : "Ethereum",
                              symbol: token.symbol,
                            })}
                          </p>
                          <DepositQrBlock
                            value={chainKeyDeposit.address}
                            logo={tokenIcon}
                            onCopy={copyText}
                          />
                          {isChainKeyLedger(token.ledgerId) ? (
                            <ChainKeyDepositPanel ledgerId={token.ledgerId} />
                          ) : null}
                        </TabsContent>
                      </Tabs>
                    ) : (
                      <div className="space-y-3">
                        <DepositAddressCard
                          accountId={isIcp ? deposit?.accountId : undefined}
                          icrcAddress={icrcAddress}
                          principal={identity?.getPrincipal().toText()}
                          logo={tokenIcon}
                          onCopy={copyText}
                        />
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
