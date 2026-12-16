import React, { useState } from "react"
import { useStorage } from "../lib/utils"
import { JOBS } from "../data/content"

const JobsTab = ({ T, githubData = {} }) => {
  const LIVE_JOBS = githubData.jobs || JOBS
  const bg    = T?.cardBg    || "rgba(255,255,255,0.04)"
  const bdr   = T?.cardBorder|| "rgba(180,90,40,0.18)"
  const txt   = T?.text      || "#E8D5C0"
  const sub   = T?.textSub   || "#8B6250"
  const muted = T?.textMuted || "#5a3828"
  const inBg  = T?.inputBg   || "rgba(255,255,255,0.05)"
  const selBg = T?.inputBg   || "rgba(255,255,255,0.05)"

  const [jobApps, setJobApps]     = useStorage("job_applications_v1", {})
  const [jobSearch, setJobSearch] = useState("")
  const [jobType,   setJobType]   = useState("All")
  const [jobStatus, setJobStatus] = useState("All")

  const JOB_TYPES  = ["All","QR","QT","QD","SWE","Risk","Other"]
  const JOB_STATES = ["—","saved","applied","interviewing","offer","rejected"]
  const JOB_STATE_COLORS = { saved:"#6366f1", applied:"#0ea5e9", interviewing:"#C17F3A", offer:"#10b981", rejected:"#475569" }

  const filtered = LIVE_JOBS.filter(j=>{
    if (jobType   !== "All" && j.type   !== jobType)   return false
    if (jobStatus !== "All" && j.status !== jobStatus) return false
    if (jobSearch && !j.company.toLowerCase().includes(jobSearch.toLowerCase()) &&
        !j.role.toLowerCase().includes(jobSearch.toLowerCase())) return false
    return true
  })

  return (
    <div>
      {/* Filters */}
      <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap", alignItems:"center" }}>
        <input value={jobSearch} onChange={e=>setJobSearch(e.target.value)} placeholder="Search company or role…"
          style={{ background:inBg, border:`1px solid ${bdr}`, borderRadius:8, padding:"7px 14px", color:txt, fontSize:13, outline:"none", minWidth:200 }}/>
        <select value={jobType} onChange={e=>setJobType(e.target.value)}
          style={{ background:selBg, border:`1px solid ${bdr}`, borderRadius:6, padding:"7px 10px", color:sub, fontSize:12, cursor:"pointer" }}>
          {JOB_TYPES.map(t=><option key={t}>{t}</option>)}
        </select>
        <select value={jobStatus} onChange={e=>setJobStatus(e.target.value)}
          style={{ background:selBg, border:`1px solid ${bdr}`, borderRadius:6, padding:"7px 10px", color:sub, fontSize:12, cursor:"pointer" }}>
          {["All","open","rolling","closed"].map(s=><option key={s}>{s}</option>)}
        </select>
        <span style={{ fontSize:12, color:muted, marginLeft:"auto" }}>{filtered.length} roles</span>
      </div>
      {/* Legend */}
      <div style={{ display:"flex", gap:10, marginBottom:14, flexWrap:"wrap" }}>
        {[["QR","Quant Researcher","#C17F3A"],["QT","Quant Trader","#10b981"],["QD","Quant Developer","#6366f1"],["SWE","Software Eng","#0ea5e9"]].map(([t,l,c])=>(
          <span key={t} style={{ fontSize:10, color:c, background:`${c}12`, border:`1px solid ${c}30`, padding:"2px 8px", borderRadius:4, fontFamily:"'JetBrains Mono',monospace" }}>{t} · {l}</span>
        ))}
      </div>
      {/* Cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(360px,1fr))", gap:12 }}>
        {filtered.map(j=>{
          const typeColors = { QR:"#C17F3A", QT:"#10b981", QD:"#6366f1", SWE:"#0ea5e9", Risk:"#ec4899", Other:"#94a3b8" }
          const tc  = typeColors[j.type]||"#94a3b8"
          const app = jobApps[j.id]||"—"
          const ac  = JOB_STATE_COLORS[app]||"#475569"
          const sc  = j.status==="open"?"#10b981":j.status==="rolling"?"#C17F3A":"#475569"
          return (
            <div key={j.id} style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"16px 20px", borderLeft:`3px solid ${tc}` }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:8, marginBottom:10 }}>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:4, flexWrap:"wrap" }}>
                    <span style={{ fontSize:10, color:tc, background:`${tc}14`, border:`1px solid ${tc}30`, padding:"2px 7px", borderRadius:4, fontFamily:"'JetBrains Mono',monospace", fontWeight:700 }}>{j.type}</span>
                    <span style={{ fontSize:10, color:sc, fontFamily:"'JetBrains Mono',monospace" }}>● {j.status}</span>
                  </div>
                  <div style={{ fontSize:15, fontWeight:700, color:txt, lineHeight:1.3, marginBottom:3 }}>{j.role}</div>
                  <div style={{ fontSize:13, color:sub }}>{j.company}</div>
                  <div style={{ fontSize:11, color:muted, marginTop:2 }}>📍 {j.location}</div>
                </div>
              </div>
              {j.notes && <div style={{ fontSize:11, color:muted, marginBottom:12, lineHeight:1.5, fontStyle:"italic" }}>{j.notes}</div>}
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <a href={j.link} target="_blank" rel="noreferrer"
                  style={{ fontSize:12, color:tc, textDecoration:"none", border:`1px solid ${tc}35`, padding:"5px 14px", borderRadius:6, background:`${tc}10`, fontWeight:600 }}>Apply →</a>
                <select value={app} onChange={e=>setJobApps(p=>({...p,[j.id]:e.target.value}))}
                  style={{ background:selBg, border:`1px solid ${ac}40`, borderRadius:6, padding:"5px 10px", color:ac, fontSize:11, cursor:"pointer", flex:1 }}>
                  {JOB_STATES.map(s=><option key={s} value={s}>{s==="—"?"Track status…":s}</option>)}
                </select>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
//  MODULE: INTERVIEW PREP (Claude AI)
// ─────────────────────────────────────────────


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: src/components/modules/InterviewPrep.jsx  (when splitting)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: src/components/modules/PracticeHub.jsx
// Unified practice module: Interview Prep + Flashcards in one place
// Two top-level tabs keep all features intact while halving sidebar clutter
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export { JobsTab }
