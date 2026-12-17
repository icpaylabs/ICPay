import assert from "node:assert/strict"
import { parseIcApiSeriesNumber } from "@/services/market/icpPrice"

assert.equal(
  parseIcApiSeriesNumber(
    { icp_usd_rate: [[1797494465.0, "1.41898180594060000000"]] },
    "icp_usd_rate"
  ),
  1.4189818059406
)

assert.equal(
  parseIcApiSeriesNumber(
    { percent_change_24h: [[1797494765.0, "-0.1090833466"]] },
    "percent_change_24h"
  ),
  -0.1090833466
)

assert.equal(parseIcApiSeriesNumber({ icp_usd_rate: [] }, "icp_usd_rate"), null)
assert.equal(parseIcApiSeriesNumber(null, "icp_usd_rate"), null)

console.log("ICP price parser tests passed!")
