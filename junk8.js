let stuff = []
let tags = []
let dealsBag = []
let coldBag = []
let mixedBag = []
let hotBag = []
let brandPicMemo = {}
let creators = []
let aiBusy = false
let agentOpen = false
let aiMenuOpen = false
let aiChats = []
let aiChatId = localStorage.getItem("repshit-ai-chat") || ""

let moneyRates = { USD: 1, EUR: 0.92, GBP: 0.79, CAD: 1.36, AUD: 1.52, CNY: 7.2 }
let moneySym = { USD: "$", EUR: "€", GBP: "£", CAD: "C$", AUD: "A$", CNY: "¥" }

let seenLately = []
try { seenLately = JSON.parse(localStorage.getItem("repshit-seen") || "[]") || [] } catch (e) { seenLately = [] }
let installEvt = null
let hideInstall = localStorage.getItem("repshit-noinstall") == "1"

let qcBusy = ""
let qcPics = []
let qcNote = ""
let qcFor = ""
let qcZoom = ""
let haulBusy = false
let haulData = null
let haulQ = localStorage.getItem("repshit-tn") || ""
let haulErr = ""

let rtProx = [
  "https://proxy.cors-proxy-ff5.workers.dev/?",
  "https://my-cors-proxy.zenth.workers.dev/?url=",
  "https://cors-anywhere.ahkohd.workers.dev/?",
]

function nap(ms) {
  return new Promise(function (ok) { setTimeout(ok, ms || 0) })
}

let st = {
  tab: "home",
  q: "",
  cat: "All",
  activeBrand: null,
  wish: new Set(JSON.parse(localStorage.getItem("repshit-wish") || "[]")),
  sheetItem: null,
  showWish: false,
  pageSize: Number(localStorage.getItem("repshit-chunk") || 36) || 36,
  money: localStorage.getItem("repshit-money") || "USD",
  agent: localStorage.getItem("repshit-agent") || "kakobuy",
  spot: null,
  theme: localStorage.getItem("repshit-theme") || "dark",
  aiModel: localStorage.getItem("repshit-ai") || "auto",
  hue: localStorage.getItem("repshit-hue") || "#2563eb",
  fatCards: localStorage.getItem("repshit-fat") == "1",
  hideStrip: localStorage.getItem("repshit-nostrip") == "1",
  bigType: localStorage.getItem("repshit-bigtype") == "1",
  sameTab: localStorage.getItem("repshit-sametab") == "1",
  hideSearchAi: localStorage.getItem("repshit-nosearchai") == "1",
  softMotion: localStorage.getItem("repshit-soft") == "1",
  maxCash: Number(localStorage.getItem("repshit-maxcash") || 0) || 0,
  sortBy: localStorage.getItem("repshit-sort") || "mix",
  slideMax: 250,
}

let huePicks = ["#2563eb", "#7c3aed", "#db2777", "#dc2626", "#ea580c", "#ca8a04", "#16a34a", "#0891b2", "#0f766e", "#e11d48", "#4f46e5", "#ffffff"]

function pruneAiChats() {
  let kept = []
  let blank = null
  for (let i = 0; i < aiChats.length; i++) {
    let c = aiChats[i]
    if (!c) continue
    if (c.msgs && c.msgs.length) kept.push(c)
    else if (!blank) blank = c
  }
  if (blank) kept.unshift(blank)
  aiChats = kept
}

function loadAiChats() {
  try { aiChats = JSON.parse(localStorage.getItem("repshit-ai-chats") || "[]") || [] } catch (e) { aiChats = [] }
  pruneAiChats()
  if (!aiChats.length) {
    let id = "c" + Date.now()
    aiChats = [{ id: id, title: "new chat", updated: Date.now(), msgs: [] }]
    aiChatId = id
    dumpAiChats()
  }
  if (!aiChatId || !aiChats.filter(function (c) { return c.id == aiChatId }).length) aiChatId = aiChats[0].id
}

function dumpAiChats() {
  localStorage.setItem("repshit-ai-chats", JSON.stringify(aiChats.slice(0, 40)))
  localStorage.setItem("repshit-ai-chat", aiChatId)
}

function curChat() {
  for (let i = 0; i < aiChats.length; i++) if (aiChats[i].id == aiChatId) return aiChats[i]
  return aiChats[0]
}

function aiMsgs() {
  let c = curChat()
  return (c && c.msgs) || []
}

function setAiMsgs(msgs) {
  let c = curChat()
  if (!c) return
  c.msgs = msgs
  c.updated = Date.now()
  if ((!c.title || c.title == "new chat") && msgs.length) {
    let first = msgs[0]
    if (first && first.role == "user") c.title = String(first.content || "chat").slice(0, 42)
  }
  dumpAiChats()
}

function pushAiMsg(msg) {
  let msgs = aiMsgs().slice()
  msgs.push(msg)
  setAiMsgs(msgs)
}

function newAiChat() {
  for (let i = 0; i < aiChats.length; i++) {
    if (!aiChats[i].msgs || !aiChats[i].msgs.length) {
      aiChatId = aiChats[i].id
      aiChats[i].updated = Date.now()
      dumpAiChats()
      return
    }
  }
  let id = "c" + Date.now() + Math.floor(Math.random() * 99)
  aiChats.unshift({ id: id, title: "new chat", updated: Date.now(), msgs: [] })
  aiChatId = id
  dumpAiChats()
}

function nukeAiChat(id) {
  aiChats = aiChats.filter(function (c) { return c.id != id })
  pruneAiChats()
  if (!aiChats.length) {
    let nid = "c" + Date.now()
    aiChats = [{ id: nid, title: "new chat", updated: Date.now(), msgs: [] }]
    aiChatId = nid
  } else if (aiChatId == id) {
    aiChatId = aiChats[0].id
  }
  dumpAiChats()
}

loadAiChats()

let catsTop = ["All","Hoodies","Tops","Jackets","Pants","Shoes","Shorts","Tracksuits","Sweaters","Accessories","Bags","Jewelry","Watches","Home","Tech","Sports","Women"]

let logoStrip = [
  { id: "mm6", pic: "gfx/brands/maison-margiela.png" },
  { id: "moncler", pic: "gfx/brands/moncler.png" },
  { id: "rickowens", pic: "gfx/brands/rick-owens.png" },
  { id: "stoneisland", pic: "gfx/brands/stone-island.png" },
  { id: "converse", pic: "gfx/brands/converse.png" },
  { id: "adidas", pic: "gfx/brands/adidas.png" },
  { id: "stussy", pic: "gfx/brands/stussy.png" },
  { id: "vans", pic: "gfx/brands/vans.png" },
  { id: "newbalance", pic: "gfx/brands/nb.png" },
  { id: "lacoste", pic: "gfx/brands/lacoste.png" },
  { id: "prada", pic: "gfx/brands/prada.png" },
  { id: "balenciaga", pic: "gfx/brands/balenciaga.png" },
  { id: "chanel", pic: "gfx/brands/chanel.png" },
  { id: "chromehearts", pic: "gfx/brands/chrome-hearts.png" },
  { id: "denimtears", pic: "gfx/brands/denim-tears.png" },
  { id: "dior", pic: "gfx/brands/dior.png" },
  { id: "lanvin", pic: "gfx/brands/lanvin.png" },
  { id: "lv", pic: "gfx/brands/louis-vuitton.png" },
  { id: "loropiana", pic: "gfx/brands/loro-piana.png" },
]

let catRails = [
  { id: "Shoes", title: "SHOES", pic: "gfx/cats/shoes.jpg" },
  { id: "Tops", title: "TOPS", pic: "gfx/cats/tops.jpg" },
  { id: "Sweaters", title: "SWEATER", pic: "gfx/cats/sweater.jpg" },
  { id: "Hoodies", title: "HOODIE", pic: "gfx/cats/hoodie.jpg" },
  { id: "Jackets", title: "JACKET", pic: "gfx/cats/jacket.jpg" },
  { id: "Shorts", title: "SHORTS", pic: "gfx/cats/shorts.jpg" },
  { id: "Pants", title: "JEANS", pic: "gfx/cats/jeans.jpg" },
  { id: "Accessories", title: "ACCESS", pic: "gfx/cats/accessoire.jpg" },
  { id: "Jewelry", title: "JEWELRY", pic: "gfx/cats/jewlery.jpg" },
  { id: "Sports", title: "SPORTS", pic: "gfx/cats/sports.jpg" },
  { id: "Women", title: "WOMEN", pic: "gfx/cats/women.jpg" },
]

let rtTpls = {
  kakobuy: { weidian: "https://item2.kakobuy.com/item/details?url=https%3A%2F%2Fweidian.com%2Fitem.html%3FitemID%3D${id}", taobao: "https://item2.kakobuy.com/item/details?url=https%3A%2F%2Fitem.taobao.com%2Fitem.htm%3Fid%3D${id}", "1688": "https://item2.kakobuy.com/item/details?url=https%3A%2F%2Fdetail.1688.com%2Foffer%2F${id}.html" },
  oopbuy: { weidian: "https://oopbuy.com/goods/details?id=${id}&channel=weidian", taobao: "https://oopbuy.com/goods/details?id=${id}&channel=taobao", "1688": "https://oopbuy.com/goods/details?id=${id}&channel=1688" },
  sugargoo: { weidian: "https://www.sugargoo.com/#/home/productDetail?productLink=https%3A%2F%2Fweidian.com%2Fitem.html%3FitemID%3D${id}", taobao: "https://www.sugargoo.com/#/home/productDetail?productLink=https%3A%2F%2Fitem.taobao.com%2Fitem.htm%3Fid%3D${id}", "1688": "https://www.sugargoo.com/#/home/productDetail?productLink=https%3A%2F%2Fdetail.1688.com%2Foffer%2F${id}.html" },
  joyagoo: { weidian: "https://joyagoo.com/product/?shop_type=weidian&id=${id}", taobao: "https://joyagoo.com/product/?shop_type=taobao&id=${id}", "1688": "https://joyagoo.com/product/?shop_type=ali_1688&id=${id}" },
  litbuy: { weidian: "https://litbuy.com/products/details?id=${id}&channel=weidian", taobao: "https://litbuy.com/products/details?id=${id}&channel=taobao", "1688": "https://litbuy.com/products/details?id=${id}&channel=1688" },
  hipobuy: { weidian: "https://hipobuy.com/product/weidian/${id}", taobao: "https://hipobuy.com/product/1/${id}", "1688": "https://hipobuy.com/product/0/${id}" },
  mulebuy: { weidian: "https://mulebuy.com/product/?shop_type=weidian&id=${id}", taobao: "https://mulebuy.com/product/?shop_type=taobao&id=${id}", "1688": "https://mulebuy.com/product/?shop_type=ali_1688&id=${id}" },
  gtbuy: { weidian: "https://www.gtbuy.com/product/weidian/${id}", taobao: "https://www.gtbuy.com/product/1/${id}", "1688": "https://www.gtbuy.com/product/0/${id}" },
  lovegobuy: { weidian: "https://www.lovegobuy.com/product?id=${id}&shop_type=weidian", taobao: "https://www.lovegobuy.com/product?id=${id}&shop_type=taobao", "1688": "https://www.lovegobuy.com/product?id=${id}&shop_type=ali_1688" },
  orientdig: { weidian: "https://orientdig.com/product/?shop_type=weidian&id=${id}", taobao: "https://orientdig.com/product/?shop_type=taobao&id=${id}", "1688": "https://orientdig.com/product/?shop_type=ali_1688&id=${id}" },
  usfans: { weidian: "https://www.usfans.com/product/3/${id}", taobao: "https://www.usfans.com/product/2/${id}", "1688": "https://www.usfans.com/product/1/${id}" },
  hoobuy: { weidian: "https://hoobuy.com/product/2/${id}", taobao: "https://hoobuy.com/product/1/${id}", "1688": "https://hoobuy.com/product/0/${id}" },
  loongbuy: { weidian: "https://www.loongbuy.com/product-details?url=https%3A%2F%2Fweidian.com%2Fitem.html%3FitemID%3D${id}", taobao: "https://www.loongbuy.com/product-details?url=https%3A%2F%2Fitem.taobao.com%2Fitem.htm%3Fid%3D${id}", "1688": "https://www.loongbuy.com/product-details?url=https%3A%2F%2Fdetail.1688.com%2Foffer%2F${id}.html" },
  cssbuy: { weidian: "https://www.cssbuy.com/shop/goodsDetail?id=${id}&type=weidian", taobao: "https://www.cssbuy.com/shop/goodsDetail?id=${id}&type=taobao", "1688": "https://www.cssbuy.com/shop/goodsDetail?id=${id}&type=1688" },
  pikobuy: { weidian: "https://www.pikobuy.com/product/detail?productUrl=https%3A%2F%2Fweidian.com%2Fitem.html%3FitemID%3D${id}", taobao: "https://www.pikobuy.com/product/detail?productUrl=https%3A%2F%2Fitem.taobao.com%2Fitem.htm%3Fid%3D${id}", "1688": "https://www.pikobuy.com/product/detail?productUrl=https%3A%2F%2Fdetail.1688.com%2Foffer%2F${id}.html" },
  superbuy: { weidian: "https://www.superbuy.com/en/page/buy/?url=https%3A%2F%2Fweidian.com%2Fitem.html%3FitemID%3D${id}", taobao: "https://www.superbuy.com/en/page/buy/?url=https%3A%2F%2Fitem.taobao.com%2Fitem.htm%3Fid%3D${id}", "1688": "https://www.superbuy.com/en/page/buy/?url=https%3A%2F%2Fdetail.1688.com%2Foffer%2F${id}.html" },
}

