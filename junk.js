let stuff = []
let tags = []
let dealsBag = []
let coldBag = []
let mixedBag = []
let hotBag = []

let moneyRates = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  CAD: 1.36,
  AUD: 1.52,
  CNY: 7.2,
}

let moneySym = { USD: "$", EUR: "€", GBP: "£", CAD: "C$", AUD: "A$", CNY: "¥" }

let st = {
  tab: "home",
  q: "",
  cat: "All",
  activeBrand: null,
  wish: new Set(JSON.parse(localStorage.getItem("repshit-wish") || "[]")),
  sheetItem: null,
  showWish: false,
  pageSize: 48,
  money: localStorage.getItem("repshit-money") || "USD",
  agent: localStorage.getItem("repshit-agent") || "kakobuy",
  spot: null,
}

let catsTop = ["All","Hoodies","Tops","Jackets","Pants","Shoes","Shorts","Tracksuits","Sweaters","Accessories","Bags","Jewelry","Watches","Home","Tech","Sports","Women"]

function kakoWrap(raw) {
  return "https://item2.kakobuy.com/item/details?url=" + encodeURIComponent(raw)
}

let agentGuys = [
  { id: "kakobuy", name: "KakoBuy", mk: function (raw) { return kakoWrap(raw) } },
  { id: "cnfans", name: "CNFans", mk: function (raw, meta) {
    if (meta.id && meta.platform == "weidian") return "https://cnfans.com/product?id=" + meta.id + "&shop_type=weidian"
    if (meta.id && (meta.platform == "taobao" || meta.platform == "tmall")) return "https://cnfans.com/product?id=" + meta.id + "&shop_type=taobao"
    if (meta.id && meta.platform == "1688") return "https://cnfans.com/product?id=" + meta.id + "&shop_type=ali_1688"
    return "https://cnfans.com/product?url=" + encodeURIComponent(raw)
  } },
  { id: "oopbuy", name: "Oopbuy", mk: function (raw, meta) {
    let n = meta.platform == "taobao" || meta.platform == "tmall" ? "2" : meta.platform == "1688" ? "3" : "1"
    if (meta.id) return "https://oopbuy.com/product/" + n + "/" + meta.id
    return "https://oopbuy.com/product?url=" + encodeURIComponent(raw)
  } },
  { id: "mulebuy", name: "Mulebuy", mk: function (raw) { return "https://mulebuy.com/product?url=" + encodeURIComponent(raw) } },
  { id: "sugargoo", name: "Sugargoo", mk: function (raw) { return "https://www.sugargoo.com/index/item/index.html?u=" + encodeURIComponent(raw) } },
  { id: "hipobuy", name: "Hipobuy", mk: function (raw, meta) {
    if (meta.id) return "https://hipobuy.com/product/" + (meta.platform || "weidian") + "/" + meta.id
    return "https://hipobuy.com/product?url=" + encodeURIComponent(raw)
  } },
  { id: "lovegobuy", name: "LoveGoBuy", mk: function (raw) { return "https://www.lovegobuy.com/goods/details?url=" + encodeURIComponent(raw) } },
  { id: "orientdig", name: "Orientdig", mk: function (raw) { return "https://orientdig.com/product?url=" + encodeURIComponent(raw) } },
  { id: "acbuy", name: "ACBuy", mk: function (raw) { return "https://www.acbuy.com/product?url=" + encodeURIComponent(raw) } },
  { id: "allchinabuy", name: "AllChinabuy", mk: function (raw) { return "https://www.allchinabuy.com/en/page/buy/?from=search-input&url=" + encodeURIComponent(raw) } },
]

