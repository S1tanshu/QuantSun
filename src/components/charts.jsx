import React from "react"
import { COURSES } from "../data/content"

const QuantReadinessRadar = ({ courseProgress, interviewHistory, T }) => {
  const txt    = T?.text    || "#f1f5f9"
  const sub    = T?.textSub || "#64748b"
  const isDark = (T?.text || "#f1f5f9").startsWith("#f") || (T?.text||"").startsWith("#e")

  const AXES = [
    { label:"Mathematics",    color:"#6366f1", key:"Mathematics" },
    { label:"CS & Prog",      color:"#0ea5e9", key:"cs_prog" },
    { label:"Machine Learning",color:"#10b981",key:"Machine Learning" },
    { label:"Finance",        color:"#C17F3A", key:"Finance & Economics" },
    { label:"Interview",      color:"#ec4899", key:"interview" },
  ]

  const scores = AXES.map(ax => {
    if (ax.key === "cs_prog") {
      const courses = COURSES.filter(c=>c.subject==="Comp Sci"||c.subject==="Programming")
      const done    = courses.filter(c=>courseProgress[c.id]===1).length
      return courses.length ? done/courses.length : 0
    }
    if (ax.key === "interview") {
      if (!interviewHistory.length) return 0
      const avg = interviewHistory.reduce((a,b)=>a+b.score,0)/interviewHistory.length
      return avg/10
    }
    const courses = COURSES.filter(c=>c.subject===ax.key)
    const done    = courses.filter(c=>courseProgress[c.id]===1).length
    return courses.length ? done/courses.length : 0
  })

  const overallScore = Math.round(scores.reduce((a,b)=>a+b,0)/scores.length*100)

  // Pentagon geometry
  const CX=130, CY=115, R=82, N=5
  const angle = i => (i*2*Math.PI/N) - Math.PI/2

  const gridLevels = [0.25,0.5,0.75,1]
  const polyPoints = (vals, scale=1) =>
    vals.map((v,i) => {
      const a=angle(i); const r=v*R*scale
      return `${CX+r*Math.cos(a)},${CY+r*Math.sin(a)}`
    }).join(" ")

  // Score fill polygon
  const fillPoly = scores.map((v,i)=>{
    const a=angle(i); const r=v*R
    return `${CX+r*Math.cos(a)},${CY+r*Math.sin(a)}`
  }).join(" ")

  return (
    <div style={{
      background:T?.cardBg||"rgba(255,255,255,0.04)",
      border:`1px solid ${T?.cardBorder||"rgba(255,255,255,0.08)"}`,
      borderRadius:14, padding:"20px 24px",
      display:"flex", flexDirection:"column", gap:0,
    }}>
      <div style={{fontSize:11,color:sub,textTransform:"uppercase",
        letterSpacing:"0.08em",marginBottom:14,fontFamily:"'JetBrains Mono',monospace"}}>
        ⬡ Quant Readiness Radar
      </div>

      <div style={{display:"flex", alignItems:"center", gap:20, flexWrap:"wrap"}}>
        {/* SVG radar — fluid on mobile, fixed on desktop */}
        <svg width="100%" viewBox="0 0 260 230"
          style={{flexShrink:0, maxWidth:260, overflow:"visible", display:"block"}}>
          <defs>
            <radialGradient id="radar-fill" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#C17F3A" stopOpacity="0.35"/>
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.10"/>
            </radialGradient>
          </defs>

          {/* Grid rings */}
          {gridLevels.map(lvl=>(
            <polygon key={lvl}
              points={polyPoints(Array(N).fill(lvl))}
              fill="none" stroke="rgba(180,90,40,0.45)" strokeWidth={1} strokeDasharray="3,3"/>
          ))}

          {/* Axis spokes */}
          {AXES.map((_,i)=>{
            const a=angle(i)
            return <line key={i}
              x1={CX} y1={CY}
              x2={CX+R*Math.cos(a)} y2={CY+R*Math.sin(a)}
              stroke="rgba(180,90,40,0.35)" strokeWidth={1}/>
          })}

          {/* Score fill */}
          <polygon points={fillPoly}
            fill="url(#radar-fill)"
            stroke="rgba(193,127,58,0.55)" strokeWidth={1.5}
            strokeLinejoin="round"/>

          {/* Score dots */}
          {scores.map((v,i)=>{
            const a=angle(i); const r=v*R
            return <circle key={i}
              cx={CX+r*Math.cos(a)} cy={CY+r*Math.sin(a)} r={4}
              fill={AXES[i].color} stroke="rgba(0,0,0,0.4)" strokeWidth={1}/>
          })}

          {/* Axis labels */}
          {AXES.map((ax,i)=>{
            const a=angle(i), labelR=R+20
            const lx=CX+labelR*Math.cos(a), ly=CY+labelR*Math.sin(a)
            return (
              <g key={i}>
                <text x={lx} y={ly}
                  textAnchor={ Math.abs(Math.cos(a))<0.15 ? "middle" : Math.cos(a)>0 ? "start" : "end" }
                  dominantBaseline="middle"
                  fontSize={8.5} fontWeight={600} fill={ax.color}
                  fontFamily="'JetBrains Mono',monospace">
                  {ax.label}
                </text>
                <text x={lx} y={ly+11}
                  textAnchor={ Math.abs(Math.cos(a))<0.15 ? "middle" : Math.cos(a)>0 ? "start" : "end" }
                  dominantBaseline="middle"
                  fontSize={8} fill={sub} fontFamily="'JetBrains Mono',monospace">
                  {Math.round(scores[i]*100)}%
                </text>
              </g>
            )
          })}

          {/* Centre score */}
          <text x={CX} y={CY-6} textAnchor="middle" fontSize={22} fontWeight={800}
            fill="#C17F3A" fontFamily="'Syne',sans-serif">{overallScore}</text>
          <text x={CX} y={CY+10} textAnchor="middle" fontSize={8} fill={sub}
            fontFamily="'JetBrains Mono',monospace">OVERALL</text>
        </svg>

        {/* Legend + axis breakdown */}
        <div style={{flex:1,minWidth:140,display:"flex",flexDirection:"column",gap:10}}>
          {AXES.map((ax,i)=>(
            <div key={ax.label} style={{display:"flex",flexDirection:"column",gap:3}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontSize:11,color:ax.color,fontFamily:"'JetBrains Mono',monospace",
                  fontWeight:600}}>{ax.label}</span>
                <span style={{fontSize:11,color:sub,fontFamily:"'JetBrains Mono',monospace"}}>
                  {Math.round(scores[i]*100)}%
                </span>
              </div>
              <div style={{height:3,borderRadius:3,background:"rgba(128,128,128,0.12)"}}>
                <div style={{height:"100%",borderRadius:3,background:ax.color,
                  width:`${scores[i]*100}%`,transition:"width 1s ease"}}/>
              </div>
            </div>
          ))}
          <div style={{marginTop:4,fontSize:10,color:sub,lineHeight:1.5}}>
            Complete courses & interviews to grow your radar.
          </div>
        </div>
      </div>
    </div>
  )
}


