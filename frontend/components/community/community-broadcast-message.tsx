"use client"

import { memo, useState } from "react"
import { motion } from "motion/react"
import { useTranslations } from "next-intl"
import { CommunityIcon } from "@/components/community/community-icon"
import { CommunityMessageContent } from "@/components/community/community-message-content"
import { IcpPriceTicket } from "@/components/community/icpPrice/ticket"
import { messageMentionsIcp } from "@/lib/community/icpPriceTrigger"
import { CommunityReactionPicker } from "@/components/community/community-reaction-picker"
import { CommunityReactionRow } from "@/components/community/community-reaction-row"
import { Bubble, BubbleContent, BubbleReactions } from "@/components/ui/bubble"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { Message, MessageContent, MessageFooter } from "@/components/ui/message"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { channelMessageUrl } from "@/lib/community/messageLink"
import { formatMessageTime } from "@/lib/community/format"
import { myReactionCode, type ReactionCode } from "@/lib/community/reactions"
import type { PendingMessage } from "@/lib/community/pendingMessage"
import { cn } from "@/lib/ui/utils"
import type { CommunityMessagePublic } from "@/services/community/community"

export function PendingBroadcastMessage({ pending }: { pending: PendingMessage }) {
  const t = useTranslations("community")
  const time = formatMessageTime(pending.createdAt)
  const sending = pending.status === "sending"
  const failed = pending.status === "failed"
  const showIcpTicket = messageMentionsIcp(pending.text)

  return (
    <Message className="px-3 py-1 animate-in fade-in slide-in-from-bottom-1 duration-200">
      <MessageContent>
        <Bubble
          variant="outline"
          className={cn(sending && "opacity-90", failed && "border-destructive/40")}
        >
          <BubbleContent>
            <CommunityMessageContent text={pending.text} />
          </BubbleContent>
        </Bubble>
        {showIcpTicket ? (
          <div className="mt-1.5 w-fit max-w-full">
            <IcpPriceTicket />
          </div>
        ) : null}
        <MessageFooter className="gap-1.5">
          {sending && <Spinner className="size-3" />}
          {failed && <span className="text-destructive">{t("postFailed")}</span>}
          <span>{time}</span>
        </MessageFooter>
      </MessageContent>
    </Message>
  )
}