let spotStuff = [
  { id: "winter", title: "Best Winter Finds", tint: "radial-gradient(circle at 30% 20%,#3b82f6 0%,transparent 55%),linear-gradient(160deg,#0a1628,#000)", pic: "" },
  { id: "bf", title: "Black Friday Offers", tint: "radial-gradient(circle at 70% 30%,#ef4444 0%,transparent 50%),linear-gradient(160deg,#2a0a0a,#000)", pic: "" },
  { id: "yt", title: "YouTube Videos", tint: "radial-gradient(circle at 40% 40%,#ff0033 0%,transparent 50%),linear-gradient(160deg,#1a0508,#000)", pic: "" },
  { id: "tut", title: "Buy Tutorial", tint: "radial-gradient(circle at 60% 25%,#2563eb 0%,transparent 55%),linear-gradient(160deg,#071428,#000)", pic: "" },
  { id: "pop", title: "Popular Items", tint: "radial-gradient(circle at 50% 20%,#60a5fa 0%,transparent 45%),linear-gradient(160deg,#0b1220,#000)", pic: "" },
]

let ytBits = [
  { name: "how to order w/ agent", href: "https://www.youtube.com/results?search_query=how+to+order+kakobuy+reps" },
  { name: "qc tips", href: "https://www.youtube.com/results?search_query=rep+qc+guide" },
  { name: "shipping haul", href: "https://www.youtube.com/results?search_query=kakobuy+haul" },
  { name: "agentlinks videos", href: "https://agentlinks.de/en/youtube-videos" },
]

function freakAttr(s) {
  return String(s || "").split("&").join("&amp;").split('"').join("&quot;").split("'").join("&#39;").split("<").join("&lt;")
}

function cash(n) {
  let rate = moneyRates[st.money] || 1
  let v = (Number(n) || 0) * rate
  let sym = moneySym[st.money] || "$"
  return sym + v.toFixed(2)
}

function brandTxt(id) {
  for (let i = 0; i < tags.length; i++) if (tags[i].id == id) return tags[i].name
  return id
}

function picOf(it) {
  if (it && it.img) return it.img
  return "https://agentlinks.de/categories/accessories.svg"
}

function brandPic(id) {
  for (let i = 0; i < stuff.length; i++) if (stuff[i].brand == id && stuff[i].img) return stuff[i].img
  return ""
}

function yankMarket(blob) {
  if (!blob) return ""
  let cur = String(blob).trim()
  for (let i = 0; i < 5; i++) {
    try {
      let u = new URL(cur)
      let nested = u.searchParams.get("url") || u.searchParams.get("u") || u.searchParams.get("productLink")
      if (nested) { cur = nested; continue }
      let host = (u.hostname || "").toLowerCase()
      if (host.indexOf("weidian") >= 0) {
        let id = u.searchParams.get("itemID") || u.searchParams.get("itemId") || ""
        if (id) return "https://weidian.com/item.html?itemID=" + id
      }
      if (host.indexOf("taobao") >= 0) {
        let id = u.searchParams.get("id") || ""
        if (id) return "https://item.taobao.com/item.htm?id=" + id
      }
      if (host.indexOf("tmall") >= 0) {
        let id = u.searchParams.get("id") || ""
        if (id) return "https://detail.tmall.com/item.htm?id=" + id
      }
      if (host.indexOf("1688") >= 0) {
        let id = (u.pathname.match(/\/offer\/(\d+)/) || [])[1]
        if (id) return "https://detail.1688.com/offer/" + id + ".html"
      }
      if (/weidian|taobao|tmall|1688/.test(host)) return u.origin + u.pathname + u.search
      return ""
    } catch (e) { break }
  }
  let m = cur.match(/https?:\/\/(?:[a-z0-9.-]*weidian\.com\/item\.html\?[^\s"'<>]+|item\.taobao\.com\/item\.htm\?[^\s"'<>]+|detail\.(?:tmall|1688)\.com\/[^\s"'<>]+)/i)
  return m ? m[0] : ""
}

function grabRaw(it) {
  let a = yankMarket(it.raw || "")
  if (a) return a
  let b = yankMarket(it.buy || "")
  if (b) return b
  return yankMarket(it.page || "")
}

