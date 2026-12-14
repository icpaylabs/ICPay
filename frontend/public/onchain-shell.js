// Asset canister SPA fallback serves root index.html for deep links. Vercel
// rewrites those URLs onto the prerendered shells; on-chain we swap in the
// correct shell HTML before Next hydrates. Runs only on IC-hosted origins.
(function () {
  var host = location.hostname
  if (
    !/\.icp0\.io$/.test(host) &&
    !/\.ic0\.app$/.test(host) &&
    host !== "icpay.cloud" &&
    host !== "www.icpay.cloud"
  ) return

  var path = location.pathname.replace(/\/$/, "") || "/"
  var shell = null
  var shellId = null

  if (/^\/bucket\/(?!docs$|pricing$|api$)[^/]+$/.test(path)) {
    var bucketSeg = path.slice("/bucket/".length)
    if (bucketSeg && bucketSeg !== "id") {
      location.replace("/bucket?id=" + encodeURIComponent(bucketSeg) + (location.search ? "&" + location.search.slice(1) : ""))
      return
    }
  } else if (/^\/launch\/[^/]+$/.test(path)) {
    var launchSeg = path.slice("/launch/".length)
    if (launchSeg && launchSeg !== "id") {
      location.replace("/token?id=" + encodeURIComponent(launchSeg) + (location.search ? "&" + location.search.slice(1) : ""))
      return
    }
  } else if (/^\/token\/[^/]+\/deposit$/.test(path)) {
    shell = "/token/token/deposit.html"
    shellId = "token-deposit"
  } else if (/^\/token\/[^/]+$/.test(path)) {
    var tokenSeg = path.slice("/token/".length)
    if (tokenSeg && tokenSeg !== "token" && tokenSeg !== "create") {
      location.replace("/token?id=" + encodeURIComponent(tokenSeg) + (location.search ? "&" + location.search.slice(1) : ""))
      return
    }
  } else if (/^\/channels\/join\/[^/]+$/.test(path)) {
    var joinSeg = path.slice("/channels/join/".length)
    if (joinSeg) {
      location.replace("/channels/join?id=" + encodeURIComponent(joinSeg) + (location.search ? "&" + location.search.slice(1) : ""))
      return
    }
  } else if (/^\/channels\/[^/]+\/\d+$/.test(path)) {
    var chanParts = path.slice("/channels/".length).split("/")
    var chanId = chanParts[0]
    var msgId = chanParts[1]
    location.replace("/channels?id=" + encodeURIComponent(chanId) + "&messageId=" + encodeURIComponent(msgId) + (location.search ? "&" + location.search.slice(1) : ""))
    return
  } else if (/^\/channels\/[^/]+$/.test(path)) {
    var chanSeg = path.slice("/channels/".length)
    if (chanSeg && chanSeg !== "new" && chanSeg !== "join") {
      location.replace("/channels?id=" + encodeURIComponent(chanSeg) + (location.search ? "&" + location.search.slice(1) : ""))
      return
    }
  } else if (/^\/transactions\/[^/]+$/.test(path)) {
    var txSeg = path.slice("/transactions/".length)
    if (txSeg && txSeg !== "id") {
      shell = "/transactions/id.html"
      shellId = "transactions-id"
    }
  } else if (/^\/ecosystem\/[^/]+$/.test(path)) {
    var ecoSeg = path.slice("/ecosystem/".length)
    if (ecoSeg) {
      location.replace("/ecosystem?id=" + encodeURIComponent(ecoSeg) + (location.search ? "&" + location.search.slice(1) : ""))
      return
    }
  } else if (/^\/icpverse\/[^/]+$/.test(path)) {
    var userSeg = path.slice("/icpverse/".length)
    if (userSeg && userSeg !== "profile") {
      location.replace("/icpverse?id=" + encodeURIComponent(userSeg))
      return
    }
  } else if (/^\/@?[A-Za-z0-9_]{1,8}$/.test(path)) {
    var seg = path.slice(1).replace(/^@/, "").toLowerCase()
    var reserved =
      "home login wallet deposit withdraw transfer profile settings icpverse username terms privacy api admin icpay support help about static public assets images audio well sitemap robots manifest favicon icon og u index 404 video bucket launch token swap trade roadmap faq transparency transactions icfalcon courses charity academy contact topup icbucket channels governance cron iccron menu docs security receive ecosystem"
    if ((" " + reserved + " ").indexOf(" " + seg + " ") === -1) {
      shell = "/u.html"
      shellId = "profile-u"
    }
  }

  if (!shell || !shellId) return

  var meta = document.querySelector('meta[name="icpay-shell"]')
  if (meta && meta.getAttribute("content") === shellId) return

  try {
    var xhr = new XMLHttpRequest()
    xhr.open("GET", shell, false)
    xhr.send(null)
    if (xhr.status === 200 && xhr.responseText.indexOf("__next") !== -1) {
      document.open()
      document.write(xhr.responseText)
      document.close()
    }
  } catch (_err) {
    // Leave the default SPA fallback in place.
  }
})()
