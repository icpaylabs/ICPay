import test from "node:test"
import assert from "node:assert/strict"
import {
  isTransientWithdrawError,
  isUnsupportedLedgerError,
  runWithLedgerRegistration,
  runWithWithdrawRetry,
} from "../../services/trade/trade"

test("runWithWithdrawRetry retries transient insufficient funds and succeeds silently", async () => {
  let calls = 0
  let preChecks = 0
  const result = await runWithWithdrawRetry(
    async () => {
      calls++
      if (calls < 3) {
        return { err: "Trade withdraw failed: insufficient funds: balance 0" }
      }
      return { ok: { blockIndex: 491n } }
    },
    async () => {
      preChecks++
    },
    0
  )

  assert.equal(calls, 3)
  assert.equal(preChecks, 3)
  assert.deepEqual(result, { ok: { blockIndex: 491n } })
})

test("runWithWithdrawRetry stops immediately on non-transient errors", async () => {
  let calls = 0
  const result = await runWithWithdrawRetry(
    async () => {
      calls++
      return { err: "Not authenticated" }
    },
    undefined,
    0
  )

  assert.equal(calls, 1)
  assert.deepEqual(result, { err: "Not authenticated" })
})

test("isTransientWithdrawError matches insufficient funds case-insensitively", () => {
  assert.equal(isTransientWithdrawError("Trade withdraw failed: insufficient funds: balance 0"), true)
  assert.equal(isTransientWithdrawError("Insufficient Funds"), true)
  assert.equal(isTransientWithdrawError("User not found"), false)
})

test("runWithLedgerRegistration registers valid ICRC ledger and retries once", async () => {
  let attempts = 0
  let registrations = 0
  const result = await runWithLedgerRegistration(
    async () => {
      attempts++
      if (attempts === 1) {
        return { err: "Unsupported token ledger: cymd6-jqaaa-aaaaq-aafjq-cai" }
      }
      return { ok: { blockIndex: 99n } }
    },
    async () => {
      registrations++
      return { err: "No new deposits found" }
    }
  )

  assert.equal(attempts, 2)
  assert.equal(registrations, 1)
  assert.deepEqual(result, { ok: { blockIndex: 99n } })
})

test("runWithLedgerRegistration does not retry when ledger verification itself fails", async () => {
  let attempts = 0
  let registrations = 0
  const result = await runWithLedgerRegistration(
    async () => {
      attempts++
      return { err: "Unsupported token ledger: invalid-id" }
    },
    async () => {
      registrations++
      return { err: "Unsupported token ledger: invalid-id" }
    }
  )

  assert.equal(attempts, 1)
  assert.equal(registrations, 1)
  assert.deepEqual(result, { err: "Unsupported token ledger: invalid-id" })
  assert.equal(isUnsupportedLedgerError("Unsupported token ledger: abc"), true)
  assert.equal(isUnsupportedLedgerError("Insufficient funds"), false)
})
