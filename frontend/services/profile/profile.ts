import type { Identity } from "@icp-sdk/core/agent"
import { call, query, type Outcome } from "@/services/client"
import { DELEGATION_TTL } from "@/lib/auth/config"
import { createAuthClient } from "@/services/auth/auth"
import {
  finishAttributeVerification,
  startAttributeRequest,
} from "@/services/auth/attributes"
import { getWalletActor } from "@/services/wallet"
import type { UserPublic } from "@/services/types"

export function getProfile(
  identity: Identity | undefined
): Promise<UserPublic | null> {
  return query(identity, async (actor) => {
    const [user] = await actor.getUser()
    return user ?? null
  })
}

export function getUsernames(
  identity: Identity | undefined
): Promise<string[]> {
  return query(identity, (actor) => actor.getUsernames())
}

export function updateUsername(
  identity: Identity | undefined,
  username: string
): Promise<Outcome<UserPublic>> {
  return call(identity, "Failed to update username", (actor) =>
    actor.updateUsername(username)
  )
}

export function setPrimaryUsername(
  identity: Identity | undefined,
  username: string
): Promise<Outcome<UserPublic>> {
  return call(identity, "Failed to switch primary username", (actor) =>
    actor.setPrimaryUsername(username)
  )
}

export function searchUsers(
  identity: Identity | undefined,
  search: string
): Promise<UserPublic[]> {
  return query(identity, (actor) => actor.searchUsers(search))
}

export async function resolveUsername(
  identity: Identity | undefined,
  name: string
): Promise<string | null> {
  const actor = await getWalletActor(identity)
  const [principal] = await actor.resolveUsername(name)
  return principal ? principal.toText() : null
}

export function claimProPerk(
  identity: Identity | undefined
): Promise<Outcome<boolean>> {
  return call<boolean>(identity, "Failed to claim perk", async (actor) => {
    const res = await actor.claim_pro_perk()
    if ("ok" in res && res.ok !== undefined) {
      return { ok: res.ok }
    }
    return { err: "err" in res && res.err ? res.err : "Failed to claim perk" }
  })
}

export function hasClaimedProPerk(
  identity: Identity | undefined
): Promise<boolean> {
  return query(identity, (actor) => actor.has_claimed_pro_perk())
}

export type ProPerkStatusData = {
  claimed: boolean
  fulfilled: boolean
  storageGb: number
  bucketId: string | null
}

export async function getProPerkStatus(
  identity: Identity | undefined
): Promise<ProPerkStatusData | null> {
  return query(identity, async (actor) => {
    if (!actor.get_pro_perk_status) return null
    const res = await actor.get_pro_perk_status()
    if ("ok" in res && res.ok) {
      return {
        claimed: res.ok.claimed,
        fulfilled: res.ok.fulfilled,
        storageGb: Number(res.ok.storageGb),
        bucketId: res.ok.bucketId.length > 0 ? (res.ok.bucketId[0] ?? null) : null,
      }
    }
    return null
  })
}

export async function getMyVerifiedEmail(
  identity: Identity | undefined
): Promise<string | null> {
  if (!identity) return null
  return query(identity, async (actor) => {
    const [email] = await actor.getMyVerifiedEmail()
    return email ?? null
  })
}

export async function verifyEmailWithIdAi(
  identity: Identity | undefined
): Promise<Outcome<string>> {
  if (!identity) return { err: "Sign in first to verify your email" }
  try {
    const authClient = await createAuthClient()
    const [freshIdentity, attrs] = await Promise.all([
      authClient.signIn({
        maxTimeToLive: DELEGATION_TTL,
        maxTimeToIdle: DELEGATION_TTL,
      }),
      startAttributeRequest(authClient, identity),
    ])
    await finishAttributeVerification(freshIdentity ?? identity, attrs)
    const email = await getMyVerifiedEmail(identity)
    if (!email) {
      return { err: "No verified email was shared from id.ai" }
    }
    return { ok: email }
  } catch (e) {
    return { err: e instanceof Error ? e.message : "Failed to verify email with id.ai" }
  }
}

