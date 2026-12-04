import test from "node:test"
import assert from "node:assert/strict"
import { formatRelativeTime } from "../../components/cron/cron-types"

test("formatRelativeTime handles seconds, milliseconds, nanoseconds, and empty values", () => {
  assert.equal(formatRelativeTime(undefined), "Never")
  assert.equal(formatRelativeTime([]), "Never")
  assert.equal(formatRelativeTime(0n), "Never")

  const nowSec = BigInt(Math.floor(Date.now() / 1000) - 30)
  assert.equal(formatRelativeTime(nowSec), "Just now")
  assert.equal(formatRelativeTime([nowSec]), "Just now")

  const fiveMinAgoMs = BigInt(Date.now() - 5 * 60 * 1000)
  assert.equal(formatRelativeTime(fiveMinAgoMs), "5m ago")

  const twoHoursAgoNs = BigInt(Date.now() - 2 * 60 * 60 * 1000) * 1_000_000n
  assert.equal(formatRelativeTime(twoHoursAgoNs), "2h ago")

  const fixedSec = 1_796_039_100n
  const formatted = formatRelativeTime([fixedSec])
  assert.notEqual(formatted, "01/01/1970")
  assert.notEqual(formatted, "1/1/1970")
})
