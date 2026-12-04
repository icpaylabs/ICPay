import type { Identity } from "@icp-sdk/core/agent"
import { openBackendSession } from "@/services/auth/auth"
import { query, unwrap } from "@/services/client"
import { ICP_LEDGER_ID } from "@/services/tokens"
import type { DashboardData } from "@/services/types"

export async function getDashboard(
  identity: Identity | undefined,
  ledgerId: string = ICP_LEDGER_ID
): Promise<DashboardData> {
  try {
    return await query(identity, async (actor) => unwrap(await actor.getDashboard(ledgerId)))
  } catch (err) {
    if (identity && err instanceof Error && /user not found/i.test(err.message)) {
      await openBackendSession(identity)
      return query(identity, async (actor) => unwrap(await actor.getDashboard(ledgerId)))
    }
    throw err
  }
}
