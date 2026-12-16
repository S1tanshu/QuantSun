import React, { useState, useEffect, useRef } from "react"
import mammoth from "mammoth"
import { SUBJECT_COLOR_LOOKUP } from "../lib/theme"
import { useStorage } from "../lib/utils"
import { callAI } from "../lib/ai"
import { OCW, SCHEDULES } from "../data/content"

const CourseTutor = ({ course, sched, aiSettings, T }) => {
  const [open, setOpen]       = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput]     = useState("")
  const [loading, setLoading] = useState(false)
  const bottomRef             = useRef(null)

  const txt  = T?.text      || "#f1f5f9"
  const sub  = T?.textSub   || "#64748b"
  const muted= T?.textMuted || "#475569"
  const bg   = T?.cardBg    || "rgba(20,8,4,0.98)"
  const bdr  = T?.cardBorder|| "rgba(255,255,255,0.08)"
  const inBg = T?.inputBg   || "rgba(255,255,255,0.06)"

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:"smooth" })
  }, [messages])

  const send = async () => {
    const q = input.trim()
    if (!q || loading) return
    if (!aiSettings?.key) {
      setMessages(prev => [...prev,
        { role:"user", text:q },
        { role:"ai", text:"⚙ No AI key set — open Settings (⚙ icon) and add your Groq or Gemini key to use the tutor." }
      ])
      setInput("")
      return
    }
    setMessages(prev => [...prev, { role:"user", text:q }])
    setInput("")
    setLoading(true)
    try {
      const lectureList = sched?.lectures?.map(l => `L${l.n}: ${l.title}`).join(", ") || "not available"
      const system = `You are a concise, expert tutor for the course "${course.name}" (${course.institution}, ${course.code}).
Lectures covered: ${lectureList}.
Answer questions about concepts, help debug understanding, give worked examples.
Keep responses short and clear — max 3 paragraphs. Use plain text, no markdown headers.`
      const history = messages.slice(-6).map(m => `${m.role === "user" ? "Student" : "Tutor"}: ${m.text}`).join("\n")
      const prompt = history ? `${history}\nStudent: ${q}` : q
      const reply = await callAI({ system, prompt, maxTokens:600, aiSettings })
      setMessages(prev => [...prev, { role:"ai", text: reply || "No response." }])
    } catch {
      setMessages(prev => [...prev, { role:"ai", text:"Something went wrong. Check your AI key in ⚙ Settings." }])
    }
    setLoading(false)
  }

  return (
    <>
      {/* Floating bubble button */}
      <button
        onClick={() => setOpen(o => !o)}
        title="Ask your AI course tutor"
        style={{
          position:"fixed", bottom:88, right:24, zIndex:1000,
          width:52, height:52, borderRadius:"50%",
          background:"linear-gradient(135deg,#C17F3A,#a06028)",
          border:"none", cursor:"pointer",
          boxShadow:"0 4px 20px rgba(193,127,58,0.5)",
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:22, transition:"transform 0.2s",
          transform: open ? "rotate(45deg) scale(1.05)" : "scale(1)",
        }}>
        {open ? "✕" : "✦"}
      </button>

      {/* Chat panel */}
      {open && (
        <div style={{
          position:"fixed", bottom:152, right:24, zIndex:999,
          width:"min(360px, calc(100vw - 48px))",
          height:420,
          borderRadius:16,
          background:"rgba(14,5,2,0.97)",
          border:"1px solid rgba(193,127,58,0.3)",
          boxShadow:"0 16px 60px rgba(0,0,0,0.7)",
          display:"flex", flexDirection:"column",
          overflow:"hidden",
          animation:"qsun-fade 0.18s ease",
        }}>
          {/* Header */}
          <div style={{ padding:"14px 18px", borderBottom:"1px solid rgba(193,127,58,0.15)", flexShrink:0 }}>
            <div style={{ fontSize:13, fontWeight:700, color:"#C17F3A", fontFamily:"'Syne',sans-serif" }}>
              ✦ Course Tutor
            </div>
            <div style={{ fontSize:11, color:muted, marginTop:2 }}>
              {course.code} · Ask anything about this course
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex:1, overflowY:"auto", padding:"14px 16px", display:"flex", flexDirection:"column", gap:10,
            scrollbarWidth:"thin", scrollbarColor:"rgba(193,127,58,0.2) transparent" }}>
            {messages.length === 0 && (
              <div style={{ fontSize:12, color:muted, textAlign:"center", marginTop:24, lineHeight:1.7 }}>
                Hi! I'm your tutor for<br/>
                <span style={{ color:"#C17F3A" }}>{course.name}</span>.<br/>
                Ask me anything — concepts, examples, or problem help.
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} style={{
                alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                maxWidth:"85%",
                background: m.role === "user" ? "rgba(193,127,58,0.18)" : "rgba(255,255,255,0.05)",
                border: `1px solid ${m.role === "user" ? "rgba(193,127,58,0.3)" : "rgba(255,255,255,0.08)"}`,
                borderRadius: m.role === "user" ? "12px 12px 4px 12px" : "12px 12px 12px 4px",
                padding:"10px 13px",
                fontSize:12, color:txt, lineHeight:1.6,
              }}>
                {m.text}
              </div>
            ))}
            {loading && (
              <div style={{ alignSelf:"flex-start", fontSize:12, color:muted, padding:"8px 12px" }}>
                <span style={{ display:"inline-block", animation:"spin 1s linear infinite" }}>⟳</span> Thinking...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input row */}
          <div style={{ padding:"10px 12px", borderTop:"1px solid rgba(193,127,58,0.12)", display:"flex", gap:8, flexShrink:0 }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
              placeholder="Ask a question..."
              style={{
                flex:1, background:inBg, border:"1px solid rgba(193,127,58,0.2)",
                borderRadius:8, padding:"8px 12px", color:txt, fontSize:12,
                outline:"none", fontFamily:"inherit",
              }}
            />
            <button onClick={send} disabled={loading || !input.trim()}
              style={{
                padding:"8px 14px", borderRadius:8, border:"none",
                background: loading || !input.trim() ? "rgba(193,127,58,0.2)" : "rgba(193,127,58,0.9)",
                color: loading || !input.trim() ? muted : "#000",
                fontSize:12, fontWeight:700, cursor:"pointer",
              }}>
              →
            </button>
          </div>
        </div>
      )}
    </>
  )
}

