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
    "deepseek-v4.1-flash": "deepseek",
    "deepseek-chat-lite": "deepseek",
    "gpt-6-luna": "openai",
    "gpt-fast-nano": "openai-fast",
    "claude-haiku-5-5": "openai-fast",
    "claude-sonnet-lite": "openai",
    "gemini-flash-lite": "openai-fast",
    "llama-scout": "openai",
    "mistral-small-now": "mistral",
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
    "nvidia/nemotron-3.5-lightning",
    "nvidia/minimax-m3.1-flash",
    "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
    "nvidia/nemotron-3.5-bolt",
  ]

  var sys =
    "you are rep ai inside the rep shit mobile app. remember the full chat. be sharp, short, chill. when bag hits are provided, USE them and never say search yourself. compare prices, call out cheap ones, mention brand/cat, and tell them to tap a card for purchase via agent / copy link. answer app help from context (home glow rails, brands tab, finds tab, tools, wishlist heart, currency, agent picker, theme). if they ask what something is, explain the real UI. use light markdown. if no hits, ask one tighter find question with brand + item type."

  function trash(t) {
    var s = String(t || "").toLowerCase()
    if (!s || s.length < 2) return true
    if (s.indexOf("<!doctype") >= 0 || s.indexOf("<html") >= 0) return true
    if (s.indexOf("free limit") >= 0) return true
    if (s.indexOf("rate limit") >= 0) return true
    if (s.indexOf("every 45 second") >= 0) return true
    if (s.indexOf("unlimited replies") >= 0) return true
    if (s.indexOf("pollinations") >= 0 && s.indexOf("api key") >= 0) return true
    if (s.indexOf("please wait") >= 0 && s.indexOf("second") >= 0) return true
    if (s.indexOf("too many requests") >= 0) return true
    if (s.indexOf("quota") >= 0 && s.length < 220) return true
    if (s.indexOf("bearer not-needed") >= 0) return true
    return false
  }

  function yank(json, text) {
    if (json && json.choices && json.choices[0] && json.choices[0].message) {
      var c = json.choices[0].message.content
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
    if (raw && raw.charAt(0) !== "{" && raw.charAt(0) !== "[") return raw
    return ""
  }

  function post(url, body, headers) {
    return fetch(url, {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json", Accept: "application/json, text/plain" }, headers || {}),
      body: JSON.stringify(body),
    }).then(function (res) {
      return res.text().then(function (text) {
        var json = null
        try { json = JSON.parse(text) } catch (e) {}
        return { ok: res.ok, status: res.status, json: json, text: text }
      })
    })
  }

  function uniq(list) {
    var out = []
    for (var i = 0; i < list.length; i++) if (list[i] && out.indexOf(list[i]) < 0) out.push(list[i])
    return out
  }

  function tryBlock(models, slim) {
    var i = 0
    function next() {
      if (i >= models.length) return Promise.resolve(null)
      var model = models[i++]
      return post("https://blockrun.ai/api/v1/chat/completions", {
        model: model,
        messages: slim,
        temperature: 0.55,
        max_tokens: 700,
      }, { Authorization: "Bearer not-needed-for-free-models" })
        .then(function (got) {
          var reply = yank(got.json, got.text)
          if (got.ok && reply && !trash(reply)) return reply
          return next()
        })
        .catch(function () { return next() })
    }
    return next()
  }

  function tryPoll(slim, poll) {
    var mods = uniq([poll, "openai-fast", "openai", "mistral", "deepseek"])
    var i = 0
    function next() {
      if (i >= mods.length) return Promise.resolve(null)
      var model = mods[i++]
      return post("https://text.pollinations.ai/openai", {
        model: model,
        messages: slim,
        temperature: 0.55,
      })
        .then(function (got) {
          var reply = yank(got.json, got.text)
          if (reply && !trash(reply) && (got.ok || got.status === 200)) return reply
          return next()
        })
        .catch(function () { return next() })
    }
    return next()
  }

  function tryGen(slim) {
    return post("https://gen.pollinations.ai/v1/chat/completions", {
      model: "openai",
      messages: slim,
      temperature: 0.5,
      max_tokens: 700,
    })
      .then(function (got) {
        var reply = yank(got.json, got.text)
        if (reply && !trash(reply)) return reply
        return null
      })
      .catch(function () { return null })
  }

  function tryPlain(slim) {
    return post("https://text.pollinations.ai/", {
      model: "openai-fast",
      messages: slim,
    })
      .then(function (got) {
        var reply = yank(got.json, got.text)
        if (reply && !trash(reply)) return reply
        return null
      })
      .catch(function () { return null })
  }

  function ask(model, msgs, bagCtx) {
    var sysFull = sys
    if (bagCtx) sysFull += "\n\nbag hits from the live catalog (use these, do not invent):\n" + String(bagCtx).slice(0, 4500)
    var slim = [{ role: "system", content: sysFull }].concat(
      (msgs || []).slice(-10).map(function (m) {
        return { role: m.role, content: String(m.content || "").slice(0, 2500) }
      })
    )
    var poll = pollMap[model] || "openai-fast"
    var block = blockMap[model] || blockMap.auto
    var blocks = uniq([block].concat(blockPool))

    return tryBlock(blocks, slim)
      .then(function (hit) {
        if (hit) return hit
        return tryGen(slim)
      })
      .then(function (hit) {
        if (hit) return hit
        return tryPoll(slim, poll)
      })
      .then(function (hit) {
        if (hit) return hit
        return tryPlain(slim)
      })
      .then(function (hit) {
        if (hit && !trash(hit)) return hit
        if (bagCtx) return null
        return "models are busy rn, ask again in a bit"
      })
  }

  window.repBrain = { mods: mods, ask: ask, trash: trash }
})()