function metaBits(raw) {
  try {
    let u = new URL(raw)
    let host = u.hostname
    if (host.indexOf("weidian") >= 0) return { platform: "weidian", id: u.searchParams.get("itemID") || u.searchParams.get("itemId") || "" }
    if (host.indexOf("taobao") >= 0) return { platform: "taobao", id: u.searchParams.get("id") || "" }
    if (host.indexOf("tmall") >= 0) return { platform: "tmall", id: u.searchParams.get("id") || "" }
    if (host.indexOf("1688") >= 0) return { platform: "1688", id: (u.pathname.match(/\/offer\/(\d+)/) || [])[1] || "" }
  } catch (e) {}
  return { platform: "", id: "" }
}

function agentHref(it) {
  let raw = grabRaw(it)
  if (!raw) return ""
  let g = null
  for (let i = 0; i < agentGuys.length; i++) if (agentGuys[i].id == st.agent) { g = agentGuys[i]; break }
  if (!g) g = agentGuys[0]
  return g.mk(raw, metaBits(raw))
}

function agentName() {
  for (let i = 0; i < agentGuys.length; i++) if (agentGuys[i].id == st.agent) return agentGuys[i].name
  return "KakoBuy"
}

function dumpWish() {
  localStorage.setItem("repshit-wish", JSON.stringify([...st.wish]))
}

function popMsg(msg) {
  let el = document.getElementById("toast")
  if (!el) return
  el.textContent = msg
  el.classList.add("show")
  setTimeout(function () { el.classList.remove("show") }, 1400)
}

function flipWish(id) {
  if (st.wish.has(id)) st.wish.delete(id)
  else st.wish.add(id)
  dumpWish()
  paint()
  popMsg(st.wish.has(id) ? "saved" : "removed")
}

function scramble(arr) {
  let a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    let j = (Math.random() * (i + 1)) | 0
    let t = a[i]
    a[i] = a[j]
    a[j] = t
  }
  return a
}

function mixCats(arr) {
  let buckets = {}
  for (let i = 0; i < arr.length; i++) {
    let c = arr[i].cat || "Other"
    if (!buckets[c]) buckets[c] = []
    buckets[c].push(arr[i])
  }
  let keys = scramble(Object.keys(buckets))
  for (let k = 0; k < keys.length; k++) buckets[keys[k]] = scramble(buckets[keys[k]])
  let out = []
  let keep = true
  while (keep) {
    keep = false
    for (let k = 0; k < keys.length; k++) {
      if (buckets[keys[k]].length) {
        out.push(buckets[keys[k]].shift())
        keep = true
      }
    }
  }
  return out
}

function siftStuff() {
  let list = mixedBag.slice()
  if (st.showWish) {
    let tmp = []
    for (let i = 0; i < mixedBag.length; i++) if (st.wish.has(mixedBag[i].id)) tmp.push(mixedBag[i])
    list = tmp
  }
  if (st.activeBrand) {
    let tmp = []
    for (let i = 0; i < list.length; i++) if (list[i].brand == st.activeBrand) tmp.push(list[i])
    list = tmp
  }
  if (st.cat != "All") {
    let tmp = []
    for (let i = 0; i < list.length; i++) if (list[i].cat == st.cat) tmp.push(list[i])
    list = tmp
  }
  if (st.q.trim()) {
    let q = st.q.trim().toLowerCase()
    let tmp = []
    for (let i = 0; i < list.length; i++) {
      let it = list[i]
      if ((it.name || "").toLowerCase().indexOf(q) >= 0 || brandTxt(it.brand).toLowerCase().indexOf(q) >= 0 || String(it.cat).toLowerCase().indexOf(q) >= 0) tmp.push(it)
    }
    list = tmp
  }
  return list
}

