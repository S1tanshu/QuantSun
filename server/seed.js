// Seed the SQLite database with the bundled content data (one-time, idempotent).
//   node server/seed.js          — seeds only tables that are still empty
//   node server/seed.js --reset  — wipes content tables and reseeds
// Default admin login: admin / quantsun-admin  (override with ADMIN_USERNAME / ADMIN_PASSWORD env)
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import bcrypt from "bcryptjs"
import db, { DB_PATH } from "./db.js"
import { COURSES, COMPETITIONS, INTERNSHIPS, JOBS, SCHEDULES, PREREQS, ROADMAP_TRACKS } from "../src/data/content.js"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const reset = process.argv.includes("--reset")

if (reset) {
  db.exec(`
    DELETE FROM schedules; DELETE FROM schedule_meta; DELETE FROM career_path_courses;
    DELETE FROM course_prerequisites; DELETE FROM competitions; DELETE FROM internships;
    DELETE FROM jobs; DELETE FROM courses; DELETE FROM career_paths;
  `)
  console.log("Content tables wiped (--reset)")
}

const count = (t) => db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get().n

// ── Admin account ────────────────────────────────────────────────────────────
if (count("admins") === 0) {
  const username = process.env.ADMIN_USERNAME || "admin"
  const password = process.env.ADMIN_PASSWORD || "quantsun-admin"
  db.prepare("INSERT INTO admins (username, password_hash, role) VALUES (?, ?, 'superadmin')")
    .run(username, bcrypt.hashSync(password, 10))
  console.log(`Admin created — username: ${username}, password: ${password}`)
}

// ── Courses ──────────────────────────────────────────────────────────────────
if (count("courses") === 0) {
  const ins = db.prepare(`INSERT INTO courses (course_id, subject, institution, code, name, source, link, lectures, priority, status)
    VALUES (@id, @subject, @institution, @code, @name, @source, @link, @lectures, @priority, 0)`)
  const tx = db.transaction(() => {
    for (const c of COURSES) ins.run({ institution: "", code: "", source: "", link: "", lectures: "0/?", priority: "B", ...c })
  })
  tx()
  console.log(`courses: ${COURSES.length}`)
}

// ── Prerequisites ────────────────────────────────────────────────────────────
if (count("course_prerequisites") === 0) {
  const ins = db.prepare("INSERT OR IGNORE INTO course_prerequisites (course_id, prerequisite_id) VALUES (?, ?)")
  const tx = db.transaction(() => {
    for (const [cid, deps] of Object.entries(PREREQS)) for (const d of deps) ins.run(cid, d)
  })
  tx()
  console.log(`course_prerequisites: ${Object.values(PREREQS).reduce((a, b) => a + b.length, 0)}`)
}

// ── Career paths (tracks + milestones) ──────────────────────────────────────
if (count("career_paths") === 0) {
  const insPath = db.prepare(`INSERT INTO career_paths
    (path_id, name, description, estimated_timeline, icon, color, interview_cats, comp_keywords, firms)
    VALUES (@path_id, @name, @description, @estimated_timeline, @icon, @color, @interview_cats, @comp_keywords, @firms)`)
  const insCourse = db.prepare(`INSERT INTO career_path_courses (path_id, course_id, milestone_id, milestone, sort)
    VALUES (?, ?, NULL, NULL, ?)`)
  const insMs = db.prepare(`INSERT INTO career_path_courses (path_id, course_id, milestone_id, milestone, sort)
    VALUES (?, ?, ?, ?, ?)`)
  const tx = db.transaction(() => {
    for (const t of Object.values(ROADMAP_TRACKS)) {
      insPath.run({
        path_id: t.id, name: t.title, description: t.desc, estimated_timeline: t.timeline,
        icon: t.icon, color: t.color,
        interview_cats: JSON.stringify(t.interview_cats || []), comp_keywords: JSON.stringify(t.comp_keywords || []),
        firms: JSON.stringify(t.firms || []),
      })
      t.courses.forEach((cid, i) => insCourse.run(t.id, cid, i))
      t.milestones.forEach((m, i) => {
        if (!m.courses.length) {
          insMs.run(t.id, null, m.id, m.label, i)
        } else {
          m.courses.forEach(cid => insMs.run(t.id, cid, m.id, m.label, i))
        }
      })
    }
  })
  tx()
  console.log(`career_paths: ${Object.keys(ROADMAP_TRACKS).length}`)
}

