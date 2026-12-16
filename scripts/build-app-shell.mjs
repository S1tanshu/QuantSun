// One-off: build the new router-based src/App.jsx from the old QuantSun() shell.
// Run from repo root: node scripts/build-app-shell.mjs
import fs from "node:fs"

const lines = fs.readFileSync("src/App.jsx", "utf8").split("\n")

// The old shell: export default function QuantSun() ... EOF
const startIdx = lines.findIndex(l => l.startsWith("export default function QuantSun()"))
if (startIdx < 0) throw new Error("QuantSun() not found")
let body = lines.slice(startIdx).join("\n")

const patch = (from, to) => {
  if (!body.includes(from)) throw new Error("PATCH NOT FOUND:\n" + from.slice(0, 120))
  body = body.replace(from, to)
}

// 1) first hooks: active state + data hook -> router + platform context
patch(
`  const [active, setActive]                     = useState("dashboard")
  const { githubData, loading: dataLoading, isLive, loadedKeys } = useGithubData()`,
`  const location  = useLocation()
  const rrNavigate = useNavigate()

  // nav id  <->  route path
  const ROUTE_OF = { dashboard:"/", roadmap:"/roadmap", learning:"/learning", competitions:"/competitions",
                     career:"/career", interview:"/practice", networking:"/networking", resources:"/resources", admin:"/admin" }
  const NAV_OF = Object.fromEntries(Object.entries(ROUTE_OF).map(([k, v]) => [v, k]))
  const active = NAV_OF[location.pathname] || (location.pathname.startsWith("/admin") ? "admin" : "dashboard")

  const { githubData, loading: dataLoading, isLive, loadedKeys } = usePlatform()
  // Live content from the backend API, with the bundled static data as fallback
  const COMPETITIONS = githubData.competitions    || STATIC_COMPETITIONS
  const COURSES      = githubData.courses         || STATIC_COURSES`)

// 2) keyboard shortcuts -> router navigation
patch(`        if (map[e.key]) { setActive(map[e.key]); lastG=false; return }`,
      `        if (map[e.key]) { rrNavigate(ROUTE_OF[map[e.key]]); lastG=false; return }`)

// 3) navigate() -> router
patch(`  const navigate = (id) => {
    setActive(id)`,
`  const navigate = (id) => {
    rrNavigate(ROUTE_OF[id] || "/")`)

// 4) renderModule switch -> Routes
patch(
`    switch (active) {
      case "dashboard":    return <Dashboard courseProgress={courseProgress} bookmarks={bookmarks} compStatus={compStatus} T={T} onStartTour={()=>setShowOnboarding(true)} navigate={setActive} isMobile={isMobile} />
      case "learning":     return <LearningPath courseProgress={courseProgress} setCourseProgress={setCourseProgress} T={T} user={user} aiSettings={aiSettings} githubData={githubData} markStudyToday={markStudyToday} />
      case "competitions": return <CompetitionTracker bookmarks={bookmarks} setBookmarks={setBookmarks} compStatus={compStatus} setCompStatus={setCompStatus} T={T} aiSettings={aiSettings} githubData={githubData} />
      case "interview":    return <PracticeHub T={T} isMobile={isMobile} aiSettings={aiSettings} markStudyToday={markStudyToday} />
      case "resources":    return <ResourceHub T={T} />
      case "networking":   return <NetworkingTracker T={T} aiSettings={aiSettings} markStudyToday={markStudyToday} />
      case "career":       return <CareerPrep T={T} isMobile={isMobile} aiSettings={aiSettings} githubData={githubData} markStudyToday={markStudyToday} />
      case "roadmap":      return <CareerRoadmap T={T} courseProgress={courseProgress} navigate={setActive} isMobile={isMobile} isTablet={isTablet} aiSettings={aiSettings} userContext={userContext} />
      default: return null
    }
  }`,
`    return (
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
  }`)

// 5) admin page is standalone (no student login / shell needed)
patch(`  if (!user) return <WelcomeScreen onLogin={u => { setUser(u); if(!onboardingDone) setShowOnboarding(true) }} isDark={isDark} />`,
`  if (location.pathname.startsWith("/admin")) return <AdminPanel T={T} isDark={isDark} />
  if (!user) return <WelcomeScreen onLogin={u => { setUser(u); if(!onboardingDone) setShowOnboarding(true) }} isDark={isDark} />`)

// 6) exports + header
body = body.replace("export default function QuantSun() {", "function Shell() {")
body += `

export default function QuantSun() {
  return (
    <PlatformProvider>
      <Shell />
    </PlatformProvider>
  )
}
`

const header = `import React, { useState, useEffect, useRef, useCallback, useMemo } from "react"
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom"
import { PlatformProvider, usePlatform } from "./lib/platform"
import { APP_VERSION } from "./lib/theme"
import { daysUntil, formatDate, useStorage, useBreakpoint } from "./lib/utils"
import { callAI, AI_PROVIDERS } from "./lib/ai"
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

`

fs.writeFileSync("src/App.jsx", header + body)
console.log("new src/App.jsx written:", header.split("\n").length, "header lines +", body.split("\n").length, "body lines")