function tinySvg(which) {
  let paths = {
    home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" fill="currentColor"/>',
    brands: '<path d="M5 7h14v3H5V7Zm0 5h6v7H5v-7Zm8 0h6v7h-6v-7Z" fill="currentColor"/>',
    finds: '<path d="M4 6h16v3H4V6Zm0 5h10v8H4v-8Zm12 0h4v8h-4v-8Z" fill="currentColor"/>',
    tools: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-2.5 2.5-2.5Z" fill="currentColor"/>',
    search: '<path d="M10.5 3a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Zm7.2 11.1 2.8 2.8-1.4 1.4-2.8-2.8 1.4-1.4Z" fill="currentColor"/>',
    back: '<path d="M14 5 7 12l7 7 1.4-1.4L9.8 12l5.6-5.6L14 5Z" fill="currentColor"/>',
  }
  return '<svg viewBox="0 0 24 24">' + (paths[which] || "") + "</svg>"
}

function cardBit(it) {
  let wishOn = st.wish.has(it.id) ? "on" : ""
  let tag = it.deal ? '<span class="tag">DEAL</span>' : (it.batch ? ('<span class="tag">' + freakAttr(it.batch) + "</span>") : "")
  return '<button class="product-card" data-open="' + freakAttr(it.id) + '"><div class="thumb">' + tag + '<span class="heart ' + wishOn + '" data-wish="' + freakAttr(it.id) + '">♥</span><img src="' + freakAttr(picOf(it)) + '" alt="" loading="lazy" referrerpolicy="no-referrer"/></div><div class="body"><div class="title">' + freakAttr(it.name) + '</div><div class="muted">' + freakAttr(it.cat) + '</div><div class="price">' + cash(it.price) + "</div></div></button>"
}

function likeBit(it) {
  let wishOn = st.wish.has(it.id) ? "on" : ""
  return '<button class="like-card" data-open="' + freakAttr(it.id) + '"><div class="thumb"><span class="heart ' + wishOn + '" data-wish="' + freakAttr(it.id) + '">♥</span><img src="' + freakAttr(picOf(it)) + '" alt="" loading="lazy" referrerpolicy="no-referrer"/></div><div class="body"><div class="title">' + freakAttr(it.name) + '</div><div class="muted">' + freakAttr(it.cat) + '</div><div class="price">' + cash(it.price) + "</div></div></button>"
}

function catRow() {
  let h = '<div class="cat-bar">'
  for (let i = 0; i < catsTop.length; i++) {
    let c = catsTop[i]
    h += '<button class="chip ' + (st.cat == c ? "on" : "") + '" data-cat="' + c + '">' + c + "</button>"
  }
  return h + "</div>"
}

function moneyPick() {
  let h = '<select class="money-pick" data-money>'
  let keys = Object.keys(moneyRates)
  for (let i = 0; i < keys.length; i++) {
    let k = keys[i]
    h += '<option value="' + k + '"' + (st.money == k ? " selected" : "") + ">us " + k + "</option>"
  }
  return h + "</select>"
}

function agentPick() {
  let h = '<select class="agent-pick" data-agent>'
  for (let i = 0; i < agentGuys.length; i++) {
    let g = agentGuys[i]
    h += '<option value="' + g.id + '"' + (st.agent == g.id ? " selected" : "") + ">" + g.name + "</option>"
  }
  return h + "</select>"
}

function spotRow() {
  if (!spotStuff[0].pic && coldBag[0]) spotStuff[0].pic = picOf(coldBag[0])
  if (!spotStuff[1].pic && dealsBag[0]) spotStuff[1].pic = picOf(dealsBag[0])
  if (!spotStuff[4].pic && hotBag[0]) spotStuff[4].pic = picOf(hotBag[0])
  let h = '<div class="spot-row">'
  for (let i = 0; i < spotStuff.length; i++) {
    let s = spotStuff[i]
    let bgStyle = "background-color:#111;"
    if (s.pic) bgStyle += "background-image:url('" + freakAttr(s.pic) + "');background-size:cover;background-position:center;"
    h += '<button class="spot-card" data-spot="' + s.id + '"><div class="bg" style="' + bgStyle + '"></div><div class="glow" style="background:' + s.tint + '"></div><div class="txt"><strong>' + s.title + '</strong><span class="spot-go">Open category →</span></div></button>'
  }
  return h + "</div>"
}

