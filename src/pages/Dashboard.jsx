import React, { useState } from "react"
import { SUBJECT_COLORS } from "../lib/theme"
import { daysUntil, formatDate, useStorage } from "../lib/utils"
import { COURSES as STATIC_COURSES, COMPETITIONS as STATIC_COMPETITIONS, INTERNSHIPS as STATIC_INTERNSHIPS, SCHEDULES as STATIC_SCHEDULES } from "../data/content"
import { PLATFORMS } from "../data/firms"
import { QuantReadinessRadar, TimetableView, MemoryRetentionChart } from "../components/charts"

const Dashboard = ({ courseProgress, bookmarks, compStatus, T, onStartTour, navigate, isMobile, githubData = {} }) => {
  // Live content from the backend API, with the bundled static data as fallback
  const COURSES      = githubData.courses      || STATIC_COURSES
  const COMPETITIONS = githubData.competitions || STATIC_COMPETITIONS
  const INTERNSHIPS  = githubData.internships  || STATIC_INTERNSHIPS
  const SCHEDULES    = githubData.schedules    || STATIC_SCHEDULES
  const txt   = T?.text      || "#C8956A"
  const sub   = T?.textSub   || "#8B6250"
  const muted = T?.textMuted || "#5a3828"
  const bg    = T?.cardBg    || "rgba(255,255,255,0.04)"
  const bdr   = T?.cardBorder|| "rgba(180,90,40,0.18)"

  const [dashTab, setDashTab]         = useState("overview")   // "overview" | "timetable" | "memory"
  const [ttMode, setTtMode]           = useState(() => [0,6].includes(new Date().getDay()) ? "weekend" : "weekday")

  const [interviewHistory]           = useStorage("interview_history", [])
  const [weeklyGoal, setWeeklyGoal]  = useStorage("weekly_goal_days_v1", 5)
  
  const registeredCount = Object.values(compStatus||{}).filter(s => s === "registered").length
  const competingCount  = Object.values(compStatus).filter(s => s === "competing").length
  const completedCount  = Object.values(compStatus).filter(s => s === "completed").length
  const anyTracked      = registeredCount + competingCount + completedCount > 0
  const [reviewSchedule]             = useStorage("review_schedule_v1", {})
  const [contacts]                   = useStorage("networking_contacts_v1", [])
  const [studyLog]                   = useStorage("study_log_v1", {})
  const [lectureProgress]            = useStorage("lecture_progress_v2", {})

  const completed    = COURSES.filter(c => courseProgress[c.id] === 1).length
  const inProgress   = COURSES.filter(c => courseProgress[c.id] === 0.5).length
  const totalCourses = COURSES.length
  const todayKey     = new Date().toISOString().slice(0, 10)

  const streak = (() => {
    let count = 0; let d = new Date()
    while (true) { const k=d.toISOString().slice(0,10); if(!studyLog[k]) break; count++; d.setDate(d.getDate()-1) }
    return count
  })()
  const totalStudyDays = Object.keys(studyLog).length
  const studiedToday   = !!studyLog[todayKey]
  const weekStart = (() => { const d=new Date(); const day=d.getDay(); d.setDate(d.getDate()-(day===0?6:day-1)); return d.toISOString().slice(0,10) })()
  const weekDays = Object.keys(studyLog).filter(k=>k>=weekStart).length
  const monthPrefix = new Date().toISOString().slice(0,7)
  const monthDays   = Object.keys(studyLog).filter(k=>k.startsWith(monthPrefix)).length
  const monthInterviews = interviewHistory.filter(h=>h.date&&h.date.includes(new Date().getFullYear().toString())).length
  const subjectStats = Object.entries(SUBJECT_COLORS).map(([subj,color])=>{
    const sc=COURSES.filter(c=>c.subject===subj); const done=sc.filter(c=>courseProgress[c.id]===1).length
    return { subj,color,done,total:sc.length,pct:sc.length?Math.round(done/sc.length*100):0 }
  })
  const upcoming = COMPETITIONS.filter(c=>c.status !=="closed"&&c.deadline&&c.deadline!=="TBA"&&!c.deadline.includes("TBA")&&!c.deadline.includes("Closed")&&!c.deadline.includes("Open")&&!c.deadline.includes("Rolling")&&!c.deadline.includes("Ongoing")&&!c.deadline.includes("Multiple")).map(c=>({...c,days:daysUntil(c.deadline)})).filter(c=>c.days!==null&&c.days>=0).sort((a,b)=>a.days-b.days).slice(0,5)
  const openCount = COMPETITIONS.filter(c=>c.status ==="open").length
  const tbaCount  = COMPETITIONS.filter(c=>c.status ==="tba").length

  // ── Detect which courses the user is actively working on ──────────────────
  const activeMathCourse   = COURSES.find(c=>c.subject==="Mathematics"&&courseProgress[c.id]===0.5) || COURSES.find(c=>c.id==="m0")
  const activeProbCourse   = COURSES.find(c=>(c.subject==="Mathematics"||c.subject==="Comp Sci")&&c.name.toLowerCase().includes("prob")&&courseProgress[c.id]===0.5) || COURSES.find(c=>c.id==="c1")
  const activeProgCourse   = COURSES.find(c=>c.subject==="Programming"&&courseProgress[c.id]===0.5) || COURSES.find(c=>c.id==="p6")
  const activeCSCourse     = COURSES.find(c=>c.subject==="Comp Sci"&&courseProgress[c.id]===0.5) || COURSES.find(c=>c.id==="c0")
  const activeFinCourse    = COURSES.find(c=>c.subject==="Finance & Economics"&&courseProgress[c.id]===0.5) || COURSES.find(c=>c.id==="f0")

  // Tab bar
  const TABS = [
    { id:"overview",   label:"Overview",      icon:"◈" },
    { id:"timetable",  label:"Timetable",     icon:"⏱" },
    { id:"memory",     label:"Memory Curve",  icon:"⟁" },
  ]

  // ── Today's Focus — derive the single most actionable thing ─────────────────
  const todayFocus = (() => {
    // 1. Overdue review?
    const today = new Date().toISOString().slice(0,10)
    const overdueIds = Object.entries(reviewSchedule).filter(([,d])=>d<=today).map(([id])=>id)
    if (overdueIds.length) {
      const c = COURSES.find(c=>c.id===overdueIds[0])
      if (c) return { icon:"↻", color:"#ef4444", label:"Review overdue", detail:`${c.name} — revision due`, action:"learning" }
    }
    // 2. In-progress course — next lecture
    const inProgressCourse = COURSES.find(c=>courseProgress[c.id]===0.5)
    if (inProgressCourse) {
      const sched = Object.values(SCHEDULES||{}).find(s=>s.code===inProgressCourse.code)
      if (sched) {
        const done = sched.lectures.filter(l=>lectureProgress[`${inProgressCourse.id}_l${l.n}`]===1).length
        const next = sched.lectures[done]
        if (next) return { icon:"▶", color:T.accent, label:inProgressCourse.code, detail:`Lecture ${next.n}: ${next.title}`, action:"learning" }
      }
      return { icon:"▶", color:T.accent, label:inProgressCourse.code, detail:`Continue: ${inProgressCourse.name}`, action:"learning" }
    }
    // 3. No courses started — cold start
    if (completed === 0 && inProgress === 0) return { icon:"🎯", color:T.accent, label:"Start here", detail:"Open Learning Path → pick your first course", action:"learning", isStart:true }
    // 4. All caught up
    return { icon:"✓", color:"#10b981", label:"You're on track", detail:"No urgent actions — keep your streak going", action:null }
  })()

  return (
    <div style={{ padding:"0 0 40px" }}>

      {/* ── Today's Focus — always at the very top ── */}
      <div onClick={()=>todayFocus.action&&navigate(todayFocus.action)}
        style={{ marginBottom:24, background: T.cardBgHi, border:`1px solid ${todayFocus.color}30`,
          borderRadius:14, padding:"16px 20px", cursor:todayFocus.action?"pointer":"default",
          display:"flex", alignItems:"center", gap:16,
          transition:"border-color 0.2s",
        }}>
        <div style={{ width:44, height:44, borderRadius:12, background:`${todayFocus.color}15`,
          border:`1px solid ${todayFocus.color}30`, display:"flex", alignItems:"center",
          justifyContent:"center", fontSize:20, flexShrink:0 }}>
          {todayFocus.icon}
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:10, color:T.textMuted, fontFamily:"'JetBrains Mono',monospace",
            letterSpacing:"0.10em", textTransform:"uppercase", marginBottom:3 }}>
            Today's Focus
          </div>
          <div style={{ fontSize:15, fontWeight:700, color:todayFocus.color,
            fontFamily:"'Syne',sans-serif", marginBottom:2 }}>{todayFocus.label}</div>
          <div style={{ fontSize:12, color:T.textSub }}>{todayFocus.detail}</div>
        </div>
        {todayFocus.action && (
          <div style={{ fontSize:18, color:`${todayFocus.color}80`, flexShrink:0 }}>→</div>
        )}
      </div>

      {/* ── Empty state — cold start ── */}
      {completed === 0 && inProgress === 0 && (
        <div style={{ marginBottom:24, background:T.cardBg, border:`1px solid ${T.accentBorder}`,
          borderRadius:14, padding:"24px", textAlign:"center" }}>
          <div style={{ fontSize:36, marginBottom:12 }}>⬡</div>
          <div style={{ fontSize:18, fontWeight:800, color:T.textHeading,
            fontFamily:"'Syne',sans-serif", marginBottom:8 }}>Welcome to Quant Sun</div>
          <div style={{ fontSize:13, color:T.textSub, lineHeight:1.7, marginBottom:18, maxWidth:380, margin:"0 auto 18px" }}>
            You haven't started any courses yet. Head to Learning Path to pick your first one — 18.01 Calculus is the recommended starting point for most quant tracks.
          </div>
          <button onClick={()=>navigate("learning")}
            style={{ padding:"10px 28px", borderRadius:10, border:`1px solid ${T.accentBorder}`,
              background:T.accentDim, color:T.accent, fontSize:13, fontWeight:700,
              cursor:"pointer", fontFamily:"'JetBrains Mono',monospace", letterSpacing:"0.06em" }}>
            → Start Learning Path
          </button>
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom:20, display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:12, flexWrap:"wrap" }}>
        <div>
          <h1 style={{ fontSize:26, fontWeight:700, color:txt, fontFamily:"'Syne', sans-serif", margin:0 }}>Mission Control</h1>
          <p style={{ color:sub, margin:"4px 0 0", fontSize:13 }}>
            {new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}
          </p>
        </div>
        <button onClick={onStartTour}
          style={{ padding:"7px 16px", borderRadius:10, border:"1px solid rgba(193,127,58,0.3)",
            background:"rgba(193,127,58,0.08)", color:"#C17F3A", fontSize:11,
            cursor:"pointer", fontFamily:"'JetBrains Mono',monospace", letterSpacing:"0.06em", whiteSpace:"nowrap", flexShrink:0 }}>
          ⬡ Start Tour
        </button>
      </div>

      {/* ── Tab bar ── */}
      <div style={{ display:"flex", gap:6, marginBottom:22, borderBottom:`1px solid ${bdr}`, paddingBottom:0 }}>
        {TABS.map(t => (
          <button key={t.id} onClick={()=>setDashTab(t.id)}
            style={{
              padding:"8px 16px", borderRadius:"10px 10px 0 0", border:"none",
              background: dashTab===t.id ? "rgba(193,127,58,0.12)" : "transparent",
              color: dashTab===t.id ? "#C17F3A" : sub,
              fontSize:12, fontWeight:700, cursor:"pointer",
              borderBottom: dashTab===t.id ? "2px solid #C17F3A" : "2px solid transparent",
              fontFamily:"'JetBrains Mono',monospace", letterSpacing:"0.04em",
              transition:"all 0.18s",
            }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════════
          TAB: OVERVIEW (original dashboard content)
      ══════════════════════════════════════════════════════════════ */}
      {dashTab === "overview" && (<>

        {/* KPI Row */}
        <div style={{ display:"grid", gridTemplateColumns:isMobile?"repeat(2,1fr)":"repeat(4,1fr)", gap:isMobile?10:14, marginBottom:24 }}>
          {[
            { label:"Courses Done",      value:completed,  sub:`/ ${totalCourses} total`,      color:"#C17F3A" },
            { label:"In Progress",       value:inProgress, sub:"active courses",               color:"#6366f1" },
            { label:"Open Competitions", value:openCount,  sub:"apply now",                    color:"#10b981" },
            { label:"Coming Soon",       value:tbaCount,   sub:"competitions TBA",             color:"#0ea5e9" },
            { label:"Study Streak",      value:streak,     sub:studiedToday?"🔥 active today":"study today to continue", color:streak>6?"#C17F3A":streak>2?"#10b981":"#6366f1" },
          ].map(k=>(
            <div key={k.label} style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:isMobile?"12px 14px":"18px 20px" }}>
              <div style={{ fontSize:11, color:muted, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:8, fontFamily:"'JetBrains Mono',monospace" }}>{k.label}</div>
              <div style={{ fontSize:36, fontWeight:800, color:k.color, lineHeight:1, fontFamily:"'Syne',sans-serif" }}>{k.value}</div>
              <div style={{ fontSize:12, color:sub, marginTop:4 }}>{k.sub}</div>
            </div>
          ))}
        </div>

        {/* ── My Competition Participation — visible only once user starts tracking ── */}
        {anyTracked && (
          <div style={{ marginBottom:18, background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"14px 20px" }}>
            <div style={{ fontSize:11, color:muted, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:12, fontFamily:"'JetBrains Mono',monospace" }}>
              ⚡ My Competition Activity
            </div>
            <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
              {[
                { label:"Registered",  count:registeredCount, color:"#6366f1" },
                { label:"Competing",   count:competingCount,  color:"#10b981" },
                { label:"Completed",   count:completedCount,  color:"#C17F3A" },
              ].map(s => (
                <div key={s.label} onClick={() => navigate("competitions")}
                  style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 18px",
                    background:`${s.color}08`, border:`1px solid ${s.color}25`,
                    borderRadius:10, cursor:"pointer", flex:1, minWidth:100 }}>
                  <div style={{ fontSize:28, fontWeight:800, color:s.color, fontFamily:"'Syne',sans-serif", lineHeight:1 }}>{s.count}</div>
                  <div style={{ fontSize:11, color:sub, fontFamily:"'JetBrains Mono',monospace" }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      
        <div style={{ display:"grid", gridTemplateColumns:isMobile?"1fr":"1fr 1fr", gap:18 }}>
          {/* Subject Progress */}
          <div style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"20px 24px" }}>
            <div style={{ fontSize:12, color:muted, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:18, fontFamily:"'JetBrains Mono',monospace" }}>Progress by Subject</div>
            {subjectStats.map(s=>(
              <div key={s.subj} style={{ marginBottom:14 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                  <span style={{ fontSize:13, color:txt }}>{s.subj}</span>
                  <span style={{ fontSize:12, color:s.color, fontFamily:"'JetBrains Mono',monospace" }}>{s.done}/{s.total}</span>
                </div>
                <div style={{ height:4, borderRadius:4, background:"rgba(128,128,128,0.12)", overflow:"hidden" }}>
                  <div style={{ height:"100%", borderRadius:4, background:s.color, width:`${s.pct}%`, transition:"width 1s ease" }}/>
                </div>
              </div>
            ))}
          </div>

          {/* Upcoming Deadlines */}
          <div style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"20px 24px" }}>
            <div style={{ fontSize:12, color:muted, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:18, fontFamily:"'JetBrains Mono',monospace" }}>Upcoming Deadlines</div>
            {upcoming.length===0&&<p style={{color:sub,fontSize:13}}>No imminent deadlines.</p>}
            {upcoming.map(c=>(
              <div key={c.id} style={{ display:"flex", alignItems:"center", gap:12, marginBottom:12, padding:"10px 14px", background:"rgba(128,128,128,0.05)", borderRadius:8, border:"1px solid rgba(128,128,128,0.08)" }}>
                <div style={{ minWidth:44, textAlign:"center" }}>
                  <div style={{ fontSize:22, fontWeight:800, color:c.days<=7?"#ef4444":c.days<=14?"#C17F3A":"#10b981", fontFamily:"'Syne',sans-serif", lineHeight:1 }}>{c.days}</div>
                  <div style={{ fontSize:10, color:muted }}>days</div>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:13, color:txt, fontWeight:600, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{c.name}</div>
                  <div style={{ fontSize:11, color:sub }}>Deadline: {formatDate(c.deadline)}</div>
                </div>
                <a href={c.link} target="_blank" rel="noreferrer" style={{ fontSize:10, color:"#6366f1", textDecoration:"none", border:"1px solid rgba(99,102,241,0.3)", padding:"3px 8px", borderRadius:4, whiteSpace:"nowrap" }}>Apply →</a>
              </div>
            ))}
          </div>
        </div>

        {/* Internship Deadlines */}
        {(()=>{
          const upcomingInterns=INTERNSHIPS.filter(i=>i.status!=="closed").map(i=>({...i,days:daysUntil(i.deadline)})).filter(i=>i.days!==null&&i.days>=0&&i.days<=120).sort((a,b)=>a.days-b.days).slice(0,4)
          if(!upcomingInterns.length) return null
          return (
            <div style={{ marginTop:18, background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"20px 24px" }}>
              <div style={{ fontSize:12, color:muted, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:14, fontFamily:"'JetBrains Mono',monospace" }}>⏰ Internship Deadlines — Next 120 Days</div>
              <div style={{ display:"grid", gridTemplateColumns:`repeat(auto-fill,minmax(${isMobile?"100%":"280px"},1fr))`, gap:10 }}>
                {upcomingInterns.map(i=>(
                  <div key={i.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 14px", background:bg, borderRadius:8, border:`1px solid ${i.days<=14?"rgba(239,68,68,0.25)":bdr}` }}>
                    <div style={{ minWidth:40, textAlign:"center" }}>
                      <div style={{ fontSize:20, fontWeight:800, color:i.days<=14?"#ef4444":i.days<=30?"#C17F3A":"#10b981", fontFamily:"'Syne',sans-serif", lineHeight:1 }}>{i.days}</div>
                      <div style={{ fontSize:9, color:muted }}>days</div>
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:12, color:txt, fontWeight:600, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{i.company}</div>
                      <div style={{ fontSize:10, color:sub, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{i.role}</div>
                    </div>
                    <a href={i.link} target="_blank" rel="noreferrer" style={{ fontSize:10, color:"#6366f1", textDecoration:"none", border:"1px solid rgba(99,102,241,0.3)", padding:"3px 8px", borderRadius:4, whiteSpace:"nowrap", flexShrink:0 }}>Apply →</a>
                  </div>
                ))}
              </div>
            </div>
          )
        })()}

        {/* Radar + Weekly + Monthly */}
        <div style={{ display:"grid", gridTemplateColumns:isMobile?"1fr":"1fr 1fr", gap:18, marginTop:18 }}>
          <QuantReadinessRadar courseProgress={courseProgress} interviewHistory={interviewHistory} T={T}/>
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            {/* Weekly Goal */}
            <div style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:14, padding:"18px 22px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
                <div style={{ fontSize:11,color:muted,textTransform:"uppercase",letterSpacing:"0.08em",fontFamily:"'JetBrains Mono',monospace" }}>📅 Weekly Study Goal</div>
                <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                  <button onClick={()=>setWeeklyGoal(g=>Math.max(1,g-1))} style={{ width:22,height:22,borderRadius:6,border:`1px solid ${bdr}`,background:"transparent",color:sub,cursor:"pointer",fontSize:14,lineHeight:1 }}>−</button>
                  <span style={{ fontSize:13,color:txt,fontWeight:700,fontFamily:"'JetBrains Mono',monospace",minWidth:18,textAlign:"center" }}>{weeklyGoal}</span>
                  <button onClick={()=>setWeeklyGoal(g=>Math.min(7,g+1))} style={{ width:22,height:22,borderRadius:6,border:`1px solid ${bdr}`,background:"transparent",color:sub,cursor:"pointer",fontSize:14,lineHeight:1 }}>+</button>
                  <span style={{ fontSize:11,color:muted }}>days/wk</span>
                </div>
              </div>
              <div style={{ display:"flex", gap:5, marginBottom:10 }}>
                {["M","T","W","T","F","S","S"].map((d,i)=>{
                  const date=new Date(); const dow=date.getDay(); const mon=dow===0?6:dow-1
                  const offset=i-mon; const past=new Date(date); past.setDate(date.getDate()+offset)
                  const k=past.toISOString().slice(0,10); const studied=!!studyLog[k]
                  const isToday=offset===0; const isFuture=offset>0
                  return <div key={i} style={{ flex:1,aspectRatio:"1",borderRadius:8, background:studied?"rgba(16,185,129,0.25)":isToday?"rgba(193,127,58,0.10)":T?.rowBg||"rgba(0,0,0,0.03)", border:`1px solid ${studied?"rgba(16,185,129,0.5)":isToday?"rgba(193,127,58,0.4)":T?.rowBorder||"rgba(0,0,0,0.06)"}`, display:"flex",alignItems:"center",justifyContent:"center", fontSize:9,fontFamily:"'JetBrains Mono',monospace", color:studied?"#10b981":isToday?"#C17F3A":isFuture?T?.textDisabled||"rgba(0,0,0,0.18)":sub }}>{studied?"✓":d}</div>
                })}
              </div>
              <div style={{ height:4,borderRadius:4,background:T?.trackBg||"rgba(0,0,0,0.08)",overflow:"hidden",marginBottom:6 }}>
                <div style={{ height:"100%",borderRadius:4,transition:"width 0.5s ease", background:weekDays>=weeklyGoal?"#10b981":"linear-gradient(90deg,#6366f1,#C17F3A)", width:`${Math.min(weekDays/weeklyGoal,1)*100}%` }}/>
              </div>
              <div style={{ fontSize:11,color:sub }}>{weekDays}/{weeklyGoal} days this week{weekDays>=weeklyGoal&&<span style={{color:"#10b981",marginLeft:8}}>🎯 Goal reached!</span>}</div>
            </div>
            {/* Monthly Report */}
            <div style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:14, padding:"18px 22px", flex:1 }}>
              <div style={{ fontSize:11,color:muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:14,fontFamily:"'JetBrains Mono',monospace" }}>📊 {new Date().toLocaleDateString("en-GB",{month:"long"})} Report</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                {[{label:"Study Days",value:monthDays,color:"#6366f1"},{label:"Interviews",value:monthInterviews,color:"#ec4899"},{label:"Current Streak",value:`${streak}d`,color:"#C17F3A"},{label:"Total Sessions",value:totalStudyDays,color:"#10b981"}].map(s=>(
                  <div key={s.label} style={{ background:bg,borderRadius:10,padding:"10px 12px",border:`1px solid ${bdr}` }}>
                    <div style={{ fontSize:20,fontWeight:800,color:s.color,fontFamily:"'Syne',sans-serif",lineHeight:1 }}>{s.value}</div>
                    <div style={{ fontSize:10,color:muted,marginTop:3 }}>{s.label}</div>
                  </div>
                ))}
              </div>
              <button onClick={()=>navigate&&navigate("interview")} style={{ marginTop:12,width:"100%",padding:"8px 0",borderRadius:8, border:"1px solid rgba(236,72,153,0.2)",background:"rgba(236,72,153,0.06)", color:"#ec4899",fontSize:11,cursor:"pointer",fontFamily:"'JetBrains Mono',monospace" }}>→ Practice Interview Questions</button>
            </div>
          </div>
        </div>

        {/* Action Items */}
        {(()=>{
          const today=new Date().toISOString().slice(0,10)
          const reviewsDue=Object.entries(reviewSchedule).filter(([,due])=>due<=today).map(([id])=>COURSES.find(c=>c.id===id)).filter(Boolean)
          const followUps=contacts.filter(c=>{ if(!c.date||c.status ==="Closed") return false; return Math.floor((new Date()-new Date(c.date))/86400000)>=21&&["Connected","Messaged","Replied"].includes(c.status) })
          if(!reviewsDue.length&&!followUps.length) return null
          return (
            <div style={{ marginTop:18, background:bg, border:"1px solid rgba(193,127,58,0.18)", borderRadius:12, padding:"18px 22px" }}>
              <div style={{ fontSize:11, color:"#C17F3A", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:14, fontFamily:"'JetBrains Mono',monospace" }}>🔔 Action Items</div>
              <div style={{ display:"grid", gridTemplateColumns:isMobile?"1fr":"1fr 1fr", gap:14 }}>
                {reviewsDue.length>0&&<div>
                  <div style={{ fontSize:10,color:muted,marginBottom:8 }}>📚 Course Reviews Due ({reviewsDue.length})</div>
                  {reviewsDue.slice(0,4).map(c=>(<div key={c.id} onClick={()=>navigate&&navigate("learning")} style={{ display:"flex",alignItems:"center",gap:8,padding:"6px 10px",background:"rgba(239,68,68,0.05)",borderRadius:8,marginBottom:5,border:"1px solid rgba(239,68,68,0.12)",cursor:"pointer" }}><span style={{fontSize:10,color:"#ef4444"}}>↻</span><span style={{fontSize:11,color:txt,flex:1,minWidth:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.name}</span><span style={{fontSize:9,color:"#ef4444",fontFamily:"'JetBrains Mono',monospace",flexShrink:0}}>overdue</span></div>))}
                  {reviewsDue.length>4&&<div style={{fontSize:10,color:muted}}>+{reviewsDue.length-4} more</div>}
                </div>}
                {followUps.length>0&&<div>
                  <div style={{ fontSize:10,color:muted,marginBottom:8 }}>🤝 Follow-up Needed ({followUps.length})</div>
                  {followUps.slice(0,4).map(c=>{ const ds=Math.floor((new Date()-new Date(c.date))/86400000); return (<div key={c.id} onClick={()=>navigate&&navigate("networking")} style={{ display:"flex",alignItems:"center",gap:8,padding:"6px 10px",background:"rgba(193,127,58,0.05)",borderRadius:8,marginBottom:5,border:"1px solid rgba(193,127,58,0.12)",cursor:"pointer" }}><span style={{fontSize:10,color:"#C17F3A"}}>→</span><div style={{flex:1,minWidth:0}}><div style={{fontSize:11,color:txt,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.name}</div><div style={{fontSize:9,color:muted}}>{c.firm}</div></div><span style={{fontSize:9,color:"#C17F3A",fontFamily:"'JetBrains Mono',monospace",flexShrink:0}}>{ds}d ago</span></div>) })}
                  {followUps.length>4&&<div style={{fontSize:10,color:muted}}>+{followUps.length-4} more</div>}
                </div>}
              </div>
            </div>
          )
        })()}

        {/* ── Flow Card — horizontal timeline matching user's drawing ── */}
        {(() => {
          const FLOW_STEPS = [
            { icon:"📖", label:"Skim\nTopic",    desc:"Scan structure first",          color:"#7a6050" },
            { icon:"▶",  label:"Watch\nLecture", desc:"Stay focused, note gaps",       color:"#7a6050" },
            { icon:"📚", label:"Read\nChapter",  desc:"Tie lecture to text",           color:"#7a6050" },
            { icon:"✏",  label:"2–3\nProblems",  desc:"Solve without peeking",         color:"#7a6050" },
            { icon:"🔍", label:"Analyse\nErrors", desc:"Why did it fail or work?",     color:"#7a6050" },
            { icon:"🧠", label:"Recall &\nNotes", desc:"Write from memory. This sticks",color:"#C8956A" },
          ]
          const n = FLOW_STEPS.length
          // SVG layout
          const SVG_W = 620, SVG_H = 180
          const L = 30, R = SVG_W - 30
          const lineY = 100
          const step = (R - L) / (n - 1)
          const xs = FLOW_STEPS.map((_, i) => L + i * step)

          return (
            <div style={{ marginTop:18, background:bg, border:`1px solid rgba(180,90,40,0.22)`, borderRadius:14, padding:"20px 20px 16px" }}>
              <div style={{ fontSize:11, color:"#C8956A", textTransform:"uppercase", letterSpacing:"0.10em", fontFamily:"'JetBrains Mono',monospace", marginBottom:14 }}>✦ Study Flow — Optimal Learning Order</div>
              <div style={{ overflowX:"auto" }}>
                <svg width="100%" viewBox={`0 0 ${SVG_W} ${SVG_H}`} style={{ display:"block", minWidth:360 }}>

                  {/* Horizontal line */}
                  <line x1={L} y1={lineY} x2={R} y2={lineY}
                    stroke="rgba(180,90,40,0.35)" strokeWidth={2}/>
                  {/* Arrow tip */}
                  <path d={`M ${R-6},${lineY-5} L ${R+4},${lineY} L ${R-6},${lineY+5}`}
                    fill="none" stroke="rgba(180,90,40,0.45)" strokeWidth={2}/>

                  {FLOW_STEPS.map((s, i) => {
                    const x = xs[i]
                    const isAbove = i % 2 === 0  // alternating above/below like the drawing
                    const cardY = isAbove ? lineY - 82 : lineY + 18
                    const tickTop = isAbove ? lineY - 14 : lineY + 2
                    const tickH = 14

                    return (
                      <g key={i}>
                        {/* Tick mark from line */}
                        <line x1={x} y1={tickTop} x2={x} y2={tickTop + tickH}
                          stroke="rgba(180,90,40,0.45)" strokeWidth={1.5}/>

                        {/* Dot on line */}
                        <circle cx={x} cy={lineY} r={4}
                          fill="#110703" stroke="rgba(180,90,40,0.65)" strokeWidth={2}/>

                        {/* Icon */}
                        <text x={x} y={isAbove ? cardY + 14 : cardY + 14}
                          textAnchor="middle" fontSize={16} dominantBaseline="middle">{s.icon}</text>

                        {/* Label (2 lines via tspan) */}
                        {s.label.split("\n").map((line, li) => (
                          <text key={li} x={x} y={isAbove ? cardY + 30 + li * 13 : cardY + 30 + li * 13}
                            textAnchor="middle" fontSize={9.5} fontWeight={700}
                            fill="#C8956A" fontFamily="'JetBrains Mono',monospace">{line}</text>
                        ))}

                        {/* Step desc */}
                        <text x={x} y={isAbove ? cardY + 58 : cardY + 58}
                          textAnchor="middle" fontSize={8} fill="rgba(139,98,80,0.85)"
                          fontFamily="'JetBrains Mono',monospace">{s.desc.length > 18 ? s.desc.slice(0,18)+"…" : s.desc}</text>

                        {/* Step number */}
                        <text x={x} y={isAbove ? lineY - 20 : lineY + 18}
                          textAnchor="middle" fontSize={8} fill="rgba(180,90,40,0.5)"
                          fontFamily="'JetBrains Mono',monospace">{i+1}</text>
                      </g>
                    )
                  })}

                </svg>
              </div>
            </div>
          )
        })()}

        {/* Quick Links */}
        <div style={{ marginTop:18, background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"16px 24px" }}>
          <div style={{ fontSize:12, color:muted, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:12, fontFamily:"'JetBrains Mono',monospace" }}>Quick Access Platforms</div>
          <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
            {PLATFORMS.slice(0,7).map(p=>(
              <a key={p.name} href={p.url} target="_blank" rel="noreferrer" style={{ fontSize:12, color:sub, textDecoration:"none", background:bg, border:`1px solid ${bdr}`, padding:"6px 12px", borderRadius:6, transition:"all 0.2s", display:"inline-block" }}
                onMouseEnter={e=>{e.target.style.color="#C8956A";e.target.style.borderColor="rgba(180,90,40,0.4)"}}
                onMouseLeave={e=>{e.target.style.color=sub;e.target.style.borderColor=bdr}}>
                {p.name}
              </a>
            ))}
          </div>
        </div>
      </>)}

      {/* ══════════════════════════════════════════════════════════════
          TAB: TIMETABLE
      ══════════════════════════════════════════════════════════════ */}
      {dashTab === "timetable" && (<>
        {/* Weekday / Weekend toggle */}
        <div style={{ display:"flex", gap:8, marginBottom:24, alignItems:"center" }}>
          {["weekday","weekend"].map(m=>(
            <button key={m} onClick={()=>setTtMode(m)}
              style={{ padding:"7px 20px", borderRadius:20, border:`1px solid ${ttMode===m?"rgba(193,127,58,0.5)":bdr}`,
                background:ttMode===m?"rgba(193,127,58,0.12)":"transparent",
                color:ttMode===m?"#C17F3A":sub, fontSize:12, fontWeight:700,
                cursor:"pointer", fontFamily:"'JetBrains Mono',monospace",
                letterSpacing:"0.06em", transition:"all 0.18s" }}>
              {m==="weekday"?"⚡ Weekdays":"🌿 Weekends"}
            </button>
          ))}
          <span style={{ fontSize:11, color:muted, fontFamily:"'JetBrains Mono',monospace" }}>
            {new Date().toLocaleDateString("en-GB",{weekday:"long"})} — {[0,6].includes(new Date().getDay())?"Weekend":"Weekday"}
          </span>
        </div>

        {/* Heading */}
        <div style={{ fontSize:22, fontWeight:800, color:txt, fontFamily:"'Syne',sans-serif", marginBottom:24, fontStyle:"italic" }}>
          A Hopeful Plan · {ttMode==="weekday"?"Weekdays":"Weekends"}
        </div>

        {ttMode === "weekday" && (() => {
          const blocks = [
            { time:"5:00 AM",  above:true,  icon:"📋", label:"Review Yesterday's Notes",  detail:"1 hr — reinforce what you learned before new input", color:"#C17F3A" },
            { time:"6:00 AM",  above:false, icon:"📐", label: activeMathCourse?.code||"18.01",    detail:`${activeMathCourse?.name||"Single Variable Calculus"} · 2–3 hr`, color:"#6366f1" },
            { time:"9:00 AM",  above:true,  icon:"🎲", label: activeProbCourse?.code||"6.041",    detail:`${activeProbCourse?.name||"Probabilistic Systems Analysis"} · 2–3 hr`, color:"#ec4899" },
            { time:"12:00 PM", above:false, icon:"💻", label: activeProgCourse?.code||"Python",   detail:`${activeProgCourse?.name||"Python Programming"} · 2–3 hr`, color:"#10b981" },
            { time:"3:00 PM",  above:true,  icon:"🖥",  label: activeCSCourse?.code||"6.042J",    detail:`${activeCSCourse?.name||"Mathematics for Computer Science"} · 2 hr`, color:"#0ea5e9" },
            { time:"5:00 PM",  above:false, icon:"📈", label: activeFinCourse?.code||"ECON 252",  detail:`${activeFinCourse?.name||"Financial Theory"} · 2 hr`, color:"#f97316" },
            { time:"7:00 PM",  above:true,  icon:"📖", label:"Reading Session",             detail:"2–3 hr — textbook chapter for tomorrow's lecture", color:"#8b5cf6" },
            { time:"9:00 PM",  above:false, icon:"📝", label:"Today's Notes",               detail:"30 min — review and clean up what you captured today", color:"#14b8a6" },
            { time:"9:30 PM",  above:true,  icon:"🧠", label:"Recall",                      detail:"30 min — close everything, write from memory", color:"#C17F3A" },
          ]
          return <TimetableView blocks={blocks} T={T} isMobile={isMobile} />
        })()}

        {ttMode === "weekend" && (() => {
          const blocks = [
            { time:"5:00 AM",  above:true,  icon:"📋", label:"Review Yesterday's Notes",         detail:"1 hr — start with active recall before anything else", color:"#C17F3A" },
            { time:"6:00 AM",  above:false, icon:"📐", label:"Maths Problem Solving",             detail:`${activeMathCourse?.name||"Calculus"} — do 5–10 problems, no peeking`, color:"#6366f1" },
            { time:"8:00 AM",  above:true,  icon:"🎲", label:"Probability Problem Solving",       detail:`${activeProbCourse?.name||"Stat 110"} — work through problem sets`, color:"#ec4899" },
            { time:"10:00 AM", above:false, icon:"💻", label:"Programming — Model Systems",       detail:"Code a simulation of what you studied in probability this week", color:"#10b981" },
            { time:"1:00 PM",  above:true,  icon:"🖥",  label:"Computer Science / Architecture",  detail:activeProbCourse?.name||"Revision and synthesis across CS courses", color:"#0ea5e9" },
            { time:"3:00 PM",  above:false, icon:"✍",  label:"Maths Assumptions Journal",         detail:"Write every implicit assumption you made when solving this week's problems", color:"#f97316" },
            { time:"4:30 PM",  above:true,  icon:"📖", label:"Linear Algebra / Calculus II",      detail:"Reinforce the mathematical foundations underneath everything else", color:"#8b5cf6" },
            { time:"6:00 PM",  above:false, icon:"🧠", label:"Recall & Make Notes",               detail:"30 min — summarise the entire week in your own words", color:"#C17F3A" },
          ]
          return <TimetableView blocks={blocks} T={T} isMobile={isMobile} />
        })()}

        {/* Flow reminder at bottom of timetable */}
        <div style={{ marginTop:24, background:bg, border:"1px solid rgba(193,127,58,0.15)", borderRadius:12, padding:"14px 18px" }}>
          <div style={{ fontSize:10, color:"#C17F3A", fontFamily:"'JetBrains Mono',monospace", marginBottom:8, letterSpacing:"0.08em" }}>✦ FLOW — within each study block follow this sequence</div>
          <div style={{ display:"flex", alignItems:"center", gap:4, flexWrap:"wrap", fontSize:11, color:sub }}>
            {["Skim Topic","Watch Lecture","Read Book","Do 2–3 Problems","Analyse Errors","Recall & Notes"].map((s,i,a)=>(
              <span key={s} style={{ display:"flex", alignItems:"center", gap:4 }}>
                <span style={{ color:txt }}>{s}</span>
                {i<a.length-1&&<span style={{color:"rgba(193,127,58,0.4)"}}>→</span>}
              </span>
            ))}
          </div>
        </div>
      </>)}

      {/* ══════════════════════════════════════════════════════════════
          TAB: MEMORY CURVE
      ══════════════════════════════════════════════════════════════ */}
      {dashTab === "memory" && (
        <MemoryRetentionChart courseProgress={courseProgress} lectureProgress={lectureProgress} studyLog={studyLog} T={T} isMobile={isMobile} />
      )}

    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// COMPONENT: TimetableView — horizontal timeline
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export { Dashboard }