export const BroadcastMessage = memo(function BroadcastMessage({
  message,
  channelSlug,
  pinned = false,
  delivered = false,
  highlighted = false,
  isOwner = false,
  canReact = false,
  canForward = false,
  onPin,
  onDelete,
  onReact,
  onForward,
}: {
  message: CommunityMessagePublic
  channelSlug: string
  pinned?: boolean
  delivered?: boolean
  highlighted?: boolean
  isOwner?: boolean
  canReact?: boolean
  canForward?: boolean
  onPin?: (messageId: bigint) => Promise<void>
  onDelete?: (messageId: bigint) => Promise<void>
  onReact?: (messageId: bigint, code: ReactionCode) => Promise<void>
  onForward?: () => void
}) {
  const t = useTranslations("community")
  const time = formatMessageTime(message.createdAt)
  const [busy, setBusy] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const canManage = isOwner && (onPin || onDelete)
  const canInteract = canReact || canManage
  const hasReactions = (message.reactions?.length ?? 0) > 0
  const showIcpTicket = messageMentionsIcp(message.text)

  const run = async (fn?: () => Promise<void>) => {
    if (!fn || busy) return
    setBusy(true)
    try {
      await fn()
    } finally {
      setBusy(false)
    }
  }

  const react = (code: ReactionCode) => {
    if (!onReact || myReactionCode(message) === code) return
    void onReact(message.id, code)
  }

  const copyMessageText = async () => {
    await navigator.clipboard.writeText(message.text)
    toast.success("Message copied to clipboard")
  }

  const copyMessageLink = async () => {
    await navigator.clipboard.writeText(channelMessageUrl(channelSlug, message.id))
    toast.success("Link copied to clipboard")
  }

  const handleDelete = () => {
    if (!onDelete || deleting) return
    setDeleting(true)
    window.setTimeout(() => {
      void onDelete(message.id)
        .then(() => {
          toast.add({
            title: "Message deleted",
            type: "success",
          })
        })
        .catch(() => {
          setDeleting(false)
          toast.add({
            title: "Failed to delete message",
            type: "error",
          })
        })
    }, 160)
  }

  const footerParts = [
    deleting ? t("deleting") : null,
    delivered && !deleting ? t("delivered") : null,
    time,
  ].filter(Boolean)

  const bubble = (
    <Bubble
      variant="outline"
      className={cn(
        "max-w-full sm:max-w-[min(100%,38rem)] transition-shadow duration-300 *:data-[slot=bubble-content]:border-border/50 *:data-[slot=bubble-content]:bg-card/25",
        deleting && "pointer-events-none scale-[0.98] opacity-40"
      )}
    >
      <BubbleContent
        className={cn(
          "flex flex-wrap items-end gap-x-3 gap-y-1",
          highlighted &&
            "border-transparent shadow-[0_10px_28px_-8px_rgba(15,23,42,0.28)] dark:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.55)]"
        )}
      >
        <div className="min-w-0 flex-1">
          <CommunityMessageContent text={message.text} />
        </div>
        {(footerParts.length > 0 || !deleting) && (
          <div className="ml-auto flex shrink-0 items-center gap-1 text-[10px] leading-none text-muted-foreground">
            {!deleting && <CommunityIcon name="checkCheck" size={13} className="text-success" />}
            <span>{footerParts.join(" · ")}</span>
          </div>
        )}
      </BubbleContent>
      {canReact && hasReactions && (
        <BubbleReactions aria-label="Message reactions">
          <CommunityReactionRow
            reactions={message.reactions}
            myReaction={message.myReaction}
            onToggle={react}
            inline
          />
        </BubbleReactions>
      )}
    </Bubble>
  )

  const body = (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.14, ease: "easeOut" }}
    >
      <Message className="px-2.5 py-1 sm:px-4" data-message-id={message.id.toString()}>
      <MessageContent>
        {canInteract ? (
          <ContextMenu>
            <ContextMenuTrigger render={<div className="w-fit max-w-full" />}>
              <div className="w-fit max-w-full">
                {bubble}
                {showIcpTicket ? (
                  <div className="mt-1.5 w-fit max-w-full">
                    <IcpPriceTicket />
                  </div>
                ) : null}
              </div>
            </ContextMenuTrigger>
            <ContextMenuContent className="w-56 max-w-[calc(100vw-2rem)]">
              {canReact && onReact && (
                <>
                  <CommunityReactionPicker onPick={react} activeCode={myReactionCode(message)} />
                  <ContextMenuSeparator />
                </>
              )}
              <ContextMenuGroup>
                <ContextMenuItem onClick={() => void copyMessageText()}>
                  <CommunityIcon name="copy" size={16} />
                  {t("copyText")}
                </ContextMenuItem>
                <ContextMenuItem onClick={() => void copyMessageLink()}>
                  <CommunityIcon name="share" size={16} />
                  {t("copyMessageLink")}
                </ContextMenuItem>
                {canForward && onForward && (
                  <ContextMenuItem onClick={onForward}>
                    <CommunityIcon name="forward" size={16} />
                    {t("forward")}
                  </ContextMenuItem>
                )}
                {canManage && onPin && (
                  <ContextMenuItem
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        await onPin(message.id)
                      })
                    }
                  >
                    <CommunityIcon name="pin" size={16} />
                    {pinned ? t("unpin") : t("pin")}
                  </ContextMenuItem>
                )}
              </ContextMenuGroup>
              {canManage && onDelete && (
                <>
                  <ContextMenuSeparator />
                  <ContextMenuGroup>
                    <ContextMenuItem
                      variant="destructive"
                      disabled={busy || deleting}
                      onClick={handleDelete}
                    >
                      {deleting ? t("deleting") : t("delete")}
                    </ContextMenuItem>
                  </ContextMenuGroup>
                </>
              )}
            </ContextMenuContent>
          </ContextMenu>
        ) : (
          <div className="w-fit max-w-full">
            {bubble}
            {showIcpTicket ? (
              <div className="mt-1.5 w-fit max-w-full">
                <IcpPriceTicket />
              </div>
            ) : null}
          </div>
        )}
      </MessageContent>
      </Message>
    </motion.div>
  )

  return body
})
