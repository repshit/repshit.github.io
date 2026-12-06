const CACHE = "repshit-v1"
const PRE = ["./", "index.html", "look.css", "junk.js", "brain.js", "icon.png", "manifest.webmanifest"]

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
  if (/bag\.json|creators\.json/i.test(url.pathname)) {
    e.respondWith(
      fetch(req).then(function (res) {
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