function rtFill(tpl, id) {
  return String(tpl || "").split("${id}").join(String(id || "").replace(/[^\w.\-]/g, ""))
}

function rtPlat(meta) {
  let p = (meta && meta.platform) || "weidian"
  if (p == "tmall") return "taobao"
  if (p == "1688" || p == "taobao" || p == "weidian") return p
  return "weidian"
}

let agentGuys = [
  { id: "kakobuy", name: "KakoBuy", pic: "gfx/agents/kakobuy.png" },
  { id: "litbuy", name: "LitBuy", pic: "gfx/agents/litbuy.png" },
  { id: "oopbuy", name: "Oopbuy", pic: "gfx/agents/oopbuy.png" },
  { id: "joyagoo", name: "JoyaGoo", pic: "gfx/agents/joyagoo.png" },
  { id: "hipobuy", name: "Hipobuy", pic: "gfx/agents/hipobuy.png" },
  { id: "mulebuy", name: "Mulebuy", pic: "gfx/agents/mulebuy.png" },
  { id: "sugargoo", name: "Sugargoo", pic: "https://unavatar.io/google/sugargoo.com" },
  { id: "gtbuy", name: "GTBuy", pic: "gfx/agents/gtbuy.png" },
  { id: "usfans", name: "USFans", pic: "https://unavatar.io/google/usfans.com" },
  { id: "hoobuy", name: "Hoobuy", pic: "https://unavatar.io/google/hoobuy.com" },
  { id: "loongbuy", name: "LoongBuy", pic: "https://unavatar.io/google/loongbuy.com" },
  { id: "lovegobuy", name: "LoveGoBuy", pic: "https://unavatar.io/google/lovegobuy.com" },
  { id: "orientdig", name: "OrientDig", pic: "https://unavatar.io/google/orientdig.com" },
  { id: "cssbuy", name: "CSSBuy", pic: "https://unavatar.io/google/cssbuy.com" },
  { id: "pikobuy", name: "Pikobuy", pic: "https://unavatar.io/google/pikobuy.com" },
  { id: "superbuy", name: "Superbuy", pic: "https://unavatar.io/google/superbuy.com" },
]

let spotStuff = [
  {
    id: "winter",
    title: "Best Winter Finds",
    tint: "linear-gradient(180deg,rgba(0,0,0,.05) 0%,rgba(0,15,40,.35) 40%,rgba(0,0,0,.88) 100%)",
    pic: "gfx/winter.jpg",
  },
  {
    id: "pop",
    title: "Popular Items",
    tint: "linear-gradient(180deg,rgba(0,0,0,.05) 0%,rgba(10,20,45,.35) 38%,rgba(0,0,0,.88) 100%)",
    pic: "gfx/popular.jpg",
  },
]

function freakAttr(s) {
  return String(s || "").split("&").join("&amp;").split('"').join("&quot;").split("'").join("&#39;").split("<").join("&lt;")
}

function cash(n) {
  let rate = moneyRates[st.money] || 1
  let v = (Number(n) || 0) * rate
  return (moneySym[st.money] || "$") + v.toFixed(2)
}

function brandTxt(id) {
  for (let i = 0; i < tags.length; i++) if (tags[i].id == id) return tags[i].name
  return id
}

function rawPic(url) {
  let u = String(url || "").trim()
  if (!u) return ""
  if (u.indexOf("data:") == 0 || u.indexOf("gfx/") == 0 || u.indexOf("blob:") == 0) return u
  if (u.indexOf("//") == 0) return "https:" + u
  if (u.indexOf("://") < 0) u = "https://" + u
  return u
}

function picFast(url) {
  let u = rawPic(url)
  if (u) return u
  return "icon.png"
}

function gotPic(it) {
  return !!(it && it.img && String(it.img).indexOf("icon.png") < 0)
}

function picOf(it) {
  if (!it) return "icon.png"
  if (gotPic(it)) return picFast(it.img)
  let brand = it.brand
  let cat = it.cat
  if (brand && cat) {
    for (let i = 0; i < stuff.length; i++) {
      let x = stuff[i]
      if (x.id == it.id) continue
      if (x.brand == brand && x.cat == cat && gotPic(x)) return picFast(x.img)
    }
  }
  return "icon.png"
}

function imgTag(src, extra) {
  let s = freakAttr(src)
  let fb = "icon.png"
  return '<img src="' + s + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src=\'' + fb + '\'"' + (extra || "") + "/>"
}

function withPics(list) {
  let yes = []
  let no = []
  for (let i = 0; i < (list || []).length; i++) {
    if (gotPic(list[i])) yes.push(list[i])
    else no.push(list[i])
  }
  return yes.concat(no)
}

function brandPic(id) {
  if (brandPicMemo[id] !== undefined) return brandPicMemo[id]
  for (let i = 0; i < logoStrip.length; i++) if (logoStrip[i].id == id) {
    brandPicMemo[id] = logoStrip[i].pic
    return logoStrip[i].pic
  }
  let hit = ""
  for (let i = 0; i < stuff.length; i++) if (stuff[i].brand == id && stuff[i].img) { hit = stuff[i].img; break }
  brandPicMemo[id] = hit
  return hit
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
  return ""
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
  let meta = metaBits(raw)
  let plat = rtPlat(meta)
  let id = meta.id || ""
  if (!id) {
    let m = String(raw).match(/(\d{8,})/)
    if (m) id = m[1]
  }
  let key = st.agent
  let hit = false
  for (let i = 0; i < agentGuys.length; i++) if (agentGuys[i].id == key) { hit = true; break }
  if (!hit) key = "kakobuy"
  let pack = rtTpls[key] || rtTpls.kakobuy
  let tpl = pack[plat] || pack.weidian
  if (id && tpl) return rtFill(tpl, id)
  return "https://item2.kakobuy.com/item/details?url=" + encodeURIComponent(raw)
}

function rtAbs(path) {
  if (!path) return ""
  if (/^https?:\/\//i.test(path)) return path
  return "https://rep.tools" + (path.charAt(0) == "/" ? path : "/" + path)
}

function qcClean(u) {
  let abs = rtAbs(u)
  if (!abs) return ""
  abs = abs.replace(/([?&])wm=\d+/g, "$1").replace(/[?&]$/, "").replace(/\?&/, "?").replace(/\?$/, "")
  return abs
}

function qcPic(u) {
  return qcClean(u)
}

function qcThumb(u) {
  let abs = qcClean(u)
  if (!abs) return ""
  if (abs.indexOf("/api/img-proxy") >= 0 && !/[?&]w=/.test(abs)) abs += (abs.indexOf("?") >= 0 ? "&" : "?") + "w=400"
  return abs
}

function rtHit(path, prox) {
  let abs = /^https?:\/\//i.test(path) ? path : ("https://rep.tools" + (String(path).charAt(0) == "/" ? path : "/" + path))
  if (!prox) return abs
  if (prox.indexOf("url=") >= 0) return prox + encodeURIComponent(abs)
  return prox + abs
}

function rtPost(path, body) {
  let i = 0
  let hot = 0
  let last = { data: [] }
  function go() {
    if (i >= rtProx.length && hot > 4) return Promise.resolve(last)
    if (i >= rtProx.length) i = 0
    let prox = rtProx[i++]
    return fetch(rtHit(path, prox), {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(body),
    }).then(function (r) {
      return r.text().then(function (t) {
        let j = null
        try { j = JSON.parse(t) } catch (e) {}
        if (j && typeof j == "object") last = j
        if (r.status == 429 || r.status == 503 || r.status == 502) {
          hot++
          return nap(600 + hot * 280).then(go)
        }
        if (j && j.data && j.data.length) return j
        if (j && j.sets && j.sets.length) return j
        if (j && Array.isArray(j) && j.length) return { data: j }
        if (j && typeof j == "object") return j
        return go()
      })
    }).catch(function () { return go() })
  }
  return go()
}

function rtGet(path) {
  let i = 0
  let hot = 0
  function go() {
    if (i >= rtProx.length && hot > 3) return Promise.reject(new Error("blocked"))
    if (i >= rtProx.length) i = 0
    let prox = rtProx[i++]
    return fetch(rtHit(path, prox), {
      method: "GET",
      headers: { accept: "application/json,text/html,*/*" },
    }).then(function (r) {
      return r.text().then(function (t) {
        if (r.status == 429 || r.status == 503) {
          hot++
          return nap(600 + hot * 250).then(go)
        }
        if (t && t.length > 2) return { ok: r.ok, status: r.status, text: t }
        return go()
      })
    }).catch(function () { return go() })
  }
  return go()
}

function rtProdBits(it) {
  let id = String((it && it.id) || "")
  let m = id.match(/^(shoes|hoodies|jackets|shirts|pants|shorts|sweaters|sets|accessories|electronics|home)-(.+)$/i)
  if (!m) return null
  return { cat: m[1].toLowerCase(), slug: m[2] }
}

function wipeQc() {
  qcBusy = ""
  qcPics = []
  qcNote = ""
  qcFor = ""
  qcZoom = ""
}

function rateBits(it) {
  let n = Number(it && it.rating) || 0
  if (!(n > 0)) return ""
  if (n > 5) n = n > 10 ? Math.min(5, n / 20) : Math.min(5, n)
  let full = Math.max(0, Math.min(5, Math.round(n)))
  let s = ""
  for (let i = 0; i < 5; i++) s += i < full ? "★" : "☆"
  return '<div class="stars" title="' + freakAttr(String(Math.round(n * 10) / 10)) + '">' + s + "<em>" + freakAttr(String(Math.round(n * 10) / 10)) + "</em></div>"
}

function pushQcPic(bag, src, lab) {
  if (!src) return
  let full = qcPic(src)
  if (!full) return
  for (let i = 0; i < bag.length; i++) if (bag[i].src == full) return
  bag.push({ src: full, thumb: qcThumb(src), lab: lab || "" })
}

function pullProductQc(it) {
  let bits = rtProdBits(it)
  if (!bits) return Promise.resolve([])
  return rtGet("/product/" + bits.cat + "/" + bits.slug).then(function (got) {
    let m = String((got && got.text) || "").match(/data-qc="([^"]+)"/)
    if (!m) return []
    return rtGet(m[1]).then(function (got2) {
      let j = null
      try { j = JSON.parse((got2 && got2.text) || "") } catch (e) {}
      let out = []
      let sets = (j && j.sets) || []
      for (let s = 0; s < sets.length; s++) {
        let photos = (sets[s] && sets[s].photos) || []
        let lab = (sets[s] && sets[s].label) || ""
        for (let p = 0; p < photos.length; p++) pushQcPic(out, photos[p], lab)
      }
      return out
    })
  }).catch(function () { return [] })
}