// ─────────────────────────────────────────────
//  COMPONENT: COURSE DETAIL
// ─────────────────────────────────────────────
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// YOUTUBE PLAYER — plain iframe embed, no JavaScript API
// Using youtube.com/embed/{videoId} directly is the most reliable approach.
// The IFrame Player API (JS wrapper) was abandoned due to DOM race conditions
// and playlist-level embedding blocks on most channels.
// Trade-off: cannot auto-detect video end, so user clicks "Done watching" to
// mark the lecture complete and close the player.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━


const YouTubePlayer = ({ videoId, T }) => {
  const bdr = T?.cardBorder || "rgba(255,255,255,0.08)"
  if (!videoId) return null
  return (
    <div style={{ position:"relative", width:"100%", aspectRatio:"16/9", borderRadius:12,
      overflow:"hidden", border:`1px solid ${bdr}`, background:"#000", marginBottom:20 }}>
      <iframe
        key={videoId}
        src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
        style={{ width:"100%", height:"100%", border:"none" }}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  )
}




const CourseDetail = ({ course, onBack, lectureProgress, setLectureProgress, setCourseProgress = ()=>{}, T, user, aiSettings, markStudyToday = ()=>{}, githubData = {} }) => {
const LIVE_SCHEDULES = githubData.schedules || SCHEDULES
const raw = LIVE_SCHEDULES[course.id]
const sched = (raw ? {
  ...raw,
  lectures:    raw.lectures    || [],
  problemSets: raw.problemSets || raw.psets || [],
  psets:       raw.psets       || [],
  notesPage:   raw.notesPage   || course.link,
  playlistUrl: raw.playlistUrl || course.playlistUrl || null,
} : null) || (() => {
  const total = parseInt(course.lectures?.split("/")?.[1])
  if (!total || isNaN(total)) return null
  return {
    playlistUrl: course.playlistUrl || null,
    notesPage:   course.link,
    problemSets: [],
    lectures: Array.from({ length: total }, (_, i) => ({
      n:     i + 1,
      title: `Lecture ${i + 1}`,
      ps:    false,
    }))
  }
})()

  const [tab, setTab] = useState("schedule")
  const subjColor = SUBJECT_COLOR_LOOKUP[course.subject] || "#64748b"
  const bg   = T?.cardBg    || "rgba(255,255,255,0.02)"
  const bdr  = T?.cardBorder|| "rgba(255,255,255,0.08)"
  const txt  = T?.text      || "#f1f5f9"
  const sub  = T?.textSub   || "#64748b"
  const muted= T?.textMuted || "#475569"
  const inBg = T?.inputBg   || "rgba(255,255,255,0.04)"

  // Per-user PS review storage — key includes user email so each account is isolated
  const userKey = `ps_reviews_${user?.email || "guest"}`
  const [psReviews, setPsReviews] = useStorage(userKey, {})

  // UI state for the submission panel
  const [expandedPs, setExpandedPs] = useState(null)   // ps.id currently open
  const [drafts, setDrafts] = useState({})              // { psId: textValue }
  const [reviewing, setReviewing] = useState(null)      // ps.id being reviewed
  const [fileLoading, setFileLoading] = useState(null)  // psId currently parsing file

   const handleFileUpload = async (psId, file) => {
    if (!file) return
    setFileLoading(psId)
    try {
      const ext = file.name.split(".").pop().toLowerCase()
      if (ext === "docx") {
        const arrayBuffer = await file.arrayBuffer()
        const result = await mammoth.extractRawText({ arrayBuffer })
        setDrafts(prev => ({ ...prev, [psId]: result.value.trim() }))
      } else if (ext === "txt" || ext === "md") {
        const text = await file.text()
        setDrafts(prev => ({ ...prev, [psId]: text.trim() }))
      } else {
        alert("Upload a .docx or .txt file.\nGoogle Docs: File → Download → Word Document (.docx)")
      }
    } catch {
      alert("Could not read file — try pasting your solution directly.")
    }
    setFileLoading(null)
  }

  // ── AI Review via Anthropic API ──
  const submitForReview = async (ps) => {
    const solution = drafts[ps.id]?.trim()
    if (!solution || solution.length < 30) return
    setReviewing(ps.id)
    try {
      const prompt = `You are a rigorous quantitative finance professor grading a student's problem set submission.

COURSE: ${sched?.fullName} (${sched?.code})
PROBLEM SET: ${ps.title} 
TOPICS COVERED: ${ps.covers}

STUDENT'S SUBMISSION:
"""
${solution}
"""

Grade this submission strictly and fairly. Return ONLY a JSON object (no markdown, no preamble) with this exact structure:
{
  "score": <integer 0-100>,
  "grade": "<A+|A|A-|B+|B|B-|C+|C|D|F>",
  "summary": "<2-sentence overall assessment>",
  "breakdown": {
    "conceptual_understanding": <0-25>,
    "mathematical_rigor": <0-25>,
    "problem_solving": <0-25>,
    "clarity_and_notation": <0-25>
  },
  "strengths": ["<strength 1>", "<strength 2>"],
  "improvements": ["<improvement 1>", "<improvement 2>", "<improvement 3>"],
  "model_answer_hint": "<1-2 sentence hint about the ideal approach without giving away the full answer>"
}`

      if (!aiSettings?.key) throw new Error("NO_KEY")
      const raw = await callAI({ prompt, maxTokens: 1000, aiSettings })
      if (!raw) throw new Error("empty")
      const clean = raw.replace(/```json|```/g, "").trim()
      const review = JSON.parse(clean)

      setPsReviews(prev => ({
        ...prev,
        [`${course.id}_${ps.id}`]: {
          ...review,
          submittedAt: new Date().toISOString().slice(0, 10),
          solution: solution.slice(0, 500) // store first 500 chars for reference
        }
      }))
      setExpandedPs(null)
    } catch (e) {
      setPsReviews(prev => ({
        ...prev,
        [`${course.id}_${ps.id}`]: {
          score: null, error: "Review failed — please try again.",
          submittedAt: new Date().toISOString().slice(0, 10)
        }
      }))
    }
    setReviewing(null)
  }

  if (!sched) return (
    <div>
      <button onClick={onBack} style={{ background:"none", border:"none", color:"#C17F3A", cursor:"pointer", fontSize:13, marginBottom:20, padding:0 }}>← Back to Courses</button>
      <h1 style={{ fontSize:22, fontWeight:700, color:txt, fontFamily:"'Syne',sans-serif", marginBottom:8 }}>{course.name}</h1>
      <p style={{ color:sub, fontSize:13, marginBottom:20 }}>{course.institution} · {course.source} · Full schedule not yet mapped.</p>
      <div style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"20px 24px" }}>
        <p style={{ color:sub, marginBottom:12, fontSize:13 }}>Visit the official page for lectures and problem sets:</p>
        <a href={course.link} target="_blank" rel="noreferrer" style={{ color:"#C17F3A", fontSize:14 }}>Open Course Page →</a>
      </div>
    </div>
  )

