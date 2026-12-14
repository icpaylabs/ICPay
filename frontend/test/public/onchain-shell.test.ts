import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { runInNewContext } from "node:vm"

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg)
}

const scriptPath = join(import.meta.dirname, "../../public/onchain-shell.js")
const scriptSource = readFileSync(scriptPath, "utf8")

interface RunResult {
  replacedWith: string | null
  xhrUrls: string[]
  writtenHtml: string | null
}

function runShell(url: string, metaShellId?: string): RunResult {
  const parsed = new URL(url)
  let replacedWith: string | null = null
  const xhrUrls: string[] = []
  let writtenHtml: string | null = null

  const locationMock = {
    hostname: parsed.hostname,
    pathname: parsed.pathname,
    search: parsed.search,
    href: parsed.href,
    replace(target: string) {
      replacedWith = target
    },
  }

  class MockXHR {
    status = 200
    responseText = '<html><head></head><body>ok</body></html>'
    open(_method: string, reqUrl: string) {
      xhrUrls.push(reqUrl)
    }
    send() {}
  }

  const documentMock = {
    querySelector(selector: string) {
      if (selector === 'meta[name="icpay-shell"]' && metaShellId) {
        return { getAttribute: () => metaShellId }
      }
      return null
    },
    open() {},
    write(html: string) {
      writtenHtml = html
    },
    close() {},
  }

  runInNewContext(scriptSource, {
    location: locationMock,
    document: documentMock,
    history: { replaceState() {} },
    XMLHttpRequest: MockXHR,
    encodeURIComponent,
  })

  return { replacedWith, xhrUrls, writtenHtml }
}

const nonIc = runShell("https://icpay.app/@alice")
assert(nonIc.replacedWith === null && nonIc.xhrUrls.length === 0, "non-IC host should no-op")

const icp0 = runShell("https://63dke-waaaa-aaaan-q6mvq-cai.icp0.io/@alice")
assert(icp0.xhrUrls[0] === "/u.html", "icp0.io should load /u.html for @alice")

assert(
  runShell("https://icpay.cloud/bucket/my-bucket").replacedWith === "/bucket?id=my-bucket",
  "bucket redirect",
)
assert(runShell("https://icpay.cloud/bucket/docs").replacedWith === null, "bucket/docs stays")
assert(runShell("https://icpay.cloud/bucket/pricing").replacedWith === null, "bucket/pricing stays")
assert(runShell("https://icpay.cloud/bucket/api").replacedWith === null, "bucket/api stays")

assert(
  runShell("https://icpay.cloud/launch/my-token").replacedWith === "/token?id=my-token",
  "launch redirect",
)
assert(
  runShell("https://icpay.cloud/token/ryjl3-tyaaa-aaaaa-aaaba-cai").replacedWith ===
    "/token?id=ryjl3-tyaaa-aaaaa-aaaba-cai",
  "token redirect",
)
assert(runShell("https://icpay.cloud/token/create").replacedWith === null, "token/create stays")

assert(
  runShell("https://icpay.cloud/channels/join/abc").replacedWith === "/channels/join?id=abc",
  "channels join redirect",
)
assert(
  runShell("https://icpay.cloud/channels/general/42").replacedWith ===
    "/channels?id=general&messageId=42",
  "channels message redirect",
)
assert(
  runShell("https://icpay.cloud/channels/general").replacedWith === "/channels?id=general",
  "channels slug redirect",
)
assert(runShell("https://icpay.cloud/channels/new").replacedWith === null, "channels/new stays")

assert(
  runShell("https://icpay.cloud/ecosystem/iccron").replacedWith === "/ecosystem?id=iccron",
  "ecosystem redirect",
)
assert(
  runShell("https://icpay.cloud/icpverse/alice").replacedWith === "/icpverse?id=alice",
  "icpverse redirect",
)

const tokenDeposit = runShell("https://icpay.cloud/token/icp/deposit")
assert(tokenDeposit.xhrUrls[0] === "/token/token/deposit.html", "token deposit shell")

const txDetail = runShell("https://icpay.cloud/transactions/tx-123")
assert(txDetail.xhrUrls[0] === "/transactions/id.html", "transaction detail shell")

const profileNoAt = runShell("https://icpay.cloud/alice")
assert(profileNoAt.xhrUrls[0] === "/u.html", "username without @ loads /u.html")

for (const reserved of [
  "iccron",
  "cron",
  "menu",
  "docs",
  "security",
  "receive",
  "ecosystem",
  "wallet",
  "swap",
  "bucket",
  "token",
  "channels",
]) {
  const res = runShell(`https://icpay.cloud/${reserved}`)
  assert(
    res.xhrUrls.length === 0 && res.replacedWith === null,
    `reserved route /${reserved} must not load /u.html`,
  )
}

const alreadyHydrated = runShell("https://icpay.cloud/@alice", "profile-u")
assert(alreadyHydrated.xhrUrls.length === 0, "matching icpay-shell meta skips XHR")

const outDir = join(import.meta.dirname, "../../out")
if (existsSync(outDir)) {
  const shellMatches = [...scriptSource.matchAll(/shell\s*=\s*"(\/[^"]+\.html)"/g)]
  assert(shellMatches.length > 0, "expected shell html paths in onchain-shell.js")
  for (const match of shellMatches) {
    const rel = match[1].replace(/^\//, "")
    assert(existsSync(join(outDir, rel)), `missing static export shell: out/${rel}`)
  }
}

console.log("onchain-shell ok")
