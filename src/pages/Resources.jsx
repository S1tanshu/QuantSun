import React, { useState, useEffect } from "react"
import { SUBJECT_COLORS } from "../lib/theme"
import { useStorage } from "../lib/utils"
import { COURSES } from "../data/content"
import { PLATFORMS, QUANT_FIRMS } from "../data/firms"

const ResourceHub = ({ T }) => {
  const [papers, setPapers] = useState([])
  const [loadingPapers, setLoadingPapers] = useState(false)
  const [activeTab, setActiveTab] = useState("platforms")
  const [firmSearch, setFirmSearch] = useState("")
  const [firmType, setFirmType] = useState("All")
  const [firmCountry, setFirmCountry] = useState("All")
  const [savedPapers, setSavedPapers] = useStorage("saved_papers_v2", [])
  const [readPapers,  setReadPapers]  = useStorage("read_papers_v1",  [])
  const [paperTab, setPaperTab] = useState("browse")   // browse | saved
  const [paperQuery, setPaperQuery] = useState("q-fin.TR+OR+cat:q-fin.PM+OR+cat:q-fin.MF+OR+cat:q-fin.CP")
  const [aiQuery, setAiQuery] = useState("")

  const bg   = T?.cardBg    || "rgba(255,255,255,0.02)"
  const bdr  = T?.cardBorder|| "rgba(255,255,255,0.07)"
  const txt  = T?.text      || "#f1f5f9"
  const sub  = T?.textSub   || "#64748b"
  const muted= T?.textMuted || "#475569"
  const inBg = T?.inputBg   || "rgba(255,255,255,0.04)"
  const selBg= T?.selectBg  || "#111120"

  const QF_TOPICS = [
    { label:"All q-fin",         query:"q-fin" },
    { label:"Portfolio Opt.",    query:"q-fin.PM" },
    { label:"Statistical Arb",   query:"q-fin.ST" },
    { label:"Derivatives",       query:"q-fin.PR" },
    { label:"Risk Management",   query:"q-fin.RM" },
    { label:"Market Microstr.",  query:"q-fin.TR" },
    { label:"ML in Finance",     query:"cat:q-fin+AND+machine+learning" },
    { label:"LLMs for Finance",  query:"cat:q-fin+AND+large+language+model" },
  ]

  const TYPE_COLOR = {
    "HFT / Market Making":"#C17F3A","HFT / ETF Market Making":"#C17F3A","HFT / Prop Trading":"#fb923c",
    "Prop Trading":"#f97316","Prop Trading / HFT":"#fb923c","Algorithmic Market Making":"#C17F3A",
    "Options Market Making":"#fbbf24","Options / Prop Trading":"#f97316",
    "Quant Hedge Fund":"#6366f1","Multi-Strategy HF":"#8b5cf6","Systematic HF":"#a78bfa",
    "Macro Quant HF":"#c4b5fd","Macro / Systematic HF":"#c4b5fd","Systematic HF (Point72)":"#a78bfa",
    "Systematic CTA":"#818cf8",
    "Bank Quant Desk":"#0ea5e9","Bank Quant Research":"#38bdf8",
    "Quant Asset Manager":"#10b981","Index & Risk Analytics":"#34d399",
    "Sovereign Wealth Quant":"#14b8a6","Pension Fund Quant":"#22d3ee",
    "Financial Technology":"#94a3b8","Financial Data Analytics":"#64748b",
    "Market Data Infrastructure":"#94a3b8","Exchange / Quant Research":"#38bdf8",
    "Crypto Market Making":"#ec4899","Crypto Quant / MM":"#f472b6",
    "Crypto Quant":"#fb7185","Crypto-incentivized Quant":"#f472b6",
    "AI for Finance":"#a78bfa","HFT / Quant":"#C17F3A",
  }

  const firmTypes     = ["All", ...Array.from(new Set(QUANT_FIRMS.map(f => f.t))).sort()]
  const firmCountries = ["All", ...Array.from(new Set(QUANT_FIRMS.map(f => f.co))).sort()]

  const filteredFirms = QUANT_FIRMS.filter(f => {
    if (firmType !== "All" && f.t !== firmType) return false
    if (firmCountry !== "All" && f.co !== firmCountry) return false
    if (firmSearch && !f.n.toLowerCase().includes(firmSearch.toLowerCase()) && !f.c.toLowerCase().includes(firmSearch.toLowerCase())) return false
    return true
  })

  // Auto-load latest q-fin papers when the component first mounts
  useEffect(() => { fetchPapers("q-fin.TR+OR+cat:q-fin.PM+OR+cat:q-fin.MF+OR+cat:q-fin.CP") }, [])

  const fetchPapers = async (q = paperQuery) => {
    setLoadingPapers(true)
    try {
      const searchQ = q.includes("cat:") || q.includes("+OR+") ? q : `cat:${q}`
      // ✅ fixed
    const ARXIV_URL = `https://arxiv.org/api/query?search_query=${searchQ}&sortBy=submittedDate&sortOrder=descending&max_results=12`
    
    const res = await fetch(`https://arxiv-proxy.s1tanshu.workers.dev/?url=${encodeURIComponent(ARXIV_URL)}`)
      const text = await res.text()
      const parser = new DOMParser()
      const xml = parser.parseFromString(text, "text/xml")
      const entries = Array.from(xml.querySelectorAll("entry")).map(e => ({
        id:      e.querySelector("id")?.textContent?.trim(),
        title:   e.querySelector("title")?.textContent?.replace(/\s+/g," ").trim(),
        authors: Array.from(e.querySelectorAll("author name")).slice(0,3).map(a => a.textContent).join(", "),
        summary: e.querySelector("summary")?.textContent?.replace(/\s+/g," ").trim().slice(0,220) + "...",
        link:    e.querySelector("id")?.textContent?.trim(),
        date:    e.querySelector("published")?.textContent?.slice(0,10),
        cats:    Array.from(e.querySelectorAll("category")).map(c=>c.getAttribute("term")).join(", "),
      }))
      setPapers(entries)
    } catch { setPapers([]) }
    setLoadingPapers(false)
  }

  const toggleRead  = (id) => setReadPapers(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev, id])
  const isRead      = (id) => readPapers.includes(id)
  const toggleSave  = (paper) => {
    setSavedPapers(prev => {
      const exists = prev.find(p => p.id === paper.id)
      return exists ? prev.filter(p => p.id !== paper.id) : [paper, ...prev]
    })
  }
  const isSaved = (id) => savedPapers.some(p => p.id === id)

  const handleAiSearch = async () => {
    if (!aiQuery.trim()) return
    const q = `ti:${aiQuery.trim().replace(/\s+/g,"+")}+OR+abs:${aiQuery.trim().replace(/\s+/g,"+")}`    
    setPaperQuery(q)
    await fetchPapers(q)
  }

  const catGroups = PLATFORMS.reduce((acc, p) => {
    if (!acc[p.category]) acc[p.category] = []
    acc[p.category].push(p)
    return acc
  }, {})

  const PaperCard = ({ p, showRemove }) => {
    // Match paper title keywords to relevant courses
    const titleWords = (p.title||"").toLowerCase().split(/\W+/).filter(w=>w.length>4)
    const related = COURSES.filter(c=>{
      const cName = c.name.toLowerCase()
      return titleWords.some(w=>cName.includes(w))
    }).slice(0,3)

    return (
    <div style={{ marginBottom:12, background:bg, border:`1px solid ${isSaved(p.id)?"rgba(193,127,58,0.3)":bdr}`, borderRadius:12, padding:"16px 20px", transition:"border-color 0.2s" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:12, marginBottom:8 }}>
        <div style={{ flex:1 }}>
          <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:6, flexWrap:"wrap" }}>
            <span style={{ fontSize:10, color:"#6366f1", fontFamily:"'JetBrains Mono', monospace" }}>arXiv · {p.date}</span>
            {p.cats && <span style={{ fontSize:10, color:muted, fontFamily:"'JetBrains Mono',monospace" }}>{p.cats.split(", ")[0]}</span>}
          </div>
          <a href={p.link} target="_blank" rel="noreferrer" style={{ fontSize:14, color:txt, fontWeight:600, lineHeight:1.4, marginBottom:6, display:"block", textDecoration:"none" }}
            onMouseEnter={e=>e.currentTarget.style.color="#C17F3A"}
            onMouseLeave={e=>e.currentTarget.style.color=txt}>
            {p.title}
          </a>
          <div style={{ fontSize:12, color:sub, marginBottom:6 }}>{p.authors}</div>
          <div style={{ fontSize:12, color:sub, lineHeight:1.5 }}>{p.summary}</div>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:6, flexShrink:0 }}>
          <button onClick={() => toggleSave(p)}
            title={isSaved(p.id) ? "Remove from saved" : "Save paper"}
            style={{ background:isSaved(p.id)?"rgba(193,127,58,0.2)":bg, border:`1px solid ${isSaved(p.id)?"rgba(193,127,58,0.5)":bdr}`, borderRadius:8, padding:"6px 10px", color:isSaved(p.id)?"#C17F3A":sub, cursor:"pointer", fontSize:14 }}>
            {isSaved(p.id) ? "🔖" : "📌"}
          </button>
          <button onClick={()=>toggleRead(p.id)}
            title={isRead(p.id) ? "Mark as unread" : "Mark as read"}
            style={{ background:isRead(p.id)?"rgba(16,185,129,0.18)":bg,
              border:`1px solid ${isRead(p.id)?"rgba(16,185,129,0.45)":bdr}`,
              borderRadius:8, padding:"6px 10px", color:isRead(p.id)?"#10b981":sub,
              cursor:"pointer", fontSize:12, fontFamily:"'JetBrains Mono',monospace" }}>
            {isRead(p.id) ? "✓" : "○"}
          </button>
          <a href={p.link} target="_blank" rel="noreferrer" style={{ background:"rgba(99,102,241,0.1)", border:"1px solid rgba(99,102,241,0.2)", borderRadius:8, padding:"6px 10px", color:"#818cf8", textDecoration:"none", fontSize:11, textAlign:"center" }}>PDF →</a>
        </div>
      </div>
      {/* Related courses */}
      {related.length>0 && (
        <div style={{ marginTop:8, display:"flex", alignItems:"center", gap:6, flexWrap:"wrap" }}>
          <span style={{ fontSize:9, color:muted, fontFamily:"'JetBrains Mono',monospace", letterSpacing:"0.08em" }}>RELATED:</span>
          {related.map(c=>(
            <span key={c.id} style={{ fontSize:10, color:SUBJECT_COLORS[c.subject]||"#6366f1",
              background:`${SUBJECT_COLORS[c.subject]||"#6366f1"}10`,
              border:`1px solid ${SUBJECT_COLORS[c.subject]||"#6366f1"}30`,
              padding:"2px 8px", borderRadius:4, fontFamily:"'JetBrains Mono',monospace" }}>
              {c.code} · {c.name.split(" ").slice(0,3).join(" ")}
            </span>
          ))}
        </div>
      )}
    </div>
  )
  }

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:26, fontWeight:700, color:txt, fontFamily:"'Syne', sans-serif", margin:0 }}>Resource Hub</h1>
        <p style={{ color:sub, margin:"4px 0 0", fontSize:13 }}>{QUANT_FIRMS.length} quant firms worldwide · Free platforms · Live arXiv papers</p>
      </div>

      {/* Top-level tabs */}
      <div style={{ display:"flex", gap:8, marginBottom:20 }}>
        {[["platforms","📚 Platforms"],[`firms`,`🏢 ${QUANT_FIRMS.length} Firms`],["papers",`📄 Papers${savedPapers.length>0?` · ${readPapers.length}/${savedPapers.length} read`:""}`]].map(([id, label]) => (
          <button key={id} onClick={() => { setActiveTab(id); if (id === "papers" && !papers.length) fetchPapers() }} style={{ padding:"8px 18px", borderRadius:8, border:"1px solid", fontSize:13, cursor:"pointer",
            borderColor: activeTab === id ? "#C17F3A" : "rgba(255,255,255,0.1)",
            background:  activeTab === id ? "rgba(193,127,58,0.12)" : "transparent",
            color:       activeTab === id ? "#C17F3A" : sub }}>{label}</button>
        ))}
      </div>

      {/* ── PLATFORMS ── */}
      {activeTab === "platforms" && (
        <div>
          {Object.entries(catGroups).map(([cat, items]) => (
            <div key={cat} style={{ marginBottom:24 }}>
              <div style={{ fontSize:11, color:muted, textTransform:"uppercase", letterSpacing:"0.1em", fontFamily:"'JetBrains Mono', monospace", marginBottom:12 }}>{cat}</div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(280px, 1fr))", gap:10 }}>
                {items.map(p => (
                  <a key={p.name} href={p.url} target="_blank" rel="noreferrer" style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:10, padding:"14px 16px", textDecoration:"none", display:"block", transition:"border-color 0.2s" }}
                    onMouseEnter={e => e.currentTarget.style.borderColor="rgba(193,127,58,0.4)"}
                    onMouseLeave={e => e.currentTarget.style.borderColor=bdr}>
                    <div style={{ fontSize:14, color:txt, fontWeight:600 }}>{p.name} →</div>
                    <div style={{ fontSize:12, color:sub, marginTop:4, lineHeight:1.4 }}>{p.desc}</div>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── FIRMS ── */}
      {activeTab === "firms" && (
        <div>
          <div style={{ display:"flex", gap:10, marginBottom:16, flexWrap:"wrap", alignItems:"center" }}>
            <input value={firmSearch} onChange={e => setFirmSearch(e.target.value)} placeholder="Search firm or city..." style={{ background:inBg, border:`1px solid ${bdr}`, borderRadius:8, padding:"7px 14px", color:txt, fontSize:13, outline:"none", minWidth:220 }} />
            <select value={firmType} onChange={e => setFirmType(e.target.value)} style={{ background:selBg, border:`1px solid ${bdr}`, borderRadius:6, padding:"7px 10px", color:sub, fontSize:12, cursor:"pointer", maxWidth:220 }}>
              {firmTypes.map(t => <option key={t}>{t}</option>)}
            </select>
            <select value={firmCountry} onChange={e => setFirmCountry(e.target.value)} style={{ background:selBg, border:`1px solid ${bdr}`, borderRadius:6, padding:"7px 10px", color:sub, fontSize:12, cursor:"pointer" }}>
              {firmCountries.map(c => <option key={c}>{c}</option>)}
            </select>
            <span style={{ fontSize:12, color:muted, marginLeft:"auto" }}>{filteredFirms.length} firms</span>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(340px, 1fr))", gap:10 }}>
            {filteredFirms.map((f, i) => {
              const typeColor = TYPE_COLOR[f.t] || "#64748b"
              return (
                <a key={i} href={f.l} target="_blank" rel="noreferrer" style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:10, padding:"14px 16px", textDecoration:"none", display:"block", transition:"border-color 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.borderColor=`${typeColor}40`}
                  onMouseLeave={e => e.currentTarget.style.borderColor=bdr}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:8 }}>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:14, color:txt, fontWeight:700, marginBottom:3 }}>{f.n}</div>
                      <div style={{ fontSize:11, color:sub }}>{f.co} · {f.c.split("·")[0].trim()}</div>
                    </div>
                    <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:4, flexShrink:0 }}>
                      <span style={{ fontSize:10, color:typeColor, background:`${typeColor}12`, border:`1px solid ${typeColor}30`, padding:"2px 7px", borderRadius:3, fontFamily:"'JetBrains Mono',monospace" }}>{f.t}</span>
                      <span style={{ fontSize:10, color:"#C17F3A" }}>Careers →</span>
                    </div>
                  </div>
                  {f.c.includes("·") && <div style={{ marginTop:5, fontSize:10, color:muted, fontFamily:"'JetBrains Mono',monospace", lineHeight:1.6 }}>{f.c}</div>}
                </a>
              )
            })}
          </div>
        </div>
      )}

      {/* ── PAPERS ── */}
      {activeTab === "papers" && (
        <div>
          {/* Sub-tabs: Browse | Saved */}
          <div style={{ display:"flex", gap:8, marginBottom:16 }}>
            {[["browse","🔍 Browse Live"],["saved",`🔖 Saved (${savedPapers.length})`]].map(([id,label]) => (
              <button key={id} onClick={() => setPaperTab(id)} style={{ padding:"6px 16px", borderRadius:6, border:"1px solid", fontSize:12, cursor:"pointer",
                borderColor:paperTab===id?"#C17F3A":"rgba(255,255,255,0.1)",
                background:paperTab===id?"rgba(193,127,58,0.12)":"transparent",
                color:paperTab===id?"#C17F3A":sub }}>{label}</button>
            ))}
          </div>

          {paperTab === "browse" && (
            <>
              {/* Topic quick-filters */}
              <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:12 }}>
                {QF_TOPICS.map(t => (
                  <button key={t.query} onClick={() => { setPaperQuery(t.query); fetchPapers(t.query) }}
                    style={{ padding:"5px 12px", borderRadius:20, border:"1px solid", fontSize:11, cursor:"pointer",
                      borderColor:paperQuery===t.query?"#C17F3A":"rgba(255,255,255,0.1)",
                      background:paperQuery===t.query?"rgba(193,127,58,0.12)":"transparent",
                      color:paperQuery===t.query?"#C17F3A":sub }}>{t.label}</button>
                ))}
              </div>
              {/* Custom AI search */}
              <div style={{ display:"flex", gap:8, marginBottom:16 }}>
                <input value={aiQuery} onChange={e=>setAiQuery(e.target.value)}
                  onKeyDown={e=>e.key==="Enter"&&handleAiSearch()}
                  placeholder="Custom topic search, e.g. 'alpha decay', 'order book ML'..."
                  style={{ flex:1, background:inBg, border:`1px solid ${bdr}`, borderRadius:8, padding:"8px 14px", color:txt, fontSize:13, outline:"none" }} />
                <button onClick={handleAiSearch} disabled={loadingPapers}
                  style={{ background:"rgba(193,127,58,0.15)", border:"1px solid rgba(193,127,58,0.3)", borderRadius:8, padding:"8px 18px", color:"#C17F3A", fontSize:13, cursor:"pointer", whiteSpace:"nowrap" }}>
                  {loadingPapers ? "Searching..." : "🔍 Search arXiv"}
                </button>
                <button onClick={() => fetchPapers(paperQuery)} disabled={loadingPapers}
                  style={{ background:"rgba(99,102,241,0.1)", border:"1px solid rgba(99,102,241,0.2)", borderRadius:8, padding:"8px 14px", color:"#818cf8", fontSize:13, cursor:"pointer" }}>
                  ↻ Refresh
                </button>
              </div>

              {papers.length === 0 && !loadingPapers && (
                <div style={{ textAlign:"center", padding:"40px 0", color:muted }}>
                  <div style={{ fontSize:32, marginBottom:8 }}>📄</div>
                  <div style={{ fontSize:14, marginBottom:4 }}>No results for this query</div>
                  <div style={{ fontSize:12 }}>Try a different topic or custom search above</div>
                </div>
              )}
              {loadingPapers && (
                <div style={{ textAlign:"center", padding:"40px 0", color:muted }}>
                  <div style={{ fontSize:20, marginBottom:8 }}>⏳</div>
                  <div>Fetching from arXiv...</div>
                </div>
              )}
              {!loadingPapers && papers.map((p, i) => <PaperCard key={i} p={p} />)}
            </>
          )}

          {paperTab === "saved" && (
            <>
              {savedPapers.length === 0 ? (
                <div style={{ textAlign:"center", padding:"48px 0", color:muted }}>
                  <div style={{ fontSize:40, marginBottom:12 }}>🔖</div>
                  <div style={{ fontSize:15, color:sub, marginBottom:6 }}>No saved papers yet</div>
                  <div style={{ fontSize:13 }}>Click 📌 on any paper in Browse to save it here</div>
                </div>
              ) : (
                <>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                    <span style={{ fontSize:13, color:sub }}>{savedPapers.length} paper{savedPapers.length!==1?"s":""} saved for later reading</span>
                    <button onClick={() => setSavedPapers([])} style={{ fontSize:12, color:"#ef4444", background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:6, padding:"4px 12px", cursor:"pointer" }}>Clear all</button>
                  </div>
                  {savedPapers.map((p, i) => <PaperCard key={i} p={p} showRemove />)}
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
//  MAIN APP
// ─────────────────────────────────────────────


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: src/components/modules/NetworkingTracker.jsx
// Track firms contacted, people met, competition connections, interview stages
// Data stored in persistent browser storage (useStorage)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export { ResourceHub }
