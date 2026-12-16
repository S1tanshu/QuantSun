

const AI_PROVIDERS = {
  groq: {
    label: "Groq",
    badge: "FREE",
    badgeColor: "#10b981",
    model: "llama-3.3-70b-versatile",
    url: "https://api.groq.com/openai/v1/chat/completions",
    keyUrl: "https://console.groq.com/keys",
    keyPlaceholder: "gsk_...",
    hint: "Free tier: 14,400 req/day. Best for broke students 🙌",
  },
  gemini: {
    label: "Gemini",
    badge: "FREE",
    badgeColor: "#10b981",
    model: "gemini-1.5-flash",
    url: null, // handled separately
    keyUrl: "https://aistudio.google.com/app/apikey",
    keyPlaceholder: "AIza...",
    hint: "Free tier: 1,500 req/day. Google's fast model.",
  },
  mistral: {
    label: "Mistral",
    badge: "FREE TIER",
    badgeColor: "#6366f1",
    model: "mistral-small-latest",
    url: "https://api.mistral.ai/v1/chat/completions",
    keyUrl: "https://console.mistral.ai/api-keys",
    keyPlaceholder: "...",
    hint: "Free tier available. European AI, privacy friendly.",
  },
  anthropic: {
    label: "Anthropic",
    badge: "PAID",
    badgeColor: "#C17F3A",
    model: "claude-sonnet-4-20250514",
    url: "https://api.anthropic.com/v1/messages",
    keyUrl: "https://console.anthropic.com/keys",
    keyPlaceholder: "sk-ant-...",
    hint: "~$0.01–0.03 per call. Best quality.",
  },
}

// Universal AI call — works with any provider

const callAI = async ({ system = "", prompt, maxTokens = 800, aiSettings = {} }) => {
  const { provider = "groq", key = "" } = aiSettings
  if (!key.trim()) throw new Error("NO_KEY")
  const p = AI_PROVIDERS[provider]

  // ── Anthropic ──────────────────────────────────────────────────────────────
  if (provider === "anthropic") {
    const body = { model: p.model, max_tokens: maxTokens, messages: [{ role: "user", content: prompt }] }
    if (system) body.system = system
    const res = await fetch(p.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify(body),
    })
    const d = await res.json()
    if (d.error) throw new Error(d.error.message)
    return d.content?.find(b => b.type === "text")?.text || ""
  }

  // ── Gemini ─────────────────────────────────────────────────────────────────
  if (provider === "gemini") {
    const parts = system
      ? [{ text: system + "\n\n" + prompt }]
      : [{ text: prompt }]
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${p.model}:generateContent?key=${key}`,
      { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts }], generationConfig: { maxOutputTokens: maxTokens } }) }
    )
    const d = await res.json()
    if (d.error) throw new Error(d.error.message)
    return d.candidates?.[0]?.content?.parts?.[0]?.text || ""
  }

  // ── Groq / Mistral (OpenAI-compatible) ────────────────────────────────────
  const msgs = []
  if (system) msgs.push({ role: "system", content: system })
  msgs.push({ role: "user", content: prompt })
  const res = await fetch(p.url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${key}` },
    body: JSON.stringify({ model: p.model, max_tokens: maxTokens, messages: msgs }),
  })
  const d = await res.json()
  if (d.error) throw new Error(d.error?.message || "API error")
  return d.choices?.[0]?.message?.content || ""
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// GITHUB DATA LOADER
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// HOW TO USE WHEN DEPLOYING:
//   1. Create a public GitHub repo (e.g. "QuantSun-data")
//   2. Add JSON files: courses.json, competitions.json, internships.json, jobs.json
//   3. Each file is just the array exported as JSON — same fields as hardcoded data below
//   4. Paste the raw GitHub URL for each file in the GITHUB_DATA_URLS object below
//   5. In each component that uses the data, swap the hardcoded const for the
//      loaded version: e.g. replace COURSES with (githubData.courses || COURSES)
//   6. Once confirmed working, delete the hardcoded arrays to keep the file clean
//
// RAW URL FORMAT:
//   https://raw.githubusercontent.com/YOUR_USERNAME/QuantSun-data/main/courses.json
//
// NOTE: The repo must be PUBLIC. No API key needed. GitHub CDN is free & fast.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// ── STEP 1: Raw GitHub URLs ───────────────────────────────────────────────────

export { AI_PROVIDERS, callAI }
