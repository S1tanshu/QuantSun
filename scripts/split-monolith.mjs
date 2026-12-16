// One-off script: split the monolithic src/App.jsx into modular files.
// Run from repo root: node scripts/split-monolith.mjs
import fs from "node:fs"
import path from "node:path"

const SRC = "src/App.jsx"
const lines = fs.readFileSync(SRC, "utf8").split("\n")

// Segment start lines (1-indexed) of every top-level definition
const starts = []
lines.forEach((l, i) => {
  if (/^(const |function |export default function )/.test(l)) starts.push({ line: i + 1, text: l.trim() })
})
const KNOWN_BOUNDARIES = new Set([
  "APP_VERSION","QuantSunLogo","AI_PROVIDERS","callAI","GITHUB_DATA_URLS","useGithubData","COURSES","COMPETITIONS",
  "INTERVIEW_QS","PLATFORMS","QUANT_FIRMS","PREREQS","INTERNSHIPS","JOBS","FLASHCARD_DECKS","daysUntil","formatDate",
  "CATEGORY_COLORS","SUBJECT_COLORS","SUBJECT_COLOR_LOOKUP","useStorage","TOUR_STEPS","Onboarding","QuantReadinessRadar",
  "Dashboard","TimetableView","MemoryRetentionChart","OCW","SCHEDULES","CourseTutor","YouTubePlayer","CourseDetail",
  "TREE_EDGES","SkillTreeView","LearningPath","NoteTextarea","CompetitionTracker","InternshipsTab","JobsTab",
  "PracticeHub","ResourceHub","NetworkingTracker","ROADMAP_TRACKS","CareerRoadmap","NavIcon","NAV_ITEMS","AVATARS",
  "WelcomeScreen","useBreakpoint","AISettingsModal","CareerPrep","QuantSun",
])
const nameOf = (t) => {
  let m = t.match(/^const (\w+)/) || t.match(/^function (\w+)/) || t.match(/^export default function (\w+)/)
  return m ? m[1] : null
}
const segs = starts
  .map(s => ({ ...s, name: nameOf(s.text) }))
  .filter(s => KNOWN_BOUNDARIES.has(s.name))
  .map((s, i, arr) => {
    const end = i + 1 < arr.length ? arr[i + 1].line - 1 : lines.length
    return { name: s.name, start: s.line, end, src: lines.slice(s.line - 1, end).join("\n") }
  })
const byName = Object.fromEntries(segs.map(s => [s.name, s]))
const seg = (...names) => names.map(n => byName[n].src).join("\n\n")

// name -> module it lives in after the split
const HOME = {
  APP_VERSION: "lib/theme", CATEGORY_COLORS: "lib/theme", SUBJECT_COLORS: "lib/theme", SUBJECT_COLOR_LOOKUP: "lib/theme",
  daysUntil: "lib/utils", formatDate: "lib/utils", useStorage: "lib/utils", useBreakpoint: "lib/utils",
  AI_PROVIDERS: "lib/ai", callAI: "lib/ai",
  OCW: "data/content", COURSES: "data/content", COMPETITIONS: "data/content", PREREQS: "data/content",
  INTERNSHIPS: "data/content", JOBS: "data/content", SCHEDULES: "data/content", TREE_EDGES: "data/content", ROADMAP_TRACKS: "data/content",
  INTERVIEW_QS: "data/interview", FLASHCARD_DECKS: "data/interview",
  PLATFORMS: "data/firms", QUANT_FIRMS: "data/firms",
  QuantSunLogo: "components/Logo", NavIcon: "components/NavIcon", NAV_ITEMS: "components/NavIcon",
  TOUR_STEPS: "components/Onboarding", Onboarding: "components/Onboarding",
  AVATARS: "components/Welcome", WelcomeScreen: "components/Welcome",
  AISettingsModal: "components/AISettingsModal",
  QuantReadinessRadar: "components/charts", TimetableView: "components/charts", MemoryRetentionChart: "components/charts",
  Dashboard: "pages/Dashboard", LearningPath: "pages/LearningPath", CourseTutor: "pages/CourseDetail",
  YouTubePlayer: "pages/CourseDetail", CourseDetail: "pages/CourseDetail", SkillTreeView: "pages/SkillTreeView",
  NoteTextarea: "pages/Competitions", CompetitionTracker: "pages/Competitions", InternshipsTab: "pages/Internships",
  JobsTab: "pages/Jobs", PracticeHub: "pages/Practice", ResourceHub: "pages/Resources",
  NetworkingTracker: "pages/Networking", CareerRoadmap: "pages/Roadmap", CareerPrep: "pages/CareerPrep",
}