function pullLinkQc(it) {
  let raw = grabRaw(it)
  let urls = []
  let seenU = {}
  function pushU(u) {
    if (!u || seenU[u]) return
    seenU[u] = 1
    urls.push(u)
  }
  pushU(raw)
  let meta = metaBits(raw || "")
  let id = meta.id || ""
  if (!id) {
    let m = String((it && (it.id || it.raw || "")) || "").match(/(\d{8,})/)
    if (m) id = m[1]
  }
  if (id) pushU("https://weidian.com/item.html?itemID=" + id)
  if (!urls.length) return Promise.resolve([])
  function one(i) {
    if (i >= urls.length) return Promise.resolve([])
    return rtPost("/api/qc", { url: urls[i], country: "US", qc4: true }).then(function (d) {
      let rows = (d && d.data) || []
      let out = []
      for (let k = 0; k < rows.length; k++) {
        let p = rows[k]
        if (!p || !p.image_url) continue
        pushQcPic(out, p.image_url, p.set_label || p.sku_name || "")
      }
      if (out.length) return out
      return one(i + 1)
    }).catch(function () { return one(i + 1) })
  }
  return one(0)
}

function yankQc(it) {
  if (!it) return
  if (qcBusy && qcFor == it.id) return
  let ticket = String(it.id || "") + "-" + Date.now()
  qcPics = []
  qcNote = ""
  qcFor = it.id
  qcZoom = ""
  qcBusy = ticket
  paint()
  let dead = false
  let timer = setTimeout(function () {
    if (qcBusy != ticket) return
    dead = true
    qcBusy = ""
    if (!qcPics.length) qcNote = "none yet"
    paint()
  }, 14000)
  Promise.all([pullProductQc(it), pullLinkQc(it)]).then(function (pair) {
    clearTimeout(timer)
    if (dead || qcFor != it.id || qcBusy != ticket) return
    qcBusy = ""
    let out = []
    let a = pair[0] || []
    let b = pair[1] || []
    for (let i = 0; i < a.length; i++) pushQcPic(out, a[i].src, a[i].lab)
    for (let i = 0; i < b.length; i++) pushQcPic(out, b[i].src, b[i].lab)
    qcPics = out
    qcNote = out.length ? "" : "none yet"
    paint()
  }).catch(function () {
    clearTimeout(timer)
    if (dead || qcFor != it.id || qcBusy != ticket) return
    qcBusy = ""
    qcNote = "qc failed, try again"
    paint()
  })
}

function pullHaul() {
  let tn = String(haulQ || "").replace(/\s+/g, "").trim()
  if (!tn) {
    haulErr = "paste a tracking number"
    paint()
    return
  }
  haulBusy = true
  haulErr = ""
  haulData = null
  try { localStorage.setItem("repshit-tn", tn) } catch (e) {}
  paint()
  rtPost("/api/track", { tracking_number: tn, hint: 1 }).then(function (d) {
    haulBusy = false
    if (!d || d.error) {
      haulErr = (d && (d.message || d.explanation)) || "couldnt track that"
      haulData = null
    } else {
      haulData = d
      haulErr = ""
    }
    paint()
  }).catch(function () {
    haulBusy = false
    haulErr = "track failed, try again"
    paint()
  })
}

function haulBits() {
  let h = '<div class="knob-page track-page"><div class="knob-block track-block"><div class="knob-head">package tracking</div>'
  h += '<div class="track-box"><input id="tn-q" value="' + freakAttr(haulQ) + '" placeholder="YT / SF / 4PX / YunExpress..."/><button type="button" data-track-go ' + (haulBusy ? "disabled" : "") + ">" + (haulBusy ? "..." : "track") + "</button></div>"
  if (haulBusy) h += '<div class="track-load"><i></i><span>tracking your haul...</span></div>'
  if (haulErr) h += '<div class="track-err">' + freakAttr(haulErr) + "</div>"
  if (haulData) {
    let d = haulData
    let est = d.estimation || {}
    h += '<div class="track-card">'
    h += '<div class="track-top"><div><b>' + freakAttr(d.status || "update") + "</b><span>" + freakAttr(d.carrier || "carrier") + (d.source ? " · " + freakAttr(d.source) : "") + "</span></div><em>" + freakAttr(d.tracking_number || haulQ) + "</em></div>"
    if (d.location) h += '<div class="track-loc">' + freakAttr(d.location) + "</div>"
    if (d.explanation) h += '<p class="track-explain">' + freakAttr(d.explanation) + "</p>"
    if (est.estimated_date || est.confidence_note) {
      h += '<div class="track-est"><span>eta</span><b>' + freakAttr(est.estimated_date || "pending") + "</b>"
      if (est.confidence_note) h += "<em>" + freakAttr(est.confidence_note) + "</em>"
      h += "</div>"
    }
    let hist = d.history || d.checkpoints || []
    if (hist.length) {
      h += '<div class="track-line">'
      for (let i = 0; i < hist.length; i++) {
        let x = hist[i] || {}
        let when = x.checkpoint_date || x.time || x.timestamp || x.date || ""
        let where = x.location || x.city || ""
        let what = x.tracking_detail || x.status || x.status_description || x.details || x.message || ""
        h += '<div class="track-step"><i></i><div><b>' + freakAttr(what) + "</b>"
        if (where) h += "<span>" + freakAttr(where) + "</span>"
        if (when) h += "<em>" + freakAttr(when) + "</em>"
        h += "</div></div>"
      }
      h += "</div>"
    } else if (d.pending) {
      h += '<div class="track-pending">waiting on first scan — usually 24-48h after label</div>'
    }
    h += "</div>"
  }
  return h + "</div></div>"
}

function qcBits(it) {
  let h = '<div class="qc-wrap"><div class="qc-head"><div><b>QC photos</b></div>'
  h += '<button type="button" class="qc-go" data-qc-go ' + (qcBusy ? "disabled" : "") + ">" + (qcBusy ? "fetching..." : (qcPics.length && qcFor == it.id ? "refresh" : "fetch qc")) + "</button></div>"
  if (qcBusy && qcFor == it.id) h += '<div class="track-load"><i></i><span>loading qc...</span></div>'
  if (qcNote && qcFor == it.id && !(qcPics.length && qcFor == it.id)) h += '<div class="qc-note">' + freakAttr(qcNote) + "</div>"
  if (qcPics.length && qcFor == it.id) {
    h += '<div class="qc-grid">'
    for (let i = 0; i < qcPics.length; i++) {
      let p = qcPics[i]
      h += '<button type="button" class="qc-tile" data-qc-zoom="' + freakAttr(p.src) + '"><img class="qc-shot" src="' + freakAttr(p.thumb || p.src) + '" loading="lazy" referrerpolicy="no-referrer" alt="qc"/><i class="qc-wm">rep shit</i>'
      if (p.lab) h += '<em>' + freakAttr(p.lab) + "</em>"
      h += "</button>"
    }
    h += "</div>"
  }
  if (qcZoom) h += '<div class="qc-zoom" data-qc-unzoom><div class="qc-zoom-frame"><img class="qc-shot" src="' + freakAttr(qcZoom) + '" referrerpolicy="no-referrer" alt="qc big"/><i class="qc-wm fat">rep shit</i></div></div>'
  return h + "</div>"
}

function agentGuy() {
  for (let i = 0; i < agentGuys.length; i++) if (agentGuys[i].id == st.agent) return agentGuys[i]
  return agentGuys[0]
}

function pokeSeen(id) {
  if (!id) return
  let out = [id]
  for (let i = 0; i < seenLately.length; i++) if (seenLately[i] != id) out.push(seenLately[i])
  seenLately = out.slice(0, 24)
  try { localStorage.setItem("repshit-seen", JSON.stringify(seenLately)) } catch (e) {}
}

function seenBits() {
  if (!seenLately.length) return ""
  let row = []
  for (let i = 0; i < seenLately.length && row.length < 12; i++) {
    for (let j = 0; j < stuff.length; j++) if (stuff[j].id == seenLately[i]) { row.push(stuff[j]); break }
  }
  if (!row.length) return ""
  let h = '<section class="section"><div class="section-head"><h2>Recently viewed</h2></div><div class="product-row">'
  for (let i = 0; i < row.length; i++) h += cardBit(row[i])
  return h + "</div></section>"
}

function cashNum(n) {
  let rate = moneyRates[st.money] || 1
  return (Number(n) || 0) * rate
}

function priceCap() {
  let top = Number(st.slideMax) || 250
  let cur = Number(st.maxCash) || 0
  if (!cur || cur >= top) return 0
  return cur
}

function priceBar() {
  let top = Number(st.slideMax) || 250
  let cur = Number(st.maxCash) || 0
  if (!cur || cur > top) cur = top
  let sym = moneySym[st.money] || "$"
  let lab = cur >= top ? "any price" : ("under " + sym + Math.round(cur))
  let h = '<div class="price-bar">'
  h += '<div class="price-slide-row"><span class="price-lab">' + lab + '</span>'
  h += '<div class="knob-seg sort-seg"><button type="button" class="' + (st.sortBy == "cheap" ? "on" : "") + '" data-sort="cheap">asc</button><button type="button" class="' + (st.sortBy == "spend" ? "on" : "") + '" data-sort="spend">desc</button></div></div>'
  h += '<input class="price-slide" type="range" min="5" max="' + top + '" step="5" value="' + cur + '" data-price-slide />'
  return h + "</div>"
}

function agentName() {
  return agentGuy().name
}

function dumpWish() {
  localStorage.setItem("repshit-wish", JSON.stringify([...st.wish]))
}

function slapHue(hex) {
  let h = String(hex || "#2563eb")
  if (!/^#[0-9a-fA-F]{6}$/.test(h)) h = "#2563eb"
  document.documentElement.style.setProperty("--accent", h)
  document.documentElement.style.setProperty("--accent2", h)
  try {
    let r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16)
    let r2 = Math.min(255, r + 40), g2 = Math.min(255, g + 40), b2 = Math.min(255, b + 40)
    document.documentElement.style.setProperty("--accent2", "#" + ((1 << 24) + (r2 << 16) + (g2 << 8) + b2).toString(16).slice(1))
  } catch (e) {}
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", st.theme)
  document.documentElement.setAttribute("data-fat", st.fatCards ? "1" : "0")
  document.documentElement.setAttribute("data-bigtype", st.bigType ? "1" : "0")
  document.documentElement.setAttribute("data-soft", st.softMotion ? "1" : "0")
  slapHue(st.hue)
  let meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute("content", st.theme == "light" ? "#f3f3f1" : "#000000")
}

