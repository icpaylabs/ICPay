"use client"

import Image from "next/image"
import { reactionGifUrl, REACTIONS, type ReactionCode } from "@/lib/community/reactions"
import { cn } from "@/lib/ui/utils"

const REACTION_LABEL_MAP = new Map(REACTIONS.map((r) => [r.code, r.id]))

export function CommunityReactionIcon({
  code,
  size = 22,
  className,
}: {
  code: ReactionCode
  size?: number
  className?: string
}) {
  const label = REACTION_LABEL_MAP.get(code) ?? "reaction"

  return (
    <Image
      src={reactionGifUrl(code)}
      alt=""
      aria-hidden
      unoptimized
      draggable={false}
      width={size}
      height={size}
      className={cn("shrink-0 object-contain", className)}
      title={label}
    />
  )
}
