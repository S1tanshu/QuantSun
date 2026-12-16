import React, { useState } from "react"
import { SUBJECT_COLORS } from "../lib/theme"
import { useStorage } from "../lib/utils"
import { callAI } from "../lib/ai"
import { COURSES as STATIC_COURSES, COMPETITIONS as STATIC_COMPETITIONS, JOBS as STATIC_JOBS, ROADMAP_TRACKS as STATIC_ROADMAP_TRACKS } from "../data/content"

const CareerRoadmap = ({ T, courseProgress, navigate, isMobile, isTablet, aiSettings, userContext, githubData = {} }) => {
  // Live content from the backend API, with the bundled static data as fallback
  const ROADMAP_TRACKS = githubData["career-paths"] || STATIC_ROADMAP_TRACKS
  const COURSES        = githubData.courses         || STATIC_COURSES
  const COMPETITIONS   = githubData.competitions    || STATIC_COMPETITIONS
  const JOBS           = githubData.jobs            || STATIC_JOBS
  const bg    = T?.cardBg    || "rgba(255,255,255,0.04)"
  const bdr   = T?.cardBorder|| "rgba(255,255,255,0.08)"
  const txt   = T?.text      || "#f1f5f9"
  const sub   = T?.textSub   || "#64748b"
  const muted = T?.textMuted || "#475569"
  const inBg  = T?.inputBg   || "rgba(255,255,255,0.055)"

  const [track,        setTrack]       = useStorage("roadmap_track_v1", "qr")
  const [aiAdvice,     setAiAdvice]    = useState("")
  const [aiLoading,    setAiLoading]   = useState(false)
  const [expanded,     setExpanded]    = useState(null)   // expanded milestone id

  const t     = ROADMAP_TRACKS[track]
  const color = t.color

  // ── Per-track course completion ──────────────────────────────────────────────
  const trackCourses = t.courses.map(id => COURSES.find(c => c.id === id)).filter(Boolean)
  const doneCourses  = trackCourses.filter(c => courseProgress[c.id] === 1)
  const pct          = trackCourses.length ? Math.round(doneCourses.length / trackCourses.length * 100) : 0

  // ── Milestone completion ─────────────────────────────────────────────────────
  const milestoneProgress = (ms) => {
    if (!ms.courses.length) return null   // manual milestone — no auto tracking
    const done = ms.courses.filter(id => courseProgress[id] === 1).length
    return { done, total: ms.courses.length, pct: Math.round(done / ms.courses.length * 100) }
  }

  // ── Relevant open competitions ────────────────────────────────────────────────
  const relevantComps = COMPETITIONS.filter(c =>
    c.status !== "closed" &&
    t.comp_keywords.some(kw => (c.name+c.desc+c.category).toLowerCase().includes(kw.toLowerCase()))
  ).slice(0, 5)

  // ── Relevant job openings ─────────────────────────────────────────────────────
  const relevantJobs = JOBS.filter(j =>
    j.status !== "closed" &&
    (t.firms.includes(j.company) || j.type === (track==="qr"?"QR":track==="qt"?"QT":track==="qd"?"QD":"Risk"))
  ).slice(0, 6)

  // ── AI "What next?" ──────────────────────────────────────────────────────────
  const getAiAdvice = async () => {
    setAiLoading(true); setAiAdvice("")
    const completedNames = doneCourses.map(c => c.name).join(", ") || "none yet"
    const remainingNames = trackCourses.filter(c => courseProgress[c.id] !== 1).slice(0, 8).map(c => c.name).join(", ")
    try {
      if (!aiSettings?.key) { setAiAdvice("Set your AI provider key in ⚙ Settings to get personalised advice."); setAiLoading(false); return }
      const uc = userContext || {}
      const prompt = `You are a senior quant hiring manager. A student has asked for honest, specific next-step advice. Here is their full profile:

TARGET ROLE: ${t.title}
TRACK PROGRESS: ${pct}% of track courses complete (${doneCourses.length}/${trackCourses.length} courses)
COMPLETED COURSES: ${completedNames || "none yet"}
STILL NEEDED: ${remainingNames || "all done"}

STUDY HABITS:
- Current streak: ${uc.streak || 0} day(s)
- Total study days logged: ${uc.totalStudyDays || 0}
- Days since last study session: ${uc.daysSinceStudy === null ? "never logged" : uc.daysSinceStudy === 0 ? "studied today" : `${uc.daysSinceStudy} days ago`}
- Lectures completed: ${uc.doneLectures || 0} across all courses

INTERVIEW PRACTICE:
- Total sessions: ${uc.totalSessions || 0}
- Average score: ${uc.avgScore ? `${uc.avgScore}/10` : "no sessions yet"}
- Weak categories: ${uc.weakCategories?.length ? uc.weakCategories.join(", ") : "none identified yet"}
- Strong categories: ${uc.strongCategories?.length ? uc.strongCategories.join(", ") : "none yet"}

COURSE REVIEWS:
- Overdue reviews: ${uc.overdueReviews || 0}
- Upcoming reviews scheduled: ${uc.upcomingReviews || 0}

NETWORKING:
- Total contacts added: ${uc.totalContacts || 0}
- Overdue follow-ups: ${uc.overdueFollowups || 0}

APPLICATIONS:
- Competitions: ${uc.appSummary?.competitions?.applied || 0} applied, ${uc.appSummary?.competitions?.interviewing || 0} interviewing
- Jobs/internships: ${uc.appSummary?.jobs?.applied || 0} applied, ${uc.appSummary?.jobs?.interviewing || 0} interviewing

Based on this full picture, give ONE specific, honest, actionable piece of advice. 3-4 sentences max. Be direct — tell them exactly what to do next and why it matters most right now given their actual situation. If they haven't studied in days, say so. If their interview scores are weak, address that. Treat them like an intelligent adult who wants real feedback, not encouragement.`

      const advice = await callAI({
        system: "You are a senior quant hiring manager giving honest, direct career advice. No fluff, no generic tips. Respond based on the specific data provided.",
        prompt,
        maxTokens: 400, aiSettings
      })
      setAiAdvice(advice || "Could not load advice.")
    } catch { setAiAdvice("AI advisor unavailable. Focus on the next incomplete milestone below.") }
    setAiLoading(false)
  }

  // ── Radial progress ring ─────────────────────────────────────────────────────
  const R = 36, C = 40, circ = 2 * Math.PI * R
  const dash = (pct / 100) * circ

  return (
    <div style={{ padding: "0 0 40px", width: "100%", boxSizing: "border-box", overflowX: "hidden" }}>

      {/* ── Header ── */}
      <div style={{ marginBottom: 28, display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: txt, fontFamily: "'Syne',sans-serif", margin: 0 }}>Career Roadmap</h1>
          <p style={{ color: sub, margin: "4px 0 0", fontSize: 13 }}>
            Your personalised path from student to quant — pick a target role and follow the steps
          </p>
        </div>
      </div>

      {/* ── Track selector ── */}
      {(isMobile||isTablet) ? (
        /* Mobile: compact horizontal chips */
        <div style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 20, paddingBottom: 4,
          width: "100%", scrollbarWidth: "none", WebkitOverflowScrolling: "touch" }}>
          {Object.values(ROADMAP_TRACKS).map(tr => (
            <button key={tr.id} onClick={() => { setTrack(tr.id); setAiAdvice("") }}
              style={{
                flexShrink: 0, padding: "8px 14px", borderRadius: 20, cursor: "pointer",
                display: "flex", alignItems: "center", gap: 6,
                border: `1px solid ${track === tr.id ? tr.color : bdr}`,
                background: track === tr.id ? `${tr.color}15` : bg,
                transition: "all 0.2s",
              }}>
              <span style={{ fontSize: 14 }}>{tr.icon}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: track === tr.id ? tr.color : txt, whiteSpace: "nowrap" }}>{tr.title}</span>
            </button>
          ))}
        </div>
      ) : (
        /* Desktop: full cards */
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 28 }}>
          {Object.values(ROADMAP_TRACKS).map(tr => (
            <button key={tr.id} onClick={() => { setTrack(tr.id); setAiAdvice("") }}
              style={{
                padding: "12px 20px", borderRadius: 12, cursor: "pointer", textAlign: "left", minWidth: 180,
                border: `1px solid ${track === tr.id ? tr.color : bdr}`,
                background: track === tr.id ? `${tr.color}12` : bg,
                transition: "all 0.2s",
              }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 16, color: track === tr.id ? tr.color : muted }}>{tr.icon}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: track === tr.id ? tr.color : txt }}>{tr.title}</span>
              </div>
              <div style={{ fontSize: 10, color: muted, lineHeight: 1.5 }}>{tr.timeline}</div>
            </button>
          ))}
        </div>
      )}

      {/* ── Main 2-col layout ── */}
      <div style={{ display: "grid", gridTemplateColumns: (isMobile||isTablet)?"1fr":"1fr 340px", gap: 20, alignItems: "start", width: "100%" }}>

        {/* ── LEFT: milestones + course checklist ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%", minWidth: 0 }}>

          {/* Track hero card */}
          <div style={{ background: bg, border: `1px solid ${color}25`, borderRadius: 16, padding: (isMobile||isTablet) ? "14px 16px" : "22px 26px", borderLeft: `4px solid ${color}`, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: (isMobile||isTablet) ? 14 : 20, minWidth: 0 }}>
              {/* Progress ring */}
              <svg width={C*2} height={C*2} style={{ flexShrink: 0 }}>
                <circle cx={C} cy={C} r={R} fill="none" stroke="rgba(128,128,128,0.15)" strokeWidth={7} />
                <circle cx={C} cy={C} r={R} fill="none" stroke={color} strokeWidth={7}
                  strokeDasharray={`${dash} ${circ}`} strokeDashoffset={circ/4}
                  strokeLinecap="round" style={{ transition: "stroke-dasharray 1s ease" }} />
                <text x={C} y={C+1} textAnchor="middle" dominantBaseline="middle"
                  fontSize={15} fontWeight={800} fill={color} fontFamily="'Syne',sans-serif">{pct}%</text>
              </svg>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: (isMobile||isTablet) ? 15 : 18, fontWeight: 800, color: txt, fontFamily: "'Syne',sans-serif", marginBottom: 4,
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</div>
                {!(isMobile||isTablet) && <div style={{ fontSize: 12, color: sub, lineHeight: 1.5, marginBottom: 8,
                  display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{t.desc}</div>}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 10, color: color, background: `${color}12`, border: `1px solid ${color}25`, padding: "3px 10px", borderRadius: 20, fontFamily: "'JetBrains Mono',monospace" }}>⏱ {t.timeline}</span>
                  <span style={{ fontSize: 10, color: "#10b981", background: "rgba(16,185,129,0.10)", border: "1px solid rgba(16,185,129,0.2)", padding: "3px 10px", borderRadius: 20, fontFamily: "'JetBrains Mono',monospace" }}>{doneCourses.length}/{trackCourses.length} courses</span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Advisor */}
          <div style={{ background: bg, border: `1px solid rgba(193,127,58,0.15)`, borderRadius: 14, padding: (isMobile||isTablet) ? "12px 14px" : "18px 22px" }}>
            <div style={{ display: "flex", alignItems: (isMobile||isTablet) ? "flex-start" : "center", flexDirection: (isMobile||isTablet) ? "column" : "row", gap: isMobile ? 8 : 0, justifyContent: "space-between", marginBottom: aiAdvice ? 12 : 0 }}>
              <div style={{ fontSize: 11, color: "#C17F3A", textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "'JetBrains Mono',monospace" }}>
                ✦ AI Career Advisor
              </div>
              <button onClick={getAiAdvice} disabled={aiLoading}
                style={{ padding: "6px 16px", borderRadius: 8, border: "1px solid rgba(193,127,58,0.3)", background: "rgba(193,127,58,0.08)", color: "#C17F3A", fontSize: 11, cursor: aiLoading ? "wait" : "pointer", fontFamily: "'JetBrains Mono',monospace", transition: "all 0.2s" }}>
                {aiLoading ? "Thinking…" : aiAdvice ? "↺ Refresh" : "What should I do next? →"}
              </button>
            </div>
            {aiAdvice && (
              <div style={{ fontSize: 13, color: sub, lineHeight: 1.8, borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 12, fontStyle: "italic" }}>
                "{aiAdvice}"
              </div>
            )}
          </div>

          {/* Milestones */}
          <div style={{ background: bg, border: `1px solid ${bdr}`, borderRadius: 14, padding: isMobile ? "12px 14px" : "18px 22px" }}>
            <div style={{ fontSize: 11, color: muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16, fontFamily: "'JetBrains Mono',monospace" }}>
              🗺 Milestones
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {t.milestones.map((ms, idx) => {
                const mp   = milestoneProgress(ms)
                const done = mp ? mp.pct === 100 : false
                const isOpen = expanded === ms.id
                return (
                  <div key={ms.id} style={{ borderRadius: 10, border: `1px solid ${done ? `${color}30` : T?.rowBorder||"rgba(0,0,0,0.06)"}`, overflow: "hidden" }}>
                    <div onClick={() => setExpanded(isOpen ? null : ms.id)}
                      style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", cursor: "pointer", background: done ? `${color}08` : "transparent" }}>
                      {/* Status dot */}
                      <div style={{ width: 22, height: 22, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                        background: done ? color : T?.rowBg||"rgba(0,0,0,0.04)", border: `1px solid ${done ? color : T?.border||"rgba(0,0,0,0.10)"}` }}>
                        {done ? <span style={{ fontSize: 11, color: "#000" }}>✓</span>
                          : <span style={{ fontSize: 10, color: muted, fontFamily: "'JetBrains Mono',monospace" }}>{idx+1}</span>}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, color: done ? color : txt, fontWeight: done ? 600 : 400, lineHeight: 1.4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ms.label}</div>
                        {mp && (
                          <div style={{ marginTop: 5, height: 3, borderRadius: 3, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                            <div style={{ height: "100%", borderRadius: 3, background: done ? color : `linear-gradient(90deg,${color}99,${color})`, width: `${mp.pct}%`, transition: "width 0.8s ease" }} />
                          </div>
                        )}
                      </div>
                      {mp && <span style={{ fontSize: 10, color: done ? color : muted, fontFamily: "'JetBrains Mono',monospace", flexShrink: 0 }}>{mp.done}/{mp.total}</span>}
                      <span style={{ fontSize: 10, color: muted }}>{isOpen ? "▲" : "▼"}</span>
                    </div>
                    {/* Expanded: show courses in this milestone */}
                    {isOpen && ms.courses.length > 0 && (
                      <div style={{ padding: "0 16px 14px", borderTop: `1px solid ${T?.rowBorder||"rgba(0,0,0,0.06)"}` }}>
                        {ms.courses.map(cid => {
                          const c = COURSES.find(x => x.id === cid); if (!c) return null
                          const status = courseProgress[c.id]
                          const isDone = status === 1
                          return (
                            <div key={cid} onClick={() => navigate("learning")}
                              style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 4px", cursor: "pointer", borderBottom: `1px solid ${T?.rowBorder||"rgba(0,0,0,0.04)"}` }}>
                              <div style={{ width: 16, height: 16, borderRadius: 4, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                                background: isDone ? `${color}25` : T?.rowBg||"rgba(0,0,0,0.04)", border: `1px solid ${isDone ? color+"50" : T?.border||"rgba(0,0,0,0.10)"}` }}>
                                {isDone && <span style={{ fontSize: 9, color: color }}>✓</span>}
                              </div>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: 12, color: isDone ? sub : txt, textDecoration: isDone ? "line-through" : "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</div>
                                <div style={{ fontSize: 9, color: muted, fontFamily: "'JetBrains Mono',monospace" }}>{c.code} · {c.institution}</div>
                              </div>
                              <span style={{ fontSize: 10, color: SUBJECT_COLORS[c.subject] || color, background: `${SUBJECT_COLORS[c.subject]||color}12`, padding: "2px 6px", borderRadius: 4, fontFamily: "'JetBrains Mono',monospace", flexShrink: 0 }}>{c.subject}</span>
                            </div>
                          )
                        })}
                      </div>
                    )}
                    {isOpen && !ms.courses.length && (
                      <div style={{ padding: "10px 16px 14px", fontSize: 12, color: sub, borderTop: `1px solid ${T?.rowBorder||"rgba(0,0,0,0.06)"}` }}>
                        Track this milestone manually — check it off when achieved.
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Full course checklist */}
          <div style={{ background: bg, border: `1px solid ${bdr}`, borderRadius: 14, padding: isMobile ? "12px 14px" : "18px 22px" }}>
            <div style={{ fontSize: 11, color: muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14, fontFamily: "'JetBrains Mono',monospace" }}>
              📚 Core Course Checklist ({doneCourses.length}/{trackCourses.length})
            </div>
            {isMobile ? (
              /* Mobile: one horizontal scroll strip per subject */
              (() => {
                const bySubject = Object.keys(SUBJECT_COLORS).map(subj => ({
                  subj,
                  col: SUBJECT_COLORS[subj],
                  courses: trackCourses.filter(c => c.subject === subj),
                })).filter(g => g.courses.length > 0)
                return (
                  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    {bySubject.map(({ subj, col, courses }) => (
                      <div key={subj}>
                        {/* Subject label */}
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                          <div style={{ width: 8, height: 8, borderRadius: "50%", background: col, flexShrink: 0 }}/>
                          <span style={{ fontSize: 10, color: col, fontFamily: "'JetBrains Mono',monospace",
                            textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700 }}>{subj}</span>
                          <span style={{ fontSize: 9, color: muted, marginLeft: 4 }}>
                            {courses.filter(c => courseProgress[c.id] === 1).length}/{courses.length}
                          </span>
                        </div>
                        {/* Horizontal scroll row */}
                        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4,
                          width: "100%", scrollbarWidth: "none", WebkitOverflowScrolling: "touch" }}>
                          {courses.map(c => {
                            const status = courseProgress[c.id]
                            const isDone = status === 1
                            const isIP   = status === 0.5
                            return (
                              <div key={c.id} onClick={() => navigate("learning")}
                                style={{ flexShrink: 0, width: 130, padding: "8px 10px", borderRadius: 8, cursor: "pointer",
                                  display: "flex", alignItems: "center", gap: 7,
                                  background: isDone ? `${col}10` : isIP ? `${col}07` : bg,
                                  border: `1px solid ${isDone ? col+"35" : isIP ? col+"25" : T?.rowBorder||"rgba(0,0,0,0.06)"}`,
                                  opacity: isDone ? 0.75 : 1 }}>
                                {/* Checkbox */}
                                <div style={{ width: 13, height: 13, borderRadius: 3, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                                  background: isDone ? col : isIP ? `${col}30` : "transparent",
                                  border: `1.5px solid ${isDone ? col : isIP ? col+"80" : T?.border||"rgba(0,0,0,0.15)"}` }}>
                                  {isDone && <span style={{ fontSize: 7, color: "#000" }}>✓</span>}
                                  {isIP  && <span style={{ fontSize: 7, color: col }}>◑</span>}
                                </div>
                                {/* Name + code stacked */}
                                <div style={{ minWidth: 0 }}>
                                  <div style={{ fontSize: 10, color: isDone ? sub : txt,
                                    textDecoration: isDone ? "line-through" : "none",
                                    lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {c.name}
                                  </div>
                                  <div style={{ fontSize: 8, color: muted, fontFamily: "'JetBrains Mono',monospace", marginTop: 1 }}>{c.code}</div>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )
              })()
            ) : (
              /* Desktop: 2-col grid */
              <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr)", gap: 6 }}>
                {trackCourses.map(c => {
                  const status = courseProgress[c.id]
                  const isDone = status === 1
                  const isIP   = status === 0.5
                  const col    = SUBJECT_COLORS[c.subject] || color
                  return (
                    <div key={c.id} onClick={() => navigate("learning")}
                      style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 8, cursor: "pointer",
                        background: isDone ? `${col}08` : T?.rowBg||"rgba(0,0,0,0.02)",
                        border: `1px solid ${isDone ? col+"25" : T?.rowBorder||"rgba(0,0,0,0.05)"}`,
                        opacity: isDone ? 0.8 : 1 }}>
                      <div style={{ width: 14, height: 14, borderRadius: 3, flexShrink: 0, background: isDone ? col : isIP ? `${col}30` : "transparent", border: `1.5px solid ${isDone ? col : isIP ? col+"80" : T?.border||"rgba(0,0,0,0.15)"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        {isDone && <span style={{ fontSize: 8, color: "#000" }}>✓</span>}
                        {isIP  && <span style={{ fontSize: 8, color: col }}>◑</span>}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 11, color: isDone ? sub : txt, textDecoration: isDone ? "line-through" : "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", lineHeight: 1.3 }}>{c.name}</div>
                        <div style={{ fontSize: 9, color: muted }}>{c.code}</div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

        </div>

        {/* ── RIGHT sidebar: interview focus, competitions, firms ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14, width: "100%", minWidth: 0 }}>

          {/* Interview focus */}
          <div style={{ background: bg, border: `1px solid ${bdr}`, borderRadius: 14, padding: (isMobile||isTablet) ? "12px 14px" : "18px 20px" }}>
            <div style={{ fontSize: 11, color: muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12, fontFamily: "'JetBrains Mono',monospace" }}>
              ◉ Interview Focus
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {t.interview_cats.map((cat, i) => (
                <div key={cat} onClick={() => navigate("interview")}
                  style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 8, cursor: "pointer",
                    background: i === 0 ? `${color}10` : T?.rowBg||"rgba(0,0,0,0.025)",
                    border: `1px solid ${i === 0 ? color+"30" : "rgba(255,255,255,0.06)"}` }}>
                  <span style={{ fontSize: 11, color: i === 0 ? color : muted, fontFamily: "'JetBrains Mono',monospace", fontWeight: 700 }}>#{i+1}</span>
                  <span style={{ fontSize: 12, color: i === 0 ? txt : sub }}>{cat}</span>
                  {i === 0 && <span style={{ marginLeft: "auto", fontSize: 9, color: color }}>PRIMARY →</span>}
                </div>
              ))}
            </div>
            <button onClick={() => navigate("interview")}
              style={{ marginTop: 12, width: "100%", padding: "8px", borderRadius: 8, border: `1px solid ${color}30`, background: `${color}08`, color: color, fontSize: 11, cursor: "pointer", fontFamily: "'JetBrains Mono',monospace" }}>
              Practice now →
            </button>
          </div>

          {/* Relevant competitions */}
          <div style={{ background: bg, border: `1px solid ${bdr}`, borderRadius: 14, padding: (isMobile||isTablet) ? "12px 14px" : "18px 20px" }}>
            <div style={{ fontSize: 11, color: muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12, fontFamily: "'JetBrains Mono',monospace" }}>
              ⬡ Relevant Competitions
            </div>
            {relevantComps.length === 0 && <div style={{ fontSize: 12, color: muted }}>No open competitions right now.</div>}
            {relevantComps.map(c => (
              <div key={c.id} style={{ marginBottom: 8, padding: "9px 12px", borderRadius: 8, background: T?.rowBg||"rgba(0,0,0,0.025)", border: `1px solid ${T?.rowBorder||"rgba(0,0,0,0.06)"}` }}>
                <div style={{ fontSize: 12, color: txt, fontWeight: 600, marginBottom: 2 }}>{c.name}</div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 10, color: muted }}>{c.category}</span>
                  <a href={c.link} target="_blank" rel="noreferrer"
                    style={{ fontSize: 10, color: "#C17F3A", textDecoration: "none", border: "1px solid rgba(193,127,58,0.25)", padding: "2px 8px", borderRadius: 4 }}>Apply →</a>
                </div>
              </div>
            ))}
            <button onClick={() => navigate("competitions")}
              style={{ marginTop: 4, width: "100%", padding: "7px", borderRadius: 8, border: "1px solid rgba(193,127,58,0.2)", background: "rgba(193,127,58,0.06)", color: "#C17F3A", fontSize: 11, cursor: "pointer", fontFamily: "'JetBrains Mono',monospace" }}>
              All competitions →
            </button>
          </div>

          {/* Target firms & open roles */}
          <div style={{ background: bg, border: `1px solid ${bdr}`, borderRadius: 14, padding: (isMobile||isTablet) ? "12px 14px" : "18px 20px" }}>
            <div style={{ fontSize: 11, color: muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12, fontFamily: "'JetBrains Mono',monospace" }}>
              🏢 Target Firms
            </div>
            {relevantJobs.length > 0 && (
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 10, color: muted, marginBottom: 6 }}>Open roles now:</div>
                {relevantJobs.map(j => (
                  <div key={j.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, padding: "7px 10px", borderRadius: 7, background: `${color}08`, border: `1px solid ${color}18` }}>
                    <span style={{ fontSize: 9, color: color, background: `${color}18`, padding: "2px 6px", borderRadius: 3, fontFamily: "'JetBrains Mono',monospace", flexShrink: 0 }}>{j.type}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 11, color: txt, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{j.company}</div>
                      <div style={{ fontSize: 9, color: muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{j.role}</div>
                    </div>
                    <a href={j.link} target="_blank" rel="noreferrer"
                      style={{ fontSize: 10, color: color, textDecoration: "none", flexShrink: 0 }}>→</a>
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {t.firms.slice(0, relevantJobs.length > 0 ? 4 : 8).map(firm => (
                <div key={firm} style={{ fontSize: 12, color: sub, padding: "5px 8px", borderRadius: 6, background: T?.rowBg||"rgba(0,0,0,0.025)", border: `1px solid ${T?.rowBorder||"rgba(0,0,0,0.05)"}` }}>
                  {firm}
                </div>
              ))}
            </div>
            <button onClick={() => navigate("competitions")}
              style={{ marginTop: 10, width: "100%", padding: "7px", borderRadius: 8, border: `1px solid ${color}20`, background: `${color}06`, color: color, fontSize: 11, cursor: "pointer", fontFamily: "'JetBrains Mono',monospace" }}>
              Browse open roles →
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}

// ── Custom SVG nav icons ────────────────────────────────────────────────────

export { CareerRoadmap }