const FILES = [
  ["src/lib/theme.js", ["APP_VERSION", "CATEGORY_COLORS", "SUBJECT_COLORS", "SUBJECT_COLOR_LOOKUP"]],
  ["src/lib/utils.js", ["daysUntil", "formatDate", "useStorage", "useBreakpoint"]],
  ["src/lib/ai.js", ["AI_PROVIDERS", "callAI"]],
  ["src/data/content.js", ["OCW", "COURSES", "COMPETITIONS", "PREREQS", "INTERNSHIPS", "JOBS", "SCHEDULES", "TREE_EDGES", "ROADMAP_TRACKS"]],
  ["src/data/interview.js", ["INTERVIEW_QS", "FLASHCARD_DECKS"]],
  ["src/data/firms.js", ["PLATFORMS", "QUANT_FIRMS"]],
  ["src/components/Logo.jsx", ["QuantSunLogo"]],
  ["src/components/NavIcon.jsx", ["NavIcon", "NAV_ITEMS"]],
  ["src/components/Onboarding.jsx", ["TOUR_STEPS", "Onboarding"]],
  ["src/components/Welcome.jsx", ["AVATARS", "WelcomeScreen"]],
  ["src/components/AISettingsModal.jsx", ["AISettingsModal"]],
  ["src/components/charts.jsx", ["QuantReadinessRadar", "TimetableView", "MemoryRetentionChart"]],
  ["src/pages/Dashboard.jsx", ["Dashboard"]],
  ["src/pages/LearningPath.jsx", ["LearningPath"]],
  ["src/pages/CourseDetail.jsx", ["CourseTutor", "YouTubePlayer", "CourseDetail"]],
  ["src/pages/SkillTreeView.jsx", ["SkillTreeView"]],
  ["src/pages/Competitions.jsx", ["NoteTextarea", "CompetitionTracker"]],
  ["src/pages/Internships.jsx", ["InternshipsTab"]],
  ["src/pages/Jobs.jsx", ["JobsTab"]],
  ["src/pages/Practice.jsx", ["PracticeHub"]],
  ["src/pages/Resources.jsx", ["ResourceHub"]],
  ["src/pages/Networking.jsx", ["NetworkingTracker"]],
  ["src/pages/Roadmap.jsx", ["CareerRoadmap"]],
  ["src/pages/CareerPrep.jsx", ["CareerPrep"]],
]

const HOOKS = ["useState", "useEffect", "useRef", "useCallback", "useMemo", "useLayoutContext"]
const REACT_HOOKS = ["useState", "useEffect", "useRef", "useCallback", "useMemo"]

function depthOf(file) {
  const relPath = file.replace(/^src\//, "")
  return relPath.split("/").length - 1 // 0 for src/x.js, 1 for src/pages/x.jsx
}
const rel = (file, mod) => {
  const d = depthOf(file)
  const prefix = d === 0 ? "./" : "../".repeat(d)
  return prefix + mod
}

// strip comments (naive, for detection only — output code is untouched)
const stripComments = (src) =>
  src
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .split("\n")
    .map((l) => l.replace(/(^|[^:"'])\/\/.*$/, "$1"))
    .join("\n")

const report = []
for (const [file, own] of FILES) {
  const ownSet = new Set(own)
  let body = seg(...own)
  const code = stripComments(body)
  const used = new Set()
  for (const name of Object.keys(HOME)) {
    if (ownSet.has(name)) continue
    if (new RegExp(`\\b${name}\\b`).test(code)) used.add(name)
  }
  // group imports by module
  const byMod = {}
  for (const name of used) {
    const mod = HOME[name]
    if (!mod) { report.push(`WARN: no home for ${name} (used in ${file})`); continue }
    ;(byMod[mod] ||= []).push(name)
  }
  const importLines = []
  const hookUsed = REACT_HOOKS.filter(h => new RegExp(`\\b${h}\\b`).test(code))
  if (hookUsed.length || (file.endsWith(".jsx") && /<[A-Za-z/]/.test(code))) {
    importLines.push(`import React${hookUsed.length ? `, { ${hookUsed.join(", ")} }` : ""} from "react"`)
  }
  if (/\bmammoth\b/.test(code)) importLines.push(`import mammoth from "mammoth"`)
  for (const [mod, names] of Object.entries(byMod)) importLines.push(`import { ${names.join(", ")} } from "${rel(file, mod)}"`)
  const out = importLines.join("\n") + "\n\n" + body + `\n\nexport { ${own.join(", ")} }\n`
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, out)
  report.push(`${file}: ${own.join(", ")} (+${used.size} imports)`)
}
console.log(report.join("\n"))
