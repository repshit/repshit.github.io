;(function () {
  var mods = [
    { id: "auto", label: "auto", group: "AUTO" },
    { id: "deepseek-v4.1-flash", label: "deepseek-v4.1-flash", group: "DEEPSEEK" },
    { id: "deepseek-chat-lite", label: "deepseek-chat-lite", group: "DEEPSEEK" },
    { id: "gpt-6-luna", label: "gpt-6-luna", group: "GPT" },
    { id: "gpt-fast-nano", label: "gpt-fast-nano", group: "GPT" },
    { id: "claude-haiku-5-5", label: "claude-haiku-5-5", group: "CLAUDE" },
    { id: "claude-sonnet-lite", label: "claude-sonnet-lite", group: "CLAUDE" },
    { id: "gemini-flash-lite", label: "gemini-flash-lite", group: "GEMINI" },
    { id: "llama-scout", label: "llama-scout", group: "META" },
    { id: "mistral-small-now", label: "mistral-small-now", group: "MISTRAL" },
    { id: "qwen-turbo", label: "qwen-turbo", group: "QWEN" },
  ]

  var pollMap = {
    auto: "openai-fast",
    "deepseek-v4.1-flash": "openai-fast",
    "deepseek-chat-lite": "openai-fast",
    "gpt-6-luna": "openai",
    "gpt-fast-nano": "openai-fast",
    "claude-haiku-5-5": "openai-fast",
    "claude-sonnet-lite": "openai-fast",
    "gemini-flash-lite": "openai-fast",
    "llama-scout": "openai",
    "mistral-small-now": "openai-fast",
    "qwen-turbo": "openai-fast",
  }

  var blockMap = {
    auto: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
    "deepseek-v4.1-flash": "nvidia/minimax-m3.1-flash",
    "deepseek-chat-lite": "nvidia/nemotron-3.5-lightning",
    "gpt-6-luna": "openai/gpt-6-luna",
    "gpt-fast-nano": "openai/gpt-5.4-nano",
    "claude-haiku-5-5": "anthropic/claude-haiku-4.5",
    "claude-sonnet-lite": "anthropic/claude-sonnet-5.5",
    "gemini-flash-lite": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
    "llama-scout": "nvidia/muse-glimmer-30b",
    "mistral-small-now": "nvidia/minimax-m3.1-flash",
    "qwen-turbo": "nvidia/nemotron-3.5-lightning",
  }

  var blockPool = [
    "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
    "nvidia/nemotron-3.5-lightning",
    "nvidia/minimax-m3.1-flash",
    "nvidia/nemotron-3.5-bolt",
    "nvidia/nemotron-3-super-120b",
    "nvidia/muse-glimmer-30b",
  ]

  var pollMods = ["openai-fast", "openai", "mistral", "deepseek", "openai-large"]

  var sys =
    "you are rep ai inside rep shit with full app control. talk like a sharp haul friend. keep replies tight, remember the thread. when bag hits exist: pick a winner then 2-3 runners, cheapest vs best match, brand+cat+price, deal tags, tap cards for buy/copy. haul/fit = treat hits as a set + total. NEVER invent finds/prices/links outside bag hits. you can MOVE the app by emitting action tags inline then normal talk: [[go:home|brands|finds|ai|track|help]] [[search:q]] [[brand:id]] [[cat:name]] [[open:id or name]] [[wish:id]] [[buy:id]] [[agent:id]] [[money:USD]] [[theme:dark|light]] [[track:number]] [[qc:id]] [[sort:cheap|spend|mix]] [[max:40]] [[wishview:1]] [[close:1]]. use tags whenever they ask to open/jump/track/wishlist/swap agent/money/theme/pull qc. live app state is in context. no settings page — help tab is contact. light markdown. one follow up max when confused."

  var lastHit = 0
  var pollKey = ""
  try { pollKey = String(localStorage.getItem("repshit-poll-key") || "").trim() } catch (e) {}

  function trash(t) {
    var s = String(t || "").trim()
    if (!s || s.length < 2) return true
    var low = s.toLowerCase()
    if (low.indexOf("<!doctype") >= 0 || low.indexOf("<html") >= 0) return true
    if (s.length < 260 && /rate.?limit|too many requests|\b429\b|\b402\b|payment required|free limit|every 45 second|unlimited replies|upstream busy|please wait \d+|quota|econn|etimedout|pollinations api key/i.test(s)) return true
    if (/^error\b/i.test(s) && s.length < 140) return true
    if (/^404\b/i.test(s)) return true
    if (low.indexOf("bearer not-needed") >= 0) return true
    return false
  }

  function yank(json, text) {
    if (json && json.choices && json.choices[0] && json.choices[0].message) {
      var msg = json.choices[0].message
      var c = msg.content || msg.reasoning_content || ""
      if (Array.isArray(c)) return c.map(function (p) { return typeof p === "string" ? p : (p && p.text) || "" }).join("").trim()
      return String(c || "").trim()
    }
    if (json && json.error) {
      var err = typeof json.error === "string" ? json.error : String((json.error && json.error.message) || "")
      if (err) return err
    }
    if (json && json.reply) return String(json.reply).trim()
    if (json && typeof json === "string") return json.trim()
    var raw = String(text || "").trim()
    if (raw && raw.charAt(0) !== "{" && raw.charAt(0) !== "[" && raw.charAt(0) !== "<") return raw
    return ""
  }

  function nap(ms) {
    return new Promise(function (ok) { setTimeout(ok, ms || 0) })
  }

  function gap() {
    var wait = 2200 - (Date.now() - lastHit)
    if (wait > 0) return nap(wait)
    return Promise.resolve()
  }

  function post(url, body, headers) {
    return fetch(url, {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json", Accept: "application/json, text/plain", "User-Agent": "repshit/1.0" }, headers || {}),
      body: JSON.stringify(body),
    }).then(function (res) {
      return res.text().then(function (text) {
        var json = null
        try { json = JSON.parse(text) } catch (e) {}
        var ra = 0
        try { ra = Number(res.headers.get("Retry-After") || 0) } catch (e2) {}
        return { ok: res.ok, status: res.status, json: json, text: text, ra: ra }
      })
    })
  }

  function uniq(list) {
    var out = []
    for (var i = 0; i < list.length; i++) if (list[i] && out.indexOf(list[i]) < 0) out.push(list[i])
    return out
  }

  function spin(list) {
    if (!list || !list.length) return []
    var n = list.length
    var start = Date.now() % n
    var out = []
    for (var i = 0; i < n; i++) out.push(list[(start + i) % n])
    return out
  }

  function limited(got) {
    return got && (got.status === 429 || got.status === 402)
  }

  function cool(got) {
    var w = Math.min(6000, Math.max(900, ((got && got.ra) || 2) * 1000))
    return nap(w)
  }

  function tryBlock(models, slim) {
    var i = 0
    function next() {
      if (i >= models.length) return Promise.resolve(null)
      var model = models[i++]
      return post("https://blockrun.ai/api/v1/chat/completions", {
        model: model,
        messages: slim,
        temperature: 0.42,
        max_tokens: 1100,
      }, { Authorization: "Bearer not-needed-for-free-models" })
        .then(function (got) {
          lastHit = Date.now()
          var reply = yank(got.json, got.text)
          if (got.ok && reply && !trash(reply)) return reply
          if (limited(got)) return cool(got).then(next)
          return next()
        })
        .catch(function () { return next() })
    }
    return next()
  }

  function tryGen(slim, modelId) {
    if (!pollKey) return Promise.resolve(null)
    var genMap = {
      auto: "openai",
      "deepseek-v4.1-flash": "deepseek",
      "gpt-6-luna": "openai",
      "gpt-fast-nano": "openai",
    }
    return post("https://gen.pollinations.ai/v1/chat/completions", {
      model: genMap[modelId] || "openai",
      messages: slim,
      temperature: 0.5,
      max_tokens: 900,
    }, { Authorization: "Bearer " + pollKey })
      .then(function (got) {
        lastHit = Date.now()
        var reply = yank(got.json, got.text)
        if (reply && !trash(reply) && (got.ok || got.status === 200)) return reply
        if (limited(got)) return cool(got).then(function () { return null })
        return null
      })
      .catch(function () { return null })
  }

  function tryPoll(slim, prefer) {
    var mods = uniq([prefer].concat(spin(pollMods)))
    var i = 0
    function next() {
      if (i >= mods.length) return Promise.resolve(null)
      var model = mods[i++]
      return gap().then(function () {
        return post("https://text.pollinations.ai/openai", {
          model: model,
          messages: slim,
          temperature: 0.6,
        })
      }).then(function (got) {
        lastHit = Date.now()
        var reply = yank(got.json, got.text)
        if (reply && !trash(reply) && (got.ok || got.status === 200)) return reply
        if (limited(got)) return cool(got).then(next)
        return next()
      }).catch(function () { return next() })
    }
    return next()
  }

  function tryPlain(slim) {
    return gap().then(function () {
      return post("https://text.pollinations.ai/", {
        model: "openai-fast",
        messages: slim,
      })
    }).then(function (got) {
      lastHit = Date.now()
      var reply = yank(got.json, got.text)
      if (reply && !trash(reply) && (got.ok || got.status === 200)) return reply
      if (limited(got)) return cool(got).then(function () { return null })
      return null
    }).catch(function () { return null })
  }

  function tryGet(prompt) {
    var q = encodeURIComponent(String(prompt || "hi").slice(0, 900))
    return gap().then(function () {
      return fetch("https://text.pollinations.ai/" + q + "?model=openai-fast", {
        method: "GET",
        headers: { Accept: "text/plain, application/json" },
      })
    }).then(function (res) {
      return res.text().then(function (text) {
        lastHit = Date.now()
        var json = null
        try { json = JSON.parse(text) } catch (e) {}
        var reply = yank(json, text)
        if (res.ok && reply && !trash(reply)) return reply
        return null
      })
    }).catch(function () { return null })
  }

  function lastUser(msgs) {
    for (var i = (msgs || []).length - 1; i >= 0; i--) {
      if (msgs[i] && msgs[i].role == "user") return String(msgs[i].content || "")
    }
    return "hi"
  }

  function ask(model, msgs, bagCtx) {
    var sysFull = sys
    if (bagCtx) sysFull += "\n\nlive bag hits (ONLY source of truth for finds — rank these, do not invent):\n" + String(bagCtx).slice(0, 6500)
    var slim = [{ role: "system", content: sysFull }].concat(
      (msgs || []).slice(-22).map(function (m) {
        return { role: m.role, content: String(m.content || "").slice(0, 4500) }
      })
    )
    var pollSlim = slim
    var pollOnly = (msgs || []).slice(-18).map(function (m) {
      return { role: m.role, content: String(m.content || "").slice(0, 3800) }
    })
    if (bagCtx) {
      pollOnly = [{ role: "system", content: "rep ai helper. shop from ONLY these bag hits. pick best + cheapest. never invent links/prices:\n" + String(bagCtx).slice(0, 4200) }].concat(pollOnly)
    }
    var prefer = pollMap[model] || "openai-fast"
    var prefBlock = blockMap[model] || blockMap.auto
    var blocks = uniq([prefBlock].concat(spin(blockPool)))

    return tryBlock(blocks, slim)
      .then(function (hit) {
        if (hit) return hit
        return tryGen(slim, model)
      })
      .then(function (hit) {
        if (hit) return hit
        return tryPoll(pollOnly.length ? pollOnly : pollSlim, prefer)
      })
      .then(function (hit) {
        if (hit) return hit
        return tryPlain(pollOnly.length ? pollOnly : pollSlim)
      })
      .then(function (hit) {
        if (hit) return hit
        return tryGet(lastUser(msgs) + (bagCtx ? "\n\n" + String(bagCtx).slice(0, 700) : ""))
      })
      .then(function (hit) {
        if (hit && !trash(hit)) return hit
        if (bagCtx) return null
        return "models are busy rn, ask again in a bit"
      })
  }

  window.repBrain = { mods: mods, ask: ask, trash: trash }
})()
