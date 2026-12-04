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

  var sys =
    "you are rep ai for the rep shit app. short chill answers only. you CAN find items yourself using the bag hits given in context. never tell people to search themselves if bag hits exist. talk about the actual hits: name, brand, category, price, why it matches. use light markdown (**bold**, lists). explain tabs home/brands/finds/tools/ai, wishlist, agents, currency, winter/popular, creators, copy link, purchase via agent when asked. if no bag hits, ask one clearer find question."

  function trash(t) {
    var s = String(t || "").toLowerCase()
    if (!s || s.length < 2) return true
    if (s.indexOf("<!doctype") >= 0 || s.indexOf("<html") >= 0) return true
    if (s.indexOf("rate limit") >= 0 && s.length < 40) return true
    return false
  }

  function yank(json, text) {
    if (json && json.choices && json.choices[0] && json.choices[0].message) {
      var c = json.choices[0].message.content
      if (Array.isArray(c)) return c.map(function (p) { return typeof p === "string" ? p : (p && p.text) || "" }).join("").trim()
      return String(c || "").trim()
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
    return post("https://blockrun.ai/api/v1/chat/completions", {
      model: block,
      messages: slim,
      temperature: 0.55,
      max_tokens: 700,
    }, { Authorization: "Bearer not-needed-for-free-models" })
      .then(function (got) {
        var reply = yank(got.json, got.text)
        if (got.ok && reply && !trash(reply)) return reply
        return null
      })
      .catch(function () { return null })
      .then(function (hit) {
        if (hit) return hit
        return post("https://text.pollinations.ai/openai", {
          model: poll,
          messages: slim,
          temperature: 0.6,
        }).then(function (got) {
          var reply = yank(got.json, got.text)
          if (got.ok && reply && !trash(reply)) return reply
          return null
        }).catch(function () { return null })
      })
      .then(function (hit) {
        if (hit) return hit
        var q = encodeURIComponent(String((msgs[msgs.length - 1] && msgs[msgs.length - 1].content) || "hi").slice(0, 800))
        return fetch("https://text.pollinations.ai/" + q + "?model=openai-fast", {
          headers: { Accept: "text/plain, application/json" },
        }).then(function (res) {
          return res.text().then(function (text) {
            var json = null
            try { json = JSON.parse(text) } catch (e) {}
            var reply = yank(json, text)
            if (reply && !trash(reply)) return reply
            return "brain fried rn, try again in a sec"
          })
        }).catch(function () {
          return "offline brain, poke later"
        })
      })
  }

  window.repBrain = { mods: mods, ask: ask }
})()