function popMsg(msg) {
  let el = document.getElementById("toast")
  if (!el) return
  el.textContent = msg
  el.classList.add("show")
  setTimeout(function () { el.classList.remove("show") }, 1100)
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

function quickMix(arr) {
  let a = scramble(arr)
  let out = []
  let step = 7
  for (let s = 0; s < step; s++) for (let i = s; i < a.length; i += step) out.push(a[i])
  return out
}

function blurbOf(it) {
  if (it && it.desc) return it.desc
  let bits = [it.name]
  if (it.seller) bits.push("seller " + it.seller)
  if (it.rating) bits.push(it.rating + "★")
  bits.push((it.cat || "find") + " from the bag")
  return bits.join(" · ")
}

function copyBits(it) {
  let raw = grabRaw(it)
  let meta = metaBits(raw)
  if (meta.id) return { text: meta.id, kind: "code" }
  if (raw) return { text: raw, kind: "url" }
  if (it.buy) return { text: it.buy, kind: "url" }
  return { text: it.name || "", kind: "name" }
}

function trashFind(it) {
  let n = String((it && it.name) || "").replace(/\s+/g, " ").trim()
  let low = n.toLowerCase()
  if (!n || n.length < 3) return true
  if (!(Number(it.price) > 0)) return true
  if (/^(site|web|sheet|find|csv|enc|near|rev|agent|id|oop|tt|tb|tmall|1688|ag|navigation|mrie|style=)\b/i.test(low)) return true
  if (/^(site|web|sheet|find|csv|near|tb|enc|rev|agent)\s+\d+$/i.test(n)) return true
  if (/^\d{6,}$/.test(n)) return true
  if (!/[a-zA-Z]{3,}/.test(n)) return true
  if (/^EXzgyj|apS#|Vz#Ng/i.test(n)) return true
  if (/^(undefined|null|product|item|goods|title|name)$/i.test(n)) return true
  return false
}

function siftStuff() {
  let list = []
  let q = st.q.trim().toLowerCase()
  let cap = priceCap()
  let src = mixedBag
  for (let i = 0; i < src.length; i++) {
    let it = src[i]
    if (trashFind(it)) continue
    if (st.showWish && !st.wish.has(it.id)) continue
    if (st.activeBrand && it.brand != st.activeBrand) continue
    if (st.cat != "All" && it.cat != st.cat) continue
    if (cap && cashNum(it.price) > cap) continue
    if (q && (it.name || "").toLowerCase().indexOf(q) < 0 && brandTxt(it.brand).toLowerCase().indexOf(q) < 0 && String(it.cat).toLowerCase().indexOf(q) < 0 && String(it.desc || "").toLowerCase().indexOf(q) < 0) continue
    list.push(it)
  }
  if (st.sortBy == "cheap") list = list.slice().sort(function (a, b) { return (a.price || 0) - (b.price || 0) })
  if (st.sortBy == "spend") list = list.slice().sort(function (a, b) { return (b.price || 0) - (a.price || 0) })
  return list
}

function tinySvg(which) {
  let paths = {
    home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" fill="currentColor"/>',
    brands: '<path d="M20.6 11.6 12.4 3.4A2 2 0 0 0 11 2.8H5a2 2 0 0 0-2 2v6c0 .5.2 1 .6 1.4l8.2 8.2a2 2 0 0 0 2.8 0l6-6a2 2 0 0 0 0-2.8ZM7.5 8A1.5 1.5 0 1 1 7.5 5 1.5 1.5 0 0 1 7.5 8Z" fill="currentColor"/>',
    finds: '<path d="M7 7V5.5A3.5 3.5 0 0 1 10.5 2h3A3.5 3.5 0 0 1 17 5.5V7h3l-1.2 13.2A2 2 0 0 1 16.8 22H7.2a2 2 0 0 1-2-1.8L4 7h3Zm2 0h6V5.5A1.5 1.5 0 0 0 13.5 4h-3A1.5 1.5 0 0 0 9 5.5V7Z" fill="currentColor"/>',
    tools: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-2.5 2.5-2.5Z" fill="currentColor"/>',
    gear: '<path d="M19.1 12.9a7.5 7.5 0 0 0 .1-.9 7.5 7.5 0 0 0-.1-.9l2-1.6a.5.5 0 0 0 .1-.6l-1.9-3.3a.5.5 0 0 0-.6-.2l-2.4 1a7 7 0 0 0-1.6-.9l-.4-2.5a.5.5 0 0 0-.5-.4h-3.8a.5.5 0 0 0-.5.4l-.4 2.5a7 7 0 0 0-1.6.9l-2.4-1a.5.5 0 0 0-.6.2L2.7 8.9a.5.5 0 0 0 .1.6l2 1.6a7.5 7.5 0 0 0-.1.9 7.5 7.5 0 0 0 .1.9l-2 1.6a.5.5 0 0 0-.1.6l1.9 3.3a.5.5 0 0 0 .6.2l2.4-1c.5.4 1 .7 1.6.9l.4 2.5a.5.5 0 0 0 .5.4h3.8a.5.5 0 0 0 .5-.4l.4-2.5c.6-.2 1.1-.5 1.6-.9l2.4 1a.5.5 0 0 0 .6-.2l1.9-3.3a.5.5 0 0 0-.1-.6l-2-1.6ZM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7Z" fill="currentColor"/>',
    ai: '<path d="M11.2 2.2h1.6v2.1h-1.6V2.2Zm-2 4h5.6A2.6 2.6 0 0 1 17.4 8.8v5.1a2.6 2.6 0 0 1-2.6 2.6H9.2a2.6 2.6 0 0 1-2.6-2.6V8.8A2.6 2.6 0 0 1 9.2 6.2Zm1.2 2.8a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Zm3.2 0a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3ZM10.2 13.6h3.6v1.3h-3.6v-1.3ZM8.4 16.7h1.7v1.5H8.4v-1.5Zm5.5 0h1.7v1.5h-1.7v-1.5ZM10.1 19h3.8v2.1h-3.8V19Z" fill="currentColor"/>',
    search: '<path d="M10.5 3a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Zm7.2 11.1 2.8 2.8-1.4 1.4-2.8-2.8 1.4-1.4Z" fill="currentColor"/>',
    back: '<path d="M14 5 7 12l7 7 1.4-1.4L9.8 12l5.6-5.6L14 5Z" fill="currentColor"/>',
    sun: '<path d="M12 4.5V2m0 20v-2.5M4.5 12H2m20 0h-2.5M5.6 5.6 4 4m16 16-1.6-1.6M18.4 5.6 20 4M4 20l1.6-1.6M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    moon: '<path d="M19 13.5A7.5 7.5 0 1 1 10.5 5 6 6 0 0 0 19 13.5Z" fill="currentColor"/>',
    menu: '<path d="M4 7h16v2H4V7Zm0 4h16v2H4v-2Zm0 4h16v2H4v-2Z" fill="currentColor"/>',
    compose: '<path d="M5 20h14v-2H5v2Zm2.1-5.2 8.5-8.5 2.1 2.1-8.5 8.5H7.1v-2.1Zm10.3-8.2 1.1-1.1a1.2 1.2 0 0 0 0-1.7l-.4-.4a1.2 1.2 0 0 0-1.7 0l-1.1 1.1 2.1 2.1Z" fill="currentColor"/>',
    help: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 15.2a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4Zm1.3-4.3-.5.3v.8h-1.6v-1.4l1.1-.6c.5-.3.8-.7.8-1.2 0-.7-.5-1.2-1.3-1.2-.8 0-1.3.4-1.5 1.1l-1.5-.5c.4-1.4 1.6-2.3 3.1-2.3 1.8 0 3 1.1 3 2.7 0 1-.5 1.7-1.6 2.3Z" fill="currentColor"/>',
    track: '<path d="M3 7h11v8H3V7Zm12 2h3.2L21 12.2V15h-6V9Zm-9 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" fill="currentColor"/>',
  }
  return '<svg viewBox="0 0 24 24">' + (paths[which] || "") + "</svg>"
}

function cardBit(it) {
  let wishOn = st.wish.has(it.id) ? "on" : ""
  let tag = it.deal ? '<span class="tag">DEAL</span>' : (it.batch ? ('<span class="tag">' + freakAttr(it.batch) + "</span>") : "")
  return '<button class="product-card" data-open="' + freakAttr(it.id) + '"><div class="thumb">' + tag + '<span class="heart ' + wishOn + '" data-wish="' + freakAttr(it.id) + '">♥</span>' + imgTag(picOf(it)) + '</div><div class="body"><div class="title">' + freakAttr(it.name) + '</div><div class="muted">' + freakAttr(it.cat) + "</div>" + rateBits(it) + '<div class="price">' + cash(it.price) + "</div></div></button>"
}

function likeBit(it) {
  let wishOn = st.wish.has(it.id) ? "on" : ""
  return '<button class="like-card" data-open="' + freakAttr(it.id) + '"><div class="thumb"><span class="heart ' + wishOn + '" data-wish="' + freakAttr(it.id) + '">♥</span>' + imgTag(picOf(it)) + '</div><div class="body"><div class="title">' + freakAttr(it.name) + '</div><div class="muted">' + freakAttr(it.cat) + "</div>" + rateBits(it) + '<div class="price">' + cash(it.price) + "</div></div></button>"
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
    h += '<option value="' + k + '"' + (st.money == k ? " selected" : "") + ">" + k + "</option>"
  }
  return h + "</select>"
}

function agentPick() {
  let g = agentGuy()
  let h = '<div class="agent-dd"><button class="agent-btn" data-agent-toggle type="button"><img src="' + freakAttr(g.pic) + '" alt=""/><em>' + freakAttr(g.name) + '</em></button><div class="agent-menu' + (agentOpen ? " open" : "") + '" data-agent-menu>'
  for (let i = 0; i < agentGuys.length; i++) {
    let x = agentGuys[i]
    h += '<button class="agent-opt ' + (st.agent == x.id ? "on" : "") + '" data-agent-pick="' + x.id + '" type="button"><img src="' + freakAttr(x.pic) + '" alt="" loading="lazy"/><span>' + freakAttr(x.name) + "</span></button>"
  }
  return h + "</div></div>"
}

function spotRow() {
  let h = '<div class="spot-row">'
  for (let i = 0; i < spotStuff.length; i++) {
    let s = spotStuff[i]
    let bgStyle = "background-color:#0b0b0b;background-image:url('" + freakAttr(s.pic) + "');background-size:cover;background-position:center;"
    h += '<button class="spot-card" data-spot="' + s.id + '"><div class="bg" style="' + bgStyle + '"></div><div class="glow" style="background:' + s.tint + '"></div><div class="txt"><strong>' + s.title + '</strong><span class="spot-go">Open category →</span></div></button>'
  }
  return h + "</div>"
}

function logoBits() {
  let h = ""
  for (let i = 0; i < logoStrip.length; i++) {
    let b = logoStrip[i]
    h += '<button class="logo-pill" data-brand="' + freakAttr(b.id) + '"><img src="' + freakAttr(b.pic) + '" alt="" loading="lazy" decoding="async"/></button>'
  }
  return h
}

function logoRow() {
  let bits = logoBits()
  return '<div class="logo-marquee"><div class="logo-track">' + bits + bits + "</div></div>"
}

function creatorRow() {
  if (!creators.length) return ""
  let h = '<section class="section"><div class="section-head"><h2>Top creators</h2><span class="linkish">tiktok / yt</span></div><div class="creator-row">'
  for (let i = 0; i < creators.length; i++) {
    let c = creators[i]
    h += '<a class="creator-card" href="' + freakAttr(c.href) + '" target="_blank" rel="noopener"><div class="ava">' + imgTag(c.pic) + '</div><small>' + freakAttr(c.name) + "</small></a>"
  }
  return h + "</div></section>"
}

function railBits() {
  let h = ""
  for (let i = 0; i < catRails.length; i++) {
    let r = catRails[i]
    let pool = []
    let pool2 = []
    for (let j = 0; j < mixedBag.length; j++) {
      if (mixedBag[j].cat != r.id) continue
      if (gotPic(mixedBag[j])) pool.push(mixedBag[j])
      else pool2.push(mixedBag[j])
      if (pool.length >= 12) break
    }
    while (pool.length < 12 && pool2.length) pool.push(pool2.shift())
    if (!pool.length) continue
    let rid = "rail-" + i
    h += '<section class="glow-block"><button class="glow-banner" data-cat="' + freakAttr(r.id) + '" type="button" aria-label="' + freakAttr(r.title) + '"><img src="' + freakAttr(r.pic) + '" alt="' + freakAttr(r.title) + '" loading="lazy" decoding="async"/></button><div class="glow-rail-wrap"><button class="glow-nav" data-rail-go="' + rid + '" data-dir="-1" type="button">‹</button><div class="glow-rail" id="' + rid + '">'
    for (let k = 0; k < pool.length; k++) h += cardBit(pool[k])
    h += '</div><button class="glow-nav" data-rail-go="' + rid + '" data-dir="1" type="button">›</button></div></section>'
  }
  return h
}

function spotInside() {
  let id = st.spot
  let title = "Category"
  for (let i = 0; i < spotStuff.length; i++) if (spotStuff[i].id == id) title = spotStuff[i].title
  let list = id == "winter" ? coldBag : hotBag
  let h = '<div class="back-row"><button data-clear-spot>' + tinySvg("back") + '</button><div><strong>' + freakAttr(title) + '</strong><div style="color:var(--mute);font-size:12px">' + list.length + " finds</div></div></div>"
  if (!list.length) return h + '<div class="empty">nothing here</div>'
  let shown = list.slice(0, st.pageSize)
  h += '<div class="grid-products">'
  for (let i = 0; i < shown.length; i++) h += cardBit(shown[i])
  h += "</div>"
  if (list.length > shown.length) h += '<button class="load-more" data-more>Show more (' + (list.length - shown.length) + " left)</button>"
  return h
}

function homeBits() {
  if (st.spot) return spotInside()
  let fresh = withPics(mixedBag).slice(0, 18)
  let dealRow = withPics(dealsBag).slice(0, 16)
  let h = spotRow() + (st.hideStrip ? "" : logoRow())
  h += seenBits()
  h += '<section class="section"><div class="section-head"><h2>Deals</h2></div><div class="product-row">'
  for (let i = 0; i < dealRow.length; i++) h += cardBit(dealRow[i])
  h += "</div></section>"
  h += railBits()
  h += '<section class="section"><div class="section-head"><h2>Fresh</h2><button class="linkish" data-tab="finds">All ' + stuff.length + '</button></div><div class="grid-products">'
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
  let h = (st.hideStrip ? "" : logoRow())
  h += '<div class="section-head"><h2>Brands</h2><span class="linkish">' + tags.length + '</span></div><div class="brand-grid">'
  for (let i = 0; i < tags.length; i++) {
    let b = tags[i]
    let thumb = brandPic(b.id)
    let src = thumb ? (thumb.indexOf("gfx/") == 0 ? thumb : picFast(thumb)) : ""
    h += '<button class="brand-tile" data-brand="' + freakAttr(b.id) + '">' + (src ? ('<div class="thumb-sm">' + imgTag(src) + "</div>") : ('<div class="letter">' + freakAttr((b.name || "?").slice(0, 1)) + "</div>")) + '<div class="name">' + freakAttr(b.name) + "</div></button>"
  }
  return h + "</div>"
}

function findsBits() {
  let list = siftStuff()
  let shown = list.slice(0, st.pageSize)
  let h = '<div class="section-head"><h2>' + (st.showWish ? "Wishlist" : "Finds") + '</h2><span class="linkish">' + list.length + "</span></div>" + catRow() + priceBar()
  if (!shown.length) return h + '<div class="empty">' + (st.showWish ? "wishlist empty" : "no finds") + "</div>"
  h += '<div class="grid-products">'
  for (let i = 0; i < shown.length; i++) h += cardBit(shown[i])
  h += "</div>"
  if (list.length > shown.length) h += '<button class="load-more" data-more>Show more (' + (list.length - shown.length) + " left)</button>"
  return h
}

function helpBits() {
  let h = '<div class="knob-page help-page">'
  h += '<div class="knob-block"><div class="knob-head">how this works</div>'
  h += '<div class="help-blurb">home = rails + deals. brands = filter by house. finds = search + price slide + wishlist heart. ai = chat that can move around the app for you. track = paste a tracking number. buy links use whatever agent you picked up top.</div></div>'
  h += '<div class="knob-block"><div class="knob-head">ai can do</div>'
  h += '<div class="help-blurb">ask it to open a find, jump tabs, swap agent/money/theme, wishlist stuff, run a track lookup, or pull qc on the open item. it sees live bag hits + what tab youre on.</div></div>'
  h += contactBits()
  return h + "</div>"
}

function trackTabBits() {
  return haulBits()
}

function socialSvg(which) {
  let bits = {
    snapchat: { bg: "#FFFC00", fg: "#111", svg: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12.015 2c-2.403 0-3.779 1.612-3.821 3.93-.022 1.243.105 2.48.105 2.48s-.342.09-.888-.1c-.72-.252-1.584-.744-2.187-.744-.45 0-.72.243-.72.66 0 .62.72 1.14 1.302 1.5.54.334.936.612.936 1.08 0 .24-.09.66-.63 1.62-.582 1.032-1.674 2.34-1.674 3.24 0 .9.72 1.38 1.8 1.38.48 0 1.02-.12 1.62-.36.36-.144.84-.12 1.08.18.48.6 1.26 1.26 2.52 1.44v.03c.18.024.36.03.54.03s.36-.006.54-.03v-.03c1.26-.18 2.04-.84 2.52-1.44.24-.3.72-.324 1.08-.18.6.24 1.14.36 1.62.36 1.08 0 1.8-.48 1.8-1.38 0-.9-1.092-2.208-1.674-3.24-.54-.96-.63-1.38-.63-1.62 0-.468.396-.746.936-1.08.582-.36 1.302-.88 1.302-1.5 0-.417-.27-.66-.72-.66-.603 0-1.467.492-2.187.744-.546.19-.888.1-.888.1s.127-1.237.105-2.48C15.794 3.612 14.418 2 12.015 2z"/></svg>' },
    instagram: { bg: "linear-gradient(45deg,#f09433 0%,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888 100%)", fg: "#fff", svg: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8A3.6 3.6 0 0 0 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6A3.6 3.6 0 0 0 16.4 4H7.6m9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10m0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>' },
    tiktok: { bg: "#010101", fg: "#fff", svg: '<svg viewBox="0 0 24 24"><path fill="#25F4EE" d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1 0-5.78c.3 0 .59.05.86.14v-3.4a6.37 6.37 0 0 0-.86-.06A6.34 6.34 0 0 0 3.16 15.4a6.34 6.34 0 0 0 10.78 4.53V12.3a8.2 8.2 0 0 0 4.8 1.53V10.3a4.84 4.84 0 0 1-.15-3.61z"/><path fill="#FE2C55" d="M16.74 3.66a4.83 4.83 0 0 0 1.6 2.36 4.84 4.84 0 0 0 .15 3.61v1.53a8.2 8.2 0 0 1-4.8-1.53v7.63A6.34 6.34 0 0 1 3.16 15.4a6.34 6.34 0 0 1 6.26-7.21c.29 0 .58.02.86.06v3.4a2.86 2.86 0 0 0-.86-.14 2.89 2.89 0 1 0 2.88 2.89V2h2.3c.1.84.45 1.63.94 2.31"/><path fill="#fff" d="M17.14 6.69a4.83 4.83 0 0 1-1.6-2.36c-.49-.68-.84-1.47-.94-2.31h-2.3v13.67a2.89 2.89 0 1 1-2.88-2.89c.3 0 .59.05.86.14v-3.4a6.37 6.37 0 0 0-.86-.06A6.34 6.34 0 0 0 3.16 15.4a6.34 6.34 0 0 0 10.78 4.53V12.3a8.2 8.2 0 0 0 4.8 1.53V10.3a4.84 4.84 0 0 1-1.6-3.61z"/></svg>' },
    discord: { bg: "#5865F2", fg: "#fff", svg: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>' },
    telegram: { bg: "#229ED9", fg: "#fff", svg: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>' },
  }
  let b = bits[which]
  if (!b) return ""
  return '<span class="soc-badge" style="background:' + b.bg + ';color:' + b.fg + '">' + b.svg + "</span>"
}

function contactBits() {
  let rows = [
    { id: "snapchat", user: "soakingpanties", href: "https://www.snapchat.com/add/soakingpanties" },
    { id: "instagram", user: "joshua_fmll", href: "https://instagram.com/joshua_fmll" },
    { id: "tiktok", user: "soakingpanties", href: "https://www.tiktok.com/@soakingpanties" },
    { id: "discord", user: "koping", href: "https://discord.com/users/1339035704369479722" },
    { id: "telegram", user: "wekilledtheunicorns", href: "https://t.me/wekilledtheunicorns" },
  ]
  let h = '<div class="knob-block"><div class="knob-head">contact</div>'
  h += '<div class="contact-blurb">js contact me for any issues</div><div class="soc-list">'
  for (let i = 0; i < rows.length; i++) {
    let r = rows[i]
    if (r.href) h += '<a class="soc-row" href="' + freakAttr(r.href) + '" target="_blank" rel="noopener">' + socialSvg(r.id) + "<span>" + freakAttr(r.user) + "</span></a>"
    else h += '<button class="soc-row" type="button" data-copy-social="' + freakAttr(r.copy || r.user) + '">' + socialSvg(r.id) + "<span>" + freakAttr(r.user) + "</span></button>"
  }
  return h + "</div></div>"
}

function tabBody() {
  if (st.tab == "settings") st.tab = "help"
  if (st.tab == "home") return homeBits()
  if (st.tab == "brands") return brandsBits()
  if (st.tab == "finds") return findsBits()
  if (st.tab == "ai") return aiBits()
  if (st.tab == "track") return trackTabBits()
  return helpBits()
}

function haulFinds(q, lim) {
  lim = lim || 8
  let raw = String(q || "").toLowerCase()
  if (!/haul|fit|outfit|full set|whole fit/i.test(raw)) return null
  let under = raw.match(/under\s*\$?\s*(\d+)/) || raw.match(/below\s*\$?\s*(\d+)/) || raw.match(/budget\s*\$?\s*(\d+)/)
  let budget = under ? Number(under[1]) : 150
  let rate = moneyRates[st.money] || 1
  let bagBudget = budget / rate
  let want = ["Hoodies", "Shoes", "Jackets", "Pants", "Tops", "Shorts", "Accessories"]
  let picked = []
  let spent = 0
  let used = {}
  for (let c = 0; c < want.length && picked.length < lim; c++) {
    let cat = want[c]
    let best = null
    for (let i = 0; i < stuff.length; i++) {
      let it = stuff[i]
      if (used[it.id]) continue
      if (it.cat != cat) continue
      if (!it.price || it.price <= 0) continue
      if (spent + it.price > bagBudget) continue
      if (/shoe|hoodie|jacket|pant|tee|dunk|puffer/i.test(raw)) {
        let blob = (it.name + " " + it.brand).toLowerCase()
        let words = raw.split(/[^a-z0-9]+/)
        let ok = false
        for (let w = 0; w < words.length; w++) if (words[w].length > 3 && blob.indexOf(words[w]) >= 0) ok = true
        if (!ok && !/haul|fit|outfit|under|budget|build|me|a|with/i.test(words.join(" "))) { /* keep open */ }
      }
      if (!best || it.price < best.price) best = it
    }
    if (best) { picked.push(best); used[best.id] = 1; spent += best.price }
  }
  return picked.length ? picked : null
}

function huntFinds(q, lim) {
  lim = lim || 16
  let haul = haulFinds(q, lim)
  if (haul && haul.length) return haul
  let raw = String(q || "").toLowerCase()
  let words = raw.split(/[^a-z0-9+]+/).filter(function (w) { return w.length > 1 })
  if (!words.length) return []
  let wantCheap = /cheap|afford|budget|low.?price|under|inexpensive|fairly cheap|lowkey price|banger for cheap|low price/i.test(raw)
  let wantBest = /best|1:1|closest|highest|top tier|premium|good batch/i.test(raw)
  let maxCash = 0
  let under = raw.match(/under\s*\$?\s*(\d+)/) || raw.match(/below\s*\$?\s*(\d+)/) || raw.match(/max\s*\$?\s*(\d+)/)
  if (under) maxCash = Number(under[1])
  let around = raw.match(/(?:around|about|~)\s*\$?\s*(\d+)/)
  let nearCash = around ? Number(around[1]) : 0
  let skip = /^(find|show|want|need|looking|recommend|cheap|fairly|link|buy|with|that|this|some|please|me|for|the|and|under|got|any|good|best|from|have|you|can|get|cop|w2c|like|just|really|also|still|into|haul|fit|build)$/
  let scored = []
  for (let i = 0; i < stuff.length; i++) {
    let it = stuff[i]
    let brand = brandTxt(it.brand).toLowerCase()
    let nm = (it.name || "").toLowerCase()
    let cat = String(it.cat || "").toLowerCase()
    let batch = String(it.batch || "").toLowerCase()
    let blob = (nm + " " + brand + " " + cat + " " + (it.desc || "") + " " + (it.brand || "") + " " + batch + " " + (it.seller || "")).toLowerCase()
    let score = 0
    let hits = 0
    for (let w = 0; w < words.length; w++) {
      let word = words[w]
      if (skip.test(word)) continue
      if (blob.indexOf(word) >= 0) { score += word.length > 3 ? 6 : 3; hits++ }
      if (nm.indexOf(word) >= 0) score += 4
      if (brand == word || brand.indexOf(word) >= 0) score += 7
      if (cat.indexOf(word) >= 0) score += 4
      if (batch.indexOf(word) >= 0) score += 3
    }
    if (score <= 0 || hits <= 0) continue
    if (wantCheap) {
      if (it.price <= 18) score += 10
      else if (it.price <= 30) score += 7
      else if (it.price <= 45) score += 3
      else if (it.price <= 70) score -= 1
      else score -= 5
    }
    if (wantBest) {
      if (it.rating >= 4.6) score += 5
      if (it.price >= 40 && it.price <= 120) score += 3
      if (/aaa|best|1:1|top/i.test(batch + " " + (it.desc || ""))) score += 4
    }
    if (maxCash && it.price > maxCash) continue
    if (nearCash) {
      let d = Math.abs(it.price - nearCash)
      if (d <= 8) score += 6
      else if (d <= 18) score += 3
      else if (d > 40) score -= 2
    }
    if (/shoe|dunk|jordan|yeezy|af1|force|samba|campus|sneaker|foam|slide|boot/i.test(raw) && /shoe/i.test(cat)) score += 5
    if (/hoodie|crewneck|sweatshirt/i.test(raw) && /hoodie|sweater/i.test(cat)) score += 5
    if (/jacket|puffer|coat|nuptse|moncler/i.test(raw) && /jacket/i.test(cat)) score += 5
    if (/tee|shirt|jersey|top/i.test(raw) && /top|shirt/i.test(cat)) score += 4
    if (/pant|cargo|jean|sweatpant/i.test(raw) && /pant/i.test(cat)) score += 4
    if (/short/i.test(raw) && /short/i.test(cat)) score += 4
    if (/hat|cap|beanie/i.test(raw) && /access/i.test(cat)) score += 2
    if (it.deal) score += 3
    if (it.winter && /winter|puffer|cold|warm/i.test(raw)) score += 3
    if (it.rating >= 4.5) score += 2
    scored.push({ it: it, score: score })
  }
  scored.sort(function (a, b) {
    if (wantCheap) return b.score - a.score || a.it.price - b.it.price
    if (wantBest) return b.score - a.score || (b.it.rating || 0) - (a.it.rating || 0) || b.it.price - a.it.price
    return b.score - a.score || a.it.price - b.it.price
  })
  let out = []
  let seen = {}
  let brandsHit = {}
  for (let i = 0; i < scored.length && out.length < lim; i++) {
    let it = scored[i].it
    if (seen[it.id]) continue
    let b = it.brand || "?"
    if (brandsHit[b] >= 3 && out.length >= 6) continue
    brandsHit[b] = (brandsHit[b] || 0) + 1
    seen[it.id] = 1
    out.push(it)
  }
  return out
}

function bagCtxBits(hits) {
  let lines = []
  for (let i = 0; i < hits.length; i++) {
    let it = hits[i]
    lines.push((i + 1) + ". id=" + it.id + " | " + it.name + " | brand=" + brandTxt(it.brand) + " | cat=" + it.cat + " | price=" + cash(it.price) + " | " + blurbOf(it))
  }
  return lines.join("\n")
}

function mdHtml(raw) {
  let s = freakAttr(raw || "")
  s = s.split("\r\n").join("\n")
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
  s = s.replace(/\*([^*\n]+)\*/g, "<em>$1</em>")
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>")
  s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
  let lines = s.split("\n")
  let out = []
  let inList = false
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i]
    let bullet = line.match(/^[-*]\s+(.+)/)
    let numb = line.match(/^\d+\.\s+(.+)/)
    if (bullet || numb) {
      if (!inList) { out.push("<ul>"); inList = true }
      out.push("<li>" + (bullet ? bullet[1] : numb[1]) + "</li>")
      continue
    }
    if (inList) { out.push("</ul>"); inList = false }
    if (!line.trim()) out.push("<br/>")
    else out.push("<p>" + line + "</p>")
  }
  if (inList) out.push("</ul>")
  return '<div class="ai-md">' + out.join("") + "</div>"
}

function aiFindBits(finds) {
  if (!finds || !finds.length) return ""
  let h = '<div class="ai-finds">'
  for (let i = 0; i < finds.length; i++) {
    let it = finds[i]
    h += '<button class="ai-find" data-open="' + freakAttr(it.id) + '" type="button">' + imgTag(picOf(it)) + '<div class="meta"><b>' + freakAttr(it.name) + '</b><span>' + freakAttr(brandTxt(it.brand)) + " · " + freakAttr(it.cat) + '</span><em>' + cash(it.price) + "</em></div></button>"
  }
  return h + "</div>"
}

function aiBits() {
  let mods = (window.repBrain && window.repBrain.mods) || [{ id: "auto", label: "auto", group: "AUTO" }]
  let msgs = aiMsgs()
  let sorted = aiChats.slice().sort(function (a, b) { return (b.updated || 0) - (a.updated || 0) })
  let h = '<div class="ai-room">'
  h += '<div class="ai-top"><button class="ai-iconbtn" data-ai-menu type="button">' + tinySvg("menu") + '</button><div class="ai-top-mid"><strong>rep ai</strong><select class="ai-mods" data-ai-model>'
  let last = ""
  for (let i = 0; i < mods.length; i++) {
    let m = mods[i]
    if (m.group != last) {
      if (last) h += "</optgroup>"
      h += '<optgroup label="' + freakAttr(m.group) + '">'
      last = m.group
    }
    h += '<option value="' + freakAttr(m.id) + '"' + (st.aiModel == m.id ? " selected" : "") + ">" + freakAttr(m.label) + "</option>"
  }
  if (last) h += "</optgroup>"
  h += '</select></div><span class="ai-top-spacer"></span></div>'
  h += '<div class="ai-log" id="ai-log">'
  if (!msgs.length) {
    h += '<div class="ai-empty"><strong>What can I help with?</strong><div class="ai-hints"><button type="button" data-ai-hint="find cheap nike shoes">Find cheap Nike shoes</button><button type="button" data-ai-hint="show winter hoodies under 40">Winter hoodies under 40</button><button type="button" data-ai-hint="build me a haul under 120 with hoodie shoes jacket">Haul under $120</button><button type="button" data-ai-hint="best dunks under 50">Best dunks under 50</button><button type="button" data-ai-hint="compare stussy hoodies">Compare Stussy hoodies</button><button type="button" data-ai-hint="where is wishlist">Where is wishlist</button></div></div>'
  }
  for (let i = 0; i < msgs.length; i++) {
    let msg = msgs[i]
    if (msg.role == "user") h += '<div class="ai-bubble me">' + freakAttr(msg.content) + "</div>"
    else h += '<div class="ai-bubble bot">' + mdHtml(msg.content) + aiFindBits(msg.finds) + "</div>"
  }
  if (aiBusy) h += '<div class="ai-spinny"><em>thinking</em><div class="ai-spinny-rail"><i></i></div></div>'
  h += '</div><div class="ai-compose"><input id="ai-q" placeholder="Ask anything" ' + (aiBusy ? "disabled" : "") + '/><button data-ai-send ' + (aiBusy ? "disabled" : "") + ">↑</button></div>"
  h += '<div class="ai-drawer ' + (aiMenuOpen ? "open" : "") + '"><div class="ai-drawer-bg" data-ai-menu-close></div><aside class="ai-drawer-panel"><div class="ai-drawer-head"><strong>chats</strong><button class="ai-pill" data-ai-new type="button">+ new</button></div><div class="ai-chats">'
  for (let i = 0; i < sorted.length; i++) {
    let c = sorted[i]
    h += '<div class="ai-chat-row"><button class="ai-chat-btn ' + (c.id == aiChatId ? "on" : "") + '" data-ai-open="' + freakAttr(c.id) + '" type="button"><b>' + freakAttr(c.title || "chat") + '</b><span>' + (c.msgs && c.msgs.length ? c.msgs.length + " msgs" : "empty") + '</span></button><button class="ai-del" data-ai-del="' + freakAttr(c.id) + '" type="button">✕</button></div>'
  }
  h += "</div></aside></div></div>"
  return h
}

function likeRow(it) {
  let pool = []
  for (let i = 0; i < mixedBag.length && pool.length < 10; i++) {
    let x = mixedBag[i]
    if (x.id == it.id) continue
    if (x.cat == it.cat || x.brand == it.brand) pool.push(x)
  }
  if (pool.length < 6) {
    for (let i = 0; i < mixedBag.length && pool.length < 8; i++) if (mixedBag[i].id != it.id) pool.push(mixedBag[i])
  }
  let h = '<div class="like-wrap"><h3>You might like this</h3><div class="like-row">'
  for (let i = 0; i < pool.length; i++) h += likeBit(pool[i])
  return h + "</div></div>"
}

function sheetBits() {
  if (!st.sheetItem) return '<div class="sheet" id="sheet"></div>'
  let it = st.sheetItem
  let buy = agentHref(it)
  let wished = st.wish.has(it.id)
  let copy = copyBits(it)
  let h = '<div class="sheet open" id="sheet"><div class="sheet-bg" data-close-sheet></div><div class="sheet-panel"><div class="sheet-handle"></div><div class="sheet-head"><div><p>' + freakAttr(brandTxt(it.brand)) + " - " + freakAttr(it.cat) + "</p><h2>" + freakAttr(it.name) + '</h2></div><button class="icon-btn" data-close-sheet>✕</button></div><div class="detail-swatch"><span class="heart ' + (wished ? "on" : "") + '" data-wish="' + freakAttr(it.id) + '">' + (wished ? "♥" : "♡") + '</span>' + imgTag(picOf(it)) + '</div><div class="price-lg">' + cash(it.price) + "</div>" + rateBits(it) + '<p class="item-blurb">' + freakAttr(blurbOf(it)) + "</p>"
  if (buy) h += '<a class="buy-big" href="' + freakAttr(buy) + '" ' + (st.sameTab ? "" : 'target="_blank" rel="noopener"') + ">Purchase via " + freakAttr(agentName()) + "</a>"
  else h += '<div class="empty" style="padding:10px 0">no buy link</div>'
  h += '<button class="copy-big" data-copy-item type="button">Copy item ' + (copy.kind == "code" ? "code" : "link") + "</button>"
  h += qcBits(it)
  h += likeRow(it)
  return h + "</div></div>"
}

function installBits() {
  if (hideInstall) return ""
  let standalone = false
  try { standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone } catch (e) {}
  if (standalone) return ""
  let ios = /iphone|ipad|ipod/i.test(navigator.userAgent || "")
  let can = !!installEvt || ios
  if (!can && !ios) return ""
  let tip = ios ? "tap share then Add to Home Screen" : "install rep shit on your phone"
  return '<div class="install-bar"><div><b>homescreen</b><span>' + tip + '</span></div><button type="button" data-install>' + (ios ? "how" : "install") + '</button><button type="button" class="install-x" data-install-x>✕</button></div>'
}

function paint() {
  applyTheme()
  let root = document.getElementById("box")
  let body = tabBody()
  if (st.tab == "settings") st.tab = "help"
  let hideQ = st.tab == "help" || st.tab == "track" || (st.tab == "ai" && st.hideSearchAi)
  root.innerHTML = '<div class="app-shell">' + installBits() + '<div class="topbar"><div class="brand-mark">rep <span>shit</span></div><div class="top-actions">' + moneyPick() + agentPick() + '<button class="icon-btn" data-theme-toggle title="theme">' + tinySvg(st.theme == "dark" ? "sun" : "moon") + '</button><button class="icon-btn ' + (st.showWish ? "on" : "") + '" data-wish-toggle>♥</button></div></div>' + (hideQ ? "" : '<div class="search-wrap"><div class="search-box">' + tinySvg("search") + '<input id="q" value="' + freakAttr(st.q) + '" placeholder="search here"/></div></div>') + '<main class="view" id="view">' + body + '</main><nav class="tabbar"><button class="tab ' + (st.tab == "home" ? "on" : "") + '" data-tab="home">' + tinySvg("home") + "<span>Home</span></button><button class=\"tab " + (st.tab == "brands" ? "on" : "") + '" data-tab="brands">' + tinySvg("brands") + "<span>Brands</span></button><button class=\"tab " + (st.tab == "finds" ? "on" : "") + '" data-tab="finds">' + tinySvg("finds") + "<span>Finds</span></button><button class=\"tab " + (st.tab == "ai" ? "on" : "") + '" data-tab="ai">' + tinySvg("ai") + "<span>AI</span></button><button class=\"tab " + (st.tab == "track" ? "on" : "") + '" data-tab="track">' + tinySvg("track") + "<span>Track</span></button><button class=\"tab " + (st.tab == "help" ? "on" : "") + '" data-tab="help">' + tinySvg("help") + "<span>Help</span></button></nav></div>" + sheetBits() + '<div class="toast" id="toast"></div>'
  hookUp()
}

function wannaShop(q) {
  let s = String(q || "").toLowerCase()
  if (!s.trim()) return false
  if (/how (do|does|to)|where (is|are)|what (is|are)|explain|help with|wishlist|currency|agent|theme|tab|settings|qc|tracker|model/i.test(s) && !/(find|buy|cheap|under \$?\d+|w2c|link|hoodie|shoe|dunk|jacket)/i.test(s)) return false
  if (/\b(find|show me|looking for|got any|any good|recommend|buy|purchase|cheap|afford|budget|under \$?\d+|link for|w2c|cop me|pull up|hook me|search for|haul|outfit|fit|compare)\b/i.test(s)) return true
  if (/\b(nike|jordan|adidas|hoodie|hoodies|shoe|shoes|dunk|yeezy|tee|jacket|pants|ugg|bape|stussy|supreme|balenciaga|chrome hearts|moncler|stone island|corteiz|trapstar|sp5der|hellstar|arc.?teryx|tnf|north face|samba|campus|af1|force|puffer|nuptse)\b/i.test(s)) return true
  return false
}

function localFindReply(q, hits) {
  if (!hits || !hits.length) return ""
  let haul = /haul|fit|outfit/i.test(q || "")
  let lines = haul
    ? ["rough haul from the bag for **" + q + "**:"]
    : ["pulled **" + hits.length + "** bag hits for **" + q + "**:"]
  let total = 0
  let n = haul ? hits.length : Math.min(hits.length, 4)
  for (let i = 0; i < n; i++) {
    let it = hits[i]
    total += Number(it.price) || 0
    lines.push("- **" + it.name + "** · " + brandTxt(it.brand) + " · " + it.cat + " · " + cash(it.price))
  }
  if (haul) lines.push("\napprox total **" + cash(total) + "** (item only, no shipping)")
  lines.push("\ntap a card for agent buy / copy link")
  return lines.join("\n")
}

function junkAiTxt(t) {
  let s = String(t || "")
  if (window.repBrain && window.repBrain.trash && window.repBrain.trash(s)) return true
  return /free limit|every 45 second|unlimited replies|pollinations api key|please wait \d+ second|rate limit|too many requests/i.test(s)
}

function siteHelpBits() {
  return [
    "app map: Home rails/deals, Brands, Finds search+price+wishlist, AI chat with app control, Track packages, Help/contact.",
    "top bar = currency + agent + theme + wishlist heart. no settings page anymore.",
    "buy links = rep.tools style agent convert from marketplace id. sheet has qc photos + copy link.",
    "bag size ~" + stuff.length + " finds across " + tags.length + " brands.",
    "live: tab=" + st.tab + " agent=" + st.agent + " money=" + st.money + " theme=" + st.theme + " wish=" + st.wish.size + " q=" + (st.q || "-") + " cat=" + st.cat + " brand=" + (st.activeBrand || "-") + " sheet=" + ((st.sheetItem && st.sheetItem.id) || "-") + " track=" + (haulQ || "-"),
  ].join(" ")
}

function findByLoose(val) {
  let v = String(val || "").trim().toLowerCase()
  if (!v) return null
  for (let i = 0; i < stuff.length; i++) if (String(stuff[i].id).toLowerCase() == v) return stuff[i]
  for (let i = 0; i < stuff.length; i++) if (String(stuff[i].name || "").toLowerCase() == v) return stuff[i]
  for (let i = 0; i < stuff.length; i++) if (String(stuff[i].name || "").toLowerCase().indexOf(v) >= 0) return stuff[i]
  return null
}

function doAiMoves(txt) {
  let moves = []
  let clean = String(txt || "").replace(/\[\[\s*([a-z]+)\s*:\s*([^\]]{0,160})\s*\]\]/gi, function (_, verb, val) {
    moves.push([String(verb || "").toLowerCase(), String(val || "").trim()])
    return ""
  }).replace(/\n{3,}/g, "\n\n").trim()
  let touched = false
  for (let i = 0; i < moves.length; i++) {
    let verb = moves[i][0]
    let val = moves[i][1]
    if (verb == "go" || verb == "tab") {
      let t = val.toLowerCase()
      if (t == "settings") t = "help"
      if (/^(home|brands|finds|ai|track|help)$/.test(t)) { st.tab = t; st.spot = null; touched = true }
    } else if (verb == "search" || verb == "q") {
      st.q = val
      st.tab = "finds"
      st.showWish = false
      st.activeBrand = null
      st.pageSize = 36
      touched = true
    } else if (verb == "brand") {
      st.activeBrand = val
      st.tab = "brands"
      st.showWish = false
      st.pageSize = 36
      touched = true
    } else if (verb == "cat") {
      st.cat = val || "All"
      st.tab = "finds"
      st.pageSize = 36
      touched = true
    } else if (verb == "agent") {
      let hit = false
      for (let a = 0; a < agentGuys.length; a++) if (agentGuys[a].id == val || String(agentGuys[a].name).toLowerCase() == val.toLowerCase()) { st.agent = agentGuys[a].id; hit = true; break }
      if (hit) { localStorage.setItem("repshit-agent", st.agent); touched = true }
    } else if (verb == "money" || verb == "currency") {
      let m = String(val || "").toUpperCase()
      if (moneyRates[m]) { st.money = m; localStorage.setItem("repshit-money", st.money); touched = true }
    } else if (verb == "theme") {
      let th = val.toLowerCase()
      if (th == "dark" || th == "light") { st.theme = th; localStorage.setItem("repshit-theme", st.theme); touched = true }
    } else if (verb == "wish" || verb == "save") {
      let it = findByLoose(val) || (st.sheetItem && (!val || val == "this") ? st.sheetItem : null)
      if (it) { st.wish.add(it.id); dumpWish(); touched = true }
    } else if (verb == "unwish") {
      let it = findByLoose(val) || st.sheetItem
      if (it) { st.wish.delete(it.id); dumpWish(); touched = true }
    } else if (verb == "open") {
      let it = findByLoose(val)
      if (it) {
        wipeQc()
        st.sheetItem = it
        pokeSeen(it.id)
        touched = true
        yankQc(it)
      }
    } else if (verb == "close") {
      st.sheetItem = null
      wipeQc()
      touched = true
    } else if (verb == "buy") {
      let it = findByLoose(val) || st.sheetItem
      let href = it ? agentHref(it) : ""
      if (href) {
        if (st.sameTab) location.href = href
        else window.open(href, "_blank", "noopener")
        touched = true
      }
    } else if (verb == "track") {
      haulQ = val
      localStorage.setItem("repshit-tn", haulQ)
      st.tab = "track"
      touched = true
      if (haulQ) pullHaul()
    } else if (verb == "qc") {
      let it = findByLoose(val) || st.sheetItem
      if (it) { st.sheetItem = it; wipeQc(); yankQc(it); touched = true }
    } else if (verb == "sort") {
      if (/cheap|asc|low/.test(val)) st.sortBy = "cheap"
      else if (/spend|desc|high|pricey/.test(val)) st.sortBy = "spend"
      else st.sortBy = "mix"
      localStorage.setItem("repshit-sort", st.sortBy)
      touched = true
    } else if (verb == "max" || verb == "under") {
      st.maxCash = Number(val) || 0
      localStorage.setItem("repshit-maxcash", String(st.maxCash))
      st.tab = "finds"
      touched = true
    } else if (verb == "wishview") {
      st.showWish = true
      st.tab = "finds"
      touched = true
    } else if (verb == "spot") {
      st.spot = val
      st.tab = "home"
      touched = true
    }
  }
  return { txt: clean, did: moves.length, touched: touched }
}

function sendAi() {
  if (aiBusy) return
  let input = document.getElementById("ai-q")
  if (!input) return
  let text = input.value.trim()
  if (!text) return
  pushAiMsg({ role: "user", content: text })
  input.value = ""
  aiBusy = true
  let shopMode = wannaShop(text)
  let hits = shopMode ? huntFinds(text, 16) : huntFinds(text, 8)
  if (!shopMode && hits.length >= 3) shopMode = true
  let localMoves = doAiMoves(text)
  if (localMoves.did) {
    // user typed raw [[tags]] themselves
  }
  let ctx = siteHelpBits() + "\n"
  if (hits.length) ctx += bagCtxBits(hits) + "\n"
  ctx += "ACTION TAGS (emit inline when user wants the app to move, then talk normal): [[go:home|brands|finds|ai|track|help]] [[search:query]] [[brand:id]] [[cat:name]] [[open:id or name]] [[wish:id]] [[unwish:id]] [[buy:id]] [[agent:id]] [[money:USD]] [[theme:dark|light]] [[track:number]] [[qc:id]] [[sort:cheap|spend|mix]] [[max:40]] [[wishview:1]] [[close:1]] [[spot:winter|deals]]. never invent ids outside bag hits."
  paint()
  let log = document.getElementById("ai-log")
  if (log) log.scrollTop = log.scrollHeight

  let asker = window.repBrain && window.repBrain.ask
  if (!asker) {
    let local = hits.length ? localFindReply(text, hits) : "brain script missing lol"
    let done = doAiMoves(local)
    pushAiMsg({ role: "assistant", content: done.txt || local, finds: shopMode ? hits : [] })
    aiBusy = false
    paint()
    return
  }
  let chatOnly = []
  let msgs = aiMsgs()
  for (let i = 0; i < msgs.length; i++) chatOnly.push({ role: msgs[i].role, content: msgs[i].content })
  asker(st.aiModel, chatOnly, ctx || null).then(function (reply) {
    let txt = reply || ""
    if (junkAiTxt(txt) || /search (for )?it yourself|try searching|use the search|look it up yourself|i (don.t|do not) have (access|any)|cannot (browse|search)/i.test(txt)) {
      txt = hits.length ? localFindReply(text, hits) : "models are busy rn, try again in a bit"
    }
    if (!txt && hits.length) txt = localFindReply(text, hits)
    if (!txt) txt = "empty brain"
    let done = doAiMoves(txt)
    txt = done.txt || txt
    let showFinds = shopMode || hits.length >= 2 ? hits : []
    pushAiMsg({ role: "assistant", content: txt, finds: showFinds })
    aiBusy = false
    paint()
  }).catch(function () {
    pushAiMsg({ role: "assistant", content: hits.length ? localFindReply(text, hits) : "nah that failed", finds: shopMode ? hits : [] })
    aiBusy = false
    paint()
  })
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

  let moneyEl = document.querySelector("[data-money]")
  if (moneyEl) moneyEl.onchange = function () {
    st.money = moneyEl.value
    localStorage.setItem("repshit-money", st.money)
    paint()
  }

  document.querySelectorAll("[data-theme-toggle]").forEach(function (el) {
    el.onclick = function () {
      st.theme = st.theme == "dark" ? "light" : "dark"
      localStorage.setItem("repshit-theme", st.theme)
      paint()
    }
  })

  document.querySelectorAll("[data-agent-toggle]").forEach(function (el) {
    el.onclick = function (e) {
      e.stopPropagation()
      agentOpen = !agentOpen
      paint()
    }
  })

  document.querySelectorAll("[data-agent-pick]").forEach(function (el) {
    el.onclick = function () {
      st.agent = el.getAttribute("data-agent-pick")
      localStorage.setItem("repshit-agent", st.agent)
      agentOpen = false
      paint()
    }
  })

  document.addEventListener("click", function closeAgent(e) {
    if (!agentOpen) return
    if (e.target.closest && e.target.closest(".agent-dd")) return
    agentOpen = false
    let menu = document.querySelector("[data-agent-menu]")
    if (menu) menu.classList.remove("open")
  }, { once: true })

  document.querySelectorAll("[data-tab]").forEach(function (el) {
    el.onclick = function () {
      st.tab = el.getAttribute("data-tab")
      st.activeBrand = null
      st.showWish = false
      st.spot = null
      st.pageSize = 36
      agentOpen = false
      aiMenuOpen = false
      if (st.tab == "ai") {
        pruneAiChats()
        if (!aiChats.length) newAiChat()
        else if (!aiChatId || !aiChats.filter(function (c) { return c.id == aiChatId }).length) aiChatId = aiChats[0].id
        dumpAiChats()
      }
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
      st.pageSize = 36
      st.tab = "home"
      paint()
    }
  })

  document.querySelectorAll("[data-clear-spot]").forEach(function (el) {
    el.onclick = function () { st.spot = null; paint() }
  })

  document.querySelectorAll("[data-brand]").forEach(function (el) {
    el.onclick = function () {
      st.activeBrand = el.getAttribute("data-brand")
      st.tab = "brands"
      st.cat = "All"
      st.showWish = false
      st.spot = null
      st.pageSize = 36
      paint()
    }
  })

  document.querySelectorAll("[data-clear-brand]").forEach(function (el) {
    el.onclick = function () { st.activeBrand = null; st.cat = "All"; paint() }
  })

  document.querySelectorAll("[data-cat]").forEach(function (el) {
    el.onclick = function () {
      st.cat = el.getAttribute("data-cat") || "All"
      st.pageSize = 36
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
      let fresh = !it || !st.sheetItem || st.sheetItem.id != id
      if (fresh) wipeQc()
      st.sheetItem = it
      pokeSeen(id)
      paint()
      if (it && fresh) yankQc(it)
    }
  })

  let slide = document.querySelector("[data-price-slide]")
  if (slide) {
    slide.oninput = function () {
      let v = Number(slide.value) || 0
      let top = Number(st.slideMax) || 250
      st.maxCash = v >= top ? 0 : v
      localStorage.setItem("repshit-maxcash", String(st.maxCash))
      let lab = document.querySelector(".price-lab")
      let sym = moneySym[st.money] || "$"
      if (lab) lab.textContent = st.maxCash ? ("under " + sym + Math.round(st.maxCash)) : "any price"
    }
    slide.onchange = function () {
      st.pageSize = 36
      paint()
    }
  }

  document.querySelectorAll("[data-sort]").forEach(function (el) {
    el.onclick = function () {
      let next = el.getAttribute("data-sort") || "mix"
      st.sortBy = st.sortBy == next ? "mix" : next
      localStorage.setItem("repshit-sort", st.sortBy)
      st.pageSize = 36
      paint()
    }
  })

  document.querySelectorAll("[data-install]").forEach(function (el) {
    el.onclick = function () {
      if (installEvt && installEvt.prompt) {
        installEvt.prompt()
        installEvt.userChoice.then(function () { installEvt = null; hideInstall = true; localStorage.setItem("repshit-noinstall", "1"); paint() }).catch(function () {})
        return
      }
      popMsg("share → add to home screen")
    }
  })

  document.querySelectorAll("[data-install-x]").forEach(function (el) {
    el.onclick = function () {
      hideInstall = true
      localStorage.setItem("repshit-noinstall", "1")
      paint()
    }
  })

  document.querySelectorAll("[data-copy-social]").forEach(function (el) {
    el.onclick = function () {
      let t = el.getAttribute("data-copy-social") || ""
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(function () { popMsg("copied " + t) }).catch(function () { popMsg(t) })
      } else popMsg(t)
    }
  })

  document.querySelectorAll("[data-wish]").forEach(function (el) {
    el.onclick = function (e) {
      e.stopPropagation()
      flipWish(el.getAttribute("data-wish"))
    }
  })

  document.querySelectorAll("[data-close-sheet]").forEach(function (el) {
    el.onclick = function () { st.sheetItem = null; wipeQc(); paint() }
  })

  document.querySelectorAll("[data-qc-go]").forEach(function (el) {
    el.onclick = function (e) {
      e.stopPropagation()
      if (st.sheetItem) yankQc(st.sheetItem)
    }
  })

  document.querySelectorAll("[data-qc-zoom]").forEach(function (el) {
    el.onclick = function (e) {
      e.stopPropagation()
      qcZoom = el.getAttribute("data-qc-zoom") || ""
      paint()
    }
  })

  document.querySelectorAll("[data-qc-unzoom]").forEach(function (el) {
    el.onclick = function (e) {
      e.stopPropagation()
      qcZoom = ""
      paint()
    }
  })

  let tn = document.getElementById("tn-q")
  if (tn) {
    tn.oninput = function () { haulQ = tn.value }
    tn.onkeydown = function (e) {
      if (e.key == "Enter") {
        haulQ = tn.value
        pullHaul()
      }
    }
  }

  document.querySelectorAll("[data-track-go]").forEach(function (el) {
    el.onclick = function () {
      let box = document.getElementById("tn-q")
      if (box) haulQ = box.value
      pullHaul()
    }
  })

  document.querySelectorAll("[data-more]").forEach(function (el) {
    el.onclick = function () { st.pageSize = st.pageSize + 36; paint() }
  })

  document.querySelectorAll("[data-copy-item]").forEach(function (el) {
    el.onclick = function () {
      if (!st.sheetItem) return
      let c = copyBits(st.sheetItem)
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(c.text).then(function () { popMsg("copied " + c.kind) }).catch(function () { popMsg("copy failed") })
      } else {
        popMsg(c.text.slice(0, 28))
      }
    }
  })

  let aiModel = document.querySelector("[data-ai-model]")
  if (aiModel) aiModel.onchange = function () {
    st.aiModel = aiModel.value
    localStorage.setItem("repshit-ai", st.aiModel)
  }

  document.querySelectorAll("[data-rail-go]").forEach(function (el) {
    el.onclick = function (e) {
      e.stopPropagation()
      let box = document.getElementById(el.getAttribute("data-rail-go"))
      if (!box) return
      let dir = Number(el.getAttribute("data-dir") || 1)
      box.scrollBy({ left: dir * Math.max(160, box.clientWidth * 0.7), behavior: "smooth" })
    }
  })

  document.querySelectorAll("[data-ai-send]").forEach(function (el) {
    el.onclick = sendAi
  })
  document.querySelectorAll("[data-ai-new]").forEach(function (el) {
    el.onclick = function () {
      newAiChat()
      aiMenuOpen = false
      paint()
    }
  })
  document.querySelectorAll("[data-ai-open]").forEach(function (el) {
    el.onclick = function () {
      aiChatId = el.getAttribute("data-ai-open")
      aiMenuOpen = false
      dumpAiChats()
      paint()
    }
  })
  document.querySelectorAll("[data-ai-del]").forEach(function (el) {
    el.onclick = function (e) {
      e.stopPropagation()
      nukeAiChat(el.getAttribute("data-ai-del"))
      paint()
    }
  })
  document.querySelectorAll("[data-ai-menu]").forEach(function (el) {
    el.onclick = function () {
      aiMenuOpen = !aiMenuOpen
      paint()
    }
  })
  document.querySelectorAll("[data-ai-menu-close]").forEach(function (el) {
    el.onclick = function () {
      aiMenuOpen = false
      paint()
    }
  })
  document.querySelectorAll("[data-ai-hint]").forEach(function (el) {
    el.onclick = function () {
      let q = el.getAttribute("data-ai-hint") || ""
      let box = document.getElementById("ai-q")
      if (box) box.value = q
      sendAi()
    }
  })
  let aiQ = document.getElementById("ai-q")
  if (aiQ) aiQ.onkeydown = function (e) {
    if (e.key == "Enter") sendAi()
  }
  let aiLog = document.getElementById("ai-log")
  if (aiLog) aiLog.scrollTop = aiLog.scrollHeight
}

