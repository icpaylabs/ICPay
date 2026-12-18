import { BACKEND, FRONTEND, confirm, network, run, step } from "../lib.ts"

const env = network()

step("TYPECHECK")
run("npm", ["run", "typecheck"], FRONTEND)

confirm(`sync built frontend assets to ${env} (icp_wallet_frontend) without reinstalling Wasm`)

step("BUILD")
run("bash", ["scripts/build-frontend.sh"], BACKEND)

step("SYNC")
run("icp", ["sync", "-e", env, "icp_wallet_frontend"], BACKEND)
