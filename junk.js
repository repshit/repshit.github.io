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
  toolPaste: "",
  toolTrack: "",
  toolQc: "",
  toolBatch: "",
  shoeFrom: "US",
  shoeNum: "10",
  shirtSize: "M",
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

function kakoWrap(raw) {
  return "https://item2.kakobuy.com/item/details?url=" + encodeURIComponent(raw)
}

let agentGuys = [
  { id: "litbuy", name: "Litbuy", pic: "gfx/agents/litbuy.png", mk: function (raw) { return "https://www.litbuy.com/product?url=" + encodeURIComponent(raw) } },
  { id: "joyagoo", name: "Joyagoo", pic: "gfx/agents/joyagoo.png", mk: function (raw) { return "https://joyagoo.com/product?url=" + encodeURIComponent(raw) } },
  { id: "hipobuy", name: "Hipobuy", pic: "gfx/agents/hipobuy.png", mk: function (raw, meta) {
    if (meta.id) return "https://hipobuy.com/product/" + (meta.platform || "weidian") + "/" + meta.id
    return "https://hipobuy.com/product?url=" + encodeURIComponent(raw)
  } },
  { id: "mulebuy", name: "Mulebuy", pic: "gfx/agents/mulebuy.png", mk: function (raw) { return "https://mulebuy.com/product?url=" + encodeURIComponent(raw) } },
  { id: "kakobuy", name: "KakoBuy", pic: "gfx/agents/kakobuy.png", mk: function (raw) { return kakoWrap(raw) } },
  { id: "oopbuy", name: "Oopbuy", pic: "gfx/agents/oopbuy.png", mk: function (raw, meta) {
    let n = meta.platform == "taobao" || meta.platform == "tmall" ? "2" : meta.platform == "1688" ? "3" : "1"
    if (meta.id) return "https://oopbuy.com/product/" + n + "/" + meta.id
    return "https://oopbuy.com/product?url=" + encodeURIComponent(raw)
  } },
  { id: "gtbuy", name: "Gtbuy", pic: "gfx/agents/gtbuy.png", mk: function (raw) { return "https://www.gtbuy.com/product?url=" + encodeURIComponent(raw) } },
  { id: "ossbuy", name: "Ossbuy", pic: "gfx/agents/ossbuy.png", mk: function (raw) { return "https://www.ossbuy.com/product?url=" + encodeURIComponent(raw) } },
  { id: "cnfans", name: "CNFans", pic: "gfx/agents/cnfans.png", mk: function (raw, meta) {
    if (meta.id && meta.platform == "weidian") return "https://cnfans.com/product?id=" + meta.id + "&shop_type=weidian"
    if (meta.id && (meta.platform == "taobao" || meta.platform == "tmall")) return "https://cnfans.com/product?id=" + meta.id + "&shop_type=taobao"
    if (meta.id && meta.platform == "1688") return "https://cnfans.com/product?id=" + meta.id + "&shop_type=ali_1688"
    return "https://cnfans.com/product?url=" + encodeURIComponent(raw)
  } },
  { id: "sugargoo", name: "Sugargoo", pic: "https://unavatar.io/google/sugargoo.com", mk: function (raw) { return "https://www.sugargoo.com/index/item/index.html?u=" + encodeURIComponent(raw) } },
  { id: "acbuy", name: "ACBuy", pic: "gfx/agents/acbuy.png", mk: function (raw) { return "https://www.acbuy.com/product?url=" + encodeURIComponent(raw) } },
  { id: "lovegobuy", name: "LoveGoBuy", pic: "https://unavatar.io/google/lovegobuy.com", mk: function (raw) { return "https://www.lovegobuy.com/goods/details?url=" + encodeURIComponent(raw) } },
  { id: "orientdig", name: "Orientdig", pic: "https://unavatar.io/google/orientdig.com", mk: function (raw) { return "https://orientdig.com/product?url=" + encodeURIComponent(raw) } },
  { id: "allchinabuy", name: "AllChinabuy", pic: "https://unavatar.io/google/allchinabuy.com", mk: function (raw) { return "https://www.allchinabuy.com/en/page/buy/?from=search-input&url=" + encodeURIComponent(raw) } },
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
  return "https://agentlinks.de/categories/accessories.svg"
}

function picOf(it) {
  if (it && it.img) return picFast(it.img)
  return "https://agentlinks.de/categories/accessories.svg"
}

function imgTag(src, extra) {
  let s = freakAttr(src)
  let fb = "https://agentlinks.de/categories/accessories.svg"
  return '<img src="' + s + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src=\'' + fb + '\'"' + (extra || "") + "/>"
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
  let g = agentGuys[0]
  for (let i = 0; i < agentGuys.length; i++) if (agentGuys[i].id == st.agent) { g = agentGuys[i]; break }
  return g.mk(raw, metaBits(raw))
}