function looksCold(it) {
  if (it.winter) return true
  return /down|puffer|nuptse|beanie|balaclava|coat|jacket|hoodie|fleece|fur|slipper|winter|thermal|parka|wool|knit sweater/i.test((it.name || "") + " " + (it.cat || ""))
}

function looksHot(it) {
  return !!it.deal || /jordan|dunk|yeezy|travis|hoodie|stussy|chrome|lv |louis|gucci|balenciaga|sp5der|hellstar|corteiz|af1|air force|samba|campus|ugg|moncler|bape/i.test(it.name || "")
}

function boot() {
  applyTheme()
  let data = window.BAG || {}
  let rawBrands = data.brands || []
  let rawItems = data.items || []
  tags = []
  for (let i = 0; i < rawBrands.length; i++) {
    let b = rawBrands[i]
    tags.push({ id: b.i || b.id, name: b.n || b.name, tag: b.t || b.tag })
  }
  tags.sort(function (a, b) { return a.name.localeCompare(b.name) })
  stuff = []
  dealsBag = []
  coldBag = []
  hotBag = []
  let hi = 0
  for (let i = 0; i < rawItems.length; i++) {
    let it = rawItems[i]
    let row = {
      id: it.i || it.id,
      name: it.n || it.name,
      brand: it.b || it.brand,
      cat: it.c || it.cat,
      price: it.p ?? it.price ?? 0,
      img: (function () {
        let g = it.g || it.img || ""
        if (g && g.indexOf("://") < 0) g = "https://" + g
        return g
      })(),
      buy: it.u || it.buy || "",
      raw: it.r || it.raw || "",
      batch: it.x || it.batch || "",
      deal: !!(it.d || it.deal),
      winter: !!(it.w || it.winter),
      desc: it.s || it.desc || "",
      seller: it.z || it.seller || "",
      rating: it.y || it.rating || 0,
    }
    if (trashFind(row)) continue
    stuff.push(row)
    if (row.price > hi) hi = row.price
    if (row.deal) dealsBag.push(row)
    if (looksCold(row)) coldBag.push(row)
    if (looksHot(row)) hotBag.push(row)
  }
  let rate = moneyRates[st.money] || 1
  st.slideMax = Math.max(80, Math.min(400, Math.ceil((hi * rate) / 10) * 10 || 250))
  if (!st.maxCash || st.maxCash > st.slideMax) st.maxCash = 0
  dealsBag = withPics(scramble(dealsBag.filter(gotPic).concat(dealsBag.filter(function (x) { return !gotPic(x) }))))
  if (!dealsBag.filter(gotPic).length) dealsBag = scramble(dealsBag)
  else dealsBag = scramble(dealsBag.filter(gotPic)).concat(scramble(dealsBag.filter(function (x) { return !gotPic(x) })))
  coldBag = scramble(withPics(coldBag))
  let seenHot = {}
  for (let i = 0; i < hotBag.length; i++) seenHot[hotBag[i].id] = 1
  if (hotBag.length < 900) {
    let extra = scramble(stuff.filter(gotPic).concat(stuff.filter(function (x) { return !gotPic(x) })))
    for (let i = 0; i < extra.length && hotBag.length < 1100; i++) {
      if (seenHot[extra[i].id]) continue
      seenHot[extra[i].id] = 1
      hotBag.push(extra[i])
    }
  } else hotBag = scramble(hotBag)
  hotBag = withPics(hotBag)
  mixedBag = withPics(quickMix(stuff))
  if (!stuff.length) {
    document.getElementById("box").textContent = "bag empty lol"
    return
  }
  paint()
}

