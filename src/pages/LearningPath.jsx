import React, { useState } from "react"
import { SUBJECT_COLORS, SUBJECT_COLOR_LOOKUP } from "../lib/theme"
import { useStorage } from "../lib/utils"
import { COURSES as STATIC_COURSES, PREREQS as STATIC_PREREQS, SCHEDULES as STATIC_SCHEDULES } from "../data/content"
import { NavIcon } from "../components/NavIcon"
import { CourseDetail } from "../pages/CourseDetail"
import { SkillTreeView } from "../pages/SkillTreeView"

const LearningPath = ({ courseProgress, setCourseProgress, T, user, aiSettings, githubData = {}, markStudyToday = ()=>{} }) => {
  const LIVE_COURSES = githubData.courses || STATIC_COURSES
  const PREREQS      = githubData.prereqs    || STATIC_PREREQS
  const SCHEDULES    = githubData.schedules  || STATIC_SCHEDULES
  const [activeSubj, setActiveSubj] = useState("All")
  const [filterStatus, setFilterStatus] = useState("All")
  const [filterPriority, setFilterPriority] = useState("All")
  const [search, setSearch] = useState("")
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [lectureProgress, setLectureProgress] = useStorage("lecture_progress_v2", {})
  const [viewMode, setViewMode] = useState("grid")  // "grid" | "tree"

  const txt    = T?.text      || "#f1f5f9"
  const sub    = T?.textSub   || "#64748b"
  const muted  = T?.textMuted || "#475569"
  const bg     = T?.cardBg    || "rgba(255,255,255,0.04)"
  const bdr    = T?.cardBorder|| "rgba(255,255,255,0.08)"
  const inBg   = T?.inputBg   || "rgba(255,255,255,0.055)"
  const isDark = (T?.text || "#f1f5f9").startsWith("#f") || (T?.text || "").startsWith("#e")

  const subjects = ["All", ...Object.keys(SUBJECT_COLORS)]

  const filtered = LIVE_COURSES.filter(c => {
    if (activeSubj !== "All" && c.subject !== activeSubj) return false
    const status = courseProgress[c.id]
    if (filterStatus === "Done" && status !== 1) return false
    if (filterStatus === "In Progress" && status !== 0.5) return false
    if (filterStatus === "Not Started" && status && status !== 0) return false
    if (filterStatus === "Ready" && !prereqsDone(c.id, courseProgress)) return false
    if (filterStatus === "Locked" && prereqsDone(c.id, courseProgress)) return false
    if (filterPriority !== "All" && c.priority !== filterPriority) return false
    if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.code.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  // Write today's date to study log whenever user interacts with a course
  const [studyLog, setStudyLog] = useStorage("study_log_v1", {})

  const toggle = (id) => {
    markStudyToday()
    setCourseProgress(prev => {
      const curr = prev[id]
      const next = curr === 1 ? 0.5 : curr === 0.5 ? 0 : 1
      return { ...prev, [id]: next }
    })
  }

  // Prereq helpers
  const prereqsDone = (courseId, progress) => {
    const deps = PREREQS[courseId] || []
    return deps.every(depId => progress[depId] === 1)
  }
  const hasPrereqs = (courseId) => (PREREQS[courseId] || []).length > 0

  const getStatusLabel = (id) => {
    const s = courseProgress[id]
    if (s === 1) return { label:"✓ Done", color:"#10b981" }
    if (s === 0.5) return { label:"◑ Active", color:"#C17F3A" }
    return { label:"○ Start", color:muted }
  }

  // Drill into CourseDetail
  if (selectedCourse) return (
    <CourseDetail
     course={selectedCourse}
      onBack={() => setSelectedCourse(null)}
      lectureProgress={lectureProgress}
      setLectureProgress={setLectureProgress}
      setCourseProgress={setCourseProgress}
      T={T}
      user={user}
      markStudyToday={markStudyToday}
      githubData={githubData}
      aiSettings={aiSettings}
    />
  )

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:12 }}>
          <div>
            <h1 style={{ fontSize:26, fontWeight:700, color:txt, fontFamily:"'Syne', sans-serif", margin:0 }}>Learning Path</h1>
            <p style={{ color:sub, margin:"4px 0 0", fontSize:13 }}>{LIVE_COURSES.length} courses · <span style={{ color:"#818cf8" }}>📋 courses with full schedules</span> open lecture-by-lecture view</p>
          </div>
          {/* View toggle */}
          <div style={{ display:"flex", gap:6, flexShrink:0 }}>
            {[["grid","▦ List"],["tree","skilltree"]].map(([mode, label]) => (
              <button key={mode} onClick={() => setViewMode(mode)}
                style={{ padding:"7px 14px", borderRadius:8, border:"1px solid", fontSize:12, cursor:"pointer",
                  fontFamily:"'JetBrains Mono',monospace", transition:"all 0.18s",
                  display:"flex", alignItems:"center", gap:6,
                  borderColor: viewMode === mode ? "#6366f1" : bdr,
                  background:  viewMode === mode ? "rgba(99,102,241,0.15)" : "transparent",
                  color:       viewMode === mode ? "#818cf8" : muted }}>
                {mode === "tree"
                  ? <><NavIcon id="skilltree" size={14} color={viewMode === "tree" ? "#818cf8" : muted}/> Tree</>
                  : label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── TREE VIEW ── */}
      {viewMode === "tree" && (
        <div>
          <div style={{ fontSize:12, color:sub, marginBottom:14, lineHeight:1.7 }}>
            Each node is a course. Edges trace prerequisite chains. <span style={{ color:"#10b981" }}>Green</span> = done · <span style={{ color:"#C17F3A" }}>Amber</span> = in progress · <span style={{ color:"#e2e8f0" }}>White</span> = ready · <span style={{ color:"#334155" }}>Dim</span> = locked. <span style={{ color:"#818cf8" }}>● Indigo dot</span> = full lecture schedule available.
          </div>
          <SkillTreeView
            courseProgress={courseProgress}
            onCourseClick={(c) => setSelectedCourse(c)}
            setCourseProgress={setCourseProgress}
            T={T} isDark={isDark} aiSettings={aiSettings} githubData={githubData}
          />
        </div>
      )}

      {/* ── GRID VIEW ── */}
      {viewMode === "grid" && (<>
        {/* Subject Tabs */}
        <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap" }}>
          {subjects.map(s => (
            <button key={s} onClick={() => setActiveSubj(s)} style={{ padding:"6px 14px", borderRadius:20, border:"1px solid", fontSize:12, cursor:"pointer", fontFamily:"'JetBrains Mono', monospace", transition:"all 0.2s",
              borderColor: activeSubj === s ? (SUBJECT_COLORS[s] || "#6366f1") : bdr,
              background: activeSubj === s ? (SUBJECT_COLORS[s] ? SUBJECT_COLORS[s] + "20" : "rgba(99,102,241,0.15)") : "transparent",
              color: activeSubj === s ? (SUBJECT_COLORS[s] || "#6366f1") : sub }}>
              {s}
            </button>
          ))}
        </div>

        {/* Filters Row */}
        <div style={{ display:"flex", gap:10, marginBottom:20, alignItems:"center", flexWrap:"wrap" }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search courses..." style={{ background:inBg, border:`1px solid ${bdr}`, borderRadius:8, padding:"7px 12px", color:txt, fontSize:13, outline:"none", minWidth:200 }} />
          {["All","Done","In Progress","Not Started"].map(f => (
            <button key={f} onClick={() => setFilterStatus(f)} style={{ padding:"6px 12px", borderRadius:6, border:"1px solid", fontSize:12, cursor:"pointer",
              borderColor: filterStatus === f ? "#6366f1" : bdr,
              background: filterStatus === f ? "rgba(99,102,241,0.15)" : "transparent",
              color: filterStatus === f ? "#818cf8" : sub }}>{f}</button>
          ))}
          {["All","A","B"].map(p => (
            <button key={p} onClick={() => setFilterPriority(p)} style={{ padding:"6px 12px", borderRadius:6, border:"1px solid", fontSize:12, cursor:"pointer",
              borderColor: filterPriority === p ? "#C17F3A" : bdr,
              background: filterPriority === p ? "rgba(193,127,58,0.15)" : "transparent",
              color: filterPriority === p ? "#C17F3A" : sub }}>P-{p}</button>
          ))}
          <span style={{ fontSize:12, color:muted, marginLeft:"auto" }}>{filtered.length} courses</span>
        </div>

        {/* Course Grid */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(320px, 1fr))", gap:12 }}>
          {filtered.map(c => {
            const { label, color } = getStatusLabel(c.id)
            const subjColor = SUBJECT_COLOR_LOOKUP[c.subject] || "#64748b"
            const hasSched = !!SCHEDULES[c.id]
            return (
              <div key={c.id} style={{ background:bg, border:`1px solid ${hasSched ? "rgba(99,102,241,0.22)" : bdr}`, borderRadius:10, padding:"14px 16px", display:"flex", flexDirection:"column", gap:8 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                  <div style={{ flex:1, minWidth:0 }}>
                    <span style={{ fontSize:10, color:subjColor, fontFamily:"'JetBrains Mono', monospace", textTransform:"uppercase", letterSpacing:"0.06em" }}>{c.subject}</span>
                    <button onClick={() => setSelectedCourse(c)} style={{ display:"block", fontSize:14, fontWeight:600, color:hasSched ? "#818cf8" : txt, marginTop:2, lineHeight:1.3, background:"none", border:"none", padding:0, cursor:"pointer", textAlign:"left" }}>
                      {hasSched && <span style={{ fontSize:10, color:"#6366f1", marginRight:4 }}>📋</span>}
                      {c.name}
                    </button>
                    <div style={{ fontSize:11, color:sub, marginTop:2 }}>{c.institution} · {c.source}</div>
                    {(PREREQS[c.id] || []).length > 0 && (
                      <div style={{ marginTop:4, display:"flex", gap:4, flexWrap:"wrap" }}>
                        {prereqsDone(c.id, courseProgress)
                          ? <span style={{ fontSize:9, color:"#10b981", background:"rgba(16,185,129,0.1)", border:"1px solid rgba(16,185,129,0.2)", padding:"1px 6px", borderRadius:3 }}>✓ prereqs done</span>
                          : (PREREQS[c.id]||[]).slice(0,2).map(depId => {
                              const dep = LIVE_COURSES.find(x => x.id === depId)
                              return dep ? <span key={depId} style={{ fontSize:9, color:"#C17F3A", background:"rgba(193,127,58,0.08)", border:"1px solid rgba(193,127,58,0.2)", padding:"1px 6px", borderRadius:3 }}>🔒 {dep.code}</span> : null
                            })
                        }
                      </div>
                    )}
                  </div>
                  <span style={{ fontSize:10, color: c.priority === "A" ? "#C17F3A" : sub, border:"1px solid", borderColor: c.priority === "A" ? "rgba(193,127,58,0.3)" : "rgba(100,116,139,0.2)", padding:"2px 6px", borderRadius:4, whiteSpace:"nowrap" }}>P-{c.priority}</span>
                </div>

                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                 
                  {(() => {
                    const total = parseInt(c.lectures?.split("/")?.[1])
                    const done = Object.keys(lectureProgress)
                     .filter(k => k.startsWith(`${c.id}_l`) && lectureProgress[k] === 1).length
                   return (
                     <span style={{ fontSize:11, color:sub, fontFamily:"'JetBrains Mono', monospace" }}>
                      📹 {total ? `${done}/${total}` : c.lectures}
                     </span>
                    )
                  })()}

                  <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                    {c.link && c.link.startsWith("http") && (
                      <a href={c.link} target="_blank" rel="noreferrer" style={{ fontSize:11, color:"#6366f1", textDecoration:"none" }}>Course →</a>
                    )}
                    <button onClick={() => toggle(c.id)} style={{ fontSize:11, color, background:"transparent", border:`1px solid ${color}30`, padding:"3px 10px", borderRadius:4, cursor:"pointer", fontFamily:"'JetBrains Mono', monospace" }}>
                      {label}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </>)}
    </div>
  )
}

// ─────────────────────────────────────────────
//  MODULE: COMPETITION TRACKER
// ─────────────────────────────────────────────


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: src/components/modules/CompetitionTracker.jsx  (when splitting)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export { LearningPath }
