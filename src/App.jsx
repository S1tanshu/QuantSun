import React, { useState, useEffect, useCallback } from "react"
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom"
import { PlatformProvider } from "./lib/platform"
import { usePlatform } from "./lib/platform-data"
import { APP_VERSION } from "./lib/theme"
import { daysUntil, useStorage, useBreakpoint } from "./lib/utils"
import { COMPETITIONS as STATIC_COMPETITIONS, COURSES as STATIC_COURSES } from "./data/content"
import { INTERVIEW_QS } from "./data/interview"
import { QuantSunLogo } from "./components/Logo"
import { NavIcon, NAV_ITEMS } from "./components/NavIcon"
import { Onboarding } from "./components/Onboarding"
import { WelcomeScreen } from "./components/Welcome"
import { AISettingsModal } from "./components/AISettingsModal"
import { Dashboard } from "./pages/Dashboard"
import { CareerRoadmap } from "./pages/Roadmap"
import { LearningPath } from "./pages/LearningPath"
import { CompetitionTracker } from "./pages/Competitions"
import { PracticeHub } from "./pages/Practice"
import { ResourceHub } from "./pages/Resources"
import { NetworkingTracker } from "./pages/Networking"
import { CareerPrep } from "./pages/CareerPrep"
import { AdminPanel } from "./pages/Admin"