function kickoff() {
  applyTheme()
  let box = document.getElementById("box")
  box.innerHTML = '<div style="padding:24px;color:#8a8a8a">loading finds...</div>'
  let base = ""
  try { base = new URL(".", location.href).href } catch (e) { base = "" }
  Promise.all([
    fetch(base + "bag.json", { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error("bag " + r.status); return r.json() }),
    fetch(base + "creators.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : [] }).catch(function () { return [] }),
  ]).then(function (pair) {
    window.BAG = pair[0]
    creators = pair[1] || []
    boot()
  }).catch(function () {
    box.textContent = "couldnt load bag"
  })
}

;(function migrateAgent() {
  let ok = false
  for (let i = 0; i < agentGuys.length; i++) if (agentGuys[i].id == st.agent) ok = true
  if (!ok) {
    st.agent = "kakobuy"
    try { localStorage.setItem("repshit-agent", st.agent) } catch (e) {}
  }
})()

window.addEventListener("beforeinstallprompt", function (e) {
  e.preventDefault()
  installEvt = e
  if (!hideInstall) try { paint() } catch (err) {}
})

window.addEventListener("appinstalled", function () {
  installEvt = null
  hideInstall = true
  try { localStorage.setItem("repshit-noinstall", "1") } catch (e) {}
})

if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.getRegistrations().then(function (regs) {
      for (let i = 0; i < regs.length; i++) {
        try { regs[i].update() } catch (e) {}
      }
    }).catch(function () {})
    navigator.serviceWorker.register("sw.js?v=3").then(function (reg) {
      try { reg.update() } catch (e2) {}
    }).catch(function () {})
  })
}

function lockPortrait() {
  try {
    if (screen.orientation && screen.orientation.lock) {
      screen.orientation.lock("portrait").catch(function () {})
    }
  } catch (e) {}
  try {
    if (screen.lockOrientation) screen.lockOrientation("portrait")
    else if (screen.mozLockOrientation) screen.mozLockOrientation("portrait")
    else if (screen.msLockOrientation) screen.msLockOrientation("portrait")
  } catch (e2) {}
}

lockPortrait()
window.addEventListener("orientationchange", lockPortrait)
document.addEventListener("visibilitychange", function () { if (!document.hidden) lockPortrait() })

kickoff()