const toggleL = (n) => {
  markStudyToday()
  setLectureProgress(prev => {
    const k = `${course.id}_l${n}`
    const curr = prev[k] || 0
    const next = curr === 0 ? 0.5 : curr === 0.5 ? 1 : 0
    return { ...prev, [k]: next }

      // ── Auto-sync course state based on lecture completions ──────────
      if (sched) {
        const total     = sched.lectures.length
        const doneCount = sched.lectures.filter(l => next[`${course.id}_l${l.n}`] === 1).length
        setCourseProgress(cp => ({
          ...cp,
          [course.id]: doneCount === 0 ? 0 : doneCount === total ? 1 : 0.5,
        }))
      }
//syntax fixed
      return update
    })
  }
  const isDone = (n) => lectureProgress[`${course.id}_l${n}`] === 1
  const doneCount = sched.lectures.filter(l => isDone(l.n)).length
  const pct = Math.round(doneCount / sched.lectures.length * 100)

  // ── YouTube player ────────────────────────────────────────────────────────
  const hasVideoIds = sched?.lectures?.some(l => l.videoId)
  const [showPlayer, setShowPlayer]     = useState(false)
  const [activeVideoId, setActiveVideoId] = useState(null)
  const [manualIndex, setManualIndex]   = useState(null)  // 0-based index of playing lecture

  // Mark current lecture done when player is closed
  const onClosePlayer = () => {
    const curIdx  = manualIndex ?? Math.max(0, sched.lectures.findIndex(l => !isDone(l.n)))
    const lecture = sched.lectures[curIdx]
    if (lecture) {
      markStudyToday()
      setLectureProgress(prev => ({ ...prev, [`${course.id}_l${lecture.n}`]: 1 }))
    }
    setShowPlayer(false)
  }

  // Top-level ▶ Watch Here button — start at first unwatched lecture
  const togglePlayer = () => {
    if (showPlayer) { setShowPlayer(false); return }
    const idx = Math.max(0, sched.lectures.findIndex(l => !isDone(l.n)))
    const lec = sched.lectures[idx]
    if (lec?.videoId) {
      setManualIndex(idx)
      setActiveVideoId(lec.videoId)
      setShowPlayer(true)
    }
  }

  // Click ▶ on a lecture row — open inline player at that specific video
  const watchLecture = (lec, idx) => {
    if (!lec.videoId) {
      // No videoId — fall back to opening playlist externally
      const pid = sched.playlistUrl?.match(/[?&]list=([^&]+)/)?.[1]
      window.open(pid
        ? `https://www.youtube.com/watch?list=${pid}&index=${lec.n}`
        : sched.playlistUrl, "_blank", "noopener,noreferrer")
      return
    }
    setManualIndex(idx)
    setActiveVideoId(lec.videoId)
    setShowPlayer(true)
    setTimeout(() => document.getElementById("yt-player-anchor")?.scrollIntoView({ behavior:"smooth" }), 50)
  }

  return (
    <div style={{ paddingBottom:60 }}>
      <button onClick={onBack} style={{ background:"none", border:"none", color:"#C17F3A", cursor:"pointer", fontSize:13, marginBottom:20, padding:0 }}>← Back to Courses</button>

      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:12, marginBottom:20 }}>
        <div>
          <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:6 }}>
            <span style={{ fontSize:11, color:"#C17F3A", fontFamily:"'JetBrains Mono',monospace", background:"rgba(193,127,58,0.15)", padding:"2px 8px", borderRadius:4 }}>{sched.code}</span>
            <span style={{ fontSize:11, color:subjColor, background:"rgba(255,255,255,0.06)", padding:"2px 8px", borderRadius:4 }}>{course.subject}</span>
          </div>
          <h1 style={{ fontSize:22, fontWeight:800, color:txt, fontFamily:"'Syne',sans-serif", margin:0 }}>{sched.fullName}</h1>
          <p style={{ color:sub, fontSize:13, margin:"4px 0 0" }}>{course.institution} · {sched.lectures.length} Lectures · {sched.problemSets.length} Problem Sets</p>
          <p style={{ color:muted, fontSize:12, margin:"4px 0 0" }}>📖 {sched.textbook}</p>
        </div>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
         {hasVideoIds && (
            <button onClick={togglePlayer}
              style={{ background: showPlayer ? "rgba(239,68,68,0.25)" : "rgba(239,68,68,0.15)",
                border:"1px solid rgba(239,68,68,0.3)", borderRadius:8, padding:"8px 14px",
                color:"#f87171", fontSize:12, cursor:"pointer", fontWeight:600 }}>
              {showPlayer ? "⏹ Close Player" : "▶ Watch Here"}
            </button>
          )}
       
       <a href={sched.playlistUrl} target="_blank" rel="noreferrer"
            style={{ background:"rgba(239,68,68,0.08)", border:"1px solid rgba(239,68,68,0.2)",
              borderRadius:8, padding:"8px 14px", color:"#f87171", fontSize:12, textDecoration:"none" }}>
            ↗ YouTube
          </a>
          <a href={sched.ocwUrl} target="_blank" rel="noreferrer"
            style={{ background:"rgba(193,127,58,0.1)", border:"1px solid rgba(193,127,58,0.3)",
              borderRadius:8, padding:"8px 14px", color:"#C17F3A", fontSize:12, textDecoration:"none" }}>
            🎓 MIT OCW
          </a>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:10, padding:"12px 20px", marginBottom:20 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
          <span style={{ fontSize:12, color:sub }}>Lecture Progress</span>
          <span style={{ fontSize:12, fontFamily:"'JetBrains Mono',monospace", color:"#C17F3A" }}>{doneCount}/{sched.lectures.length} ({pct}%)</span>
        </div>
        <div style={{ height:6, borderRadius:4, background:"rgba(255,255,255,0.07)", overflow:"hidden" }}>
          <div style={{ height:"100%", background:"linear-gradient(90deg,#C17F3A,#10b981)", width:`${pct}%`, borderRadius:4, transition:"width 0.5s" }} />
        </div>
      </div>

     {/* Embedded YouTube player — loads individual videos by videoId */}
      <div id="yt-player-anchor" />
      {showPlayer && activeVideoId && (
        <div>
          <YouTubePlayer videoId={activeVideoId} T={T} />
          <button onClick={onClosePlayer}
            style={{ marginBottom:16, background:"rgba(16,185,129,0.1)", border:"1px solid rgba(16,185,129,0.3)",
              borderRadius:8, padding:"8px 18px", color:"#10b981", fontSize:12, cursor:"pointer", fontWeight:600 }}>
            ✓ Done watching — mark & close
          </button>
        </div>
      )}
      {showPlayer && !activeVideoId && (
        <div style={{ background:"rgba(193,127,58,0.06)", border:"1px solid rgba(193,127,58,0.2)",
          borderRadius:10, padding:"14px 18px", marginBottom:20, fontSize:12, color:"#C17F3A" }}>
          No video ID for this lecture. Use ↗ YouTube to watch externally.
        </div>
      )}

      {/* Tabs */}
      <div style={{ display:"flex", gap:8, marginBottom:20 }}>
        {[["schedule","📅 Schedule"],["problemsets","📝 Problem Sets"],["resources","🔗 Resources"]].map(([id,label]) => (
          <button key={id} onClick={() => setTab(id)} style={{ padding:"8px 18px", borderRadius:8, border:"1px solid", fontSize:13, cursor:"pointer",
            borderColor:tab===id?"#C17F3A":"rgba(255,255,255,0.1)",
            background:tab===id?"rgba(193,127,58,0.12)":"transparent",
            color:tab===id?"#C17F3A":sub }}>{label}</button>
        ))}
      </div>

      {tab === "schedule" && (
        <div>
          <p style={{ fontSize:12, color:muted, marginBottom:10 }}>
            Click <strong style={{color:"#ef4444"}}>▶ Watch Here</strong> above to open the embedded player — lectures auto-mark done when they finish.
            Or mark them manually below.
          </p>
          {/* Lecture table — horizontally scrollable on mobile so buttons never get cut */}
          <div style={{ overflowX:"auto", WebkitOverflowScrolling:"touch", width:"100%" }}>
            <div style={{ minWidth:480 }}>
              <div style={{ display:"grid", gridTemplateColumns:"40px 1fr 74px 84px 78px", marginBottom:6 }}>
                {["#","Lecture Title","Notes","Watch","Status"].map(h => (
                  <div key={h} style={{ fontSize:10, color:muted, textTransform:"uppercase", letterSpacing:"0.08em", padding:"6px 8px", fontFamily:"'JetBrains Mono',monospace" }}>{h}</div>
                ))}
              </div>
              {sched.lectures.map(l => {
                const lp = lectureProgress[`${course.id}_l${l.n}`] || 0
                const done = isDone(l.n)
                const isExam = l.title.includes("🎯") || l.title.includes("🏁")
                return (
                  <div key={l.n} style={{ display:"grid", gridTemplateColumns:"40px 1fr 74px 84px 78px",
                    borderTop:`1px solid ${bdr}`, alignItems:"center",
                    background:done?"rgba(16,185,129,0.04)":isExam?"rgba(193,127,58,0.03)":"transparent" }}>
                    <div style={{ padding:"10px 8px", fontSize:12, color:muted, fontFamily:"'JetBrains Mono',monospace" }}>{l.n}</div>
                    {/* Title cell — truncated so all rows stay the same height */}
                    <div style={{ padding:"10px 8px 10px 0", minWidth:0, display:"flex", alignItems:"center", gap:6, overflow:"hidden" }}>
                      <button onClick={() => !isExam && watchLecture(l, sched.lectures.indexOf(l))}
                        style={{ fontSize:13, color:done?"#10b981":isExam?"#C17F3A":txt,
                          textDecoration:done?"line-through":"none", lineHeight:1,
                          background:"none", border:"none", padding:0,
                          cursor:isExam?"default":"pointer", textAlign:"left",
                          whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", maxWidth:"100%" }}>
                        {l.title}
                      </button>
                      {l.ps && <span style={{ fontSize:9, color:"#C17F3A", background:"rgba(193,127,58,0.15)", padding:"1px 5px", borderRadius:3, whiteSpace:"nowrap", flexShrink:0 }}>PS</span>}
                    </div>
                    <div style={{ padding:"10px 8px", display:"flex", alignItems:"center" }}>
                      {!isExam && <a href={sched.notesPage} target="_blank" rel="noreferrer" style={{ fontSize:11, color:"#0ea5e9", textDecoration:"none", whiteSpace:"nowrap" }}>Notes →</a>}
                    </div>
                    <div style={{ padding:"10px 8px", display:"flex", alignItems:"center" }}>
                      {!isExam && (
                        <button onClick={() => !isExam && watchLecture(l, sched.lectures.indexOf(l))}
                          style={{ fontSize:11, background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.3)", borderRadius:4, padding:"3px 9px", color:"#ef4444", cursor:"pointer", whiteSpace:"nowrap" }}>
                          ▶ Watch
                        </button>
                      )}
                    </div>
                    <div style={{ padding:"10px 8px", display:"flex", alignItems:"center" }}>
                      <button onClick={() => toggleL(l.n)} style={{ fontSize:11, background:done?"rgba(16,185,129,0.15)":bg, border:`1px solid ${done?"rgba(16,185,129,0.3)":bdr}`, borderRadius:4, padding:"3px 8px", color:done?"#10b981":sub, cursor:"pointer", whiteSpace:"nowrap" }}>
                      {lp===1 ? "✓ Done" : lp===0.5 ? "◑ Active" : "○ Start"}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {tab === "problemsets" && (
        <div>
          {/* ── Overall PS Progress Bar ── */}
          {(() => {
            const reviewed = sched.problemSets.filter(ps => {
              const r = psReviews[`${course.id}_${ps.id}`]
              return r && r.score != null
            })
            const avgScore = reviewed.length
              ? Math.round(reviewed.reduce((s, ps) => s + (psReviews[`${course.id}_${ps.id}`]?.score || 0), 0) / reviewed.length)
              : null
            const pct = Math.round(reviewed.length / sched.problemSets.length * 100)
            const scoreColor = avgScore >= 80 ? "#10b981" : avgScore >= 60 ? "#C17F3A" : avgScore != null ? "#ef4444" : "#64748b"
            return (
              <div style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"16px 20px", marginBottom:20 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                  <div>
                    <span style={{ fontSize:13, fontWeight:600, color:txt }}>Problem Set Progress</span>
                    <span style={{ fontSize:12, color:sub, marginLeft:10 }}>{reviewed.length}/{sched.problemSets.length} reviewed</span>
                  </div>
                  {avgScore != null && (
                    <div style={{ textAlign:"right" }}>
                      <span style={{ fontSize:22, fontWeight:800, color:scoreColor, fontFamily:"'JetBrains Mono',monospace" }}>{avgScore}</span>
                      <span style={{ fontSize:11, color:sub }}>/100 avg</span>
                    </div>
                  )}
                </div>
                {/* Segment bar — one block per PS */}
                <div style={{ display:"flex", gap:3, height:10, borderRadius:6, overflow:"hidden" }}>
                  {sched.problemSets.map(ps => {
                    const r = psReviews[`${course.id}_${ps.id}`]
                    const sc = r?.score
                    const col = sc >= 80 ? "#10b981" : sc >= 60 ? "#C17F3A" : sc != null ? "#ef4444" : "rgba(255,255,255,0.08)"
                    return <div key={ps.id} title={`${ps.title}: ${sc != null ? sc+"/100" : "not reviewed"}`} style={{ flex:1, background:col, borderRadius:2, transition:"background 0.4s" }} />
                  })}
                </div>
                <div style={{ display:"flex", gap:16, marginTop:8 }}>
                  {[["#10b981","≥ 80 (Strong)"],["#C17F3A","60–79 (Good)"],["#ef4444","< 60 (Review)"],["rgba(255,255,255,0.15)","Not yet submitted"]].map(([col,label]) => (
                    <div key={label} style={{ display:"flex", alignItems:"center", gap:5 }}>
                      <div style={{ width:8, height:8, borderRadius:2, background:col, flexShrink:0 }} />
                      <span style={{ fontSize:10, color:muted }}>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })()}

          {/* ── PS Cards ── */}
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            {sched.problemSets.map(ps => {
              const reviewKey = `${course.id}_${ps.id}`
              const review = psReviews[reviewKey]
              const isExpanded = expandedPs === ps.id
              const isReviewing = reviewing === ps.id
              const sc = review?.score
              const scoreColor = sc >= 80 ? "#10b981" : sc >= 60 ? "#C17F3A" : sc != null ? "#ef4444" : null
              const grade = review?.grade

              return (
                <div key={ps.id} style={{ background:bg, border:`1px solid ${review?.score!=null ? scoreColor+"40" : isExpanded ? "rgba(193,127,58,0.3)" : bdr}`, borderRadius:14, overflow:"hidden", transition:"border-color 0.3s" }}>

                  {/* Card Header */}
                  <div style={{ padding:"16px 20px", display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:12 }}>
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6, flexWrap:"wrap" }}>
                        <span style={{ fontSize:15, fontWeight:700, color:txt }}>{ps.title}{ps.link && (
  <a href={ps.link} target="_blank" rel="noreferrer"
    style={{ fontSize:11, color:"#C17F3A", textDecoration:"none", marginLeft:10 }}>
    Open PS →
  </a>
)}</span>
                        <span style={{ fontSize:10, color:"#C17F3A", background:"rgba(193,127,58,0.1)", padding:"2px 8px", borderRadius:4, fontFamily:"'JetBrains Mono',monospace" }}>After L{ps.assignedAfter}</span>
                        {review?.submittedAt && (
                          <span style={{ fontSize:10, color:muted, fontFamily:"'JetBrains Mono',monospace" }}>Submitted {review.submittedAt}</span>
                        )}
                      </div>
                      <div style={{ fontSize:12, color:sub, lineHeight:1.5 }}>{ps.covers}</div>
                    </div>

                    {/* Score badge or Submit button */}
                    <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:8, flexShrink:0 }}>
                      {sc != null ? (
                        <div style={{ textAlign:"center" }}>
                          <div style={{ fontSize:26, fontWeight:800, color:scoreColor, fontFamily:"'JetBrains Mono',monospace", lineHeight:1 }}>{sc}</div>
                          <div style={{ fontSize:10, color:scoreColor }}>{grade}</div>
                        </div>
                      ) : (
                        <div style={{ width:44, height:44, borderRadius:"50%", border:`2px dashed ${bdr}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                          <span style={{ fontSize:18, color:muted }}>?</span>
                        </div>
                      )}
                      <div style={{ display:"flex", gap:6 }}>
                        <a href={sched.psPage} target="_blank" rel="noreferrer"
                          style={{ fontSize:11, color:"#C17F3A", textDecoration:"none", border:"1px solid rgba(193,127,58,0.3)", padding:"4px 10px", borderRadius:6 }}>
                          OCW →
                        </a>
                        <button onClick={() => setExpandedPs(isExpanded ? null : ps.id)}
                          style={{ fontSize:11, background:isExpanded?"rgba(193,127,58,0.15)":bg, border:`1px solid ${isExpanded?"rgba(193,127,58,0.4)":bdr}`, borderRadius:6, padding:"4px 12px", color:isExpanded?"#C17F3A":sub, cursor:"pointer" }}>
                          {sc != null ? "✎ Resubmit" : isExpanded ? "✕ Close" : "✦ Submit"}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Review result panel */}
                  {review && !isExpanded && sc != null && (
                    <div style={{ borderTop:`1px solid ${bdr}`, padding:"14px 20px" }}>
                      {/* Score breakdown bar */}
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:8, marginBottom:12 }}>
                        {review.breakdown && Object.entries(review.breakdown).map(([key, val]) => {
                          const label = key.replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase())
                          const pct = Math.round(val / 25 * 100)
                          const col = pct >= 80 ? "#10b981" : pct >= 60 ? "#C17F3A" : "#ef4444"
                          return (
                            <div key={key} style={{ background:T?.rowBg||"rgba(0,0,0,0.025)", borderRadius:8, padding:"10px 12px" }}>
                              <div style={{ fontSize:10, color:muted, marginBottom:4, lineHeight:1.3 }}>{label}</div>
                              <div style={{ fontSize:17, fontWeight:700, color:col, fontFamily:"'JetBrains Mono',monospace" }}>{val}/25</div>
                              <div style={{ height:3, borderRadius:2, background:"rgba(255,255,255,0.06)", marginTop:5, overflow:"hidden" }}>
                                <div style={{ height:"100%", width:`${pct}%`, background:col, borderRadius:2 }} />
                              </div>
                            </div>
                          )
                        })}
                      </div>

                      {/* Summary */}
                      {review.summary && (
                        <div style={{ background:T?.rowBg||"rgba(0,0,0,0.025)", borderRadius:8, padding:"10px 14px", marginBottom:10, fontSize:13, color:sub, lineHeight:1.6, borderLeft:`3px solid ${scoreColor}` }}>
                          {review.summary}
                        </div>
                      )}

                      {/* Strengths + Improvements */}
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:10 }}>
                        <div>
                          <div style={{ fontSize:11, color:"#10b981", fontFamily:"'JetBrains Mono',monospace", marginBottom:6, letterSpacing:"0.06em" }}>✓ STRENGTHS</div>
                          {(review.strengths||[]).map((s,i) => (
                            <div key={i} style={{ fontSize:12, color:sub, lineHeight:1.5, marginBottom:4, display:"flex", gap:6 }}>
                              <span style={{ color:"#10b981", flexShrink:0 }}>•</span>{s}
                            </div>
                          ))}
                        </div>
                        <div>
                          <div style={{ fontSize:11, color:"#C17F3A", fontFamily:"'JetBrains Mono',monospace", marginBottom:6, letterSpacing:"0.06em" }}>↑ IMPROVE</div>
                          {(review.improvements||[]).map((s,i) => (
                            <div key={i} style={{ fontSize:12, color:sub, lineHeight:1.5, marginBottom:4, display:"flex", gap:6 }}>
                              <span style={{ color:"#C17F3A", flexShrink:0 }}>•</span>{s}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Hint */}
                      {review.model_answer_hint && (
                        <div style={{ background:"rgba(99,102,241,0.06)", border:"1px solid rgba(99,102,241,0.2)", borderRadius:8, padding:"10px 14px", fontSize:12, color:"#a5b4fc", lineHeight:1.5 }}>
                          💡 <strong>Hint:</strong> {review.model_answer_hint}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Submission panel */}
                  {isExpanded && (
                    <div style={{ borderTop:`1px solid rgba(193,127,58,0.25)`, padding:"16px 20px", background:"rgba(193,127,58,0.03)" }}>
                   {/* Description + upload row */}
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:12, marginBottom:10 }}>
                        <div style={{ fontSize:12, color:sub, lineHeight:1.5, flex:1 }}>
                          Write, paste, or <strong style={{color:txt}}>upload your solution</strong>. Our AI professor will score it on <strong style={{color:txt}}>Conceptual Understanding</strong>, <strong style={{color:txt}}>Mathematical Rigor</strong>, <strong style={{color:txt}}>Problem Solving</strong>, and <strong style={{color:txt}}>Clarity</strong>.
                        </div>
                        {/* Upload button */}
                        <div style={{ flexShrink:0 }}>
                          <label title="Upload .docx or .txt — Google Docs: File → Download → Word Document (.docx)"
                            style={{
                              display:"flex", alignItems:"center", gap:6, padding:"7px 13px",
                              borderRadius:8, border:"1px solid rgba(193,127,58,0.35)",
                              background:"rgba(193,127,58,0.08)", color:"#C17F3A",
                              fontSize:12, cursor:"pointer", fontFamily:"'JetBrains Mono',monospace",
                              whiteSpace:"nowrap", userSelect:"none",
                            }}>
                            {fileLoading === ps.id ? "⏳ Reading..." : "📎 Upload Doc"}
                            <input
                              type="file"
                              accept=".docx,.txt,.md"
                              style={{ display:"none" }}
                              onChange={e => handleFileUpload(ps.id, e.target.files?.[0])}
                            />
                          </label>
                          <div style={{ fontSize:10, color:muted, marginTop:4, textAlign:"center" }}>
                            .docx · .txt
                          </div>
                        </div>
                      </div>

                      <textarea
                        value={drafts[ps.id] || ""}
                        onChange={e => setDrafts(prev => ({ ...prev, [ps.id]: e.target.value }))}
                        placeholder={`Write your solution to ${ps.title} here…\n\nOr upload a Word doc above (Google Docs: File → Download → Word Document).`}
                        rows={10}
                        style={{
                          width:"100%", background:inBg, border:`1px solid rgba(193,127,58,0.25)`,
                          borderRadius:10, padding:"14px 16px", color:txt, fontSize:13,
                          fontFamily:"'DM Sans',sans-serif", lineHeight:1.6, outline:"none",
                          resize:"vertical", marginBottom:12
                        }}
                      />
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                        <span style={{ fontSize:11, color:muted }}>{(drafts[ps.id]||"").length} chars · min ~30 for review</span>
                        <div style={{ display:"flex", gap:8 }}>
                          <button onClick={() => setExpandedPs(null)}
                            style={{ padding:"8px 16px", borderRadius:8, border:`1px solid ${bdr}`, background:"transparent", color:sub, fontSize:13, cursor:"pointer" }}>
                            Cancel
                          </button>
                          <button
                            onClick={() => submitForReview(ps)}
                            disabled={isReviewing || (drafts[ps.id]||"").trim().length < 30}
                            style={{ padding:"8px 20px", borderRadius:8, border:"none", background: isReviewing ? "rgba(193,127,58,0.3)" : "rgba(193,127,58,0.9)", color:"#000", fontSize:13, fontWeight:700, cursor:"pointer", opacity:(drafts[ps.id]||"").trim().length<30?0.4:1, display:"flex", alignItems:"center", gap:8 }}>
                            {isReviewing ? (
                              <><span style={{ display:"inline-block", animation:"spin 1s linear infinite" }}>⟳</span> Reviewing...</>
                            ) : "✦ Submit for AI Review"}
                          </button>
                        </div>
                      </div>
                      {review?.error && (
                        <div style={{ marginTop:10, fontSize:12, color:"#ef4444", background:"rgba(239,68,68,0.08)", borderRadius:6, padding:"8px 12px" }}>{review.error}</div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
        </div>
      )}

      {tab === "resources" && (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
          {[
            { label:"YouTube Playlist", desc:`All ${sched.lectures.length} lectures in order`, url:sched.playlistUrl, icon:"▶", color:"#ef4444" },
            { label:"MIT OCW Page",     desc:"Syllabus, calendar, all materials hub",         url:sched.ocwUrl,      icon:"🎓", color:"#C17F3A" },
            { label:"Lecture Notes",    desc:"Typed/scanned notes as PDFs",                  url:sched.notesPage,   icon:"📄", color:"#0ea5e9" },
            { label:"Problem Sets",     desc:"All assignments with full solutions",           url:sched.psPage,      icon:"📝", color:"#C17F3A" },
          ].map(r => (
            <a key={r.label} href={r.url} target="_blank" rel="noreferrer" style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"16px 18px", textDecoration:"none", display:"block", transition:"border-color 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.borderColor=`${r.color}50`}
              onMouseLeave={e => e.currentTarget.style.borderColor=bdr}>
              <div style={{ fontSize:24, marginBottom:8 }}>{r.icon}</div>
              <div style={{ fontSize:14, fontWeight:600, color:r.color }}>{r.label} →</div>
              <div style={{ fontSize:12, color:sub, marginTop:4 }}>{r.desc}</div>
            </a>
          ))}
          <div style={{ gridColumn:"1/-1", background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"16px 18px" }}>
            <div style={{ fontSize:11, color:sub, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:6 }}>Textbook</div>
            <div style={{ fontSize:14, color:txt }}>{sched.textbook}</div>
          </div>
        </div>
      )}
   {/* ── AI Tutor Bubble ── */}
      <CourseTutor course={course} sched={sched} aiSettings={aiSettings} T={T} />
    </div>
  )
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// DATA: TREE_EDGES — natural learning order beyond formal PREREQS
// These encode the *narrative* path a student should follow.
// Format: [fromId, toId] — directed, top→bottom in the tree.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export { CourseTutor, YouTubePlayer, CourseDetail }