function spotInside() {
  let id = st.spot
  let title = "Category"
  for (let i = 0; i < spotStuff.length; i++) if (spotStuff[i].id == id) title = spotStuff[i].title
  let h = '<div class="back-row"><button data-clear-spot>' + tinySvg("back") + "</button><div><strong>" + freakAttr(title) + "</strong></div></div>"

  if (id == "yt") {
    h += '<div class="yt-list">'
    for (let i = 0; i < ytBits.length; i++) {
      h += '<a class="yt-row" href="' + freakAttr(ytBits[i].href) + '" target="_blank" rel="noopener"><span>' + freakAttr(ytBits[i].name) + "</span><em>Open →</em></a>"
    }
    h += '<a class="yt-row" href="https://agentlinks.de/en/youtube-videos" target="_blank" rel="noopener"><span>all agentlinks videos</span><em>Open →</em></a>'
    return h + "</div>"
  }

  if (id == "tut") {
    h += '<div class="guide-box"><h3>1. pick a find</h3><p>open any item and hit purchase with your selected agent up top</p></div>'
    h += '<div class="guide-box"><h3>2. pay the agent</h3><p>they buy it from weidian/taobao and hold it in the warehouse</p></div>'
    h += '<div class="guide-box"><h3>3. qc then ship</h3><p>check photos, submit a parcel, wait for the haul</p></div>'
    h += '<div class="guide-box"><h3>full guide</h3><p><a href="https://agentlinks.de/en" target="_blank" rel="noopener">open agentlinks tutorial →</a></p></div>'
    return h
  }

  let list = []
  if (id == "winter") list = coldBag
  else if (id == "bf") list = dealsBag
  else list = hotBag
  if (!list.length) return h + '<div class="empty">nothing here</div>'
  let shown = list.slice(0, st.pageSize)
  h += '<div class="grid-products">'
  for (let i = 0; i < shown.length; i++) h += cardBit(shown[i])
  h += "</div>"
  if (list.length > shown.length) h += '<button class="btn load-more" data-more>Show more (' + (list.length - shown.length) + " left)</button>"
  return h
}

function homeBits() {
  if (st.spot) return spotInside()
  let topBrands = []
  for (let i = 0; i < tags.length; i++) if (brandPic(tags[i].id)) topBrands.push(tags[i])
  topBrands = scramble(topBrands).slice(0, 18)
  let fresh = mixedBag.slice(0, 24)
  let dealRow = scramble(dealsBag).slice(0, 24)
  let coldRow = scramble(coldBag).slice(0, 24)
  let h = spotRow() + catRow()
  h += '<section class="section"><div class="section-head"><h2>Brands</h2><button class="linkish" data-tab="brands">See all</button></div><div class="brand-strip">'
  for (let i = 0; i < topBrands.length; i++) {
    let b = topBrands[i]
    h += '<button class="brand-pill" data-brand="' + freakAttr(b.id) + '"><div class="brand-avatar"><img src="' + freakAttr(brandPic(b.id)) + '" alt="" loading="lazy" referrerpolicy="no-referrer"/></div><small>' + freakAttr(b.name) + "</small></button>"
  }
  h += '</div></section><section class="section"><div class="section-head"><h2>Deals</h2><button class="linkish" data-tab="finds">Shop</button></div><div class="product-row">'
  for (let i = 0; i < dealRow.length; i++) h += cardBit(dealRow[i])
  h += '</div></section><section class="section"><div class="section-head"><h2>Winter</h2></div><div class="product-row">'
  for (let i = 0; i < coldRow.length; i++) h += cardBit(coldRow[i])
  h += '</div></section><section class="section"><div class="section-head"><h2>Fresh</h2><button class="linkish" data-tab="finds">All ' + stuff.length + '</button></div><div class="grid-products">'
  for (let i = 0; i < fresh.length; i++) h += cardBit(fresh[i])
  return h + "</div></section>"
}