// ── Schedules (static map + video-rich JSON files from scripts/) ────────────
if (count("schedules") === 0) {
  const schedDir = path.join(__dirname, "..", "scripts", "schedules")
  const jsonScheds = {}
  if (fs.existsSync(schedDir)) {
    for (const f of fs.readdirSync(schedDir).filter(f => f.endsWith(".json"))) {
      const courseId = f.replace("_schedule.json", "")
      try { jsonScheds[courseId] = JSON.parse(fs.readFileSync(path.join(schedDir, f), "utf8")) } catch { /* skip malformed */ }
    }
  }
  const allIds = new Set([...Object.keys(SCHEDULES), ...Object.keys(jsonScheds)].filter(id => db.prepare("SELECT 1 FROM courses WHERE course_id = ?").get(id)))
  const insMeta = db.prepare(`INSERT INTO schedule_meta (course_id, code, full_name, textbook, playlist_url, ocw_url, notes_page, ps_page)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
  const insLec = db.prepare(`INSERT INTO schedules (course_id, lecture_no, title, video_id, ps) VALUES (?, ?, ?, ?, ?)`)
  const tx = db.transaction(() => {
    for (const id of allIds) {
      const stat = SCHEDULES[id] || {}
      const live = jsonScheds[id] || {}
      const meta = { ...stat, ...Object.fromEntries(Object.entries(live).filter(([, v]) => v !== "" && v != null)) }
      insMeta.run(id, meta.code || "", meta.fullName || "", meta.textbook || "", meta.playlistUrl || "", meta.ocwUrl || "", meta.notesPage || "", meta.psPage || "")
      const lectures = (live.lectures?.length ? live.lectures : stat.lectures) || []
      for (const l of lectures) {
        insLec.run(id, l.n, l.title || `Lecture ${l.n}`, l.videoId || "", l.ps ? String(l.ps) : "")
      }
    }
  })
  tx()
  console.log(`schedules: ${allIds.size} courses`)
}

// ── Competitions / internships / jobs ───────────────────────────────────────
if (count("competitions") === 0) {
  const ins = db.prepare(`INSERT INTO competitions (comp_id, name, org, deadline, start_date, end_date, mode, location, status, category, prize, link, description)
    VALUES (@id, @name, @org, @deadline, @start, @end, @mode, @location, @status, @category, @prize, @link, @description)`)
  const tx = db.transaction(() => { for (const c of COMPETITIONS) ins.run({ org: "", deadline: "TBA", start: "", end: "", mode: "", location: "", status: "tba", category: "", prize: "", link: "", description: "", ...c, description: c.desc ?? "" }) })
  tx()
  console.log(`competitions: ${COMPETITIONS.length}`)
}
if (count("internships") === 0) {
  const ins = db.prepare(`INSERT INTO internships (internship_id, company, role, location, deadline, link, type, status, notes)
    VALUES (@id, @company, @role, @location, @deadline, @link, @type, @status, @notes)`)
  const tx = db.transaction(() => { for (const i of INTERNSHIPS) ins.run({ location: "", deadline: "TBA", link: "", type: "", status: "tba", notes: "", ...i }) })
  tx()
  console.log(`internships: ${INTERNSHIPS.length}`)
}
if (count("jobs") === 0) {
  const ins = db.prepare(`INSERT INTO jobs (job_id, company, role, type, location, status, link, notes, posted)
    VALUES (@id, @company, @role, @type, @location, @status, @link, @notes, @posted)`)
  const tx = db.transaction(() => { for (const j of JOBS) ins.run({ type: "", location: "", status: "open", link: "", notes: "", posted: "", ...j }) })
  tx()
  console.log(`jobs: ${JOBS.length}`)
}

console.log(`Seed complete — database at ${DB_PATH}`)