function agentGuy() {
  for (let i = 0; i < agentGuys.length; i++) if (agentGuys[i].id == st.agent) return agentGuys[i]
  return agentGuys[4]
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

function siftStuff() {
  let list = mixedBag
  if (st.showWish || st.activeBrand || st.cat != "All" || st.q.trim()) {
    list = []
    let q = st.q.trim().toLowerCase()
    for (let i = 0; i < mixedBag.length; i++) {
      let it = mixedBag[i]
      if (st.showWish && !st.wish.has(it.id)) continue
      if (st.activeBrand && it.brand != st.activeBrand) continue
      if (st.cat != "All" && it.cat != st.cat) continue
      if (q && (it.name || "").toLowerCase().indexOf(q) < 0 && brandTxt(it.brand).toLowerCase().indexOf(q) < 0 && String(it.cat).toLowerCase().indexOf(q) < 0 && String(it.desc || "").toLowerCase().indexOf(q) < 0) continue
      list.push(it)
    }
  }
  return list
}

function tinySvg(which) {
  let paths = {
    home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" fill="currentColor"/>',
    brands: '<path d="M20.6 11.6 12.4 3.4A2 2 0 0 0 11 2.8H5a2 2 0 0 0-2 2v6c0 .5.2 1 .6 1.4l8.2 8.2a2 2 0 0 0 2.8 0l6-6a2 2 0 0 0 0-2.8ZM7.5 8A1.5 1.5 0 1 1 7.5 5 1.5 1.5 0 0 1 7.5 8Z" fill="currentColor"/>',
    finds: '<path d="M7 7V5.5A3.5 3.5 0 0 1 10.5 2h3A3.5 3.5 0 0 1 17 5.5V7h3l-1.2 13.2A2 2 0 0 1 16.8 22H7.2a2 2 0 0 1-2-1.8L4 7h3Zm2 0h6V5.5A1.5 1.5 0 0 0 13.5 4h-3A1.5 1.5 0 0 0 9 5.5V7Z" fill="currentColor"/>',
    tools: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-2.5 2.5-2.5Z" fill="currentColor"/>',
    gear: '<path d="M19.1 12.9a7.5 7.5 0 0 0 .1-.9 7.5 7.5 0 0 0-.1-.9l2-1.6a.5.5 0 0 0 .1-.6l-1.9-3.3a.5.5 0 0 0-.6-.2l-2.4 1a7 7 0 0 0-1.6-.9l-.4-2.5a.5.5 0 0 0-.5-.4h-3.8a.5.5 0 0 0-.5.4l-.4 2.5a7 7 0 0 0-1.6.9l-2.4-1a.5.5 0 0 0-.6.2L2.7 8.9a.5.5 0 0 0 .1.6l2 1.6a7.5 7.5 0 0 0-.1.9 7.5 7.5 0 0 0 .1.9l-2 1.6a.5.5 0 0 0-.1.6l1.9 3.3a.5.5 0 0 0 .6.2l2.4-1c.5.4 1 .7 1.6.9l.4 2.5a.5.5 0 0 0 .5.4h3.8a.5.5 0 0 0 .5-.4l.4-2.5c.6-.2 1.1-.5 1.6-.9l2.4 1a.5.5 0 0 0 .6-.2l1.9-3.3a.5.5 0 0 0-.1-.6l-2-1.6ZM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7Z" fill="currentColor"/>',
    ai: '<path d="M12 3l1.8 4.8L19 9.5l-4.2 2.7L16 17l-4-2.6L8 17l1.2-4.8L5 9.5l5.2-1.7L12 3Z" fill="currentColor"/>',
    search: '<path d="M10.5 3a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Zm7.2 11.1 2.8 2.8-1.4 1.4-2.8-2.8 1.4-1.4Z" fill="currentColor"/>',
    back: '<path d="M14 5 7 12l7 7 1.4-1.4L9.8 12l5.6-5.6L14 5Z" fill="currentColor"/>',
    sun: '<path d="M12 4.5V2m0 20v-2.5M4.5 12H2m20 0h-2.5M5.6 5.6 4 4m16 16-1.6-1.6M18.4 5.6 20 4M4 20l1.6-1.6M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    moon: '<path d="M19 13.5A7.5 7.5 0 1 1 10.5 5 6 6 0 0 0 19 13.5Z" fill="currentColor"/>',
    menu: '<path d="M4 7h16v2H4V7Zm0 4h16v2H4v-2Zm0 4h16v2H4v-2Z" fill="currentColor"/>',
    compose: '<path d="M5 20h14v-2H5v2Zm2.1-5.2 8.5-8.5 2.1 2.1-8.5 8.5H7.1v-2.1Zm10.3-8.2 1.1-1.1a1.2 1.2 0 0 0 0-1.7l-.4-.4a1.2 1.2 0 0 0-1.7 0l-1.1 1.1 2.1 2.1Z" fill="currentColor"/>',
  }
  return '<svg viewBox="0 0 24 24">' + (paths[which] || "") + "</svg>"
}

function cardBit(it) {
  let wishOn = st.wish.has(it.id) ? "on" : ""
  let tag = it.deal ? '<span class="tag">DEAL</span>' : (it.batch ? ('<span class="tag">' + freakAttr(it.batch) + "</span>") : "")
  return '<button class="product-card" data-open="' + freakAttr(it.id) + '"><div class="thumb">' + tag + '<span class="heart ' + wishOn + '" data-wish="' + freakAttr(it.id) + '">♥</span>' + imgTag(picOf(it)) + '</div><div class="body"><div class="title">' + freakAttr(it.name) + '</div><div class="muted">' + freakAttr(it.cat) + '</div><div class="price">' + cash(it.price) + "</div></div></button>"
}

function likeBit(it) {
  let wishOn = st.wish.has(it.id) ? "on" : ""
  return '<button class="like-card" data-open="' + freakAttr(it.id) + '"><div class="thumb"><span class="heart ' + wishOn + '" data-wish="' + freakAttr(it.id) + '">♥</span>' + imgTag(picOf(it)) + '</div><div class="body"><div class="title">' + freakAttr(it.name) + '</div><div class="muted">' + freakAttr(it.cat) + '</div><div class="price">' + cash(it.price) + "</div></div></button>"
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
    for (let j = 0; j < mixedBag.length && pool.length < 12; j++) if (mixedBag[j].cat == r.id) pool.push(mixedBag[j])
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
  let fresh = mixedBag.slice(0, 18)
  let dealRow = dealsBag.slice(0, 16)
  let h = spotRow() + (st.hideStrip ? "" : logoRow()) + creatorRow()
  h += '<section class="section"><div class="section-head"><h2>Deals</h2><button class="linkish" data-tab="finds">Shop</button></div><div class="product-row">'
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
  let h = '<div class="section-head"><h2>' + (st.showWish ? "Wishlist" : "Finds") + '</h2><span class="linkish">' + list.length + "</span></div>" + catRow()
  if (!shown.length) return h + '<div class="empty">' + (st.showWish ? "wishlist empty" : "no finds") + "</div>"
  h += '<div class="grid-products">'
  for (let i = 0; i < shown.length; i++) h += cardBit(shown[i])
  h += "</div>"
  if (list.length > shown.length) h += '<button class="load-more" data-more>Show more (' + (list.length - shown.length) + " left)</button>"
  return h
}

function knobsBits() {
  let mods = (window.repBrain && window.repBrain.mods) || [{ id: "auto", label: "auto" }]
  let h = '<div class="knob-page">'
  h += '<div class="knob-block"><div class="knob-head">look</div>'
  h += '<div class="knob-row"><span>mode</span><div class="knob-seg"><button type="button" class="' + (st.theme == "dark" ? "on" : "") + '" data-knob-theme="dark">dark</button><button type="button" class="' + (st.theme == "light" ? "on" : "") + '" data-knob-theme="light">light</button></div></div>'
  h += '<div class="knob-row tall"><span>main color</span><div class="hue-grid">'
  for (let i = 0; i < huePicks.length; i++) {
    let c = huePicks[i]
    h += '<button type="button" class="hue-dot ' + (st.hue.toLowerCase() == c.toLowerCase() ? "on" : "") + '" data-knob-hue="' + c + '" style="background:' + c + '"></button>'
  }
  h += '</div></div>'
  h += '<div class="knob-row"><span>custom</span><input class="hue-input" type="color" value="' + freakAttr(st.hue) + '" data-knob-hue-pick/></div>'
  h += '<div class="knob-row"><span>fat cards</span><button type="button" class="knob-sw ' + (st.fatCards ? "on" : "") + '" data-knob-flip="fatCards">' + (st.fatCards ? "on" : "off") + "</button></div>"
  h += '<div class="knob-row"><span>bigger text</span><button type="button" class="knob-sw ' + (st.bigType ? "on" : "") + '" data-knob-flip="bigType">' + (st.bigType ? "on" : "off") + "</button></div>"
  h += '<div class="knob-row"><span>hide logo strip</span><button type="button" class="knob-sw ' + (st.hideStrip ? "on" : "") + '" data-knob-flip="hideStrip">' + (st.hideStrip ? "on" : "off") + "</button></div>"
  h += '<div class="knob-row"><span>soft motion</span><button type="button" class="knob-sw ' + (st.softMotion ? "on" : "") + '" data-knob-flip="softMotion">' + (st.softMotion ? "on" : "off") + "</button></div>"
  h += "</div>"

  h += '<div class="knob-block"><div class="knob-head">shopping</div>'
  h += '<div class="knob-row"><span>money</span><select data-knob-money class="knob-sel">'
  let monies = ["USD", "EUR", "GBP", "CAD", "AUD", "CNY"]
  for (let i = 0; i < monies.length; i++) h += '<option value="' + monies[i] + '"' + (st.money == monies[i] ? " selected" : "") + ">" + monies[i] + "</option>"
  h += "</select></div>"
  h += '<div class="knob-row"><span>agent</span><select data-knob-agent class="knob-sel">'
  for (let i = 0; i < agentGuys.length; i++) h += '<option value="' + freakAttr(agentGuys[i].id) + '"' + (st.agent == agentGuys[i].id ? " selected" : "") + ">" + freakAttr(agentGuys[i].name) + "</option>"
  h += "</select></div>"
  h += '<div class="knob-row"><span>open buys</span><div class="knob-seg"><button type="button" class="' + (!st.sameTab ? "on" : "") + '" data-knob-sametab="0">new tab</button><button type="button" class="' + (st.sameTab ? "on" : "") + '" data-knob-sametab="1">same tab</button></div></div>'
  h += '<div class="knob-row"><span>grid chunk</span><select data-knob-chunk class="knob-sel">'
  let chunks = [24, 36, 48, 72]
  for (let i = 0; i < chunks.length; i++) {
    let n = chunks[i]
    h += '<option value="' + n + '"' + (st.pageSize == n ? " selected" : "") + ">" + n + "</option>"
  }
  h += "</select></div>"
  h += "</div>"

  h += '<div class="knob-block"><div class="knob-head">ai</div>'
  h += '<div class="knob-row"><span>default model</span><select data-knob-aimod class="knob-sel">'
  for (let i = 0; i < mods.length; i++) h += '<option value="' + freakAttr(mods[i].id) + '"' + (st.aiModel == mods[i].id ? " selected" : "") + ">" + freakAttr(mods[i].label || mods[i].id) + "</option>"
  h += "</select></div>"
  h += '<div class="knob-row"><span>hide search on ai</span><button type="button" class="knob-sw ' + (st.hideSearchAi ? "on" : "") + '" data-knob-flip="hideSearchAi">' + (st.hideSearchAi ? "on" : "off") + "</button></div>"
  h += '<div class="knob-row"><span>wipe chats</span><button type="button" class="knob-danger" data-knob-wipe-ai>clear</button></div>'
  h += "</div>"

  h += '<div class="knob-block"><div class="knob-head">data</div>'
  h += '<div class="knob-row"><span>wishlist</span><button type="button" class="knob-danger" data-knob-wipe-wish>clear ' + st.wish.size + "</button></div>"
  h += '<div class="knob-row"><span>bag size</span><em class="knob-meta">' + stuff.length + " finds</em></div>"
  h += '<div class="knob-row"><span>reset knobs</span><button type="button" class="knob-danger" data-knob-yeet>reset</button></div>'
  h += "</div></div>"
  return h
}

function shoeMap() {
  return [
    { us: 7, uk: 6, eu: 40, cm: 25 },
    { us: 7.5, uk: 6.5, eu: 40.5, cm: 25.5 },
    { us: 8, uk: 7, eu: 41, cm: 26 },
    { us: 8.5, uk: 7.5, eu: 42, cm: 26.5 },
    { us: 9, uk: 8, eu: 42.5, cm: 27 },
    { us: 9.5, uk: 8.5, eu: 43, cm: 27.5 },
    { us: 10, uk: 9, eu: 44, cm: 28 },
    { us: 10.5, uk: 9.5, eu: 44.5, cm: 28.5 },
    { us: 11, uk: 10, eu: 45, cm: 29 },
    { us: 11.5, uk: 10.5, eu: 45.5, cm: 29.5 },
    { us: 12, uk: 11, eu: 46, cm: 30 },
    { us: 13, uk: 12, eu: 47.5, cm: 31 },
  ]
}

function shirtFit(sz) {
  let table = {
    XS: { chest: "84-88", len: "66", fit: "skinny" },
    S: { chest: "88-92", len: "68", fit: "slim" },
    M: { chest: "96-100", len: "70", fit: "regular" },
    L: { chest: "104-108", len: "72", fit: "roomy" },
    XL: { chest: "112-116", len: "74", fit: "baggy" },
    XXL: { chest: "120-124", len: "76", fit: "huge" },
  }
  return table[sz] || table.M
}

function flipLinkBits(raw) {
  let meta = metaBits(raw)
  let rows = []
  for (let i = 0; i < agentGuys.length; i++) {
    let g = agentGuys[i]
    let href = ""
    try { href = g.mk(raw, meta) } catch (e) { href = "" }
    if (!href) continue
    rows.push({ id: g.id, name: g.name, href: href, pic: g.pic })
  }
  return rows
}

function bagHitByRaw(raw) {
  let meta = metaBits(raw)
  if (!meta.id) return null
  for (let i = 0; i < stuff.length; i++) {
    let it = stuff[i]
    let r = grabRaw(it)
    let m = metaBits(r)
    if (m.id && m.id == meta.id) return it
    if ((it.raw || "").indexOf(meta.id) >= 0 || (it.buy || "").indexOf(meta.id) >= 0 || String(it.id).indexOf(meta.id) >= 0) return it
  }
  return null
}

function qcLinks(raw) {
  let meta = metaBits(raw)
  let id = meta.id || ""
  let q = encodeURIComponent((id || raw) + " qc")
  let out = [
    { name: "Google QC pics", href: "https://www.google.com/search?tbm=isch&q=" + q },
    { name: "Reddit search", href: "https://www.reddit.com/search/?q=" + encodeURIComponent(id || raw) },
    { name: "TikTok search", href: "https://www.tiktok.com/search?q=" + encodeURIComponent((id || "weidian") + " qc") },
  ]
  if (id) {
    out.unshift({ name: "KakoBuy item", href: kakoWrap(raw) })
    out.push({ name: "CNFans item", href: "https://cnfans.com/product?platform=" + (meta.platform || "WEIDIAN") + "&id=" + id })
  }
  return out
}

function trackLinks(num) {
  let n = encodeURIComponent(String(num || "").trim())
  return [
    { name: "17TRACK", href: "https://t.17track.net/en#nums=" + n },
    { name: "ParcelsApp", href: "https://www.parcelsapp.com/en/tracking/" + n },
    { name: "Cainiao", href: "https://www.cainiao.com/detail?mailNoList=" + n },
    { name: "TrackingMore", href: "https://www.trackingmore.com/track/en/" + n },
  ]
}

function batchHits(q) {
  let s = String(q || "").toLowerCase().trim()
  if (!s) return []
  let out = []
  for (let i = 0; i < stuff.length && out.length < 24; i++) {
    let it = stuff[i]
    let blob = ((it.batch || "") + " " + (it.name || "") + " " + (it.desc || "")).toLowerCase()
    if (blob.indexOf(s) >= 0) out.push(it)
  }
  return out
}

function gizmosBits() {
  let raw = yankMarket(st.toolPaste) || String(st.toolPaste || "").trim()
  let flips = raw ? flipLinkBits(raw) : []
  let meta = raw ? metaBits(raw) : { platform: "", id: "" }
  let qcRaw = yankMarket(st.toolQc) || String(st.toolQc || "").trim()
  let qcHit = qcRaw ? bagHitByRaw(qcRaw) : null
  let qcJump = qcRaw ? qcLinks(yankMarket(qcRaw) || qcRaw) : []
  let trackNum = String(st.toolTrack || "").trim()
  let tracks = trackNum ? trackLinks(trackNum) : []
  let batches = batchHits(st.toolBatch)
  let shoes = shoeMap()
  let from = String(st.shoeFrom || "US").toLowerCase()
  let num = Number(st.shoeNum) || 10
  let hitShoe = null
  for (let i = 0; i < shoes.length; i++) {
    let row = shoes[i]
    let v = from == "uk" ? row.uk : from == "eu" ? row.eu : from == "cm" ? row.cm : row.us
    if (Math.abs(v - num) < 0.26) { hitShoe = row; break }
  }
  if (!hitShoe) {
    let best = shoes[0], dist = 999
    for (let i = 0; i < shoes.length; i++) {
      let row = shoes[i]
      let v = from == "uk" ? row.uk : from == "eu" ? row.eu : from == "cm" ? row.cm : row.us
      let d = Math.abs(v - num)
      if (d < dist) { dist = d; best = row }
    }
    hitShoe = best
  }
  let shirt = shirtFit(st.shirtSize)

  let h = '<div class="gizmo-page">'
  h += '<div class="gizmo-card"><div class="gizmo-top"><strong>link convert</strong><span>agent links from any paste</span></div>'
  h += '<textarea class="gizmo-box" data-tool-paste rows="3" placeholder="paste weidian / taobao / 1688 / agent link">' + freakAttr(st.toolPaste) + "</textarea>"
  h += '<div class="gizmo-actions"><button type="button" class="gizmo-go" data-tool-flip>convert</button>'
  if (raw) h += '<em class="gizmo-note">' + freakAttr(meta.platform || "?") + (meta.id ? (" · " + meta.id) : "") + "</em>"
  h += "</div>"
  if (flips.length) {
    h += '<div class="gizmo-list">'
    for (let i = 0; i < flips.length; i++) {
      let f = flips[i]
      h += '<div class="gizmo-row"><div class="gizmo-who">' + (f.pic ? '<img src="' + freakAttr(f.pic) + '"/>' : "") + "<b>" + freakAttr(f.name) + '</b></div><div class="gizmo-btns"><button type="button" data-copy-txt="' + freakAttr(f.href) + '">copy</button><a href="' + freakAttr(f.href) + '" ' + (st.sameTab ? "" : 'target="_blank" rel="noopener"') + ">open</a></div></div>"
    }
    h += "</div>"
  } else if (String(st.toolPaste || "").trim()) {
    h += '<div class="empty" style="padding:14px 0">couldnt yank a market link from that</div>'
  }
  h += "</div>"

  h += '<div class="gizmo-card"><div class="gizmo-top"><strong>qc finder</strong><span>bag match + qc searches</span></div>'
  h += '<textarea class="gizmo-box" data-tool-qc rows="2" placeholder="paste item / agent link">' + freakAttr(st.toolQc) + "</textarea>"
  h += '<div class="gizmo-actions"><button type="button" class="gizmo-go" data-tool-qcgo>find qc</button></div>'
  if (qcHit) {
    h += '<button class="gizmo-hit" data-open="' + freakAttr(qcHit.id) + '" type="button">' + imgTag(picOf(qcHit)) + '<div><b>' + freakAttr(qcHit.name) + "</b><span>" + freakAttr(brandTxt(qcHit.brand)) + " · " + freakAttr(qcHit.cat) + " · " + cash(qcHit.price) + "</span></div></button>"
  }
  if (qcJump.length) {
    h += '<div class="gizmo-list">'
    for (let i = 0; i < qcJump.length; i++) {
      h += '<div class="gizmo-row"><b>' + freakAttr(qcJump[i].name) + '</b><a href="' + freakAttr(qcJump[i].href) + '" ' + (st.sameTab ? "" : 'target="_blank" rel="noopener"') + ">open</a></div>"
    }
    h += "</div>"
  }
  h += "</div>"

  h += '<div class="gizmo-card"><div class="gizmo-top"><strong>package tracker</strong><span>jump trackers for your haul</span></div>'
  h += '<input class="gizmo-in" data-tool-track placeholder="tracking number" value="' + freakAttr(st.toolTrack) + '"/>'
  h += '<div class="gizmo-actions"><button type="button" class="gizmo-go" data-tool-trackgo>track</button></div>'
  if (tracks.length) {
    h += '<div class="gizmo-list">'
    for (let i = 0; i < tracks.length; i++) {
      h += '<div class="gizmo-row"><b>' + freakAttr(tracks[i].name) + '</b><a href="' + freakAttr(tracks[i].href) + '" ' + (st.sameTab ? "" : 'target="_blank" rel="noopener"') + ">open</a></div>"
    }
    h += "</div>"
  }
  h += "</div>"

  h += '<div class="gizmo-card"><div class="gizmo-top"><strong>size</strong><span>shoes + tops rough fit</span></div>'
  h += '<div class="gizmo-size"><select data-shoe-from class="knob-sel"><option value="US"' + (st.shoeFrom == "US" ? " selected" : "") + ">US</option><option value="UK"' + (st.shoeFrom == "UK" ? " selected" : "") + ">UK</option><option value="EU"' + (st.shoeFrom == "EU" ? " selected" : "") + ">EU</option><option value="CM"' + (st.shoeFrom == "CM" ? " selected" : "") + ">CM</option></select>'
  h += '<input class="gizmo-in skinny" data-shoe-num type="number" step="0.5" value="' + freakAttr(st.shoeNum) + '"/></div>'
  h += '<div class="gizmo-size-out"><span>US ' + hitShoe.us + "</span><span>UK " + hitShoe.uk + "</span><span>EU " + hitShoe.eu + "</span><span>" + hitShoe.cm + " cm</span></div>"
  h += '<div class="gizmo-size" style="margin-top:10px"><span class="gizmo-note">top size</span><select data-shirt-size class="knob-sel">'
  let shirts = ["XS", "S", "M", "L", "XL", "XXL"]
  for (let i = 0; i < shirts.length; i++) h += '<option value="' + shirts[i] + '"' + (st.shirtSize == shirts[i] ? " selected" : "") + ">" + shirts[i] + "</option>"
  h += '</select></div><div class="gizmo-size-out"><span>chest ' + shirt.chest + "cm</span><span>len ~" + shirt.len + "cm</span><span>" + shirt.fit + "</span></div>"
  h += "</div>"

  h += '<div class="gizmo-card"><div class="gizmo-top"><strong>batch finder</strong><span>search bag by batch / keywords</span></div>'
  h += '<input class="gizmo-in" data-tool-batch placeholder="PK, GX, Batch, seller..." value="' + freakAttr(st.toolBatch) + '"/>'
  h += '<div class="gizmo-actions"><button type="button" class="gizmo-go" data-tool-batchgo>search</button><em class="gizmo-note">' + batches.length + " hits</em></div>"
  if (batches.length) {
    h += '<div class="grid-products" style="margin-top:10px">'
    for (let i = 0; i < batches.length; i++) h += cardBit(batches[i])
    h += "</div>"
  }
  h += "</div></div>"
  return h
}

function huntFinds(q, lim) {
  lim = lim || 8
  let raw = String(q || "").toLowerCase()
  let words = raw.split(/[^a-z0-9+]+/).filter(function (w) { return w.length > 1 })
  if (!words.length) return []
  let wantCheap = /cheap|afford|budget|low.?price|under|inexpensive|fairly cheap/i.test(raw)
  let maxCash = 0
  let under = raw.match(/under\s*\$?\s*(\d+)/)
  if (under) maxCash = Number(under[1])
  let scored = []
  for (let i = 0; i < stuff.length; i++) {
    let it = stuff[i]
    let brand = brandTxt(it.brand).toLowerCase()
    let blob = ((it.name || "") + " " + brand + " " + (it.cat || "") + " " + (it.desc || "") + " " + (it.brand || "")).toLowerCase()
    let score = 0
    for (let w = 0; w < words.length; w++) {
      let word = words[w]
      if (/find|show|want|need|looking|recommend|cheap|fairly|link|buy|with|that|this|some|please|me|for|the|and|under/.test(word)) continue
      if (blob.indexOf(word) >= 0) score += word.length > 3 ? 4 : 2
      if ((it.name || "").toLowerCase().indexOf(word) >= 0) score += 2
      if (brand.indexOf(word) >= 0) score += 3
      if (String(it.cat || "").toLowerCase().indexOf(word) >= 0) score += 2
    }
    if (score <= 0) continue
    if (wantCheap) {
      if (it.price <= 25) score += 6
      else if (it.price <= 40) score += 3
      else if (it.price <= 55) score += 1
      else score -= 2
    }
    if (maxCash && it.price > maxCash) continue
    if (/shoe|dunk|jordan|yeezy|af1|force/i.test(raw) && /shoes/i.test(it.cat || "")) score += 3
    if (/hoodie/i.test(raw) && /hoodie/i.test(it.cat || "")) score += 3
    scored.push({ it: it, score: score })
  }
  scored.sort(function (a, b) {
    if (wantCheap) return b.score - a.score || a.it.price - b.it.price
    return b.score - a.score || a.it.price - b.it.price
  })
  let out = []
  let seen = {}
  for (let i = 0; i < scored.length && out.length < lim; i++) {
    if (seen[scored[i].it.id]) continue
    seen[scored[i].it.id] = 1
    out.push(scored[i].it)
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
    h += '<div class="ai-empty"><strong>What can I help with?</strong><div class="ai-hints"><button type="button" data-ai-hint="find cheap nike shoes">Find cheap Nike shoes</button><button type="button" data-ai-hint="show winter hoodies under 40">Winter hoodies under 40</button><button type="button" data-ai-hint="where is wishlist">Where is wishlist</button><button type="button" data-ai-hint="how do agents work">How do agents work</button></div></div>'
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
  let h = '<div class="sheet open" id="sheet"><div class="sheet-bg" data-close-sheet></div><div class="sheet-panel"><div class="sheet-handle"></div><div class="sheet-head"><div><p>' + freakAttr(brandTxt(it.brand)) + " - " + freakAttr(it.cat) + "</p><h2>" + freakAttr(it.name) + '</h2></div><button class="icon-btn" data-close-sheet>✕</button></div><div class="detail-swatch"><span class="heart ' + (wished ? "on" : "") + '" data-wish="' + freakAttr(it.id) + '">' + (wished ? "♥" : "♡") + '</span>' + imgTag(picFast(it.img)) + '</div><div class="price-lg">' + cash(it.price) + '</div><p class="item-blurb">' + freakAttr(blurbOf(it)) + "</p>"
  if (buy) h += '<a class="buy-big" href="' + freakAttr(buy) + '" ' + (st.sameTab ? "" : 'target="_blank" rel="noopener"') + ">Purchase via " + freakAttr(agentName()) + "</a>"
  else h += '<div class="empty" style="padding:10px 0">no buy link</div>'
  h += '<button class="copy-big" data-copy-item type="button">Copy item ' + (copy.kind == "code" ? "code" : "link") + "</button>"
  h += likeRow(it)
  return h + "</div></div>"
}

function paint() {
  applyTheme()
  let root = document.getElementById("box")
  let body = st.tab == "home" ? homeBits() : st.tab == "brands" ? brandsBits() : st.tab == "finds" ? findsBits() : st.tab == "ai" ? aiBits() : st.tab == "tools" ? gizmosBits() : knobsBits()
  let hideQ = st.tab == "settings" || st.tab == "tools" || (st.tab == "ai" && st.hideSearchAi)
  root.innerHTML = '<div class="app-shell"><div class="topbar"><div class="brand-mark">rep <span>shit</span></div><div class="top-actions">' + moneyPick() + agentPick() + '<button class="icon-btn" data-theme-toggle title="theme">' + tinySvg(st.theme == "dark" ? "sun" : "moon") + '</button><button class="icon-btn ' + (st.showWish ? "on" : "") + '" data-wish-toggle>♥</button></div></div>' + (hideQ ? "" : '<div class="search-wrap"><div class="search-box">' + tinySvg("search") + '<input id="q" value="' + freakAttr(st.q) + '" placeholder="search here"/></div></div>') + '<main class="view" id="view">' + body + '</main><nav class="tabbar"><button class="tab ' + (st.tab == "home" ? "on" : "") + '" data-tab="home">' + tinySvg("home") + "<span>Home</span></button><button class=\"tab " + (st.tab == "brands" ? "on" : "") + '" data-tab="brands">' + tinySvg("brands") + "<span>Brands</span></button><button class=\"tab " + (st.tab == "finds" ? "on" : "") + '" data-tab="finds">' + tinySvg("finds") + "<span>Finds</span></button><button class=\"tab " + (st.tab == "ai" ? "on" : "") + '" data-tab="ai">' + tinySvg("ai") + "<span>AI</span></button><button class=\"tab " + (st.tab == "tools" ? "on" : "") + '" data-tab="tools">' + tinySvg("tools") + "<span>Tools</span></button><button class=\"tab " + (st.tab == "settings" ? "on" : "") + '" data-tab="settings">' + tinySvg("gear") + "<span>Settings</span></button></nav></div>" + sheetBits() + '<div class="toast" id="toast"></div>'
  hookUp()
}

function wannaShop(q) {
  let s = String(q || "").toLowerCase()
  if (!s.trim()) return false
  if (/how (do|does|to)|where (is|are)|what (is|are)|explain|help with|wishlist|currency|agent|theme|tab|tools|qc|tracker/i.test(s) && !/(find|buy|cheap|under \$?\d+)/i.test(s)) return false
  return /\b(find|show me|looking for|got any|any good|recommend|buy|purchase|cheap|afford|budget|under \$?\d+|link for|w2c)\b/i.test(s) || /\b(nike|jordan|adidas|hoodie|hoodies|shoe|shoes|dunk|yeezy|tee|jacket|pants|ugg|bape|stussy|supreme|balenciaga|chrome hearts)\b/i.test(s) && /\b(find|show|want|need|get|cop|cheap|under|link|buy)\b/i.test(s)
}

function localFindReply(q, hits) {
  if (!hits || !hits.length) return ""
  let lines = ["pulled **" + hits.length + "** bag hits for **" + q + "**:"]
  for (let i = 0; i < Math.min(hits.length, 4); i++) {
    let it = hits[i]
    lines.push("- **" + it.name + "** · " + brandTxt(it.brand) + " · " + it.cat + " · " + cash(it.price))
  }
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
    "app map: Home = winter/popular spots, logo marquee, creators, deals, glow category rails, fresh grid.",
    "Brands tab = all brands + logo strip. Finds tab = search/filter/wishlist. Tools = convert/qc/track/size/batch. Settings = look/color/agent/ai.",
    "AI tab = this chat. top bar has currency, agent picker, theme, wishlist heart.",
    "item sheet = blurb, purchase via selected agent, copy item code/link, you might like.",
    "bag size ~" + stuff.length + " finds across " + tags.length + " brands.",
  ].join(" ")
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
  let hits = shopMode ? huntFinds(text, 8) : []
  let ctx = ""
  if (shopMode && hits.length) ctx += bagCtxBits(hits) + "\n"
  if (/how |where |what |wishlist|agent|theme|currency|tab|tools|qc/i.test(text)) ctx += siteHelpBits()
  paint()
  let log = document.getElementById("ai-log")
  if (log) log.scrollTop = log.scrollHeight

  if (shopMode && hits.length >= 2) {
    pushAiMsg({ role: "assistant", content: localFindReply(text, hits), finds: hits })
    aiBusy = false
    paint()
    return
  }

  let asker = window.repBrain && window.repBrain.ask
  if (!asker) {
    pushAiMsg({ role: "assistant", content: shopMode && hits.length ? localFindReply(text, hits) : "brain script missing lol", finds: shopMode ? hits : [] })
    aiBusy = false
    paint()
    return
  }
  let chatOnly = []
  let msgs = aiMsgs()
  for (let i = 0; i < msgs.length; i++) chatOnly.push({ role: msgs[i].role, content: msgs[i].content })
  asker(st.aiModel, chatOnly, ctx || null).then(function (reply) {
    let txt = reply || ""
    if (junkAiTxt(txt) || /search (for )?it yourself|try searching|use the search|look it up yourself/i.test(txt)) {
      txt = shopMode && hits.length ? localFindReply(text, hits) : "models are busy rn, try again in a bit"
    }
    if (!txt && shopMode && hits.length) txt = localFindReply(text, hits)
    if (!txt) txt = "empty brain"
    pushAiMsg({ role: "assistant", content: txt, finds: shopMode ? hits : [] })
    aiBusy = false
    paint()
  }).catch(function () {
    pushAiMsg({ role: "assistant", content: shopMode && hits.length ? localFindReply(text, hits) : "nah that failed", finds: shopMode ? hits : [] })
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

  document.querySelectorAll("[data-knob-theme]").forEach(function (el) {
    el.onclick = function () {
      st.theme = el.getAttribute("data-knob-theme") || "dark"
      localStorage.setItem("repshit-theme", st.theme)
      paint()
    }
  })

  document.querySelectorAll("[data-knob-hue]").forEach(function (el) {
    el.onclick = function () {
      st.hue = el.getAttribute("data-knob-hue") || "#2563eb"
      localStorage.setItem("repshit-hue", st.hue)
      paint()
    }
  })

  let huePick = document.querySelector("[data-knob-hue-pick]")
  if (huePick) huePick.oninput = function () {
    st.hue = huePick.value
    localStorage.setItem("repshit-hue", st.hue)
    slapHue(st.hue)
  }
  if (huePick) huePick.onchange = function () {
    st.hue = huePick.value
    localStorage.setItem("repshit-hue", st.hue)
    paint()
  }

  let flipMap = { fatCards: "repshit-fat", hideStrip: "repshit-nostrip", bigType: "repshit-bigtype", hideSearchAi: "repshit-nosearchai", softMotion: "repshit-soft" }
  document.querySelectorAll("[data-knob-flip]").forEach(function (el) {
    el.onclick = function () {
      let k = el.getAttribute("data-knob-flip")
      if (!k || !(k in flipMap)) return
      st[k] = !st[k]
      localStorage.setItem(flipMap[k], st[k] ? "1" : "0")
      paint()
    }
  })

  document.querySelectorAll("[data-knob-sametab]").forEach(function (el) {
    el.onclick = function () {
      st.sameTab = el.getAttribute("data-knob-sametab") == "1"
      localStorage.setItem("repshit-sametab", st.sameTab ? "1" : "0")
      paint()
    }
  })

  let knobMoney = document.querySelector("[data-knob-money]")
  if (knobMoney) knobMoney.onchange = function () {
    st.money = knobMoney.value
    localStorage.setItem("repshit-money", st.money)
    paint()
  }

  let knobAgent = document.querySelector("[data-knob-agent]")
  if (knobAgent) knobAgent.onchange = function () {
    st.agent = knobAgent.value
    localStorage.setItem("repshit-agent", st.agent)
    paint()
  }

  let knobAi = document.querySelector("[data-knob-aimod]")
  if (knobAi) knobAi.onchange = function () {
    st.aiModel = knobAi.value
    localStorage.setItem("repshit-ai", st.aiModel)
    paint()
  }

  let knobChunk = document.querySelector("[data-knob-chunk]")
  if (knobChunk) knobChunk.onchange = function () {
    st.pageSize = Number(knobChunk.value) || 36
    localStorage.setItem("repshit-chunk", String(st.pageSize))
    paint()
  }

  document.querySelectorAll("[data-knob-wipe-wish]").forEach(function (el) {
    el.onclick = function () {
      st.wish = new Set()
      dumpWish()
      popMsg("wishlist cleared")
      paint()
    }
  })

  document.querySelectorAll("[data-knob-wipe-ai]").forEach(function (el) {
    el.onclick = function () {
      aiChats = []
      aiChatId = ""
      pruneAiChats()
      if (!aiChats.length) newAiChat()
      dumpAiChats()
      popMsg("chats wiped")
      paint()
    }
  })

  document.querySelectorAll("[data-knob-yeet]").forEach(function (el) {
    el.onclick = function () {
      st.hue = "#2563eb"
      st.fatCards = false
      st.hideStrip = false
      st.bigType = false
      st.sameTab = false
      st.hideSearchAi = false
      st.softMotion = false
      st.pageSize = 36
      st.theme = "dark"
      localStorage.setItem("repshit-hue", st.hue)
      localStorage.setItem("repshit-fat", "0")
      localStorage.setItem("repshit-nostrip", "0")
      localStorage.setItem("repshit-bigtype", "0")
      localStorage.setItem("repshit-sametab", "0")
      localStorage.setItem("repshit-nosearchai", "0")
      localStorage.setItem("repshit-soft", "0")
      localStorage.setItem("repshit-chunk", "36")
      localStorage.setItem("repshit-theme", "dark")
      popMsg("knobs reset")
      paint()
    }
  })

  let toolPaste = document.querySelector("[data-tool-paste]")
  if (toolPaste) toolPaste.oninput = function () { st.toolPaste = toolPaste.value }
  let toolQc = document.querySelector("[data-tool-qc]")
  if (toolQc) toolQc.oninput = function () { st.toolQc = toolQc.value }
  let toolTrack = document.querySelector("[data-tool-track]")
  if (toolTrack) toolTrack.oninput = function () { st.toolTrack = toolTrack.value }
  let toolBatch = document.querySelector("[data-tool-batch]")
  if (toolBatch) toolBatch.oninput = function () { st.toolBatch = toolBatch.value }

  document.querySelectorAll("[data-tool-flip]").forEach(function (el) {
    el.onclick = function () {
      let box = document.querySelector("[data-tool-paste]")
      if (box) st.toolPaste = box.value
      paint()
    }
  })
  document.querySelectorAll("[data-tool-qcgo]").forEach(function (el) {
    el.onclick = function () {
      let box = document.querySelector("[data-tool-qc]")
      if (box) st.toolQc = box.value
      paint()
    }
  })
  document.querySelectorAll("[data-tool-trackgo]").forEach(function (el) {
    el.onclick = function () {
      let box = document.querySelector("[data-tool-track]")
      if (box) st.toolTrack = box.value
      paint()
    }
  })
  document.querySelectorAll("[data-tool-batchgo]").forEach(function (el) {
    el.onclick = function () {
      let box = document.querySelector("[data-tool-batch]")
      if (box) st.toolBatch = box.value
      paint()
    }
  })

  let shoeFrom = document.querySelector("[data-shoe-from]")
  if (shoeFrom) shoeFrom.onchange = function () { st.shoeFrom = shoeFrom.value; paint() }
  let shoeNum = document.querySelector("[data-shoe-num]")
  if (shoeNum) shoeNum.onchange = function () { st.shoeNum = shoeNum.value; paint() }
  if (shoeNum) shoeNum.onkeydown = function (e) { if (e.key == "Enter") { st.shoeNum = shoeNum.value; paint() } }
  let shirtSize = document.querySelector("[data-shirt-size]")
  if (shirtSize) shirtSize.onchange = function () { st.shirtSize = shirtSize.value; paint() }

  document.querySelectorAll("[data-copy-txt]").forEach(function (el) {
    el.onclick = function () {
      let t = el.getAttribute("data-copy-txt") || ""
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(function () { popMsg("copied") }).catch(function () { popMsg("copy fail") })
      } else popMsg(t.slice(0, 28))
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
    el.onclick = function () { st.sheetItem = null; paint() }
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
    stuff.push(row)
    if (row.deal) dealsBag.push(row)
    if (looksCold(row)) coldBag.push(row)
    if (looksHot(row)) hotBag.push(row)
  }
  dealsBag = scramble(dealsBag)
  coldBag = scramble(coldBag)
  let seenHot = {}
  for (let i = 0; i < hotBag.length; i++) seenHot[hotBag[i].id] = 1
  if (hotBag.length < 900) {
    let extra = scramble(stuff)
    for (let i = 0; i < extra.length && hotBag.length < 1100; i++) {
      if (seenHot[extra[i].id]) continue
      seenHot[extra[i].id] = 1
      hotBag.push(extra[i])
    }
  } else hotBag = scramble(hotBag)
  mixedBag = quickMix(stuff)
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

kickoff()