function brandsBits() {
  if (st.activeBrand) {
    let b = null
    for (let i = 0; i < tags.length; i++) if (tags[i].id == st.activeBrand) { b = tags[i]; break }
    let list = siftStuff()
    let shown = list.slice(0, st.pageSize)
    let h = '<div class="back-row"><button data-clear-brand>' + tinySvg("back") + '</button><div><strong>' + freakAttr(b ? b.name : "?") + '</strong><div style="color:var(--mute);font-size:12px">' + list.length + " finds</div></div></div>" + catRow()
    if (!shown.length) return h + '<div class="empty">nothing here</div>'
    h += '<div class="grid-products">'
    for (let i = 0; i < shown.length; i++) h += cardBit(shown[i])
    h += "</div>"
    if (list.length > shown.length) h += '<button class="load-more" data-more>Show more (' + (list.length - shown.length) + " left)</button>"
    return h
  }
  let list = tags.slice().sort(function (a, b) { return a.name.localeCompare(b.name) })
  let h = '<div class="section-head"><h2>Brands</h2><span class="linkish">' + list.length + '</span></div><div class="brand-grid">'
  for (let i = 0; i < list.length; i++) {
    let b = list[i]
    let count = 0
    for (let j = 0; j < stuff.length; j++) if (stuff[j].brand == b.id) count++
    let thumb = brandPic(b.id)
    h += '<button class="brand-tile" data-brand="' + freakAttr(b.id) + '">' + (thumb ? ('<div class="thumb-sm"><img src="' + freakAttr(thumb) + '" alt="" loading="lazy" referrerpolicy="no-referrer"/></div>') : ('<div class="letter">' + freakAttr((b.name || "?").slice(0, 1)) + "</div>")) + '<div class="name">' + freakAttr(b.name) + '</div><div class="meta">' + count + "</div></button>"
  }
  return h + "</div>"
}

function findsBits() {
  let list = siftStuff()
  let shown = list.slice(0, st.pageSize)
  let h = '<div class="section-head"><h2>' + (st.showWish ? "Wishlist" : "Finds") + '</h2><span class="linkish">' + list.length + "</span></div>" + catRow()
  if (!shown.length) return h + '<div class="empty">' + (st.showWish ? "wishlist empty" : "no finds") + "</div>"
  h += '<div class="grid-products">'
  for (let i = 0; i < shown.length; i++) h += cardBit(shown[i])
  h += "</div>"
  if (list.length > shown.length) h += '<button class="load-more" data-more>Show more (' + (list.length - shown.length) + " left)</button>"
  return h
}

function toolsBits() {
  let tools = [
    { name: "QC Finder", href: "https://rep.tools/qc-finder" },
    { name: "Tracker", href: "https://rep.tools/tools/track" },
    { name: "Link convert", href: "https://rep.tools/tools/convert" },
    { name: "Size", href: "https://rep.tools/tools/size" },
    { name: "Batch finder", href: "https://rep.tools/tools" },
    { name: "Buy tutorial", href: "https://agentlinks.de/en" },
  ]
  let h = '<div class="section-head"><h2>Tools</h2></div><div class="yt-list">'
  for (let i = 0; i < tools.length; i++) {
    h += '<a class="yt-row" href="' + freakAttr(tools[i].href) + '" target="_blank" rel="noopener"><span>' + tools[i].name + "</span><em>Open →</em></a>"
  }
  return h + "</div>"
}

