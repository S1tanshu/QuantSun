import React, { useState, useEffect, useRef, useMemo } from "react"
import { SUBJECT_COLORS } from "../lib/theme"
import { useStorage } from "../lib/utils"
import { COURSES as STATIC_COURSES, PREREQS as STATIC_PREREQS, SCHEDULES as STATIC_SCHEDULES, TREE_EDGES } from "../data/content"

const SkillTreeView = ({ courseProgress, onCourseClick, setCourseProgress, T, isDark, aiSettings, githubData = {} }) => {
  const LIVE_COURSES = githubData.courses || STATIC_COURSES
  const PREREQS      = githubData.prereqs    || STATIC_PREREQS
  const SCHEDULES    = githubData.schedules  || STATIC_SCHEDULES
  const SUBJECTS     = ["Mathematics","Comp Sci","Programming","Machine Learning","Finance & Economics"]
  const [activeSubj, setActiveSubj]   = useState("Mathematics")
  const [panelCourse,setPanelCourse]  = useState(null)
  const [showPA,     setShowPA]       = useState(false)
  const [showPath,   setShowPath]     = useState(false)
  const [isFullscreen,setIsFullscreen]= useState(false)
  const [reviewSchedule, setReviewSchedule] = useStorage("review_schedule_v1", {})
  // reviewSchedule[courseId] = "YYYY-MM-DD" (due date)
  const treeRef = useRef(null)

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      treeRef.current?.requestFullscreen().then(()=>setIsFullscreen(true)).catch(()=>{})
    } else {
      document.exitFullscreen().then(()=>setIsFullscreen(false)).catch(()=>{})
    }
  }
  useEffect(()=>{
    const handler = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener("fullscreenchange", handler)
    return ()=>document.removeEventListener("fullscreenchange", handler)
  },[])

  // ── Lecture progress 0–1 from stored "done/total" string ────────────────────
  const lecturePct = (course) => {
    if (courseProgress[course.id] === 1) return 1
    const m = String(course.lectures||"").trim().match(/^(\d+)\/(\d+)$/)
    if (m && +m[2]>0) return Math.min(+m[1]/+m[2], 0.999)
    return courseProgress[course.id]===0.5 ? 0.33 : 0
  }

  // ── Node state ────────────────────────────────────────────────────────────────
  const nodeState = (id) => {
    const p = courseProgress[id]
    if (p===1)   return "done"
    if (p===0.5) return "active"
    return (PREREQS[id]||[]).every(d=>courseProgress[d]===1) ? "avail" : "locked"
  }

  // ── Arc path for circular progress ring (clockwise from top) ─────────────────
  const arcPath = (cx, cy, r, pct) => {
    if (pct<=0) return ""
    if (pct>=1) return `M${cx},${cy-r} A${r},${r},0,1,1,${cx-0.001},${cy-r}Z`
    const angle = pct*2*Math.PI - Math.PI/2
    const laf   = pct>0.5 ? 1 : 0
    const ex    = cx + r*Math.cos(angle)
    const ey    = cy + r*Math.sin(angle)
    return `M${cx},${cy-r} A${r},${r},0,${laf},1,${ex},${ey}`
  }

  // ── Layout for the active subject ────────────────────────────────────────────
  const layout = useMemo(() => {
    const subj    = activeSubj
    const col     = SUBJECT_COLORS[subj]
    const allC    = LIVE_COURSES.filter(c => c.subject===subj)
    const ids     = new Set(allC.map(c=>c.id))
    const edges   = (TREE_EDGES[subj]||[]).filter(([a,b])=>ids.has(a)&&ids.has(b))
    const edgeSet = new Set(edges.map(([a,b])=>`${a}→${b}`))

    // Within-subject in-edges and out-edges from TREE_EDGES
    const children = {}, parents = {}
    allC.forEach(c=>{ children[c.id]=[]; parents[c.id]=[] })
    edges.forEach(([a,b])=>{ children[a].push(b); parents[b].push(a) })

    // Connected = has any TREE_EDGES link
    const inTree  = allC.filter(c=>children[c.id].length>0||parents[c.id].length>0)
    const free    = allC.filter(c=>children[c.id].length===0&&parents[c.id].length===0)

    // Topological depth
    const depth = {}
    const visit=(id,seen=new Set())=>{
      if(id in depth) return depth[id]
      if(seen.has(id)) return 0
      seen.add(id)
      depth[id] = parents[id].length===0 ? 0 : Math.max(...parents[id].map(p=>visit(p,new Set(seen))))+1
      return depth[id]
    }
    inTree.forEach(c=>visit(c.id))

    // Group by depth, sort by P-A first within each level
    const maxD = inTree.length>0 ? Math.max(...inTree.map(c=>depth[c.id])) : -1
    const byLevel = Array.from({length:maxD+1},()=>[])
    inTree.forEach(c=>byLevel[depth[c.id]].push(c))
    byLevel.forEach(lvl=>lvl.sort((a,b)=>(a.priority==="A"?0:1)-(b.priority==="A"?0:1)))

    // SVG sizing
    const nodeR    = (c) => c.priority==="A" ? 30 : c.priority==="B" ? 24 : 20
    const H_SEP    = 72   // horizontal gap between node centres in a row
    const V_SEP    = 110  // vertical gap between depth levels
    const PAD_TOP  = 28
    const svgW_min = 700

    // Compute x per node: distribute evenly per level, centred on svgW
    const positions = {}
    const maxNodesInRow = Math.max(...byLevel.map(l=>l.length),1)
    const svgW = Math.max(svgW_min, maxNodesInRow*H_SEP + 120)

    byLevel.forEach((nodes,d)=>{
      const total = nodes.length
      const rowW  = (total-1)*H_SEP
      const startX= svgW/2 - rowW/2
      nodes.forEach((c,i)=>{
        const r = nodeR(c)
        positions[c.id]={ x:startX+i*H_SEP, y:PAD_TOP+d*V_SEP+r, r, free:false }
      })
    })

    // Free nodes in compact grid at bottom
    const treeH   = PAD_TOP + (maxD+1)*V_SEP + 40
    const FREE_COLS = Math.max(Math.floor((svgW-48) / 90), 3)
    free.forEach((c,i)=>{
      const fr=16
      positions[c.id]={
        x: 40 + (i%FREE_COLS)*90 + fr,
        y: treeH + 36 + Math.floor(i/FREE_COLS)*88 + fr,
        r: fr, free:true
      }
    })

    const freeRows = free.length>0 ? Math.ceil(free.length/FREE_COLS) : 0
    const svgH     = treeH + (freeRows>0 ? 36+freeRows*88+32 : 0) + 32

    // "My path" highlight: ancestors+descendants of the deepest active/done node
    const pathSet = new Set()
    if(showPath){
      const active = inTree.filter(c=>["done","active"].includes(nodeState(c.id)))
      const deepest= active.sort((a,b)=>(depth[b.id]||0)-(depth[a.id]||0))[0]
      if(deepest){
        const up=(id)=>{ pathSet.add(id); parents[id].forEach(up) }
        const dn=(id)=>{ pathSet.add(id); children[id].forEach(dn) }
        up(deepest.id); dn(deepest.id)
      }
    }

    return { col, allC, inTree, free, depth, byLevel, children, parents, edges,
             positions, svgW, svgH, treeH, FREE_COLS, pathSet }
  },[activeSubj, courseProgress, showPath])

  // ── Cycle course status on right-click (from tree) ───────────────────────────
  const cycleStatus = (e, id) => {
    e.preventDefault()
    setCourseProgress(prev=>{
      const curr=prev[id]
      const next=curr===1?0:curr===0.5?1:0.5
      return {...prev,[id]:next}
    })
  }

  // ── Filtered courses list (respects showPA) ───────────────────────────────────
  const visibleIds = useMemo(()=>{
    if(!showPA) return new Set(layout.allC.map(c=>c.id))
    return new Set(layout.allC.filter(c=>c.priority==="A").map(c=>c.id))
  },[layout, showPA])

  const { col, allC, inTree, free, positions, svgW, svgH, treeH, edges,
          children, parents, pathSet } = layout

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div ref={treeRef} style={{display:"flex",gap:0,borderRadius:18,overflow:"hidden",
      background:"linear-gradient(160deg,#05050d 0%,#090916 60%,#06060f 100%)",
      boxShadow:"0 0 0 1px rgba(255,255,255,0.05) inset, 0 32px 80px rgba(0,0,0,0.6)",
      minHeight:500, position:"relative"}}>

      {/* ── Left: tree panel ── */}
      <div style={{flex:1,display:"flex",flexDirection:"column",minWidth:0}}>

        {/* Controls bar */}
        <div style={{display:"flex",alignItems:"center",gap:8,padding:"14px 20px 10px",
          flexWrap:"wrap",borderBottom:"none",
          background:T?.rowBg||"rgba(0,0,0,0.025)"}}>

          {/* Subject tabs */}
          <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
            {SUBJECTS.map(s=>{
              const c=SUBJECT_COLORS[s]
              const active=activeSubj===s
              return (
                <button key={s} onClick={()=>{ setActiveSubj(s); setPanelCourse(null) }}
                  style={{padding:"5px 13px",borderRadius:20,border:`1px solid ${active?c:c+"30"}`,
                    fontSize:10,cursor:"pointer",fontFamily:"'JetBrains Mono',monospace",
                    fontWeight:active?700:400,letterSpacing:"0.06em",
                    background:active?`${c}20`:"transparent",
                    color:active?c:`${c}80`,transition:"all 0.15s"}}>
                  {s}
                </button>
              )
            })}
          </div>

          {/* Separator */}
          <div style={{width:1,height:20,background:"rgba(255,255,255,0.06)",flexShrink:0}}/>

          {/* Filters */}
          <button onClick={()=>setShowPA(v=>!v)}
            style={{padding:"5px 12px",borderRadius:20,border:`1px solid ${showPA?"#C17F3A":"rgba(193,127,58,0.2)"}`,
              fontSize:10,cursor:"pointer",fontFamily:"'JetBrains Mono',monospace",
              background:showPA?"rgba(193,127,58,0.15)":"transparent",
              color:showPA?"#C17F3A":"rgba(193,127,58,0.5)",transition:"all 0.15s"}}>
            ★ Priority A only
          </button>
          <button onClick={()=>setShowPath(v=>!v)}
            style={{padding:"5px 12px",borderRadius:20,border:`1px solid ${showPath?"#6366f1":"rgba(99,102,241,0.2)"}`,
              fontSize:10,cursor:"pointer",fontFamily:"'JetBrains Mono',monospace",
              background:showPath?"rgba(99,102,241,0.15)":"transparent",
              color:showPath?"#818cf8":"rgba(99,102,241,0.5)",transition:"all 0.15s"}}>
            ⬡ My path
          </button>

          {/* Fullscreen toggle */}
          <button onClick={toggleFullscreen}
            title={isFullscreen?"Exit fullscreen":"Fullscreen"}
            style={{padding:"5px 10px",borderRadius:20,border:`1px solid ${T?.border||"rgba(0,0,0,0.08)"}`,
              fontSize:11,cursor:"pointer",background:T?.cardBg||"rgba(255,255,255,0.7)",
              color:"rgba(255,255,255,0.3)",transition:"all 0.15s",lineHeight:1}}>
            {isFullscreen ? "⊠" : "⊡"}
          </button>

          {/* Legend */}
          <div style={{marginLeft:"auto",display:"flex",gap:12,alignItems:"center",
            fontSize:9,fontFamily:"'JetBrains Mono',monospace",color:"#1e3048",flexWrap:"wrap"}}>
            {[["#10b981","Done"],["#C17F3A","Active"],["#94a3b8","Ready"],["#1e293b","Locked"]].map(([c,l])=>(
              <span key={l} style={{display:"flex",alignItems:"center",gap:4}}>
                <span style={{width:7,height:7,borderRadius:"50%",background:c,display:"inline-block"}}/>
                {l}
              </span>
            ))}
            <span style={{color:"#12172a"}}>Right-click node to toggle status</span>
          </div>
        </div>

        {/* SVG canvas */}
        <div style={{overflowY:"auto",overflowX:"auto",flex:1,
          maxHeight:isFullscreen?"calc(100vh - 60px)":"68vh",padding:"0 10px 10px"}}>
          <svg width={svgW} height={svgH} style={{display:"block",overflow:"visible"}}>
            <defs>
              <filter id="nd-done" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
              <filter id="nd-active" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
              <filter id="nd-hover" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>

            {/* ── Standalone separator ── */}
            {free.length>0 && (
              <g>
                <line x1={24} y1={treeH+2} x2={svgW-24} y2={treeH+2}
                  stroke={`${col}18`} strokeWidth={1} strokeDasharray="4 6"/>
                <text x={28} y={treeH+18} fontSize={8} fill={`${col}44`}
                  fontFamily="'JetBrains Mono',monospace" letterSpacing="0.1em">
                  ◦ STANDALONE COURSES (no natural chain)
                </text>
              </g>
            )}

            {/* ── Edges ── */}
            {edges.map(([aid,bid])=>{
              const a=positions[aid], b=positions[bid]
              if(!a||!b) return null
              if(showPA && (!visibleIds.has(aid)||!visibleIds.has(bid))) return null
              const lit  = courseProgress[aid]===1
              const dim  = showPath && pathSet.size>0 && (!pathSet.has(aid)||!pathSet.has(bid))
              const x1=a.x, y1=a.y+a.r+2, x2=b.x, y2=b.y-b.r-2
              const my=(y1+y2)/2
              return (
                <path key={`${aid}→${bid}`}
                  d={`M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`}
                  fill="none"
                  stroke={lit?"#10b981":"#1a2540"}
                  strokeWidth={lit?2:1}
                  opacity={dim?0.08:lit?0.9:0.55}
                />
              )
            })}

            {/* ── Nodes ── */}
            {allC.map(course=>{
              const p   = positions[course.id]; if(!p) return null
              if(showPA && !visibleIds.has(course.id)) return null

              const state   = nodeState(course.id)
              const pct     = lecturePct(course)
              const locked  = state==="locked"
              const r       = p.r
              const isPanel = panelCourse?.id===course.id
              const dimPath = showPath && pathSet.size>0 && !pathSet.has(course.id) && !p.free
              const hasSched= !!SCHEDULES[course.id]

              // Colours
              const nodeBg  = state==="done"  ? "#10b981"
                            : state==="active" ? "#071c14"
                            : locked           ? "#080d18"
                            : "#0e1626"
              const ringC   = state==="done"  ? "#34d399"
                            : state==="active" ? "#10b981"
                            : locked           ? "#111e33"
                            : `${col}55`
              const labelC  = state==="done"  ? "#fff"
                            : locked           ? "#1a2e48"
                            : "#c8d4e8"
              const arcC    = state==="done"  ? "#34d399"
                            : state==="active" ? "#C17F3A"
                            : col
              const glowF   = state==="done"  ? "url(#nd-done)"
                            : state==="active" ? "url(#nd-active)"
                            : isPanel          ? "url(#nd-hover)"
                            : "none"
              const opacity = locked ? 0.4 : dimPath ? 0.15 : 1

              // Short label: order number in its level if connected, else acronym
              const levelIdx= (inTree.includes(course) && layout.byLevel)
                ? layout.byLevel[layout.depth?.[course.id]||0]?.indexOf(course)+1 || "?"
                : "·"
              const insideLabel = state==="done" ? "✓" : p.free ? "" : String(levelIdx)

              // Name label below node (2 words max)
              const words = course.name.split(" ")
              const line1 = words.slice(0,2).join(" ")
              const line2 = words.length>2 ? words.slice(2,4).join(" ")+(words.length>4?"…":"") : null

              // Arc ring params
              const arcR  = r+4
              const ringPct = pct
              const arcD  = arcPath(p.x, p.y, arcR, ringPct)

              return (
                <g key={course.id}
                  style={{cursor:"pointer"}}
                  onClick={()=>setPanelCourse(prev=>prev?.id===course.id?null:course)}
                  onContextMenu={e=>{ e.preventDefault(); if(!locked) cycleStatus(e,course.id) }}>

                  {/* ── Transparent hit-area (ensures full circle is always clickable) ── */}
                  <circle cx={p.x} cy={p.y} r={r+8} fill="transparent"/>

                  <g style={{opacity, transition:"opacity 0.2s"}}>
                    {/* Outer selected ring */}
                    {isPanel && <circle cx={p.x} cy={p.y} r={r+9}
                      fill="none" stroke={col} strokeWidth={1.5} opacity={0.5}/>}

                    {/* Subject ambient ring */}
                    <circle cx={p.x} cy={p.y} r={r+2}
                      fill="none" stroke={col} strokeWidth={0.4}
                      opacity={locked?0.05:0.18}/>

                    {/* Node body */}
                    <circle cx={p.x} cy={p.y} r={r}
                      fill={nodeBg} stroke={ringC} strokeWidth={isPanel?2:1}
                      filter={glowF}/>

                    {/* Arc progress ring */}
                    {arcD && ringPct>0 && (
                      <path d={arcD} fill="none"
                        stroke={arcC} strokeWidth={3}
                        strokeLinecap="round" opacity={0.95}/>
                    )}

                    {/* Order number label */}
                    <text x={p.x} y={p.y+0.5} textAnchor="middle" dominantBaseline="middle"
                      fontSize={p.free?7:r>26?12:10} fontWeight={700} fill={labelC}
                      fontFamily="'JetBrains Mono',monospace" style={{pointerEvents:"none"}}>
                      {insideLabel}
                    </text>

                    {/* Schedule dot */}
                    {hasSched && !locked && (
                      <circle cx={p.x+r-5} cy={p.y-r+5} r={3}
                        fill="#6366f1" stroke="#818cf8" strokeWidth={1}/>
                    )}

                    {/* Name label below node — shown for all nodes */}
                    <text x={p.x} y={p.y+r+12} textAnchor="middle"
                      fontSize={p.free?7:8} fill={locked?"#1a2e48":isPanel?col:"#4a6280"}
                      fontFamily="'DM Sans',sans-serif" fontWeight={isPanel?600:400}
                      style={{pointerEvents:"none"}}>
                      {line1}
                    </text>
                    {line2&&<text x={p.x} y={p.y+r+(p.free?19:22)} textAnchor="middle"
                      fontSize={p.free?7:8} fill={locked?"#1a2e48":"#364d66"}
                      fontFamily="'DM Sans',sans-serif" style={{pointerEvents:"none"}}>
                      {line2}
                    </text>}
                  </g>
                </g>
              )
            })}
          </svg>
        </div>
      </div>

      {/* ── Right: side panel ── */}
      {panelCourse && (()=>{
        const c      = panelCourse
        const state  = nodeState(c.id)
        const locked = state === "locked"
        const pct    = lecturePct(c)
        const col2  = SUBJECT_COLORS[c.subject]
        const deps  = (PREREQS[c.id]||[]).map(id=>LIVE_COURSES.find(x=>x.id===id)).filter(Boolean)
        const unlocks=(TREE_EDGES[c.subject]||[]).filter(([a])=>a===c.id)
          .map(([,b])=>LIVE_COURSES.find(x=>x.id===b)).filter(Boolean)
        const hasSched=!!SCHEDULES[c.id]
        const statusIcon=state==="done"?"✓ Done":state==="active"?"◑ In Progress":state==="avail"?"○ Ready":"🔒 Locked"
        const statusC=state==="done"?"#10b981":state==="active"?"#C17F3A":state==="avail"?"#94a3b8":"#334155"

        return (
          <div style={{
            width:280,flexShrink:0,
            background:T?.panelBg||"rgba(255,255,255,0.9)",
            borderLeft:"none",
            boxShadow:isDark?"-12px 0 40px rgba(0,0,0,0.4)":"-12px 0 40px rgba(0,0,0,0.08)",
            display:"flex",flexDirection:"column",
            overflowY:"auto",
            animation:"qsun-fade 0.18s ease",
          }}>
            {/* Header */}
            <div style={{padding:"20px 20px 16px",borderBottom:"none",
              background:`linear-gradient(180deg,${col2}12 0%,transparent 100%)`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8}}>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:8,color:col2,fontFamily:"'JetBrains Mono',monospace",
                    letterSpacing:"0.12em",marginBottom:4}}>{c.subject.toUpperCase()}</div>
                  <div style={{fontSize:14,fontWeight:700,color:T?.panelText||"#1a1a2e",lineHeight:1.35,
                    fontFamily:"'Syne',sans-serif"}}>{c.name}</div>
                  <div style={{fontSize:10,color:T?.panelMuted||"#64748b",marginTop:4}}>{c.institution}</div>
                </div>
                <button onClick={()=>setPanelCourse(null)}
                  style={{background:"none",border:"none",color:T?.panelMuted||"#64748b",cursor:"pointer",
                    fontSize:16,lineHeight:1,flexShrink:0,paddingTop:2}}>✕</button>
              </div>

              {/* Status + progress */}
              <div style={{marginTop:14,display:"flex",flexDirection:"column",gap:8}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                  <span style={{fontSize:10,color:statusC,fontFamily:"'JetBrains Mono',monospace",
                    fontWeight:700}}>{statusIcon}</span>
                  <span style={{fontSize:9,color:T?.panelMuted||"#64748b",fontFamily:"'JetBrains Mono',monospace"}}>
                    {c.priority==="A"?"★ Priority A":c.priority==="B"?"Priority B":"Priority C"}
                  </span>
                </div>
                {/* Arc progress bar */}
                <div style={{height:3,borderRadius:3,background:T?.trackBg||"rgba(0,0,0,0.08)",overflow:"hidden"}}>
                  <div style={{height:"100%",borderRadius:3,
                    background:state==="done"?"#10b981":state==="active"?`linear-gradient(90deg,#10b981,#C17F3A)`:col2,
                    width:`${Math.round(pct*100)}%`,transition:"width 0.5s ease"}}/>
                </div>
                <div style={{fontSize:9,color:"#1e3048",fontFamily:"'JetBrains Mono',monospace"}}>
                  {Math.round(pct*100)}% lectures complete · {c.lectures}
                </div>
              </div>
            </div>

            {/* Body */}
            <div style={{padding:"16px 20px",display:"flex",flexDirection:"column",gap:14,flex:1}}>

              {/* Locked explanation */}
              {state==="locked" && deps.filter(d=>nodeState(d.id)!=="done").length>0 && (
                <div style={{padding:"10px 12px",borderRadius:9,
                  background:"rgba(239,68,68,0.06)",border:"1px solid rgba(239,68,68,0.15)"}}>
                  <div style={{fontSize:9,color:"#ef4444",fontFamily:"'JetBrains Mono',monospace",
                    letterSpacing:"0.1em",marginBottom:6}}>🔒 COMPLETE FIRST</div>
                  {deps.filter(d=>nodeState(d.id)!=="done").map(d=>(
                    <div key={d.id} onClick={()=>setPanelCourse(d)}
                      style={{display:"flex",alignItems:"center",gap:8,padding:"5px 8px",
                        borderRadius:6,marginBottom:3,cursor:"pointer",
                        background:"rgba(239,68,68,0.04)"}}>
                      <span style={{fontSize:10,color:"#ef4444"}}>○</span>
                      <span style={{fontSize:11,color:"#4a6280",lineHeight:1.3}}>{d.name}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Quick actions */}
              <div style={{display:"flex",gap:6}}>
                <button onClick={()=>!locked && onCourseClick(c)}
                  style={{flex:1,padding:"7px 0",borderRadius:8,
                    border:`1px solid ${locked?T?.rowBorder||"rgba(0,0,0,0.06)":col2+"35"}`,
                    background:locked?T?.rowBg||"rgba(0,0,0,0.025)":`${col2}12`,
                    color:locked?"#1e3048":col2,
                    fontSize:11,cursor:locked?"default":"pointer",fontWeight:600,
                    opacity:locked?0.5:1}}>
                  {locked?"🔒 Locked":hasSched?"📋 Open Schedule":"→ Open Course"}
                </button>
                <button onClick={e=>{ if(!locked||state==="avail") cycleStatus(e,c.id) }}
                  style={{flex:1,padding:"7px 0",borderRadius:8,
                    border:`1px solid ${statusC}35`,background:`${statusC}10`,
                    color:statusC,fontSize:11,cursor:locked?"default":"pointer",fontWeight:600,
                    opacity:locked?0.4:1}}>
                  {state==="done"?"↩ Undo":state==="active"?"✓ Mark Done":state==="avail"?"▶ Start":"—"}
                </button>
              </div>

              {/* Prerequisites */}
              {deps.length>0 && (
                <div>
                  <div style={{fontSize:9,color:"#1e3048",fontFamily:"'JetBrains Mono',monospace",
                    letterSpacing:"0.1em",marginBottom:8}}>PREREQUISITES</div>
                  {deps.map(d=>{
                    const ds=nodeState(d.id)
                    return (
                      <div key={d.id} onClick={()=>setPanelCourse(d)}
                        style={{display:"flex",alignItems:"center",gap:8,padding:"6px 10px",
                          borderRadius:7,background:T?.rowBg||"rgba(0,0,0,0.02)",marginBottom:4,
                          cursor:"pointer",border:`1px solid ${T?.rowBorder||"rgba(0,0,0,0.05)"}`}}>
                        <span style={{fontSize:10,
                          color:ds==="done"?"#10b981":ds==="active"?"#C17F3A":"#334155"}}>
                          {ds==="done"?"✓":ds==="active"?"◑":"○"}
                        </span>
                        <span style={{fontSize:11,color:"#4a6280",lineHeight:1.3}}>{d.name}</span>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Unlocks next */}
              {unlocks.length>0 && (
                <div>
                  <div style={{fontSize:9,color:"#1e3048",fontFamily:"'JetBrains Mono',monospace",
                    letterSpacing:"0.1em",marginBottom:8}}>UNLOCKS NEXT</div>
                  {unlocks.map(d=>(
                    <div key={d.id} onClick={()=>setPanelCourse(d)}
                      style={{display:"flex",alignItems:"center",gap:8,padding:"6px 10px",
                        borderRadius:7,background:T?.rowBg||"rgba(0,0,0,0.02)",marginBottom:4,
                        cursor:"pointer",border:`1px solid ${T?.rowBorder||"rgba(0,0,0,0.05)"}`}}>
                      <span style={{fontSize:10,color:col2}}>→</span>
                      <span style={{fontSize:11,color:"#4a6280",lineHeight:1.3}}>{d.name}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Revision schedule */}
              {(state === "done" || state === "active") && (() => {
                const due = reviewSchedule[c.id]
                const daysLeft = due ? Math.ceil((new Date(due) - new Date()) / 86400000) : null
                const isDue = daysLeft !== null && daysLeft <= 0
                return (
                  <div style={{padding:"10px 12px",borderRadius:9,
                    background:isDue?"rgba(239,68,68,0.06)":due?"rgba(99,102,241,0.06)":T?.rowBg||"rgba(0,0,0,0.025)",
                    border:`1px solid ${isDue?"rgba(239,68,68,0.2)":due?"rgba(99,102,241,0.15)":T?.rowBorder||"rgba(0,0,0,0.06)"}`}}>
                    <div style={{fontSize:9,color:isDue?"#ef4444":"#818cf8",fontFamily:"'JetBrains Mono',monospace",
                      letterSpacing:"0.1em",marginBottom:8}}>
                      {isDue?"🔔 REVIEW DUE":due?"⏰ REVIEW SCHEDULED":"🗓 REVISION SCHEDULE"}
                    </div>
                    {due ? (
                      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8}}>
                        <span style={{fontSize:11,color:isDue?"#ef4444":"#94a3b8"}}>
                          {isDue?`Overdue by ${Math.abs(daysLeft)}d`:`Due in ${daysLeft}d — ${new Date(due).toLocaleDateString("en-GB",{day:"numeric",month:"short"})}`}
                        </span>
                        <button onClick={()=>setReviewSchedule(p=>{const n={...p};delete n[c.id];return n})}
                          style={{fontSize:10,color:"#475569",background:"none",border:"none",cursor:"pointer",padding:0}}>
                          ✕ clear
                        </button>
                      </div>
                    ) : (
                      <div style={{display:"flex",gap:6}}>
                        {[7,14,30].map(days=>(
                          <button key={days} onClick={()=>{
                            const d=new Date(); d.setDate(d.getDate()+days)
                            setReviewSchedule(p=>({...p,[c.id]:d.toISOString().slice(0,10)}))
                          }} style={{flex:1,padding:"5px 0",borderRadius:7,fontSize:10,cursor:"pointer",
                            border:"1px solid rgba(99,102,241,0.2)",
                            background:"rgba(99,102,241,0.08)",color:"#818cf8",fontFamily:"'JetBrains Mono',monospace"}}>
                            +{days}d
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })()}

              {/* External link */}
              {c.link&&c.link.startsWith("http")&&(
                <a href={c.link} target="_blank" rel="noreferrer"
                  style={{display:"block",textAlign:"center",padding:"7px",borderRadius:8,
                    border:`1px solid ${T?.border||"rgba(0,0,0,0.07)"}`,color:T?.textSub||"#64748b",fontSize:11,
                    textDecoration:"none",background:T?.rowBg||"rgba(0,0,0,0.02)"}}>
                  ↗ Open on {c.source}
                </a>
              )}
            </div>
          </div>
        )
      })()}
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: src/components/modules/LearningPath.jsx  (when splitting into separate files)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export { SkillTreeView }
