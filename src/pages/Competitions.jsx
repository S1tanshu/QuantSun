import React, { useState } from "react"
import { CATEGORY_COLORS } from "../lib/theme"
import { daysUntil, formatDate, useStorage } from "../lib/utils"
import { callAI } from "../lib/ai"
import { COMPETITIONS } from "../data/content"

const NoteTextarea = ({ value, onChange, inBg, txt }) => {
  const [draft, setDraft] = React.useState(value || "")
  return (
    <textarea
      value={draft}
      onChange={e => setDraft(e.target.value)}
      onBlur={() => onChange(draft)}
      onKeyDown={e => { if(e.key==="Enter" && !e.shiftKey){ e.preventDefault(); onChange(draft) }}}
      placeholder="Personal notes, team info, requirements..."
      style={{ width:"100%", minHeight:60, background:inBg,
        border:"1px solid rgba(99,102,241,0.25)", borderRadius:8,
        padding:"8px 12px", color:txt, fontSize:12, resize:"vertical",
        outline:"none", fontFamily:"inherit", lineHeight:1.5, boxSizing:"border-box" }}
    />
  )
}


const CompetitionTracker = ({ bookmarks, setBookmarks, compStatus, setCompStatus, T, aiSettings, githubData = {} }) => {
  const deriveStatus = (c) => {
    
  const today = new Date(); today.setHours(0,0,0,0)
  const start    = c.start    && c.start    !== "TBA" ? new Date(c.start)    : null
  const deadline = c.deadline && c.deadline !== "TBA" ? new Date(c.deadline) : null
  if (deadline && today > deadline) return "closed"
  if (start    && today >= start)   return "running"
  return c.status // fallback to JSON value (handles "tba" etc.)
}
 
  const LIVE_COMPS = githubData.competitions || COMPETITIONS
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("All")
  const [filterCat, setFilterCat] = useState("All")
  const [filterMode, setFilterMode] = useState("All")
  const [sortBy, setSortBy] = useState("deadline")
  const [liveResults, setLiveResults] = useState([])
  const [liveLoading, setLiveLoading] = useState(false)
  const [liveQuery, setLiveQuery] = useState("")
  const [liveError, setLiveError] = useState("")
  const [showLive, setShowLive] = useState(false)
  const [mainTab, setMainTab]   = useState("competitions")

  const [compNotes,    setCompNotes]      = useStorage("comp_notes_v1", {})
  const [openNotes,    setOpenNotes]      = useState({})

  const bg   = T?.cardBg    || "rgba(255,255,255,0.02)"
  const bdr  = T?.cardBorder|| "rgba(255,255,255,0.07)"
  const txt  = T?.text      || "#f1f5f9"
  const sub  = T?.textSub   || "#64748b"
  const muted= T?.textMuted || "#475569"
  const inBg = T?.inputBg   || "rgba(255,255,255,0.04)"
  const selBg= T?.selectBg  || "#111120"

  const categories = ["All", ...Array.from(new Set(COMPETITIONS.map(c => c.category))).sort()]
  const modes = ["All","Online","In-Person","Hybrid"]

  const exportICS = () => {
    const toICSDate = (str) => {
      if (!str || str.includes("TBA")) return null
      const d = new Date(str); if (isNaN(d)) return null
      return d.toISOString().replace(/-|:|\.\d{3}/g,"").slice(0,15)+"Z"
    }
    const lines = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//QuantSun//Competitions//EN","CALSCALE:GREGORIAN"]
    LIVE_COMPS.filter(c=>deriveStatus(c)!=="closed").forEach(c=>{
      const dt = toICSDate(c.deadline); if(!dt) return
      lines.push("BEGIN:VEVENT",
        `DTSTART:${dt}`, `DTEND:${dt}`,
        `SUMMARY:DEADLINE: ${c.name}`,
        `DESCRIPTION:${c.desc?.replace(/\n/g,"\\n")||""} | ${c.link||""}`,
        `URL:${c.link||""}`,
        `LOCATION:${c.location||""}`,
        `UID:QuantSun-${c.id}@competitions`,
        "END:VEVENT")
    })
    lines.push("END:VCALENDAR")
    const blob = new Blob([lines.join("\r\n")],{type:"text/calendar"})
    const a = document.createElement("a"); a.href=URL.createObjectURL(blob)
    a.download="QuantSun_Competitions_2026.ics"; a.click(); URL.revokeObjectURL(a.href)
  }

  const toggleBookmark = (id) => {
    setBookmarks(prev => prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id])
  }

  let filtered = LIVE_COMPS.filter(c => {
    if (filterStatus !== "All" && filterStatus === "open"       && deriveStatus(c) !== "open")   return false
    if (filterStatus !== "All" && filterStatus === "tba"        && deriveStatus(c) !== "tba")    return false
    if (filterStatus !== "All" && filterStatus === "closed"     && deriveStatus(c) !== "closed") return false
    if (filterStatus === "bookmarked" && !bookmarks.includes(c.id)) return false
    if (filterCat  !== "All" && c.category !== filterCat)  return false
    if (filterMode !== "All" && !c.mode.includes(filterMode)) return false
    if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.org.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  if (sortBy === "deadline") {
    filtered.sort((a, b) => {
      const da = daysUntil(a.deadline), db = daysUntil(b.deadline)
      if (da === null && db === null) return 0
      if (da === null) return 1; if (db === null) return -1
      return da - db
    })
  } else if (sortBy === "name")     { filtered.sort((a, b) => a.name.localeCompare(b.name)) }
    else if (sortBy === "category") { filtered.sort((a, b) => a.category.localeCompare(b.category)) }

  // ── Live AI Search via Anthropic API ──
  const fetchLiveCompetitions = async () => {
    if (!liveQuery.trim()) return
    setLiveLoading(true)
    setLiveError("")
    setShowLive(true)
    try {
      const prompt = `You are a quant finance expert. Search your knowledge for quant trading competitions, datathons, or research programs related to: "${liveQuery}".

Return ONLY a JSON array (no markdown, no preamble) of up to 8 results. Each object must have exactly these fields:
{
  "name": "Competition Name",
  "org": "Organizing Firm",
  "deadline": "YYYY-MM-DD or TBA",
  "start": "YYYY-MM-DD",
  "mode": "Online|In-Person|Hybrid",
  "location": "City, Country or Global",
  "status": "open|tba|closed",
  "category": "one of: ML & Data Science|Algo Trading|Options & Market Making|Portfolio Management|Discovery Program|Conference|Competitive Programming|Research",
  "prize": "prize description or —",
  "link": "https://...",
  "desc": "2-sentence description"
}

Focus on real, verifiable competitions. If deadline is unknown use TBA. Today is ${new Date().toISOString().slice(0,10)}.`

      if (!aiSettings?.key) throw new Error("NO_KEY")
      const raw = await callAI({ prompt, maxTokens: 2000, aiSettings })
      const clean = raw.replace(/```json|```/g,"").trim()
      const parsed = JSON.parse(clean)
      const enriched = parsed.map((c,i) => ({ ...c, id:`live_${Date.now()}_${i}`, isLive:true }))
      setLiveResults(enriched)
    } catch(e) {
      setLiveError("Search failed. Try a different query.")
      setLiveResults([])
    }
    setLiveLoading(false)
  }

  const StatusBadge = ({ status }) => {
    const cfg = { open:{label:"✅ OPEN",color:"#10b981"}, tba:{label:"🔜 TBA",color:"#C17F3A"}, closed:{label:"⛔ CLOSED",color:"#ef4444"} }
    const { label, color } = cfg[status] || cfg.tba
    return <span style={{ fontSize:10, color, fontFamily:"'JetBrains Mono', monospace", border:`1px solid ${color}30`, padding:"2px 8px", borderRadius:4 }}>{label}</span>
  }

  const CompCard = ({ c }) => {
    const days = daysUntil(c.deadline)
    const catColor = CATEGORY_COLORS[c.category] || "#64748b"
    const isBookmarked = bookmarks.includes(c.id)
    return (
      <div style={{ background:bg, border:`1px solid ${deriveStatus(c)==="open"?"rgba(16,185,129,0.2)":c.isLive?"rgba(193,127,58,0.2)":bdr}`, borderRadius:12, padding:"16px 18px", display:"flex", flexDirection:"column", gap:10 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ display:"flex", gap:6, alignItems:"center", marginBottom:4, flexWrap:"wrap" }}>
              <span style={{ fontSize:10, color:catColor, background:`${catColor}15`, padding:"2px 8px", borderRadius:4, fontFamily:"'JetBrains Mono', monospace", textTransform:"uppercase", letterSpacing:"0.05em" }}>{c.category}</span>
              <StatusBadge status={deriveStatus(c)} />
              {c.isLive && <span style={{ fontSize:9, color:"#C17F3A", background:"rgba(193,127,58,0.1)", padding:"2px 6px", borderRadius:3 }}>✦ AI</span>}
            </div>
            <div style={{ fontSize:14, fontWeight:700, color:txt, lineHeight:1.3 }}>{c.name}</div>
            <div style={{ fontSize:11, color:sub, marginTop:2 }}>{c.org} · {c.location}</div>
          </div>
          <button onClick={() => toggleBookmark(c.id)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:16, marginLeft:8, color:isBookmarked?"#C17F3A":muted }}>
            {isBookmarked ? "★" : "☆"}
          </button>
        </div>
        <p style={{ fontSize:12, color:sub, margin:0, lineHeight:1.5 }}>{c.desc}</p>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
          <div>
            <div style={{ fontSize:10, color:muted, marginBottom:2 }}>DEADLINE</div>
            <div style={{ fontSize:12, fontFamily:"'JetBrains Mono', monospace", color:days!==null&&days<=7?"#ef4444":days!==null&&days<=14?"#C17F3A":txt }}>
              {days !== null ? `${days}d → ${formatDate(c.deadline)}` : c.deadline==="N/A"?"N/A":"TBA"}
            </div>
          </div>
          <div>
            <div style={{ fontSize:10, color:muted, marginBottom:2 }}>MODE</div>
            <div style={{ fontSize:12, color:sub, fontFamily:"'JetBrains Mono', monospace" }}>{c.mode.split(" ")[0]}</div>
          </div>
          {c.prize && c.prize !== "—" && (
            <div>
              <div style={{ fontSize:10, color:muted, marginBottom:2 }}>PRIZE</div>
              <div style={{ fontSize:12, color:"#C17F3A", fontFamily:"'JetBrains Mono', monospace" }}>{c.prize}</div>
            </div>
          )}
          {/* ── Participation status toggles ── */}
          <div style={{ display:"flex", gap:5, gridColumn:"1/-1" }}>
            {[
              { key:"registered", label:"Registered", color:"#6366f1", icon:"✓" },
              { key:"competing",  label:"Competing",  color:"#10b981", icon:"⚡" },
              { key:"completed",  label:"Completed",  color:"#C17F3A", icon:"★" },
            ].map(s => {
              const isActive = compStatus[c.id] === s.key
              return (
                <button key={s.key}
                  onClick={() => setCompStatus(p => ({ ...p, [c.id]: isActive ? null : s.key }))}
                  style={{
                    flex:1, padding:"5px 0", borderRadius:6, cursor:"pointer", fontSize:10,
                    fontFamily:"'JetBrains Mono',monospace", fontWeight:600,
                    border:`1px solid ${isActive ? s.color : "rgba(255,255,255,0.08)"}`,
                    background: isActive ? `${s.color}20` : "transparent",
                    color: isActive ? s.color : "#475569",
                    transition:"all 0.15s",
                  }}>
                  {s.icon} {s.label}
                </button>
              )
            })}
          </div>
          <div style={{ display:"flex", alignItems:"flex-end", gap:6 }}>
            <a href={c.link} target="_blank" rel="noreferrer" style={{ fontSize:12, color:"#C17F3A", textDecoration:"none", border:"1px solid rgba(193,127,58,0.3)", padding:"4px 12px", borderRadius:6 }}>Register →</a>
            <button onClick={()=>setOpenNotes(p=>({...p,[c.id]:!p[c.id]}))}
              style={{ fontSize:11,padding:"4px 8px",borderRadius:6,cursor:"pointer",
                border:`1px solid ${compNotes[c.id]?"rgba(99,102,241,0.4)":"rgba(255,255,255,0.1)"}`,
                background:compNotes[c.id]?"rgba(99,102,241,0.12)":"transparent",
                color:compNotes[c.id]?"#818cf8":"#475569" }}>
              {openNotes[c.id]?"✕":"📝"}
            </button>
          </div>
        </div>
       
  {openNotes[c.id] && (
  <div style={{ marginTop:10, paddingTop:10, borderTop:`1px solid ${bdr}` }}>
    <NoteTextarea
      value={compNotes[c.id]}
      onChange={val => setCompNotes(p=>({...p,[c.id]:val}))}
      inBg={inBg}
      txt={txt}
    />
  </div>
)}
      </div>
    )
  }

  return (
    <div>
      <div style={{ marginBottom:20, display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:12, flexWrap:"wrap" }}>
        <div>
          <h1 style={{ fontSize:26, fontWeight:700, color:txt, fontFamily:"'Syne', sans-serif", margin:0 }}>Competitions</h1>
          <p style={{ color:sub, margin:"4px 0 0", fontSize:13 }}>{LIVE_COMPS.length} competitions · Track your applications</p>
        </div>
        <button onClick={exportICS}
          title="Download all open competition deadlines as a .ics calendar file"
          style={{ padding:"7px 16px", borderRadius:10, border:"1px solid rgba(16,185,129,0.3)",
            background:"rgba(16,185,129,0.08)", color:"#10b981", fontSize:11,
            cursor:"pointer", fontFamily:"'JetBrains Mono',monospace", letterSpacing:"0.06em",
            whiteSpace:"nowrap", flexShrink:0 }}>
          📅 Export to Calendar (.ics)
        </button>
      </div>

      {/* ══ COMPETITIONS ══ */}
      <>
      {/* ── AI Live Search bar ── */}
      <div style={{ background:"rgba(193,127,58,0.06)", border:"1px solid rgba(193,127,58,0.2)", borderRadius:12, padding:"14px 18px", marginBottom:20 }}>
        <div style={{ fontSize:11, color:"#C17F3A", fontFamily:"'JetBrains Mono',monospace", marginBottom:8, letterSpacing:"0.08em" }}>✦ AI LIVE SEARCH — discover competitions beyond the curated list</div>
        <div style={{ display:"flex", gap:8 }}>
          <input value={liveQuery} onChange={e=>setLiveQuery(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&fetchLiveCompetitions()}
            placeholder='e.g. "crypto quant competitions 2026" or "ML datathon London"...'
            style={{ flex:1, background:inBg, border:`1px solid rgba(193,127,58,0.25)`, borderRadius:8, padding:"8px 14px", color:txt, fontSize:13, outline:"none" }} />
          <button onClick={fetchLiveCompetitions} disabled={liveLoading}
            style={{ background:"rgba(193,127,58,0.2)", border:"1px solid rgba(193,127,58,0.4)", borderRadius:8, padding:"8px 20px", color:"#C17F3A", fontSize:13, cursor:"pointer", fontWeight:600, whiteSpace:"nowrap" }}>
            {liveLoading ? "Searching..." : "🔍 Search"}
          </button>
          {showLive && <button onClick={() => { setShowLive(false); setLiveResults([]) }}
            style={{ background:"transparent", border:`1px solid ${bdr}`, borderRadius:8, padding:"8px 14px", color:muted, fontSize:12, cursor:"pointer" }}>
            ✕ Hide
          </button>}
        </div>
        {liveError && <div style={{ fontSize:12, color:"#ef4444", marginTop:8 }}>{liveError}</div>}
      </div>

      {/* ── Live Results ── */}
      {showLive && liveResults.length > 0 && (
        <div style={{ marginBottom:24 }}>
          <div style={{ fontSize:12, color:"#C17F3A", fontFamily:"'JetBrains Mono',monospace", marginBottom:12 }}>✦ AI RESULTS ({liveResults.length}) — verify deadlines on official sites</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(340px, 1fr))", gap:12 }}>
            {liveResults.map((c,i) => <CompCard key={i} c={c} />)}
          </div>
          <div style={{ height:1, background:`linear-gradient(90deg,rgba(193,127,58,0.3),transparent)`, margin:"24px 0" }} />
        </div>
      )}

      {/* ── Filters ── */}
      <div style={{ display:"flex", gap:10, marginBottom:16, flexWrap:"wrap", alignItems:"center" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search competitions & firms..."
          style={{ background:inBg, border:`1px solid ${bdr}`, borderRadius:8, padding:"7px 14px", color:txt, fontSize:13, outline:"none", minWidth:240 }} />
        <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
          {[["All","All"],["open","Open Now"],["tba","TBA"],["closed","Closed"],["bookmarked","★ Saved"]].map(([val, label]) => (
            <button key={val} onClick={() => setFilterStatus(val)} style={{ padding:"6px 12px", borderRadius:6, border:"1px solid", fontSize:12, cursor:"pointer",
              borderColor:filterStatus===val?"#10b981":bdr,
              background:filterStatus===val?"rgba(16,185,129,0.15)":"transparent",
              color:filterStatus===val?"#10b981":sub }}>{label}</button>
          ))}
        </div>
        <select value={filterCat} onChange={e=>setFilterCat(e.target.value)} style={{ background:selBg, border:`1px solid ${bdr}`, borderRadius:6, padding:"6px 10px", color:sub, fontSize:12, cursor:"pointer" }}>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filterMode} onChange={e=>setFilterMode(e.target.value)} style={{ background:selBg, border:`1px solid ${bdr}`, borderRadius:6, padding:"6px 10px", color:sub, fontSize:12, cursor:"pointer" }}>
          {modes.map(m => <option key={m}>{m}</option>)}
        </select>
        <select value={sortBy} onChange={e=>setSortBy(e.target.value)} style={{ background:selBg, border:`1px solid ${bdr}`, borderRadius:6, padding:"6px 10px", color:sub, fontSize:12, cursor:"pointer" }}>
          <option value="deadline">Sort: Deadline</option>
          <option value="name">Sort: Name</option>
          <option value="category">Sort: Category</option>
        </select>
        <span style={{ fontSize:12, color:muted, marginLeft:"auto" }}>{filtered.length} shown</span>
      </div>

      {/* ── Curated Grid ── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(340px, 1fr))", gap:12 }}>
        {filtered.map(c => <CompCard key={c.id} c={c} />)}
      </div>
      </>
    </div>
  )
}

// ─────────────────────────────────────────────
//  InternshipsTab + JobsTab — used inside CareerPrep
// ─────────────────────────────────────────────

export { NoteTextarea, CompetitionTracker }
