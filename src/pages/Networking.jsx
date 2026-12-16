import React, { useState } from "react"
import { formatDate, useStorage } from "../lib/utils"
import { callAI } from "../lib/ai"

const NetworkingTracker = ({ T, aiSettings, markStudyToday = ()=>{} }) => {
  const bg   = T?.cardBg    || "rgba(255,255,255,0.03)"
  const bdr  = T?.cardBorder|| "rgba(255,255,255,0.07)"
  const txt  = T?.text      || "#f1f5f9"
  const sub  = T?.textSub   || "#64748b"
  const muted= T?.textMuted || "#475569"
  const inBg = T?.inputBg   || "rgba(255,255,255,0.04)"
  const selBg= T?.selectBg  || "#111120"

  const [contacts,     setContacts]     = useStorage("networking_contacts_v1", [])
  const [showForm,     setShowForm]     = useState(false)
  const [editId,       setEditId]       = useState(null)
  const [filterStatus, setFilter]       = useState("All")
  const [search,       setSearch]       = useState("")
  const [mainTab,      setMainTab]      = useState("tracker")   // "tracker" | "discover"

  // ── AI Discover state ──
  const [discoverRole,    setDiscoverRole]    = useState("Quantitative Researcher")
  const [discoverFirm,    setDiscoverFirm]    = useState("")
  const [discoverGoal,    setDiscoverGoal]    = useState("Find a mentor who can advise on breaking into HFT")
  const [discoverResults, setDiscoverResults] = useState([])
  const [discoverLoading, setDiscoverLoading] = useState(false)
  const [discoverError,   setDiscoverError]   = useState("")

  const STATUSES      = ["Connected", "Messaged", "Replied", "Coffee Chat", "Referral", "Closed"]
  const STATUS_COLORS = { Connected:"#6366f1", Messaged:"#0ea5e9", Replied:"#C17F3A", "Coffee Chat":"#10b981", Referral:"#C17F3A", Closed:"#475569" }
  const MET_VIA       = ["Competition", "Conference", "LinkedIn", "Cold Email", "Referral", "Event", "AI Discover", "Other"]

  const ROLES = [
    "Quantitative Researcher","Quantitative Trader","Quantitative Developer","HFT Engineer",
    "Portfolio Manager","Risk Quant","Options Trader","Machine Learning Engineer (Finance)",
    "Algorithmic Trader","Data Scientist (Finance)","Financial Engineer","Derivatives Quant",
  ]

  const EMPTY_FORM = { name:"", firm:"", role:"", met_via:"Competition", date:new Date().toISOString().slice(0,10), notes:"", status:"Connected", linkedin:"" }
  const [form, setForm] = useState(EMPTY_FORM)

  const saveContact = () => {
    if (!form.name.trim() || !form.firm.trim()) return
    if (editId) {
      markStudyToday(); setContacts(prev => prev.map(c => c.id === editId ? { ...form, id: editId } : c))
      setEditId(null)
    } else {
      markStudyToday(); setContacts(prev => [{ ...form, id: Date.now().toString() }, ...prev])
    }
    setForm(EMPTY_FORM)
    setShowForm(false)
  }

  const deleteContact = (id) => setContacts(prev => prev.filter(c => c.id !== id))
  const startEdit = (c) => { setForm(c); setEditId(c.id); setShowForm(true); setMainTab("tracker") }

  const filtered = contacts.filter(c => {
    if (filterStatus !== "All" && c.status !== filterStatus) return false
    if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.firm.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const statCounts = STATUSES.reduce((acc, s) => { acc[s] = contacts.filter(c => c.status === s).length; return acc }, {})

  // ── AI Discover: call Claude to generate targeted quant professionals ──────
  const runDiscover = async () => {
    if (!discoverGoal.trim()) return
    setDiscoverLoading(true)
    setDiscoverError("")
    setDiscoverResults([])
    try {
      const prompt = `You are a quant career coach helping a student find the right people to connect with on LinkedIn.

Student's target role they want to meet: "${discoverRole}"
Specific firm (if any): "${discoverFirm || "any top quant firm"}"
Networking goal: "${discoverGoal}"

Generate 8 realistic LinkedIn profile archetypes for quant finance professionals this student should reach out to. 
These should be realistic professional profiles — NOT real named individuals, but believable archetypes.

Return ONLY a JSON array (no markdown, no preamble). Each object must have exactly:
{
  "name": "First Last (realistic name)",
  "title": "Exact LinkedIn job title",
  "firm": "Real quant firm name",
  "location": "City, Country",
  "background": "1-sentence background (e.g. PhD MIT → Jane Street → Two Sigma)",
  "why_connect": "1 sentence on why connecting with this person would help the student's goal",
  "linkedin_search_query": "Optimised LinkedIn search query string to find this type of person (use keywords, NOT the generated name)",
  "topics_to_mention": ["topic1", "topic2", "topic3"],
  "connection_note": "A ready-to-send 2-sentence LinkedIn connection request note"
}`

      if (!aiSettings?.key) { setDiscoverError("Set your AI key in ⚙ Settings to use AI discovery."); setDiscoverLoading(false); return }
      const raw = await callAI({ prompt, maxTokens: 2000, aiSettings })
      const clean = raw.replace(/```json|```/g,"").trim()
      setDiscoverResults(JSON.parse(clean))
    } catch(e) {
      setDiscoverError("AI search failed — please try again.")
    }
    setDiscoverLoading(false)
  }

  // Build LinkedIn people-search URL from query string
  const linkedInSearchUrl = (query) =>
    `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(query)}&origin=GLOBAL_SEARCH_HEADER`

  // Pre-fill add-contact form from a discovered archetype
  const addFromDiscover = (p) => {
    setForm({ ...EMPTY_FORM, role:p.title, firm:p.firm, met_via:"AI Discover",
      notes:`Goal: ${discoverGoal}\nTopics: ${p.topics_to_mention?.join(", ")}\nConnection note: ${p.connection_note}` })
    setMainTab("tracker")
    setShowForm(true)
  }

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:20 }}>
        <div>
          <h1 style={{ fontSize:26, fontWeight:700, color:txt, fontFamily:"'Syne',sans-serif", margin:0 }}>Networking</h1>
          <p style={{ color:sub, margin:"4px 0 0", fontSize:13 }}>{contacts.length} contacts tracked · AI-powered LinkedIn discovery</p>
        </div>
        {mainTab === "tracker" && (
          <button onClick={() => { setShowForm(f => !f); setEditId(null); setForm(EMPTY_FORM) }}
            style={{ padding:"9px 18px", borderRadius:8, border:"1px solid rgba(193,127,58,0.4)", background:"rgba(193,127,58,0.12)", color:"#C17F3A", fontSize:13, cursor:"pointer", fontWeight:600 }}>
            {showForm ? "✕ Cancel" : "+ Add Contact"}
          </button>
        )}
      </div>

      {/* Main tabs */}
      <div style={{ display:"flex", gap:8, marginBottom:20 }}>
        {[["tracker",`📋 My Contacts (${contacts.length})`],["discover","✦ AI Discover"]].map(([id,label]) => (
          <button key={id} onClick={() => setMainTab(id)} style={{ padding:"8px 20px", borderRadius:8, border:"1px solid", fontSize:13, cursor:"pointer",
            borderColor: mainTab===id ? "#C17F3A" : bdr,
            background:  mainTab===id ? "rgba(193,127,58,0.12)" : "transparent",
            color:       mainTab===id ? "#C17F3A" : sub }}>{label}</button>
        ))}
      </div>

      {/* ══ TRACKER TAB ══ */}
      {mainTab === "tracker" && (<>
        {/* Status pipeline */}
        <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:20 }}>
          {STATUSES.map(s => (
            <div key={s} style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:8, padding:"10px 16px", textAlign:"center", minWidth:90 }}>
              <div style={{ fontSize:22, fontWeight:800, color:STATUS_COLORS[s], fontFamily:"'Syne',sans-serif", lineHeight:1 }}>{statCounts[s]}</div>
              <div style={{ fontSize:10, color:sub, marginTop:3, fontFamily:"'JetBrains Mono',monospace" }}>{s}</div>
            </div>
          ))}
        </div>

        {/* Add / Edit form */}
        {showForm && (
          <div style={{ background:bg, border:`1px solid rgba(193,127,58,0.3)`, borderRadius:12, padding:"20px 24px", marginBottom:20 }}>
            <div style={{ fontSize:12, color:"#C17F3A", fontFamily:"'JetBrains Mono',monospace", marginBottom:16 }}>{editId ? "✎ EDIT CONTACT" : "+ NEW CONTACT"}</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              {[["name","Name *"],["firm","Firm *"],["role","Role"],["linkedin","LinkedIn URL"]].map(([key, label]) => (
                <div key={key}>
                  <div style={{ fontSize:11, color:sub, marginBottom:4 }}>{label}</div>
                  <input value={form[key]} onChange={e => setForm(p => ({...p, [key]:e.target.value}))} placeholder={label}
                    style={{ width:"100%", background:inBg, border:`1px solid ${bdr}`, borderRadius:8, padding:"8px 12px", color:txt, fontSize:13, outline:"none", boxSizing:"border-box" }} />
                </div>
              ))}
              <div>
                <div style={{ fontSize:11, color:sub, marginBottom:4 }}>Met Via</div>
                <select value={form.met_via} onChange={e => setForm(p => ({...p, met_via:e.target.value}))}
                  style={{ width:"100%", background:selBg, border:`1px solid ${bdr}`, borderRadius:8, padding:"8px 12px", color:txt, fontSize:13, cursor:"pointer" }}>
                  {MET_VIA.map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <div style={{ fontSize:11, color:sub, marginBottom:4 }}>Status</div>
                <select value={form.status} onChange={e => setForm(p => ({...p, status:e.target.value}))}
                  style={{ width:"100%", background:selBg, border:`1px solid ${bdr}`, borderRadius:8, padding:"8px 12px", color:txt, fontSize:13, cursor:"pointer" }}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <div style={{ fontSize:11, color:sub, marginBottom:4 }}>Date Met</div>
                <input type="date" value={form.date} onChange={e => setForm(p => ({...p, date:e.target.value}))}
                  style={{ width:"100%", background:inBg, border:`1px solid ${bdr}`, borderRadius:8, padding:"8px 12px", color:txt, fontSize:13, outline:"none", boxSizing:"border-box" }} />
              </div>
              <div style={{ gridColumn:"1/-1" }}>
                <div style={{ fontSize:11, color:sub, marginBottom:4 }}>Notes</div>
                <textarea value={form.notes} onChange={e => setForm(p => ({...p, notes:e.target.value}))} placeholder="How you met, topics discussed, follow-up needed..."
                  style={{ width:"100%", background:inBg, border:`1px solid ${bdr}`, borderRadius:8, padding:"8px 12px", color:txt, fontSize:13, outline:"none", resize:"vertical", minHeight:72, boxSizing:"border-box", fontFamily:"inherit" }} />
              </div>
            </div>
            <div style={{ marginTop:14, display:"flex", gap:8 }}>
              <button onClick={saveContact} style={{ padding:"9px 24px", borderRadius:8, border:"1px solid rgba(16,185,129,0.4)", background:"rgba(16,185,129,0.15)", color:"#10b981", fontSize:13, cursor:"pointer", fontWeight:600 }}>
                {editId ? "✓ Save Changes" : "✓ Add Contact"}
              </button>
              <button onClick={() => { setShowForm(false); setEditId(null); setForm(EMPTY_FORM) }}
                style={{ padding:"9px 16px", borderRadius:8, border:`1px solid ${bdr}`, background:"transparent", color:sub, fontSize:13, cursor:"pointer" }}>Cancel</button>
            </div>
          </div>
        )}

        {/* Search + filter */}
        <div style={{ display:"flex", gap:10, marginBottom:16, flexWrap:"wrap", alignItems:"center" }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or firm..."
            style={{ background:inBg, border:`1px solid ${bdr}`, borderRadius:8, padding:"7px 14px", color:txt, fontSize:13, outline:"none", minWidth:220 }} />
          <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
            {["All", ...STATUSES].map(s => (
              <button key={s} onClick={() => setFilter(s)} style={{ padding:"5px 12px", borderRadius:6, border:"1px solid", fontSize:12, cursor:"pointer",
                borderColor: filterStatus===s ? (STATUS_COLORS[s]||"#C17F3A") : bdr,
                background:  filterStatus===s ? `${(STATUS_COLORS[s]||"#C17F3A")}18` : "transparent",
                color:       filterStatus===s ? (STATUS_COLORS[s]||"#C17F3A") : sub }}>{s}</button>
            ))}
          </div>
          <span style={{ fontSize:12, color:muted, marginLeft:"auto" }}>{filtered.length} contacts</span>
        </div>

        {/* Contact list */}
        {filtered.length === 0 && (
          <div style={{ textAlign:"center", padding:"60px 0", color:muted }}>
            <div style={{ fontSize:40, marginBottom:12 }}>🤝</div>
            <div style={{ fontSize:15, color:sub, marginBottom:6 }}>No contacts yet</div>
            <div style={{ fontSize:13 }}>Use ✦ AI Discover to find quant professionals to reach out to, or add manually</div>
          </div>
        )}
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {filtered.map(c => {
            const sc = STATUS_COLORS[c.status] || "#6366f1"
            return (
              <div key={c.id} style={{ background:bg, border:`1px solid ${sc}25`, borderRadius:12, padding:"16px 20px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:12 }}>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", marginBottom:4 }}>
                      <span style={{ fontSize:15, fontWeight:700, color:txt }}>{c.name}</span>
                      <span style={{ fontSize:10, color:sc, background:`${sc}15`, border:`1px solid ${sc}30`, padding:"2px 8px", borderRadius:4, fontFamily:"'JetBrains Mono',monospace" }}>{c.status}</span>
                      <span style={{ fontSize:10, color:muted, fontFamily:"'JetBrains Mono',monospace" }}>via {c.met_via}</span>
                    </div>
                    <div style={{ fontSize:13, color:sub }}>{c.role} · {c.firm}</div>
                    {c.notes && <div style={{ fontSize:12, color:muted, marginTop:6, lineHeight:1.5, whiteSpace:"pre-wrap" }}>{c.notes}</div>}
                    <div style={{ fontSize:10, color:muted, marginTop:4 }}>Met: {formatDate(c.date)}</div>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:6, flexShrink:0 }}>
                    {c.linkedin && (
                      <a href={c.linkedin} target="_blank" rel="noreferrer"
                        style={{ fontSize:11, color:"#0ea5e9", textDecoration:"none", border:"1px solid rgba(14,165,233,0.3)", padding:"4px 10px", borderRadius:6, textAlign:"center" }}>LinkedIn</a>
                    )}
                    <select value={c.status} onChange={e => setContacts(prev => prev.map(x => x.id===c.id ? {...x, status:e.target.value} : x))}
                      style={{ background:selBg, border:`1px solid ${sc}40`, borderRadius:6, padding:"3px 8px", color:sc, fontSize:11, cursor:"pointer" }}>
                      {STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                    <button onClick={() => startEdit(c)} style={{ background:"transparent", border:`1px solid ${bdr}`, borderRadius:6, padding:"4px 10px", color:sub, fontSize:11, cursor:"pointer" }}>✎ Edit</button>
                    <button onClick={() => deleteContact(c.id)} style={{ background:"rgba(239,68,68,0.08)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:6, padding:"4px 10px", color:"#ef4444", fontSize:11, cursor:"pointer" }}>🗑</button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </>)}

      {/* ══ AI DISCOVER TAB ══ */}
      {mainTab === "discover" && (
        <div>
          {/* Explainer */}
          <div style={{ background:"rgba(193,127,58,0.06)", border:"1px solid rgba(193,127,58,0.2)", borderRadius:12, padding:"14px 18px", marginBottom:20 }}>
            <div style={{ fontSize:11, color:"#C17F3A", fontFamily:"'JetBrains Mono',monospace", marginBottom:6, letterSpacing:"0.08em" }}>✦ AI-POWERED LINKEDIN DISCOVERY</div>
            <div style={{ fontSize:12, color:sub, lineHeight:1.6 }}>
              Describe the type of quant professional you want to connect with. Claude generates targeted profile archetypes and opens a pre-built LinkedIn People Search for each — so you can find and reach out immediately.
            </div>
          </div>

          {/* Search form */}
          <div style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"20px 24px", marginBottom:20 }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12 }}>
              <div>
                <div style={{ fontSize:11, color:sub, marginBottom:6 }}>TARGET ROLE</div>
                <select value={discoverRole} onChange={e => setDiscoverRole(e.target.value)}
                  style={{ width:"100%", background:selBg, border:`1px solid ${bdr}`, borderRadius:8, padding:"9px 12px", color:txt, fontSize:13, cursor:"pointer", outline:"none" }}>
                  {ROLES.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <div style={{ fontSize:11, color:sub, marginBottom:6 }}>FIRM (optional)</div>
                <input value={discoverFirm} onChange={e => setDiscoverFirm(e.target.value)} placeholder="e.g. Jane Street, Two Sigma, Citadel..."
                  style={{ width:"100%", background:inBg, border:`1px solid ${bdr}`, borderRadius:8, padding:"9px 12px", color:txt, fontSize:13, outline:"none", boxSizing:"border-box" }} />
              </div>
              <div style={{ gridColumn:"1/-1" }}>
                <div style={{ fontSize:11, color:sub, marginBottom:6 }}>YOUR NETWORKING GOAL</div>
                <input value={discoverGoal} onChange={e => setDiscoverGoal(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && runDiscover()}
                  placeholder="e.g. Find a mentor in HFT, get a referral at Two Sigma, learn about options market making..."
                  style={{ width:"100%", background:inBg, border:`1px solid rgba(193,127,58,0.3)`, borderRadius:8, padding:"9px 12px", color:txt, fontSize:13, outline:"none", boxSizing:"border-box" }} />
              </div>
            </div>
            <button onClick={runDiscover} disabled={discoverLoading}
              style={{ padding:"10px 28px", borderRadius:8, border:"1px solid rgba(193,127,58,0.4)", background:"rgba(193,127,58,0.15)", color:"#C17F3A", fontSize:14, cursor:"pointer", fontWeight:600 }}>
              {discoverLoading ? "⏳ Generating..." : "✦ Find People to Connect With"}
            </button>
            {discoverError && <div style={{ fontSize:12, color:"#ef4444", marginTop:10 }}>{discoverError}</div>}
          </div>

          {/* Loading state */}
          {discoverLoading && (
            <div style={{ textAlign:"center", padding:"40px 0", color:muted }}>
              <div style={{ fontSize:28, marginBottom:12, animation:"spin 1.5s linear infinite" }}>✦</div>
              <div style={{ fontSize:14, color:sub }}>Claude is finding your ideal networking targets...</div>
            </div>
          )}

          {/* Results */}
          {!discoverLoading && discoverResults.length > 0 && (
            <div>
              <div style={{ fontSize:12, color:"#C17F3A", fontFamily:"'JetBrains Mono',monospace", marginBottom:14 }}>
                ✦ {discoverResults.length} PROFILES FOUND — click LinkedIn Search to find real people matching each archetype
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(380px, 1fr))", gap:14 }}>
                {discoverResults.map((p, i) => (
                  <div key={i} style={{ background:bg, border:`1px solid rgba(99,102,241,0.25)`, borderRadius:12, padding:"18px 20px" }}>
                    {/* Header */}
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontSize:10, color:"#6366f1", fontFamily:"'JetBrains Mono',monospace", marginBottom:4, letterSpacing:"0.06em" }}>ARCHETYPE #{i+1}</div>
                        <div style={{ fontSize:15, fontWeight:700, color:txt, marginBottom:2 }}>{p.name}</div>
                        <div style={{ fontSize:12, color:"#6366f1" }}>{p.title}</div>
                        <div style={{ fontSize:12, color:sub, marginTop:1 }}>{p.firm} · {p.location}</div>
                      </div>
                    </div>

                    {/* Background */}
                    <div style={{ fontSize:12, color:sub, lineHeight:1.5, marginBottom:10, padding:"8px 12px", background:bg, borderRadius:7 }}>
                      🎓 {p.background}
                    </div>

                    {/* Why connect */}
                    <div style={{ fontSize:12, color:"#10b981", lineHeight:1.5, marginBottom:10 }}>
                      💡 {p.why_connect}
                    </div>

                    {/* Topics */}
                    {p.topics_to_mention && (
                      <div style={{ display:"flex", gap:4, flexWrap:"wrap", marginBottom:12 }}>
                        {p.topics_to_mention.map((t, j) => (
                          <span key={j} style={{ fontSize:10, color:"#C17F3A", background:"rgba(193,127,58,0.1)", border:"1px solid rgba(193,127,58,0.2)", padding:"2px 8px", borderRadius:20 }}>{t}</span>
                        ))}
                      </div>
                    )}

                    {/* Connection note preview */}
                    {p.connection_note && (
                      <div style={{ fontSize:11, color:muted, lineHeight:1.5, marginBottom:14, padding:"8px 12px", background:"rgba(99,102,241,0.06)", borderRadius:7, border:"1px solid rgba(99,102,241,0.15)", fontStyle:"italic" }}>
                        "{p.connection_note}"
                      </div>
                    )}

                    {/* Actions */}
                    <div style={{ display:"flex", gap:8 }}>
                      <a href={linkedInSearchUrl(p.linkedin_search_query)} target="_blank" rel="noreferrer"
                        style={{ flex:1, textAlign:"center", padding:"8px 12px", borderRadius:8, background:"rgba(14,165,233,0.15)", border:"1px solid rgba(14,165,233,0.3)", color:"#0ea5e9", fontSize:12, textDecoration:"none", fontWeight:600 }}>
                        🔍 LinkedIn Search
                      </a>
                      <button onClick={() => addFromDiscover(p)}
                        style={{ flex:1, padding:"8px 12px", borderRadius:8, background:"rgba(16,185,129,0.12)", border:"1px solid rgba(16,185,129,0.3)", color:"#10b981", fontSize:12, cursor:"pointer", fontWeight:600 }}>
                        + Track Contact
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty state */}
          {!discoverLoading && discoverResults.length === 0 && (
            <div style={{ textAlign:"center", padding:"60px 0", color:muted }}>
              <div style={{ fontSize:40, marginBottom:12 }}>◎</div>
              <div style={{ fontSize:15, color:sub, marginBottom:6 }}>Ready to discover your network</div>
              <div style={{ fontSize:13 }}>Fill in your goal above and click "Find People to Connect With"</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: src/constants/config.js  (when splitting into separate files)
// Contains: NAV_ITEMS, theme tokens
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: src/data/roadmapTracks.js
// ROADMAP_TRACKS: target roles → required skills, course IDs, competitions, firms
// To add a track: append a new object. To add a milestone: append to milestones[].
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export { NetworkingTracker }
