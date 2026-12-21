"use client"

import { useTranslations } from "next-intl"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { CommunityAvatar } from "@/components/community/community-avatar"
import { useLiveBalance } from "@/hooks/wallet/useWalletData"
import { formatCommunityPriceE8s } from "@/lib/community/format"
import {
  isCommunityPaid,
  type CommunityChannelPublic,
} from "@/services/community/community"

export function CommunityJoinConfirmDrawer({
  channel,
  open,
  onOpenChange,
  busy,
  error,
  onConfirm,
}: {
  channel: CommunityChannelPublic | null
  open: boolean
  onOpenChange: (open: boolean) => void
  busy: boolean
  error: string | null
  onConfirm: () => void | Promise<void>
}) {
  const t = useTranslations("community")
  const tc = useTranslations("common")
  const tb = useTranslations("bucket")
  const liveBalance = useLiveBalance()

  if (!channel) return null

  const paid = isCommunityPaid(channel.access)
  const insufficient =
    paid &&
    liveBalance !== undefined &&
    channel.priceE8s > 0n &&
    liveBalance < channel.priceE8s

  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent>
        <DrawerHeader>
          <div className="mb-1 flex justify-center">
            <CommunityAvatar
              seed={channel.slug}
              name={channel.name}
              slug={channel.slug}
              className="size-14"
              pixelSize={128}
            />
          </div>
          <DrawerTitle className="text-center">{channel.name}</DrawerTitle>
          <DrawerDescription className="text-center">
            {paid
              ? t("confirmJoinPrice", {
                  name: channel.name,
                  price: formatCommunityPriceE8s(channel.priceE8s),
                })
              : t("confirmJoin")}
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter className="gap-2">
          {insufficient && (
            <Alert variant="destructive">
              <AlertTitle>{tb("insufficientBalance")}</AlertTitle>
              <AlertDescription>
                {t("payToJoin", { price: formatCommunityPriceE8s(channel.priceE8s) })}
              </AlertDescription>
            </Alert>
          )}
          <Button
            className="h-12 w-full rounded-full text-base font-semibold"
            disabled={busy || insufficient}
            onClick={() => {
              if (!insufficient) void onConfirm()
            }}
          >
            {busy
              ? t("joining")
              : paid
                ? t("payToJoin", { price: formatCommunityPriceE8s(channel.priceE8s) })
                : t("confirmAndPay")}
          </Button>
          <Button
            variant="ghost"
            className="w-full rounded-full"
            onClick={() => onOpenChange(false)}
            disabled={busy}
          >
            {tc("cancel")}
          </Button>
          {error && <p className="text-center text-xs text-destructive">{error}</p>}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
