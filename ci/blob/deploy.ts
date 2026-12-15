import { BACKEND, confirm, moduleHash, run, step } from "../lib.ts"

const CANISTER = "icp_blob_store"

step("BUILD")
run("icp", ["build", CANISTER], BACKEND)

const before = moduleHash(CANISTER)
console.log(`\nCurrent module hash: ${before}`)

confirm("upgrade the mainnet blob store canister")

step("DEPLOY")
run("icp", ["deploy", "-e", "ic", "-m", "upgrade", CANISTER], BACKEND)

step("RESULT")
const after = moduleHash(CANISTER)
console.log(`before: ${before}`)
console.log(`after:  ${after}`)
