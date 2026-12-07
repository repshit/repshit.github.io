const CACHE = "repshit-v12"
const PRE = ["./index.html", "./icon.png", "./manifest.webmanifest"]

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PRE).catch(function () {}) }).then(function () { return self.skipWaiting() }))
})

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { if (k != CACHE) return caches.delete(k) }))
    }).then(function () { return self.clients.claim() })
  )
})

self.addEventListener("fetch", function (e) {
  let req = e.request
  if (req.method != "GET") return
  let url = new URL(req.url)
  if (url.origin != self.location.origin) return
  let path = url.pathname
  let bust = /\.(?:html|js|css|webmanifest)$/i.test(path) || /\/$/.test(path) || /index\.html$/i.test(path)
  if (bust || /bag\.json|creators\.json/i.test(path)) {
    e.respondWith(
      fetch(req, { cache: "no-store" }).then(function (res) {
        let copy = res.clone()
        caches.open(CACHE).then(function (c) { c.put(req, copy) })
        return res
      }).catch(function () { return caches.match(req) })
    )
    return
  }
  e.respondWith(
    caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        let copy = res.clone()
        caches.open(CACHE).then(function (c) { c.put(req, copy) })
        return res
      })
    })
  )
})
