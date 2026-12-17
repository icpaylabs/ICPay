import type { Identity } from "@icp-sdk/core/agent"
import { Principal } from "@icp-sdk/core/principal"
import { preload } from "swr"
import { searchUsers } from "@/services/profile/profile"
import { bucketListKey } from "@/lib/bucket/cacheKeys"
import { communityMineKey, communityPublicListKey } from "@/lib/community/cacheKeys"
import { listBuckets } from "@/services/bucket/bucket"
import {
  custodialSubaccount,
  fetchBalances,
  ICP_LEDGER_ID,
} from "@/services/tokens"
import {
  loadDashboard,
  resolveDeposit,
  resolveProfile,
  walletKey,
} from "@/lib/wallet/walletCache"

async function custodianForPrefetch(identity: Identity) {
  const deposit = await resolveDeposit(identity)
  return deposit.address.owner
}

export function prefetchAppRoute(href: string, identity: Identity | undefined) {
  if (!identity) return

  const path = href.split("?")[0]

  switch (path) {
    case "/home":
    case "/":
      preload(walletKey(identity, "dashboard")!, () => loadDashboard(identity))
      preload(walletKey(identity, "token-balance", ICP_LEDGER_ID)!, async () => {
        const owner = await custodianForPrefetch(identity)
        const balances = await fetchBalances(
          [ICP_LEDGER_ID],
          owner,
          custodialSubaccount(identity.getPrincipal()),
          identity
        )
        return balances.get(ICP_LEDGER_ID) ?? 0n
      })
      break
    case "/icpverse":
      preload(walletKey(identity, "search-users", "")!, () => searchUsers(identity, ""))
      break
    case "/bucket":
      preload(bucketListKey(identity), () => listBuckets(identity))
      break
    case "/channels":
      preload(communityPublicListKey(identity), () =>
        import("@/services/community/community").then((m) => m.listPublicCommunityChannels(identity))
      )
      preload(communityMineKey(identity), () =>
        import("@/services/community/community").then((m) => m.listMyCommunityChannels(identity))
      )
      break
    case "/transactions":
      preload(walletKey(identity, "transactions", "0", "20")!, () =>
        import("@/services/transactions/transactions").then((m) =>
          m.getTransactions(identity, 0, 20)
        )
      )
      break
    case "/canister": {
      const principal = identity.getPrincipal().toText()
      preload(["controlled-canisters", principal] as const, () =>
        import("@/services/canister/controlledCanisters").then((m) =>
          m.fetchControlledCanisters(principal)
        )
      )
      break
    }
    case "/transfer":
      preload(walletKey(identity, "token-balance", ICP_LEDGER_ID)!, async () => {
        const owner = await custodianForPrefetch(identity)
        const balances = await fetchBalances(
          [ICP_LEDGER_ID],
          owner,
          custodialSubaccount(identity.getPrincipal()),
          identity
        )
        return balances.get(ICP_LEDGER_ID) ?? 0n
      })
      break
    case "/wallet":
      preload(walletKey(identity, "deposit-address")!, () => resolveDeposit(identity))
      break
    case "/menu":
      preload(walletKey(identity, "profile")!, () => resolveProfile(identity))
      break
    default:
      if (path.startsWith("/icpverse/") || path.startsWith("/icpverse?")) {
        let name = ""
        if (path.startsWith("/icpverse/")) {
          name = path.slice("/icpverse/".length).toLowerCase()
        } else {
          const match = path.match(/[?&](?:id|user|username)=([^&]+)/)
          if (match) name = decodeURIComponent(match[1]).toLowerCase()
        }
        if (name.length >= 1) {
          preload(["resolve-username", name] as const, async () => {
            const { resolveUsername } = await import("@/services/profile/profile")
            return resolveUsername(identity, name)
          })
        }
      } else if (path.startsWith("/token/")) {
        const rest = path.slice("/token/".length)
        const ledgerId = rest.endsWith("/deposit") ? rest.slice(0, -"/deposit".length) : rest
        if (ledgerId && ledgerId !== "token") {
          preload(walletKey(identity, "deposit-address")!, () => resolveDeposit(identity))
          preload(walletKey(identity, "token-balance", ledgerId)!, async () => {
            const owner = await custodianForPrefetch(identity)
            const balances = await fetchBalances(
              [ledgerId],
              owner,
              custodialSubaccount(identity.getPrincipal()),
              identity
            )
            return balances.get(ledgerId) ?? 0n
          })
        }
      }
      break
  }
}

export function prefetchGovernance(identity: Identity | undefined) {
  if (!identity) return
  preload("governance-nns", () =>
    import("@/services/governance/governance").then((m) => m.fetchOpenNnsProposals(identity))
  )
}

export function prefetchUsernameProfile(username: string, identity: Identity | undefined) {
  if (!identity) return
  const name = username.trim().toLowerCase()
  if (name.length < 1) return
  preload(["resolve-username", name] as const, async () => {
    const { resolveUsername } = await import("@/services/profile/profile")
    return resolveUsername(identity, name)
  })
}

export function prefetchPrincipalStats(owner: string, custodian: string, identity: Identity) {
  preload(["account-stats", owner, custodian] as const, async () => {
    const { fetchAccountStats } = await import("@/services/account/account")
    return fetchAccountStats(custodian, custodialSubaccount(Principal.fromText(owner)), identity)
  })
}
