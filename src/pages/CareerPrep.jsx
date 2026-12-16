import React, { useState } from "react"
import { InternshipsTab } from "../pages/Internships"
import { JobsTab } from "../pages/Jobs"
import { PracticeHub } from "../pages/Practice"
import { NetworkingTracker } from "../pages/Networking"

const CareerPrep = ({ T, isMobile, aiSettings, githubData = {}, markStudyToday = ()=>{} }) => {
  const [tab, setTab] = useState("practice")
  const sub = T?.textSub  || "#8B6250"
  const bdr = T?.cardBorder|| "rgba(180,90,40,0.18)"
  const TABS = [
    { id:"practice",     label:"◉ Practice"     },
    { id:"networking",   label:"◎ Networking"   },
    { id:"internships",  label:"💼 Internships"  },
    { id:"jobs",         label:"🏢 Jobs"          },
  ]
  return (
    <div>
      <div style={{ display:"flex", gap:4, marginBottom:20, borderBottom:`1px solid ${bdr}`, paddingBottom:0, overflowX:"auto", scrollbarWidth:"none" }}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)}
            style={{ padding:"8px 16px", border:"none", borderRadius:"10px 10px 0 0", cursor:"pointer", flexShrink:0,
              background: tab===t.id ? T?.accentDim||"rgba(193,127,58,0.15)" : "transparent",
              color: tab===t.id ? T?.accent||"#C17F3A" : sub,
              fontSize:11, fontWeight:700, fontFamily:"'JetBrains Mono',monospace",
              borderBottom: tab===t.id ? `2px solid ${T?.accent||"#C17F3A"}` : "2px solid transparent",
              transition:"all 0.18s" }}>
            {t.label}
          </button>
        ))}
      </div>
      {tab === "practice"    && <PracticeHub      T={T} isMobile={isMobile} aiSettings={aiSettings} />}
      {tab === "networking"  && <NetworkingTracker T={T} aiSettings={aiSettings} />}
      {tab === "internships" && <InternshipsTab    T={T} githubData={githubData} />}
      {tab === "jobs"        && <JobsTab           T={T} githubData={githubData} />}
    </div>
  )
}


export { CareerPrep }
