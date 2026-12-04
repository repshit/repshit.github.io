let stuff = []
let tags = []
let dealsBag = []
let coldBag = []
let mixedBag = []

let st = {
  tab: "home",
  q: "",
  cat: "All",
  brandFilter: "all",
  activeBrand: null,
  wish: new Set(JSON.parse(localStorage.getItem("repshit-wish") || "[]")),
  sheetItem: null,
  showWish: false,
  qcSeed: "",
  pageSize: 48,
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

function freakAttr(s) {
  return String(s || "").split("&").join("&amp;").split('"').join("&quot;").split("'").join("&#39;").split("<").join("&lt;")
}

function cash(n) {
  return "$" + (Number(n) || 0).toFixed(2)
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

function buyHref(it) {
  let raw = grabRaw(it)
  if (it.buy && /item2\.kakobuy\.com\/item\/details\?url=/i.test(it.buy)) return it.buy
  if (raw) return kakoWrap(raw)
  if (it.buy && /kakobuy\.com/i.test(it.buy) && /[?&]url=/i.test(it.buy)) {
    return it.buy.replace("https://www.kakobuy.com/", "https://item2.kakobuy.com/").replace("http://www.kakobuy.com/", "https://item2.kakobuy.com/")
  }
  return ""
}

function qcHref(it) {
  let buy = buyHref(it)
  let raw = grabRaw(it)
  let link = buy || raw
  if (link) return "https://rep.tools/qc-finder?link=" + encodeURIComponent(link)
  return "https://rep.tools/qc-finder"
}

function guysFor(it) {
  let raw = grabRaw(it)
  if (!raw) return []
  let meta = metaBits(raw)
  if (!meta.id) return []
  let out = []
  for (let i = 0; i < agentGuys.length; i++) {
    let g = agentGuys[i]
    let href = g.mk(raw, meta)
    if (!href || href.indexOf("https://") != 0) continue
    try {
      let u = new URL(href)
      if (u.pathname == "/" || u.pathname == "") continue
      if (u.hostname == "www.kakobuy.com") href = href.replace("https://www.kakobuy.com/", "https://item2.kakobuy.com/")
    } catch (e) { continue }
    out.push({ id: g.id, name: g.name, href: href })
  }
  return out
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
  let keys = Object.keys(buckets)
  keys = scramble(keys)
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
    list = []
    for (let i = 0; i < mixedBag.length; i++) if (st.wish.has(mixedBag[i].id)) list.push(mixedBag[i])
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

function siftTags() {
  let list = tags.slice()
  if (st.brandFilter != "all") {
    let tmp = []
    for (let i = 0; i < list.length; i++) if (list[i].tag == st.brandFilter) tmp.push(list[i])
    list = tmp
  }
  if (st.q.trim()) {
    let q = st.q.trim().toLowerCase()
    let tmp = []
    for (let i = 0; i < list.length; i++) if ((list[i].name || "").toLowerCase().indexOf(q) >= 0) tmp.push(list[i])
    list = tmp
  }
  return list.sort(function (a, b) { return a.name.localeCompare(b.name) })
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
  return '<button class="product-card" data-open="' + freakAttr(it.id) + '"><div class="thumb">' + tag + '<img src="' + freakAttr(picOf(it)) + '" alt="" loading="lazy" referrerpolicy="no-referrer"/></div><div class="body"><div class="muted">' + freakAttr(brandTxt(it.brand)) + '</div><div class="title">' + freakAttr(it.name) + '</div><div class="price"><strong>' + cash(it.price) + '</strong><span class="heart ' + wishOn + '" data-wish="' + freakAttr(it.id) + '">♥</span></div></div></button>'
}

function catRow() {
  let h = '<div class="cat-bar">'
  for (let i = 0; i < catsTop.length; i++) {
    let c = catsTop[i]
    h += '<button class="chip ' + (st.cat == c ? "on" : "") + '" data-cat="' + c + '">' + c + "</button>"
  }
  return h + "</div>"
}

function homeBits() {
  let topBrands = []
  for (let i = 0; i < tags.length; i++) if (tags[i].tag == "main" && brandPic(tags[i].id)) topBrands.push(tags[i])
  topBrands = scramble(topBrands).slice(0, 18)
  let fresh = mixedBag.slice(0, 24)
  let dealRow = scramble(dealsBag).slice(0, 24)
  let coldRow = scramble(coldBag).slice(0, 24)
  let h = catRow()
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
    if (list.length > shown.length) h += '<button class="btn btn-ghost load-more" data-more>Show more (' + (list.length - shown.length) + " left)</button>"
    return h
  }
  let list = siftTags()
  let h = '<div class="section-head"><h2>Brands</h2><span class="linkish">' + list.length + '</span></div><div class="filter-bar"><button class="chip ' + (st.brandFilter == "all" ? "on" : "") + '" data-brand-filter="all">All</button><button class="chip ' + (st.brandFilter == "main" ? "on" : "") + '" data-brand-filter="main">Main</button><button class="chip ' + (st.brandFilter == "lowkey" ? "on" : "") + '" data-brand-filter="lowkey">Lowkey</button></div><div class="brand-grid">'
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
  if (list.length > shown.length) h += '<button class="btn btn-ghost load-more" data-more>Show more (' + (list.length - shown.length) + " left)</button>"
  return h
}

function toolsBits() {
  let qc = st.qcSeed ? ("https://rep.tools/qc-finder?link=" + encodeURIComponent(st.qcSeed)) : "https://rep.tools/qc-finder"
  let tools = [
    { name: "QC Finder", href: qc },
    { name: "Tracker", href: "https://rep.tools/tools/track" },
    { name: "Link convert", href: "https://rep.tools/tools/convert" },
    { name: "Size", href: "https://rep.tools/tools/size" },
    { name: "Batch finder", href: "https://rep.tools/tools" },
  ]
  let h = '<div class="section-head"><h2>Tools</h2></div><div class="agent-list">'
  for (let i = 0; i < tools.length; i++) {
    h += '<a class="agent-row agent-link" href="' + freakAttr(tools[i].href) + '" target="_blank" rel="noopener"><span>' + tools[i].name + '</span><span class="open-chip">Open</span></a>'
  }
  return h + "</div>"
}

function sheetBits() {
  if (!st.sheetItem) return '<div class="sheet" id="sheet"></div>'
  let it = st.sheetItem
  let buy = buyHref(it)
  let qc = qcHref(it)
  let wished = st.wish.has(it.id)
  let guys = guysFor(it)
  let raw = grabRaw(it)
  let h = '<div class="sheet open" id="sheet"><div class="sheet-bg" data-close-sheet></div><div class="sheet-panel"><div class="sheet-handle"></div><div class="sheet-head"><div><h2>' + freakAttr(it.name) + "</h2><p>" + freakAttr(brandTxt(it.brand)) + " · " + freakAttr(it.cat) + '</p></div><div class="sheet-head-actions"><button class="icon-btn ' + (wished ? "on" : "") + '" data-wish="' + freakAttr(it.id) + '">' + (wished ? "♥" : "♡") + '</button><button class="icon-btn" data-close-sheet>✕</button></div></div><div class="detail-swatch"><img src="' + freakAttr(picOf(it)) + '" alt="" referrerpolicy="no-referrer"/></div><div class="detail-meta"><span class="pill">' + cash(it.price) + "</span>" + (it.batch ? ('<span class="pill">' + freakAttr(it.batch) + "</span>") : "") + '</div><div class="sheet-section"><div class="sheet-section-label">Open with agent</div>'
  if (guys.length) {
    h += '<div class="agent-list">'
    for (let i = 0; i < guys.length; i++) {
      h += '<a class="agent-row agent-link" href="' + freakAttr(guys[i].href) + '" target="_blank" rel="noopener"><span>' + freakAttr(guys[i].name) + '</span><span class="open-chip">Open</span></a>'
    }
    h += "</div>"
  } else {
    h += '<div class="empty" style="padding:16px 0">no agent link for this find</div>'
  }
  h += '</div><div class="sheet-actions"><a class="btn btn-primary" href="' + freakAttr(qc) + '" target="_blank" rel="noopener">QC photos</a>'
  if (buy) h += '<a class="btn btn-ghost" href="' + freakAttr(buy) + '" target="_blank" rel="noopener">Buy link</a>'
  if (raw) h += '<a class="btn btn-ghost" href="' + freakAttr(raw) + '" target="_blank" rel="noopener">Source</a>'
  return h + "</div></div></div>"
}

function paint() {
  let root = document.getElementById("box")
  let body = st.tab == "home" ? homeBits() : st.tab == "brands" ? brandsBits() : st.tab == "finds" ? findsBits() : toolsBits()
  root.innerHTML = '<div class="app-shell"><div class="topbar"><div class="brand-mark">rep <span>shit</span></div><div class="top-actions"><button class="icon-btn ' + (st.showWish ? "on" : "") + '" data-wish-toggle>♥</button></div></div><div class="search-wrap"><div class="search-box">' + tinySvg("search") + '<input id="q" value="' + freakAttr(st.q) + '" placeholder="Search"/></div></div><main class="view active" id="view">' + body + '</main><nav class="tabbar"><button class="tab ' + (st.tab == "home" ? "on" : "") + '" data-tab="home">' + tinySvg("home") + "<span>Home</span></button><button class=\"tab " + (st.tab == "brands" ? "on" : "") + '" data-tab="brands">' + tinySvg("brands") + "<span>Brands</span></button><button class=\"tab " + (st.tab == "finds" ? "on" : "") + '" data-tab="finds">' + tinySvg("finds") + "<span>Finds</span></button><button class=\"tab " + (st.tab == "tools" ? "on" : "") + '" data-tab="tools">' + tinySvg("tools") + "<span>Tools</span></button></nav></div>" + sheetBits() + '<div class="toast" id="toast"></div>'
  hookUp()
}

function hookUp() {
  let q = document.getElementById("q")
  if (q) {
    q.oninput = function () {
      st.q = q.value
      if (st.tab == "home") return
      paint()
      let again = document.getElementById("q")
      if (again) { again.focus(); again.setSelectionRange(st.q.length, st.q.length) }
    }
    q.onkeydown = function (e) {
      if (e.key == "Enter") {
        st.showWish = false
        let hit = false
        for (let i = 0; i < tags.length; i++) if ((tags[i].name || "").toLowerCase().indexOf(st.q.toLowerCase()) >= 0) hit = true
        st.tab = hit ? "brands" : "finds"
        paint()
      }
    }
  }

  document.querySelectorAll("[data-tab]").forEach(function (el) {
    el.onclick = function () {
      st.tab = el.getAttribute("data-tab")
      st.activeBrand = null
      st.showWish = false
      st.pageSize = 48
      paint()
    }
  })

  document.querySelectorAll("[data-wish-toggle]").forEach(function (el) {
    el.onclick = function () {
      st.showWish = !st.showWish
      st.activeBrand = null
      st.tab = "finds"
      st.cat = "All"
      paint()
    }
  })

  document.querySelectorAll("[data-brand]").forEach(function (el) {
    el.onclick = function () {
      st.activeBrand = el.getAttribute("data-brand")
      st.tab = "brands"
      st.cat = "All"
      st.showWish = false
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

  document.querySelectorAll("[data-brand-filter]").forEach(function (el) {
    el.onclick = function () {
      st.brandFilter = el.getAttribute("data-brand-filter")
      paint()
    }
  })

  document.querySelectorAll("[data-cat]").forEach(function (el) {
    el.onclick = function () {
      st.cat = el.getAttribute("data-cat") || "All"
      st.pageSize = 48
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
      if (it) st.qcSeed = grabRaw(it) || buyHref(it) || ""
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
  dealsBag = scramble(dealsBag).slice(0, 120)
  coldBag = scramble(coldBag).slice(0, 120)
  mixedBag = mixCats(stuff)
  if (!stuff.length) {
    document.getElementById("box").textContent = "bag empty lol"
    return
  }
  paint()
})()