function likeRow(it) {
  let pool = []
  for (let i = 0; i < mixedBag.length; i++) {
    let x = mixedBag[i]
    if (x.id == it.id) continue
    if (x.cat == it.cat || x.brand == it.brand) pool.push(x)
    if (pool.length >= 18) break
  }
  if (pool.length < 8) {
    for (let i = 0; i < mixedBag.length && pool.length < 12; i++) {
      if (mixedBag[i].id != it.id) pool.push(mixedBag[i])
    }
  }
  pool = scramble(pool).slice(0, 10)
  let h = '<div class="like-wrap"><h3>You might like this</h3><div class="like-row">'
  for (let i = 0; i < pool.length; i++) h += likeBit(pool[i])
  return h + "</div></div>"
}

function sheetBits() {
  if (!st.sheetItem) return '<div class="sheet" id="sheet"></div>'
  let it = st.sheetItem
  let buy = agentHref(it)
  let wished = st.wish.has(it.id)
  let h = '<div class="sheet open" id="sheet"><div class="sheet-bg" data-close-sheet></div><div class="sheet-panel"><div class="sheet-handle"></div><div class="sheet-head"><div><p>' + freakAttr(brandTxt(it.brand)) + " - " + freakAttr(it.cat) + "</p><h2>" + freakAttr(it.name) + '</h2></div><button class="icon-btn" data-close-sheet>✕</button></div><div class="detail-swatch"><span class="heart ' + (wished ? "on" : "") + '" data-wish="' + freakAttr(it.id) + '">' + (wished ? "♥" : "♡") + '</span><img src="' + freakAttr(picOf(it)) + '" alt="" referrerpolicy="no-referrer"/></div><div class="price-lg">' + cash(it.price) + "</div>"
  if (buy) h += '<a class="buy-big" href="' + freakAttr(buy) + '" target="_blank" rel="noopener">Purchase via ' + freakAttr(agentName()) + "</a>"
  else h += '<div class="empty" style="padding:10px 0">no buy link</div>'
  h += likeRow(it)
  return h + "</div></div>"
}

function paint() {
  let root = document.getElementById("box")
  let body = st.tab == "home" ? homeBits() : st.tab == "brands" ? brandsBits() : st.tab == "finds" ? findsBits() : toolsBits()
  root.innerHTML = '<div class="app-shell"><div class="topbar"><div class="brand-mark">rep <span>shit</span></div><div class="top-actions">' + moneyPick() + agentPick() + '<button class="icon-btn ' + (st.showWish ? "on" : "") + '" data-wish-toggle>♥</button></div></div><div class="search-wrap"><div class="search-box">' + tinySvg("search") + '<input id="q" value="' + freakAttr(st.q) + '" placeholder="Search for products..."/></div></div><main class="view" id="view">' + body + '</main><nav class="tabbar"><button class="tab ' + (st.tab == "home" ? "on" : "") + '" data-tab="home">' + tinySvg("home") + "<span>Home</span></button><button class=\"tab " + (st.tab == "brands" ? "on" : "") + '" data-tab="brands">' + tinySvg("brands") + "<span>Brands</span></button><button class=\"tab " + (st.tab == "finds" ? "on" : "") + '" data-tab="finds">' + tinySvg("finds") + "<span>Finds</span></button><button class=\"tab " + (st.tab == "tools" ? "on" : "") + '" data-tab="tools">' + tinySvg("tools") + "<span>Tools</span></button></nav></div>" + sheetBits() + '<div class="toast" id="toast"></div>'
  hookUp()
}

