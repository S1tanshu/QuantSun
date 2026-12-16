import React, { useState } from "react"
import { useStorage } from "../lib/utils"
import { INTERNSHIPS } from "../data/content"

const InternshipsTab = ({ T, githubData = {} }) => {
  const LIVE_INTERNSHIPS = githubData.internships || INTERNSHIPS
  const bg    = T?.cardBg    || "rgba(255,255,255,0.04)"
  const bdr   = T?.cardBorder|| "rgba(180,90,40,0.18)"
  const txt   = T?.text      || "#E8D5C0"
  const sub   = T?.textSub   || "#8B6250"
  const muted = T?.textMuted || "#5a3828"
  const inBg  = T?.inputBg   || "rgba(255,255,255,0.05)"
  const selBg = T?.inputBg   || "rgba(255,255,255,0.05)"

  const [trackedApps, setTrackedApps] = useStorage("comp_applications_v1", {})
  const [internSearch, setInternSearch] = useState("")
  const [internType,   setInternType]   = useState("All")
  const [internStatus, setInternStatus] = useState("All")

  const APP_STATES = ["None", "Applied", "Interviewing", "Offer", "Rejected"]
  const APP_COLORS = { None:"#475569", Applied:"#6366f1", Interviewing:"#C17F3A", Offer:"#10b981", Rejected:"#ef4444" }

  const internTypes = ["All", ...Array.from(new Set(LIVE_INTERNSHIPS.map(i => i.type))).sort()]
  const filtered = LIVE_INTERNSHIPS.filter(i => {
    if (internType   !== "All" && i.type   !== internType)   return false
    if (internStatus !== "All" && i.status !== internStatus) return false
    if (internSearch && !i.company.toLowerCase().includes(internSearch.toLowerCase()) &&
        !i.role.toLowerCase().includes(internSearch.toLowerCase())) return false
    return true
  })
  const stats = {
    Applied:      Object.values(trackedApps).filter(s=>s==="Applied").length,
    Interviewing: Object.values(trackedApps).filter(s=>s==="Interviewing").length,
    Offer:        Object.values(trackedApps).filter(s=>s==="Offer").length,
  }

  return (
    <div>
      {/* Stats row */}
      <div style={{ display:"flex", gap:12, marginBottom:20, flexWrap:"wrap" }}>
        {Object.entries(stats).map(([k,v])=>(
          <div key={k} style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:10, padding:"10px 18px", textAlign:"center" }}>
            <div style={{ fontSize:22, fontWeight:800, color:APP_COLORS[k], fontFamily:"'Syne',sans-serif" }}>{v}</div>
            <div style={{ fontSize:10, color:muted, fontFamily:"'JetBrains Mono',monospace" }}>{k}</div>
          </div>
        ))}
        <div style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:10, padding:"10px 18px", textAlign:"center" }}>
          <div style={{ fontSize:22, fontWeight:800, color:txt, fontFamily:"'Syne',sans-serif" }}>{filtered.length}</div>
          <div style={{ fontSize:10, color:muted, fontFamily:"'JetBrains Mono',monospace" }}>Shown</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap" }}>
        <input value={internSearch} onChange={e=>setInternSearch(e.target.value)} placeholder="Search company / role…"
          style={{ background:inBg, border:`1px solid ${bdr}`, borderRadius:8, padding:"7px 14px", color:txt, fontSize:13, outline:"none", minWidth:200 }}/>
        <select value={internType} onChange={e=>setInternType(e.target.value)}
          style={{ background:selBg, border:`1px solid ${bdr}`, borderRadius:6, padding:"7px 10px", color:sub, fontSize:12, cursor:"pointer" }}>
          {internTypes.map(t=><option key={t}>{t}</option>)}
        </select>
        <select value={internStatus} onChange={e=>setInternStatus(e.target.value)}
          style={{ background:selBg, border:`1px solid ${bdr}`, borderRadius:6, padding:"7px 10px", color:sub, fontSize:12, cursor:"pointer" }}>
          {["All","open","tba","closed"].map(s=><option key={s}>{s}</option>)}
        </select>
      </div>

      {/* Cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(340px,1fr))", gap:12 }}>
        {filtered.map(i => {
          const app = trackedApps[i.id]||"None"
          const ac  = APP_COLORS[app]||"#475569"
          const sc  = i.status==="open"?"#10b981":i.status==="tba"?"#C17F3A":"#475569"
          return (
            <div key={i.id} style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"16px 20px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:8, marginBottom:8 }}>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:15, fontWeight:700, color:txt, marginBottom:2 }}>{i.company}</div>
                  <div style={{ fontSize:12, color:sub }}>{i.role}</div>
                  <div style={{ fontSize:11, color:muted, marginTop:2 }}>📍 {i.location}</div>
                </div>
                <span style={{ fontSize:9, color:sc, fontFamily:"'JetBrains Mono',monospace", background:`${sc}14`, border:`1px solid ${sc}30`, padding:"2px 7px", borderRadius:4, flexShrink:0 }}>● {i.status}</span>
              </div>
              {i.notes && <div style={{ fontSize:11, color:muted, marginBottom:10, lineHeight:1.5, fontStyle:"italic" }}>{i.notes}</div>}
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <a href={i.link} target="_blank" rel="noreferrer"
                  style={{ fontSize:12, color:"#C17F3A", border:"1px solid rgba(193,127,58,0.3)", padding:"5px 14px", borderRadius:6, textDecoration:"none", background:"rgba(193,127,58,0.08)", fontWeight:600 }}>Apply →</a>
                <select value={app} onChange={e=>setTrackedApps(p=>({...p,[i.id]:e.target.value}))}
                  style={{ background:selBg, border:`1px solid ${ac}40`, borderRadius:6, padding:"5px 10px", color:ac, fontSize:11, cursor:"pointer", flex:1 }}>
                  {APP_STATES.map(s=><option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}


export { InternshipsTab }
