"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTranslations } from "next-intl"
import { useSWRConfig } from "swr"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/components/auth/auth-provider"
import { CommunityChannelCard } from "@/components/community/community-channel-card"
import { CommunityIcon } from "@/components/community/community-icon"
import { CommunityJoinConfirmDrawer } from "@/components/community/community-join-confirm-drawer"
import {
  useInvalidateCommunity,
  useMyCommunityChannels,
  usePublicCommunityChannels,
  useCommunityChannelLookup,
} from "@/hooks/community/useCommunity"
import { useDebounced } from "@/hooks/ui/useDebounced"
import { communityMemberKey } from "@/lib/community/cacheKeys"
import {
  channelMatchesQuery,
  mergeChannelLookup,
  parseChannelSearchSlug,
} from "@/lib/community/channelSearch"
import { getCachedLatest, hasUnread } from "@/lib/community/readState"
import { sortCommunityChannels } from "@/lib/community/sort"
import { useChannelSlug } from "@/lib/routing/rewrittenRoute"
import {
  isCommunityPaid,
  joinCommunityChannel,
  type CommunityChannelPublic,
} from "@/services/community/community"

export function CommunityExplorer() {
  const t = useTranslations("community")
  const pathname = usePathname()
  const channelSlug = useChannelSlug()
  const { identity } = useAuth()
  const { mutate } = useSWRConfig()
  const invalidate = useInvalidateCommunity()
  const publicQ = usePublicCommunityChannels()
  const mineQ = useMyCommunityChannels()
  const [joiningSlug, setJoiningSlug] = useState<string | null>(null)
  const [confirmChannel, setConfirmChannel] = useState<CommunityChannelPublic | null>(null)
  const [joinErr, setJoinErr] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounced(search)
  const lookupSlug = useMemo(
    () => parseChannelSearchSlug(debouncedSearch),
    [debouncedSearch]
  )
  const { channel: lookedUpChannel, isLoading: lookupLoading } = useCommunityChannelLookup(lookupSlug)

  const principal = identity?.getPrincipal().toText() ?? ""
  const joinedSlugs = useMemo(
    () => new Set(mineQ.channels.map((ch) => ch.slug)),
    [mineQ.channels]
  )
  const activeSlug =
    (pathname === "/channels" || pathname.startsWith("/channels/")) &&
      channelSlug &&
      channelSlug !== "slug" &&
      channelSlug !== "new" &&
      channelSlug !== "join"
      ? channelSlug
      : ""

  const sortedPublic = useMemo(
    () => sortCommunityChannels(publicQ.channels, "newest"),
    [publicQ.channels]
  )
  const sortedMine = useMemo(
    () => sortCommunityChannels(mineQ.channels, "newest"),
    [mineQ.channels]
  )

  const filteredPublic = useMemo(() => {
    const filtered = sortedPublic.filter((ch) => channelMatchesQuery(ch, debouncedSearch))
    return mergeChannelLookup(filtered, lookedUpChannel)
  }, [sortedPublic, debouncedSearch, lookedUpChannel])

  const filteredMine = useMemo(
    () => sortedMine.filter((ch) => channelMatchesQuery(ch, debouncedSearch)),
    [sortedMine, debouncedSearch]
  )

  const searchActive = debouncedSearch.trim().length > 0
  const lookupNotFound =
    searchActive && !!lookupSlug && !lookupLoading && lookedUpChannel == null

  const executeJoin = async (slug: string) => {
    if (!identity || joiningSlug) return
    setJoiningSlug(slug)
    setJoinErr(null)
    const memberKey = communityMemberKey(identity, slug)
    await mutate(memberKey, true, { revalidate: false })
    try {
      await joinCommunityChannel(identity, slug)
      await Promise.all([invalidate(), mineQ.refresh(), publicQ.refresh()])
      await mutate(memberKey, true)
      setConfirmChannel(null)
    } catch (e) {
      await mutate(memberKey, false, { revalidate: false })
      setJoinErr(e instanceof Error ? e.message : t("joinFailed"))
    } finally {
      setJoiningSlug(null)
    }
  }

  const handleJoin = (ch: CommunityChannelPublic) => {
    if (!identity || joiningSlug) return
    if (isCommunityPaid(ch.access)) {
      setJoinErr(null)
      setConfirmChannel(ch)
      return
    }
    void executeJoin(ch.slug)
  }

  return (
    <Tabs defaultValue="explore" className="flex h-full min-h-0 flex-col gap-0">
      <div className="shrink-0 border-b border-border/60 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <h1 className="truncate text-base font-semibold tracking-tight text-foreground">
            {t("title")}
          </h1>
          <Button size="sm" className="rounded-xl" nativeButton={false} render={<Link href="/channels/new" />}>
            {t("newChannel")}
          </Button>
        </div>
        <TabsList className="mt-2.5 grid h-9 w-full grid-cols-2 rounded-xl">
          <TabsTrigger value="explore" className="rounded-lg">{t("explore")}</TabsTrigger>
          <TabsTrigger value="mine" className="rounded-lg">{t("mine")}</TabsTrigger>
        </TabsList>
        <div className="relative mt-2.5">
          <CommunityIcon
            name="search"
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchChannelsPlaceholder")}
            className="rounded-xl border-border/50 bg-muted/40 pl-10"
            aria-label={t("searchChannels")}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
      </div>

      <ScrollArea className="h-full w-full min-h-0 flex-1">
        <TabsContent value="explore" className="m-0">
          <ChannelList
            loading={publicQ.isLoading}
            channels={filteredPublic}
            principal={principal}
            joinedSlugs={joinedSlugs}
            joiningSlug={joiningSlug}
            activeSlug={activeSlug}
            onJoin={handleJoin}
            emptyLabel={
              searchActive
                ? lookupNotFound
                  ? t("channelNotFound")
                  : t("searchChannelsEmpty")
                : t("empty")
            }
            emptyHint={searchActive ? t("searchChannelsHint") : t("emptyHint")}
            lookupLoading={lookupLoading && !!lookupSlug}
          />
        </TabsContent>
        <TabsContent value="mine" className="m-0">
          <ChannelList
            loading={mineQ.isLoading}
            channels={filteredMine}
            principal={principal}
            joinedSlugs={joinedSlugs}
            joiningSlug={joiningSlug}
            activeSlug={activeSlug}
            emptyLabel={searchActive ? t("searchChannelsEmpty") : t("empty")}
            emptyHint={searchActive ? t("searchChannelsHint") : t("emptyHint")}
          />
        </TabsContent>
      </ScrollArea>
      <CommunityJoinConfirmDrawer
        channel={confirmChannel}
        open={confirmChannel !== null}
        onOpenChange={(open) => {
          if (!open && !joiningSlug) {
            setConfirmChannel(null)
            setJoinErr(null)
          }
        }}
        busy={joiningSlug !== null}
        error={joinErr}
        onConfirm={() => {
          if (confirmChannel) return executeJoin(confirmChannel.slug)
        }}
      />
    </Tabs>
  )
}