function Shell() {
  const location  = useLocation()
  const rrNavigate = useNavigate()

  // nav id  <->  route path
  const ROUTE_OF = { dashboard:"/", roadmap:"/roadmap", learning:"/learning", competitions:"/competitions",
                     career:"/career", interview:"/practice", networking:"/networking", resources:"/resources", admin:"/admin" }
  const NAV_OF = Object.fromEntries(Object.entries(ROUTE_OF).map(([k, v]) => [v, k]))
  const active = NAV_OF[location.pathname] || (location.pathname.startsWith("/admin") ? "admin" : "dashboard")

  const { githubData, loading: dataLoading, isLive, loadedKeys } = usePlatform()
  // Live content from the backend API, with the bundled static data as fallback
  const COMPETITIONS = githubData.competitions    || STATIC_COMPETITIONS
  const COURSES      = githubData.courses         || STATIC_COURSES
  const [courseProgress, setCourseProgress]     = useStorage("course_progress_v2", {})
  const [bookmarks, setBookmarks]               = useStorage("comp_bookmarks_v2", [])
  const [compStatus, setCompStatus]             = useStorage("comp_status_v1", {})
  const [user, setUser]                         = useStorage("auth_user_v2", null)
  // ── Tantra theme: fixed warm-dark palette — no toggle ───────────────────────
  const isDark = true   // always dark; toggle removed
  const [onboardingDone, setOnboardingDone]     = useStorage("onboarding_done_v1", false)
  const [showOnboarding, setShowOnboarding]     = useState(false)
  const { isMobile, isTablet, isDesktop }       = useBreakpoint()

  // ── Tantra background: deep reddish-brown, meditatively grounding ───────────
  const bgMesh = `#110703`

  // ── Glass theme tokens — tantra palette ─────────────────────────────────────
  const T = {
    bg:           bgMesh,
    bgSolid:      "#130804",
    // sidebar glass
    sidebarBg:    "rgba(16, 5, 2, 0.80)",
    sidebarBlur:  "blur(24px) saturate(140%)",
    // borders
    border:       "rgba(180, 90, 40, 0.18)",
    borderHi:     "rgba(240, 190, 110, 0.22)",
    borderGlow:   "rgba(193, 127, 58, 0.32)",
    // text hierarchy — warm off-white body, tacao headings, opium secondary
    textHeading:  "#C8956A",          // tacao — headings & labels only
    text:         "#E8D5C0",          // warm off-white — instantly readable body text
    textSub:      "#9A7A62",          // muted warm — secondary info (lifted slightly)
    textMuted:    "#5a3828",          // dark earth — hints, disabled
    // accent — deep saffron (replaces harsh amber)
    accent:       "#C17F3A",
    accentHi:     "#D4923F",          // hover / active state
    accentDim:    "rgba(193,127,58,0.15)",
    accentBorder: "rgba(193,127,58,0.30)",
    // ── GLASS CARDS — two hierarchy levels ────────────────────────────────────
    cardBg:       "rgba(255,255,255,0.030)",   // default surface
    cardBgHi:     "rgba(255,255,255,0.055)",   // elevated / primary card
    cardBorder:   "rgba(180, 90, 40, 0.18)",
    // ── INNER ROW ITEMS ───────────────────────────────────────────────────────
    rowBg:        "rgba(255,255,255,0.020)",
    rowBorder:    "rgba(180, 90, 40, 0.10)",
    // ── PROGRESS TRACK ────────────────────────────────────────────────────────
    trackBg:      "rgba(255,255,255,0.07)",
    // ── INPUTS / TEXTAREAS ───────────────────────────────────────────────────
    inputBg:      "rgba(255,255,255,0.050)",
    inputBorder:  "rgba(180, 90, 40, 0.22)",
    // ── FUTURE / DISABLED ─────────────────────────────────────────────────────
    textDisabled: "rgba(255,255,255,0.14)",
    // nav
    activeNav:    "rgba(193,127,58,0.16)",
    activeNavC:   "#C17F3A",
    // misc
    scrollThumb:  "rgba(180, 90, 40, 0.28)",
    selectBg:     "#1a0b05",
    bottomNav:    "rgba(14, 5, 2, 0.88)",
    // ── SKILL TREE PANEL ──────────────────────────────────────────────────────
    panelBg:      "rgba(255,255,255,0.028)",
    panelText:    "#C8956A",
    panelMuted:   "#7a5040",
  }

  // ── All hooks ABOVE the early return (Rules of Hooks) ──────────────────────
  const [reviewScheduleShell]  = useStorage("review_schedule_v1",      {})
  const [netContactsShell]     = useStorage("networking_contacts_v1",   [])
  const [interviewHistoryShell]= useStorage("interview_history",         [])
  const [showShortcuts, setShowShortcuts] = useState(false)
  // ── Badge "seen" state — stores last-visited ISO date per tab ───────────────
  const [badgeSeen, setBadgeSeen] = useStorage("badge_seen_v1", {})
  // ── AI provider settings ────────────────────────────────────────────────────
  const [aiSettings, setAiSettings] = useStorage("ai_settings_v1", { provider: "groq", key: "" })
  const [showAISettings, setShowAISettings] = useState(false)
  // ── Extra context for AI advisor ────────────────────────────────────────────
  const [studyLogShell, setStudyLogShell] = useStorage("study_log_v1", {})
  const markStudyToday = useCallback(() => {
    const today = new Date().toISOString().slice(0, 10)
    setStudyLogShell(prev => prev[today] ? prev : { ...prev, [today]: 1 })
  }, [])
  const [lectureProgressShell] = useStorage("lecture_progress_v2",      {})
  const [trackedAppsShell]     = useStorage("tracked_applications_v1",  {})
  const [jobAppsShell]         = useStorage("job_applications_v1",      {})

  useEffect(() => {
    setCourseProgress(prev => {
      const init = { ...prev }; let changed = false
      COURSES.forEach(c => { if (!(c.id in init)) { init[c.id] = 0; changed = true } })
      return changed ? init : prev
    })
  }, [])

  useEffect(()=>{
    let lastG = false
    const handler = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return
      if (e.key === "?" && !e.shiftKey) { setShowShortcuts(s=>!s); return }
      if (e.key === "Escape") { setShowShortcuts(false); return }
      if (lastG) {
        const map = { d:"dashboard", l:"learning", c:"competitions", i:"interview", f:"interview", n:"networking", r:"resources", m:"roadmap" }
        if (map[e.key]) { rrNavigate(ROUTE_OF[map[e.key]]); lastG=false; return }
        lastG = false; return
      }
      if (e.key === "g") { lastG=true; setTimeout(()=>{lastG=false},1500) }
    }
    window.addEventListener("keydown", handler)
    return ()=>window.removeEventListener("keydown", handler)
  }, [])

  const navigate = (id) => {
    rrNavigate(ROUTE_OF[id] || "/")
    // Mark tab as visited so badge clears
    setBadgeSeen(prev => ({ ...prev, [id]: new Date().toISOString() }))
  }

  if (location.pathname.startsWith("/admin")) return <AdminPanel T={T} isDark={isDark} />
  if (!user) return <WelcomeScreen onLogin={u => { setUser(u); if(!onboardingDone) setShowOnboarding(true) }} isDark={isDark} />
  if (dataLoading) return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
      background:"#110703", fontFamily:"'JetBrains Mono',monospace", gap:16 }}>
      <div style={{ fontSize:28, fontWeight:800, fontFamily:"'Syne',sans-serif" }}>
        <span style={{ color:"#C17F3A" }}>Quant</span><span style={{ color:"#E8D5C0" }}>SUN</span>
      </div>
      <div style={{ fontSize:12, color:"#9A7A62", letterSpacing:"0.1em" }}>LOADING DATA...</div>
      <div style={{ width:120, height:2, background:"rgba(193,127,58,0.15)", borderRadius:99, overflow:"hidden" }}>
        <div style={{ height:"100%", background:"#C17F3A", borderRadius:99, animation:"qsun-load 1.2s ease-in-out infinite" }}/>
      </div>
      <style>{`@keyframes qsun-load { 0%{width:0%} 50%{width:100%} 100%{width:0%;margin-left:100%} }`}</style>
    </div>
  )

  // ── Sidebar alert badges (plain computation — no hooks) ───────────────────
  const today = new Date().toISOString().slice(0,10)

  // Helper: has the user visited this tab since the last time urgency changed?
  const seenSince = (tabId, sinceDate) => {
    const s = badgeSeen[tabId]
    return s && s >= sinceDate
  }

  // Competitions: only badge if deadline ≤ 3 days AND user hasn't visited since it became urgent
  const urgentComps = COMPETITIONS.filter(c => {
    const d = daysUntil(c.deadline); return c.status === "open" && d !== null && d >= 0 && d <= 3
  })
  const urgentCompetitions = seenSince("competitions", today) ? 0 : urgentComps.length

  // Learning: course reviews overdue
  const overdueReviews = Object.values(reviewScheduleShell).filter(d => d <= today)
  const reviewsDueBadge = seenSince("learning", today) ? 0 : overdueReviews.length

  // Networking: follow-ups overdue
  const overdueFollowups = netContactsShell.filter(c => {
    if (!c.date || c.status === "Closed") return false
    return Math.floor((new Date() - new Date(c.date)) / 86400000) >= 21 && ["Connected","Messaged","Replied"].includes(c.status)
  })
  const followUpsBadge = seenSince("networking", today) ? 0 : overdueFollowups.length

  // Interview: only badge if there are weak categories (avg < 6) AND user hasn't practiced today
  const interviewBadge = (() => {
    if (seenSince("interview", today)) return 0
    if (!interviewHistoryShell.length) return 0   // no history yet — no nag
    const weakCats = Object.keys(INTERVIEW_QS).filter(cat => {
      const sessions = interviewHistoryShell.filter(h => h.category === cat)
      if (!sessions.length) return false
      return sessions.reduce((a, b) => a + b.score, 0) / sessions.length < 6
    })
    return weakCats.length
  })()

  const NAV_BADGES = {
    competitions: urgentCompetitions,
    learning:     reviewsDueBadge,
    networking:   followUpsBadge,
    interview:    interviewBadge,
  }

  const renderModule = () => {
    // ── Rich context for AI advisor — built fresh every render ─────────────────
    const todayStr = new Date().toISOString().slice(0, 10)
    const totalCourses = COURSES.length
    const completedCourses = Object.values(courseProgress).filter(v => v === 1).length
    const inProgressCourses = Object.values(courseProgress).filter(v => v === 0.5).length

    // Study streak
    const studyDays = Object.keys(studyLogShell).sort().reverse()
    let streak = 0
    for (let i = 0; i < studyDays.length; i++) {
      const expected = new Date(Date.now() - i * 86400000).toISOString().slice(0,10)
      if (studyDays[i] === expected) streak++; else break
    }
    const totalStudyDays = studyDays.length
    const lastStudyDate  = studyDays[0] || null
    const daysSinceStudy = lastStudyDate
      ? Math.floor((Date.now() - new Date(lastStudyDate)) / 86400000) : null

    // Lecture progress
    const totalLectures    = Object.keys(lectureProgressShell).length
    const doneLectures     = Object.values(lectureProgressShell).filter(v => v === 1).length

    // Interview stats
    const allScores  = interviewHistoryShell.map(h => h.score).filter(Boolean)
    const avgScore   = allScores.length ? (allScores.reduce((a,b)=>a+b,0)/allScores.length).toFixed(1) : null
    const totalSessions = interviewHistoryShell.length
    const recentSessions = interviewHistoryShell.slice(0, 5)
    const categoryBreakdown = {}
    interviewHistoryShell.forEach(h => {
      if (!categoryBreakdown[h.category]) categoryBreakdown[h.category] = []
      categoryBreakdown[h.category].push(h.score)
    })
    const weakCategories = Object.entries(categoryBreakdown)
      .map(([cat, scores]) => ({ cat, avg: (scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1) }))
      .filter(c => parseFloat(c.avg) < 6)
      .map(c => `${c.cat} (avg ${c.avg}/10)`)
    const strongCategories = Object.entries(categoryBreakdown)
      .map(([cat, scores]) => ({ cat, avg: (scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1) }))
      .filter(c => parseFloat(c.avg) >= 7)
      .map(c => `${c.cat} (avg ${c.avg}/10)`)

    // Review schedule
    const overdueReviews = Object.values(reviewScheduleShell).filter(d => d <= todayStr).length
    const upcomingReviews = Object.values(reviewScheduleShell).filter(d => d > todayStr).length

    // Networking
    const totalContacts = netContactsShell.length
    const contactsByStatus = {}
    netContactsShell.forEach(c => { contactsByStatus[c.status] = (contactsByStatus[c.status]||0)+1 })
    const overdueFollowups = netContactsShell.filter(c => {
      if (!c.date || c.status === "Closed") return false
      return Math.floor((Date.now()-new Date(c.date))/86400000) >= 21
    }).length

    // Applications
    const compApps  = Object.values(trackedAppsShell)
    const jobAppArr = Object.values(jobAppsShell)
    const appSummary = {
      competitions: {
        applied:      compApps.filter(s=>s==="Applied").length,
        interviewing: compApps.filter(s=>s==="Interviewing").length,
        offer:        compApps.filter(s=>s==="Offer").length,
      },
      jobs: {
        saved:        jobAppArr.filter(s=>s==="saved").length,
        applied:      jobAppArr.filter(s=>s==="applied").length,
        interviewing: jobAppArr.filter(s=>s==="interviewing").length,
        offer:        jobAppArr.filter(s=>s==="offer").length,
      }
    }

    const userContext = {
      // Identity
      name: user?.name || "Student",
      // Courses
      totalCourses, completedCourses, inProgressCourses,
      courseCompletionPct: Math.round(completedCourses / totalCourses * 100),
      // Study habit
      streak, totalStudyDays, daysSinceStudy,
      lastStudyDate,
      // Lectures
      totalLectures, doneLectures,
      // Interview
      avgScore, totalSessions, weakCategories, strongCategories,
      recentSessions,
      // Reviews
      overdueReviews, upcomingReviews,
      // Networking
      totalContacts, contactsByStatus, overdueFollowups,
      // Applications
      appSummary,
    }

    return (
      <Routes>
        <Route path="/"           element={<Dashboard courseProgress={courseProgress} bookmarks={bookmarks} compStatus={compStatus} T={T} onStartTour={()=>setShowOnboarding(true)} navigate={navigate} isMobile={isMobile} />} />
        <Route path="/roadmap"    element={<CareerRoadmap T={T} courseProgress={courseProgress} navigate={navigate} isMobile={isMobile} isTablet={isTablet} aiSettings={aiSettings} userContext={userContext} />} />
        <Route path="/learning"   element={<LearningPath courseProgress={courseProgress} setCourseProgress={setCourseProgress} T={T} user={user} aiSettings={aiSettings} githubData={githubData} markStudyToday={markStudyToday} />} />
        <Route path="/competitions" element={<CompetitionTracker bookmarks={bookmarks} setBookmarks={setBookmarks} compStatus={compStatus} setCompStatus={setCompStatus} T={T} aiSettings={aiSettings} githubData={githubData} />} />
        <Route path="/practice"   element={<PracticeHub T={T} isMobile={isMobile} aiSettings={aiSettings} markStudyToday={markStudyToday} />} />
        <Route path="/resources"  element={<ResourceHub T={T} />} />
        <Route path="/networking" element={<NetworkingTracker T={T} aiSettings={aiSettings} markStudyToday={markStudyToday} />} />
        <Route path="/career"     element={<CareerPrep T={T} isMobile={isMobile} aiSettings={aiSettings} githubData={githubData} markStudyToday={markStudyToday} />} />
        <Route path="*"           element={<Navigate to="/" replace />} />
      </Routes>
    )
  }

  // ── Icon-only sidebar rail ──────────────────────────────────────────────────
  const SidebarRail = () => (
    <div style={{
      width: 68, flexShrink: 0,
      background: T.sidebarBg,
      backdropFilter: T.sidebarBlur, WebkitBackdropFilter: T.sidebarBlur,
      borderRight: "none",
      display: "flex", flexDirection: "column", alignItems: "center",
      padding: "20px 0",
      position: "sticky", top: 0, height: "100vh",
      boxShadow: isDark
        ? "8px 0 32px rgba(0,0,0,0.35), 1px 0 0 rgba(255,255,255,0.03)"
        : "8px 0 40px rgba(0,0,0,0.06), 1px 0 0 rgba(255,255,255,0.9)",
      zIndex: 10,
    }}>
      {/* Logo badge */}
      <div style={{
        width: 38, height: 38, borderRadius: 11, marginBottom: 24,
        background: isDark
          ? "rgba(193,127,58,0.12)"
          : "rgba(255,255,255,0.80)",
        backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)",
        border: `1px solid ${T.borderGlow}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 2px 16px rgba(193,127,58,0.18)",
      }}>
        <QuantSunLogo size={22} />
      </div>
   
        <div
        title={isLive ? `Live data: ${loadedKeys.join(", ")}` : "Using local fallback data"}
        style={{
          fontSize:9, fontFamily:"'JetBrains Mono',monospace",
          color:      isLive ? "#10b981" : "#C17F3A",
          background: isLive ? "rgba(16,185,129,0.12)" : "rgba(193,127,58,0.12)",
          border:    `1px solid ${isLive ? "rgba(16,185,129,0.25)" : "rgba(193,127,58,0.25)"}`,
          borderRadius:4, padding:"2px 5px", marginBottom:8,
          letterSpacing:"0.04em", cursor:"default", userSelect:"none",
        }}>
        {isLive ? "GH ✓" : "LOCAL"}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3, width: "100%", padding: "0 8px" }}>
        {NAV_ITEMS.filter(item => !item.mobileOnly).map(item => {
          const isActive = active === item.id
          return (
            <button key={item.id} onClick={() => navigate(item.id)}
              data-tip={item.label} className="qsun-tip"
              style={{
                width: "100%", height: 44,
                display: "flex", alignItems: "center", justifyContent: "center",
                borderRadius: 10, border: "none", cursor: "pointer",
                transition: "all 0.18s",
                background: isActive
                  ? isDark ? "rgba(193,127,58,0.14)" : "rgba(255,255,255,0.70)"
                  : "transparent",
                backdropFilter: isActive ? "blur(8px)" : "none",
                WebkitBackdropFilter: isActive ? "blur(8px)" : "none",
                color: isActive ? (isDark ? "#C17F3A" : "#c97a04") : T.textSub,
                boxShadow: isActive
                  ? isDark
                    ? "0 0 0 1px rgba(193,127,58,0.28) inset, 0 2px 8px rgba(0,0,0,0.2)"
                    : "0 0 0 1px rgba(193,127,58,0.25) inset, 0 2px 12px rgba(0,0,0,0.06)"
                  : "none",
                position: "relative",
              }}>
              <NavIcon id={item.id} size={20} color={isActive ? "#C17F3A" : T.textSub} />
              {/* Alert badge */}
              {NAV_BADGES[item.id] > 0 && (
                <div style={{
                  position:"absolute", top:6, right:6,
                  width:8, height:8, borderRadius:"50%",
                  background:"#ef4444",
                  boxShadow:"none",
                  border:`1px solid ${isDark?"rgba(7,7,15,0.9)":"rgba(255,255,255,0.9)"}`,
                }}/>
              )}
              {isActive && (
                <div style={{
                  position: "absolute", right: 0, top: "50%", transform: "translateY(-50%)",
                  width: 3, height: 20, borderRadius: "3px 0 0 3px",
                  background: "linear-gradient(180deg,#C17F3A,#A86B2E)",
                  boxShadow: "none",
                }} />
              )}
            </button>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8, padding:"12px 8px 0", borderTop:`1px solid ${T.border}`, width:"100%" }}>
        <button onClick={() => setShowShortcuts(s=>!s)}
          data-tip="Keyboard shortcuts (?)" className="qsun-tip"
          style={{
            width:"100%", height:32, borderRadius:8,
            border:`1px solid ${showShortcuts?"rgba(193,127,58,0.35)":T.border}`,
            background:showShortcuts?"rgba(193,127,58,0.10)":"transparent",
            color:showShortcuts?"#C17F3A":T.textMuted, cursor:"pointer",
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:12,
            fontFamily:"'JetBrains Mono',monospace", transition:"all 0.18s",
          }}>?</button>
        {/* AI Settings button — glows if no key set */}
        <button onClick={() => setShowAISettings(true)}
          data-tip="AI Settings" className="qsun-tip"
          style={{
            width:"100%", height:32, borderRadius:8, position:"relative",
            border:`1px solid ${aiSettings.key ? T.border : "rgba(193,127,58,0.4)"}`,
            background: aiSettings.key ? "transparent" : "rgba(193,127,58,0.08)",
            color: aiSettings.key ? T.textMuted : "#C17F3A",
            cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:13, transition:"all 0.18s",
          }}>
          ⚙
          {!aiSettings.key && (
            <div style={{ position:"absolute", top:4, right:4, width:6, height:6, borderRadius:"50%",
              background:"#C17F3A" }}/>
          )}
        </button>
        {user.picture
          ? <img src={user.picture} onClick={() => setUser(null)}
              data-tip="Sign out" className="qsun-tip"
              style={{ width:32, height:32, borderRadius:"50%", cursor:"pointer",
                border:`2px solid ${isDark ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.85)"}`,
                boxShadow:"0 2px 8px rgba(0,0,0,0.12)", objectFit:"cover" }} />
          : <div onClick={() => setUser(null)}
              data-tip={`${user.name||"Guest"} · Sign out`} className="qsun-tip"
              style={{
                width:32, height:32, borderRadius:"50%", cursor:"pointer",
                background: isDark ? "rgba(193,127,58,0.18)" : "rgba(255,255,255,0.75)",
                backdropFilter:"blur(8px)", WebkitBackdropFilter:"blur(8px)",
                border:`1px solid ${T.borderGlow}`,
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:13, fontWeight:700, color:"#C17F3A",
                boxShadow:"0 2px 8px rgba(193,127,58,0.15)",
              }}>
              {user.avatar || user.name?.[0] || "G"}
            </div>
        }
      </div>
    </div>
  )

  const contentPad = isMobile ? "16px 16px 70px" : isDesktop ? "32px 40px" : "24px 28px"

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=JetBrains+Mono:wght@400;500;700&family=Inter:wght@300;400;500;600&display=swap');
        html, body, #root { margin: 0; padding: 0; width: 100%; min-height: 100%; background: #110703; }
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${T.scrollThumb}; border-radius: 99px; }
        textarea::placeholder, input::placeholder { color: ${T.textMuted}; }
        select option { background: ${T.selectBg}; color: ${T.text}; }
        iframe { border: none; }

        /* ── Global glass surface propagation ──
           Modules set background: T.cardBg inline. We add backdrop-filter + the
           inner top-edge highlight via a global rule so every card glows correctly
           without touching any module code.                                       */
        .qsun-root * {
          /* pass-through — no global override needed; blur handled per-element */
        }
        /* Glass card surfaces */
        [style*="rgba(255,255,255,0.035)"] { backdrop-filter:blur(14px) saturate(150%); -webkit-backdrop-filter:blur(14px) saturate(150%); }
        /* Inputs */
        [style*="rgba(255,255,255,0.055)"] { backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px); }

        /* ── CSS tooltip (icon rail) ── */
        .qsun-tip { position: relative; }
        .qsun-tip::after {
          content: attr(data-tip);
          position: absolute; left: calc(100% + 14px); top: 50%;
          transform: translateY(-50%) scale(0.94);
          background: rgba(26,11,5,0.95);
          backdrop-filter: blur(16px) saturate(180%);
          -webkit-backdrop-filter: blur(16px) saturate(180%);
          color: ${T.text}; padding: 5px 12px; border-radius: 9px;
          font-size: 11px; font-family: 'DM Sans', sans-serif; font-weight: 500;
          white-space: nowrap; pointer-events: none; opacity: 0;
          transition: opacity 0.16s, transform 0.16s;
          border: 1px solid rgba(193,127,58,0.22);
          box-shadow: 0 4px 20px rgba(0,0,0,0.12);
          z-index: 999;
        }
        .qsun-tip:hover::after { opacity: 1; transform: translateY(-50%) scale(1); }


        /* ── Glass shadow system ────────────────────────────────────────────────────
           Panels, tiles, and cards automatically pick up depth via CSS attribute
           selectors targeting T.cardBg values. No module code changes needed.     */

        /* Tantra card shadow */
        [style*="rgba(255,255,255,0.035)"] {
          box-shadow:
            0 1px 0 rgba(255,255,255,0.04) inset,
            0 4px 16px rgba(0,0,0,0.35),
            0 16px 48px rgba(0,0,0,0.28) !important;
        }
        /* Sidebar shadow */
        [style*="rgba(16, 5, 2, 0.80)"] {
          box-shadow:
            2px 0 0 rgba(255,255,255,0.03) inset,
            4px 0 32px rgba(0,0,0,0.25) !important;
        }
        /* Orange accent hover glow on interactive tiles */
        .qsun-tile-hover:hover {
          box-shadow:
            0 0 0 1px rgba(193,127,58,0.22),
            0 8px 32px rgba(193,127,58,0.08),
            0 2px 8px rgba(0,0,0,0.10) !important;
          transform: translateY(-1px);
          transition: all 0.2s ease;
        }
        @keyframes qsun-fade { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      <div className="qsun-root" style={{
        display:"flex", minHeight:"100vh",
        background: T.bg,
        fontFamily:"'Inter',system-ui,sans-serif", color:T.text,
        transition:"background 0.5s, color 0.3s",
        overflowX:"hidden",
        width:"100%",
      }}>
        {!isMobile && <SidebarRail />}

        {/* Main content */}
        <div style={{ flex:1, overflowY:"auto", overflowX:"clip", maxHeight:isMobile?"100dvh":"100vh", minWidth:0,
          scrollbarWidth:"thin", scrollbarColor:`${T.scrollThumb} transparent` }}>
          <div style={{ padding:contentPad, width:"100%", boxSizing:"border-box" }}>
          <div style={{ maxWidth:1280, margin:"0 auto", width:"100%" }}>

          {/* Mobile top bar */}
          {isMobile && (
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20, paddingBottom:14, borderBottom:`1px solid ${T.border}` }}>
              <div style={{ fontSize:20, fontWeight:800, fontFamily:"'Syne',sans-serif", letterSpacing:"-0.02em" }}>
                <span style={{ color:"#C17F3A" }}>Quant</span>
                <span style={{ color:T.text }}>OS</span>
                <span style={{ fontSize:9, color:T.textMuted, marginLeft:7, fontFamily:"'JetBrains Mono',monospace", verticalAlign:"middle" }}>{APP_VERSION}</span>
              </div>
              <div style={{ fontSize:11, color:T.textSub, fontFamily:"'JetBrains Mono',monospace", letterSpacing:"0.06em" }}>
                {NAV_ITEMS.find(n=>n.id===active)?.label || ""}
              </div>
            </div>
          )}

          {renderModule()}
          </div>{/* /max-width wrapper */}
          </div>{/* /padding wrapper */}
        </div>

        {/* Mobile bottom glass tab bar — horizontally scrollable */}
        {isMobile && (
          <div style={{
            position:"fixed", bottom:0, left:0, right:0,
            background: "rgba(14,5,2,0.90)",
            backdropFilter:"blur(28px) saturate(160%)", WebkitBackdropFilter:"blur(28px) saturate(160%)",
            zIndex:50,
            boxShadow: "0 -8px 32px rgba(0,0,0,0.50), 0 -1px 0 rgba(180,90,40,0.12)",
            paddingBottom:"env(safe-area-inset-bottom, 0px)",
          }}>
            {/* Scroll hint fade — right edge */}
            <div style={{
              position:"absolute", right:0, top:0, bottom:0, width:32, zIndex:1, pointerEvents:"none",
              background: "linear-gradient(to right, transparent, rgba(14,5,2,0.92))",
            }}/>
            <div style={{
              display:"flex", alignItems:"stretch",
              overflowX:"auto", overflowY:"hidden",
              scrollSnapType:"x mandatory",
              WebkitOverflowScrolling:"touch",
              scrollbarWidth:"none",
              msOverflowStyle:"none",
              height:54,
              padding:"0 4px",
            }}>
              {/* Hide scrollbar for webkit */}
              <style>{`.qsun-nav-scroll::-webkit-scrollbar{display:none}`}</style>
              {NAV_ITEMS.filter(item => !item.desktopOnly).map(item => {
                const isActive = active === item.id
                const badge = NAV_BADGES[item.id]
                return (
                  <button key={item.id} onClick={() => navigate(item.id)}
                    style={{
                      flexShrink: 0,
                      width: 56,
                      display:"flex", alignItems:"center", justifyContent:"center",
                      border:"none", cursor:"pointer",
                      background:"transparent",
                      scrollSnapAlign:"center",
                      position:"relative",
                      transition:"all 0.18s",
                      padding:0,
                      height:"100%",
                    }}>
                    {/* Active pill */}
                    {isActive && (
                      <div style={{
                        position:"absolute", top:"50%", left:"50%",
                        transform:"translate(-50%,-50%)",
                        width:44, height:40, borderRadius:12,
                        background: "rgba(193,127,58,0.15)",
                        backdropFilter:"blur(8px)", WebkitBackdropFilter:"blur(8px)",
                        border: "1px solid rgba(193,127,58,0.28)",
                        boxShadow: "none",
                      }}/>
                    )}
                    {/* Badge dot */}
                    {badge > 0 && (
                      <div style={{
                        position:"absolute", top:"14%", right:"16%",
                        width:7, height:7, borderRadius:"50%",
                        background:"#ef4444",
                        boxShadow:"none",
                        border:`1px solid rgba(14,5,2,0.9)`,
                        zIndex:2,
                      }}/>
                    )}
                    <NavIcon id={item.id} size={isActive ? 21 : 19} color={isActive ? "#C17F3A" : T.textSub} />
                  </button>
                )
              })}
              {/* AI Settings */}
              <button onClick={() => setShowAISettings(true)}
                style={{
                  flexShrink:0, width:46, position:"relative",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  border:"none", background:"transparent", cursor:"pointer",
                  height:"100%", padding:0,
                }}>
                <span style={{ fontSize:17, color: aiSettings.key ? T.textSub : "#C17F3A" }}>⚙</span>
                {!aiSettings.key && (
                  <div style={{ position:"absolute", top:"18%", right:"18%", width:6, height:6, borderRadius:"50%",
                    background:"#C17F3A", boxShadow:"none" }}/>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── AI Settings Modal ── */}
      {showAISettings && (
        <AISettingsModal
          onClose={() => setShowAISettings(false)}
          aiSettings={aiSettings}
          setAiSettings={setAiSettings}
          T={T} isDark={isDark}
        />
      )}

      {/* ── Onboarding overlay ── */}
      {showOnboarding && (
        <Onboarding isDark={isDark} onDone={()=>{ setShowOnboarding(false); setOnboardingDone(true) }}/>
      )}

      {/* ── Keyboard shortcuts modal ── */}
      {showShortcuts && (
        <div onClick={()=>setShowShortcuts(false)} style={{
          position:"fixed",inset:0,zIndex:9990,
          background:"rgba(4,4,12,0.70)",
          backdropFilter:"blur(12px)",WebkitBackdropFilter:"blur(12px)",
          display:"flex",alignItems:"center",justifyContent:"center",
          animation:"qsun-fade 0.18s ease",
        }}>
          <div onClick={e=>e.stopPropagation()} style={{
            width:380,borderRadius:20,
            background:"rgba(26,11,5,0.98)",
            border:"1px solid rgba(193,127,58,0.20)",
            boxShadow:"0 32px 80px rgba(0,0,0,0.5)",
            padding:"28px 32px",
          }}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
              <div style={{fontSize:15,fontWeight:700,color:"#e8c9a0",fontFamily:"'Syne',sans-serif"}}>
                Keyboard Shortcuts
              </div>
              <button onClick={()=>setShowShortcuts(false)}
                style={{background:"none",border:"none",color:"#5a3828",cursor:"pointer",fontSize:18}}>✕</button>
            </div>
            {[
              ["g then d","Dashboard"],
              ["g then l","Learning Path"],
              ["g then c","Competitions"],
              ["g then i / f","Practice (Interview + Flashcards)"],
              ["g then f","Flashcards"],
              ["g then n","Networking"],
              ["g then m","Career Roadmap"],
              ["g then r","Resources"],
              ["?","Toggle this panel"],
              ["Esc","Close overlay"],
            ].map(([key,label])=>(
              <div key={key} style={{display:"flex",justifyContent:"space-between",alignItems:"center",
                padding:"8px 0",borderBottom:`1px solid rgba(180,90,40,0.12)`}}>
                <span style={{fontSize:13,color:"#9a7055"}}>{label}</span>
                <span style={{fontSize:11,color:"#C17F3A",fontFamily:"'JetBrains Mono',monospace",
                  background:"rgba(193,127,58,0.10)",border:"1px solid rgba(193,127,58,0.25)",
                  padding:"3px 10px",borderRadius:6}}>
                  {key}
                </span>
              </div>
            ))}
            <div style={{marginTop:16,fontSize:11,color:"#5a3828",textAlign:"center"}}>
              Press anywhere outside or Esc to close
            </div>
          </div>
        </div>
      )}
    </>
  )
}


export default function QuantSun() {
  return (
    <PlatformProvider>
      <Shell />
    </PlatformProvider>
  )
}