function hookUp() {
  let q = document.getElementById("q")
  if (q) {
    q.oninput = function () {
      st.q = q.value
      if (st.tab == "home" && !st.spot) return
      paint()
      let again = document.getElementById("q")
      if (again) { again.focus(); again.setSelectionRange(st.q.length, st.q.length) }
    }
    q.onkeydown = function (e) {
      if (e.key == "Enter") {
        st.showWish = false
        st.spot = null
        let hit = false
        for (let i = 0; i < tags.length; i++) if ((tags[i].name || "").toLowerCase().indexOf(st.q.toLowerCase()) >= 0) hit = true
        st.tab = hit ? "brands" : "finds"
        paint()
      }
    }
  }

  document.querySelectorAll("[data-money]").forEach(function (el) {
    el.onchange = function () {
      st.money = el.value
      localStorage.setItem("repshit-money", st.money)
      paint()
    }
  })

  document.querySelectorAll("[data-agent]").forEach(function (el) {
    el.onchange = function () {
      st.agent = el.value
      localStorage.setItem("repshit-agent", st.agent)
      paint()
    }
  })

  document.querySelectorAll("[data-tab]").forEach(function (el) {
    el.onclick = function () {
      st.tab = el.getAttribute("data-tab")
      st.activeBrand = null
      st.showWish = false
      st.spot = null
      st.pageSize = 48
      paint()
    }
  })

  document.querySelectorAll("[data-wish-toggle]").forEach(function (el) {
    el.onclick = function () {
      st.showWish = !st.showWish
      st.activeBrand = null
      st.spot = null
      st.tab = "finds"
      st.cat = "All"
      paint()
    }
  })

  document.querySelectorAll("[data-spot]").forEach(function (el) {
    el.onclick = function () {
      st.spot = el.getAttribute("data-spot")
      st.pageSize = 48
      st.tab = "home"
      paint()
    }
  })

  document.querySelectorAll("[data-clear-spot]").forEach(function (el) {
    el.onclick = function () {
      st.spot = null
      paint()
    }
  })

  document.querySelectorAll("[data-brand]").forEach(function (el) {
    el.onclick = function () {
      st.activeBrand = el.getAttribute("data-brand")
      st.tab = "brands"
      st.cat = "All"
      st.showWish = false
      st.spot = null
      st.pageSize = 48
      paint()
    }
  })

  document.querySelectorAll("[data-clear-brand]").forEach(function (el) {
    el.onclick = function () {
      st.activeBrand = null
      st.cat = "All"
      paint()
    }
  })

  document.querySelectorAll("[data-cat]").forEach(function (el) {
    el.onclick = function () {
      st.cat = el.getAttribute("data-cat") || "All"
      st.pageSize = 48
      st.spot = null
      if (st.tab == "home") { st.tab = "finds"; st.showWish = false }
      paint()
    }
  })

  document.querySelectorAll("[data-open]").forEach(function (el) {
    el.onclick = function (e) {
      if (e.target && e.target.closest && e.target.closest("[data-wish]")) return
      let id = el.getAttribute("data-open")
      let it = null
      for (let i = 0; i < stuff.length; i++) if (stuff[i].id == id) { it = stuff[i]; break }
      st.sheetItem = it
      paint()
    }
  })

  document.querySelectorAll("[data-wish]").forEach(function (el) {
    el.onclick = function (e) {
      e.stopPropagation()
      flipWish(el.getAttribute("data-wish"))
    }
  })

  document.querySelectorAll("[data-close-sheet]").forEach(function (el) {
    el.onclick = function () {
      st.sheetItem = null
      paint()
    }
  })

  document.querySelectorAll("[data-more]").forEach(function (el) {
    el.onclick = function () {
      st.pageSize = st.pageSize + 48
      paint()
    }
  })
}

;(function () {
  let data = window.BAG || {}
  tags = data.brands || []
  stuff = data.items || []
  dealsBag = []
  coldBag = []
  for (let i = 0; i < stuff.length; i++) {
    if (stuff[i].deal) dealsBag.push(stuff[i])
    if (stuff[i].winter) coldBag.push(stuff[i])
  }
  dealsBag = scramble(dealsBag)
  coldBag = scramble(coldBag)
  mixedBag = mixCats(stuff)
  hotBag = scramble(stuff.slice()).slice(0, 400)
  if (!stuff.length) {
    document.getElementById("box").textContent = "bag empty lol"
    return
  }
  paint()
})()