function ChannelList({
  loading,
  channels,
  principal,
  joinedSlugs,
  joiningSlug,
  activeSlug,
  onJoin,
  emptyLabel,
  emptyHint,
  lookupLoading = false,
}: {
  loading: boolean
  channels: ReturnType<typeof usePublicCommunityChannels>["channels"]
  principal: string
  joinedSlugs: Set<string>
  joiningSlug: string | null
  activeSlug: string
  onJoin?: (ch: CommunityChannelPublic) => void
  emptyLabel: string
  emptyHint: string
  lookupLoading?: boolean
}) {
  if (loading) {
    return (
      <div className="divide-y divide-border/50">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex items-center gap-3 px-3 py-2.5">
            <Skeleton className="size-11 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-8 w-16 rounded-full" />
          </div>
        ))}
      </div>
    )
  }

  if (channels.length === 0) {
    return (
      <div className="px-4 py-16 text-center">
        {lookupLoading ? (
          <Spinner className="mx-auto size-6 text-muted-foreground" />
        ) : (
          <>
            <p className="font-medium text-foreground">{emptyLabel}</p>
            {emptyHint ? (
              <p className="mt-1.5 text-sm text-muted-foreground">{emptyHint}</p>
            ) : null}
          </>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-0.5 p-1">
      {channels.map((ch) => {
        const latest = getCachedLatest(ch.slug)
        const lastActiveNs = latest ? BigInt(latest.at) : undefined
        return (
          <CommunityChannelCard
            key={ch.id}
            channel={ch}
            href={`/channels?id=${encodeURIComponent(ch.slug)}`}
            isOwner={ch.owner.toText() === principal}
            isJoined={joinedSlugs.has(ch.slug)}
            joining={joiningSlug === ch.slug}
            selected={activeSlug === ch.slug}
            unread={principal ? joinedSlugs.has(ch.slug) && hasUnread(principal, ch.slug) : false}
            lastActiveNs={lastActiveNs}
            onJoin={onJoin ? () => onJoin(ch) : undefined}
          />
        )
      })}
    </div>
  )
}