const TimetableView = ({ blocks, T, isMobile }) => {
  const txt   = T?.text      || "#C8956A"
  const sub   = T?.textSub   || "#8B6250"
  const muted = T?.textMuted || "#5a3828"
  const bg    = T?.cardBg    || "rgba(255,255,255,0.04)"
  const bdr   = T?.cardBorder|| "rgba(180,90,40,0.18)"

  if (isMobile) {
    // Mobile: vertical list
    return (
      <div style={{ display:"flex", flexDirection:"column", gap:0 }}>
        {blocks.map((b, i) => (
          <div key={i} style={{ display:"flex", gap:14, alignItems:"flex-start" }}>
            {/* Timeline line + dot */}
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", flexShrink:0, width:40 }}>
              <div style={{ width:10, height:10, borderRadius:"50%", background:b.color, flexShrink:0, marginTop:14 }}/>
              {i < blocks.length-1 && <div style={{ width:2, flex:1, minHeight:32, background:`linear-gradient(180deg,${b.color}40,transparent)` }}/>}
            </div>
            {/* Block */}
            <div style={{ background:bg, border:`1px solid ${b.color}30`, borderRadius:10, padding:"12px 14px", marginBottom:10, flex:1 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4 }}>
                <span style={{ fontSize:16 }}>{b.icon}</span>
                <div>
                  <div style={{ fontSize:13, fontWeight:700, color:b.color }}>{b.label}</div>
                  <div style={{ fontSize:10, color:muted, fontFamily:"'JetBrains Mono',monospace" }}>{b.time}</div>
                </div>
              </div>
              <div style={{ fontSize:11, color:sub, lineHeight:1.5 }}>{b.detail}</div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Desktop: horizontal timeline (like user's drawing)
  return (
    <div style={{ overflowX:"auto", paddingBottom:8 }}>
      <div style={{ minWidth: blocks.length * 130 + 60, position:"relative", paddingTop:180, paddingBottom:180 }}>

        {/* Horizontal line */}
        <div style={{ position:"absolute", top:"50%", left:20, right:20, height:2, background:`linear-gradient(90deg,rgba(200,149,106,0.15),rgba(200,149,106,0.4),rgba(200,149,106,0.15))`, transform:"translateY(-50%)" }}/>

        {/* 5am label at left */}
        <div style={{ position:"absolute", top:"50%", left:4, transform:"translateY(-50%)", fontSize:11, color:"#C17F3A", fontFamily:"'JetBrains Mono',monospace", fontWeight:700 }}>5am</div>

        {/* Blocks */}
        {blocks.map((b, i) => {
          const x = 60 + i * 130
          const isAbove = b.above

          return (
            <div key={i} style={{ position:"absolute", left:x, top:"50%", transform:"translateY(-50%)" }}>

              {/* Vertical tick */}
              <div style={{ position:"absolute", left:"50%", transform:"translateX(-50%)", width:2, background:`${b.color}60`,
                top: isAbove ? -80 : 14, height:72 }}/>

              {/* Dot on line */}
              <div style={{ position:"absolute", left:"50%", top:0, transform:"translate(-50%,-50%)",
                width:12, height:12, borderRadius:"50%", background:b.color,
                border:"1px solid rgba(180,90,40,0.3)" }}/>

              {/* Card: above or below line */}
              <div style={{
                position:"absolute", left:"50%", transform:"translateX(-50%)",
                top: isAbove ? "auto" : 20,
                bottom: isAbove ? 20 : "auto",
                width:118, background:`${b.color}10`,
                border:`1px solid ${b.color}35`, borderRadius:10,
                padding:"10px 10px",
                display:"flex", flexDirection:"column", alignItems:"center", textAlign:"center",
              }}>
                <div style={{ fontSize:18, marginBottom:4 }}>{b.icon}</div>
                <div style={{ fontSize:10, fontWeight:700, color:b.color, marginBottom:3, fontFamily:"'JetBrains Mono',monospace", lineHeight:1.2 }}>{b.label}</div>
                <div style={{ fontSize:9, color:muted, lineHeight:1.4 }}>{b.detail}</div>
                <div style={{ fontSize:9, color:b.color, fontFamily:"'JetBrains Mono',monospace", marginTop:5, opacity:0.7 }}>{b.time}</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// COMPONENT: MemoryRetentionChart — Ebbinghaus forgetting curve SVG
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const MemoryRetentionChart = ({ courseProgress, lectureProgress, studyLog, T, isMobile }) => {
  const txt   = T?.text      || "#C8956A"
  const sub   = T?.textSub   || "#8B6250"
  const muted = T?.textMuted || "#5a3828"
  const bg    = T?.cardBg    || "rgba(255,255,255,0.04)"
  const bdr   = T?.cardBorder|| "rgba(180,90,40,0.18)"

  const VW = 620   // viewBox width — always full size, SVG scales
  const VH = 300
  const W = VW
  const H = VH
  const PAD = { l:44, r:20, t:24, b:44 }
  const plotW = W - PAD.l - PAD.r
  const plotH = H - PAD.t - PAD.b

  // X: days 0–30 (with compression kink at day 8 → shows as 7 on axis)
  // Map day 0–7 linearly, then 8–30 compressed into remaining 25% of width
  const xForDay = (d) => {
    if (d <= 7) return PAD.l + (d / 7) * plotW * 0.75
    return PAD.l + plotW * 0.75 + ((d - 7) / 23) * plotW * 0.25
  }
  const yForPct = (p) => PAD.t + (1 - p / 100) * plotH

  // Ebbinghaus retention R(t) = e^(-t/S) where S = stability
  // Each revision multiplies stability by ~2.5 and resets to 100%
  // We draw 5 curves representing: no review, after R1, R2, R3, R4
  const decay = (t, S) => Math.round(100 * Math.exp(-t / S))
  const curves = [
    { S:0.9, color:"rgba(200,149,106,0.30)", finalPct:10, label:null },    // no review baseline
    { S:2.5, color:"rgba(200,149,106,0.50)", finalPct:20, label:null },
    { S:6,   color:"#8B9E7A",              finalPct:60, label:"60%" },
    { S:14,  color:"#a0b890",              finalPct:80, label:"80%" },
    { S:28,  color:"#c0d4a8",              finalPct:90, label:"90%" },
  ]

  // Revision markers: day 1, 3, 7, 14 (user's chart style)
  const revisions = [
    { day:1,  label:"1st Revision" },
    { day:3,  label:"2nd Revision" },
    { day:7,  label:"3rd Revision" },
    { day:14, label:"4th Revision" },
  ]

  // Studied topics from courseProgress
  const completedCourses = COURSES.filter(c => courseProgress[c.id] === 1).slice(-4)

  // Generate path for a curve from startDay to endDay
  const curvePath = (startDay, endDay, S, startPct) => {
    const steps = 40
    const pts = []
    for (let i = 0; i <= steps; i++) {
      const d = startDay + (endDay - startDay) * (i / steps)
      const p = startPct * Math.exp(-(d - startDay) / S)
      pts.push(`${xForDay(d)},${yForPct(p)}`)
    }
    return `M ${pts.join(" L ")}`
  }

  // Build segmented curves: each segment decays from 100% (after revision) with increasing stability
  const segments = [
    { from:0, to:1,  S:0.9,  startPct:100 },  // initial decay
    { from:1, to:3,  S:2.5,  startPct:100 },  // after 1st revision
    { from:3, to:7,  S:6,    startPct:100 },  // after 2nd
    { from:7, to:14, S:14,   startPct:100 },  // after 3rd
    { from:14, to:30, S:28,  startPct:100 },  // after 4th
  ]

  // Y axis labels
  const yTicks = [100, 80, 60, 40, 20, 0]
  const xTicks = [0, 1, 2, 3, 4, 5, 6, 7, 30]

  return (
    <div>
      <div style={{ marginBottom:16 }}>
        <div style={{ fontSize:16, fontWeight:700, color:txt, fontFamily:"'Syne',sans-serif", marginBottom:4 }}>Memory Retention Over Time</div>
        <div style={{ fontSize:12, color:sub, lineHeight:1.6 }}>
          Each revision resets retention to 100% and slows the forgetting rate. After 4 revisions, your brain retains ~90% at the 30-day mark.
        </div>
      </div>

      {/* Chart */}
      <div style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:14, padding:"20px 16px" }}>
        <svg width="100%" viewBox={`0 0 ${VW} ${VH}`} style={{ display:"block", overflow:"visible" }}>

          {/* Grid lines */}
          {yTicks.map(p => (
            <g key={p}>
              <line x1={PAD.l} y1={yForPct(p)} x2={W-PAD.r} y2={yForPct(p)}
                stroke="rgba(200,149,106,0.08)" strokeWidth={1} strokeDasharray={p===0?"none":"3,4"}/>
              <text x={PAD.l-6} y={yForPct(p)+1} textAnchor="end" fontSize={9}
                fill={muted} fontFamily="'JetBrains Mono',monospace" dominantBaseline="middle">{p}%</text>
            </g>
          ))}

          {/* Y axis label */}
          <text x={10} y={H/2} textAnchor="middle" fontSize={9} fill={sub}
            fontFamily="'JetBrains Mono',monospace" transform={`rotate(-90,10,${H/2})`}>Memory Retention %</text>

          {/* Decay curve segments — each in their own color getting stronger */}
          {segments.map((seg, i) => {
            const colors = ["rgba(200,149,106,0.35)","rgba(180,160,100,0.55)","#8B9E7A","#a0b890","#c0d4a8"]
            const path = curvePath(seg.from, seg.to, seg.S, seg.startPct)
            return <path key={i} d={path} fill="none" stroke={colors[i]} strokeWidth={2.5} strokeLinecap="round"/>
          })}

          {/* Vertical kink line between day 7 and 30 */}
          {(() => {
            const x1 = xForDay(7) + 8; const x2 = xForDay(8) - 8
            return (
              <g>
                <line x1={x1} y1={PAD.t-10} x2={x1} y2={H-PAD.b+10} stroke="rgba(200,149,106,0.25)" strokeWidth={1} strokeDasharray="3,3"/>
                <text x={(x1+x2)/2} y={PAD.t-2} textAnchor="middle" fontSize={7} fill={muted} fontFamily="'JetBrains Mono',monospace">~</text>
              </g>
            )
          })()}

          {/* Revision vertical markers */}
          {revisions.map((r, i) => {
            const x = xForDay(r.day)
            const isAbove = i % 2 === 0
            return (
              <g key={i}>
                <line x1={x} y1={PAD.t} x2={x} y2={H-PAD.b} stroke={`rgba(193,127,58,0.22)`} strokeWidth={1} strokeDasharray="2,3"/>
                {/* Spike up to mark revision reset */}
                <path d={`M ${x-6},${yForPct(decay(r.day, segments[i]?.S||2)*0.7)} L ${x},${yForPct(100)} L ${x+6},${yForPct(decay(r.day, segments[i]?.S||2)*0.7)}`}
                  fill="none" stroke="rgba(193,127,58,0.6)" strokeWidth={1.5}/>
                <text x={x} y={isAbove ? PAD.t+10 : H-PAD.b-10}
                  textAnchor="middle" fontSize={8} fill="#C17F3A"
                  fontFamily="'JetBrains Mono',monospace">{r.label}</text>
              </g>
            )
          })}

          {/* Retention % labels at day 30 (kink end) */}
          {[["90%","#c0d4a8"],[" 80%","#a0b890"],["60%","#8B9E7A"]].map(([label,color],i) => (
            <text key={i} x={W-PAD.r+2} y={yForPct([90,80,60][i])} fontSize={9} fill={color}
              fontFamily="'JetBrains Mono',monospace" dominantBaseline="middle">{label}</text>
          ))}
          <text x={W-PAD.r+2} y={yForPct(10)} fontSize={9} fill="rgba(200,149,106,0.4)" fontFamily="'JetBrains Mono',monospace" dominantBaseline="middle">10%</text>

          {/* X axis */}
          <line x1={PAD.l} y1={H-PAD.b} x2={W-PAD.r} y2={H-PAD.b} stroke="rgba(200,149,106,0.3)" strokeWidth={1.5}/>
          {/* X arrow */}
          <path d={`M ${W-PAD.r-4},${H-PAD.b-4} L ${W-PAD.r+2},${H-PAD.b} L ${W-PAD.r-4},${H-PAD.b+4}`} fill="none" stroke="rgba(200,149,106,0.4)" strokeWidth={1.5}/>

          {/* X ticks */}
          {xTicks.map(d => (
            <g key={d}>
              <line x1={xForDay(d)} y1={H-PAD.b} x2={xForDay(d)} y2={H-PAD.b+4} stroke="rgba(200,149,106,0.3)" strokeWidth={1}/>
              <text x={xForDay(d)} y={H-PAD.b+13} textAnchor="middle" fontSize={9}
                fill={muted} fontFamily="'JetBrains Mono',monospace">
                {d===30?"30d":d}
              </text>
            </g>
          ))}
          <text x={(W-PAD.r+PAD.l)/2} y={H-2} textAnchor="middle" fontSize={9} fill={sub} fontFamily="'JetBrains Mono',monospace">Time elapsed in days</text>

        </svg>
      </div>

      {/* Studied topics pinned to revision points */}
      {completedCourses.length > 0 && (
        <div style={{ marginTop:16, background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"16px 20px" }}>
          <div style={{ fontSize:11, color:"#C17F3A", fontFamily:"'JetBrains Mono',monospace", marginBottom:12, letterSpacing:"0.06em" }}>YOUR COMPLETED COURSES — schedule these for revision</div>
          <div style={{ display:"grid", gridTemplateColumns:isMobile?"1fr":"1fr 1fr", gap:8 }}>
            {completedCourses.map((c, i) => {
              const revLabel = ["1st Revision","2nd Revision","3rd Revision","4th Revision"][i % 4]
              const revColor = ["#C17F3A","#8B9E7A","#a0b890","#c0d4a8"][i % 4]
              return (
                <div key={c.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 12px", background:"rgba(193,127,58,0.04)", borderRadius:8, border:`1px solid rgba(193,127,58,0.12)` }}>
                  <div style={{ width:8, height:8, borderRadius:"50%", background:revColor, flexShrink:0 }}/>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:11, color:txt, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{c.name}</div>
                    <div style={{ fontSize:9, color:muted, fontFamily:"'JetBrains Mono',monospace" }}>{c.code} · due {revLabel}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Revision schedule guide */}
      <div style={{ marginTop:14, background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"16px 20px" }}>
        <div style={{ fontSize:11, color:muted, fontFamily:"'JetBrains Mono',monospace", marginBottom:12, letterSpacing:"0.06em" }}>OPTIMAL REVISION SCHEDULE</div>
        <div style={{ display:"grid", gridTemplateColumns:isMobile?"1fr 1fr":"1fr 1fr 1fr 1fr", gap:10 }}>
          {[
            { rev:"1st", day:"Day 1",  retention:"~80% → 100%", color:"#C17F3A", note:"Review the same day" },
            { rev:"2nd", day:"Day 3",  retention:"~60% → 100%", color:"#8B9E7A", note:"48 hours later" },
            { rev:"3rd", day:"Day 7",  retention:"~60% → 100%", color:"#a0b890", note:"1 week later" },
            { rev:"4th", day:"Day 14+",retention:"~80–90%",     color:"#c0d4a8", note:"Long-term lock-in" },
          ].map(r=>(
            <div key={r.rev} style={{ background:`${r.color}08`, border:`1px solid ${r.color}25`, borderRadius:8, padding:"10px 12px", textAlign:"center" }}>
              <div style={{ fontSize:11, fontWeight:700, color:r.color, fontFamily:"'JetBrains Mono',monospace", marginBottom:4 }}>{r.rev}</div>
              <div style={{ fontSize:13, fontWeight:800, color:txt, fontFamily:"'Syne',sans-serif" }}>{r.day}</div>
              <div style={{ fontSize:9, color:muted, marginTop:4, lineHeight:1.4 }}>{r.note}</div>
              <div style={{ fontSize:8, color:r.color, marginTop:4, fontFamily:"'JetBrains Mono',monospace" }}>{r.retention}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
//  MODULE: LEARNING PATH
// ─────────────────────────────────────────────

// ─────────────────────────────────────────────
//  MIT OCW SCHEDULES  (lectures + problem sets)
// ─────────────────────────────────────────────

export { QuantReadinessRadar, TimetableView, MemoryRetentionChart }
