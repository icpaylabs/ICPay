import assert from "node:assert/strict"
import { mapWithConcurrency } from "@/lib/async/concurrency"

let active = 0
let peak = 0

const out = await mapWithConcurrency([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 3, async (n) => {
  active++
  peak = Math.max(peak, active)
  await new Promise((r) => setTimeout(r, 5))
  active--
  return n * 2
})

assert.deepEqual(out, [2, 4, 6, 8, 10, 12, 14, 16, 18, 20])
assert.ok(peak <= 3, `Expected peak concurrency <= 3, got ${peak}`)
assert.deepEqual(await mapWithConcurrency([], 6, async (x) => x), [])

console.log("Concurrency pool tests passed!")
