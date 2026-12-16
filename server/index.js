// QuantSun local backend — Express REST API over SQLite.
// Serves the content API for the React frontend and the authenticated
// Admin Panel CRUD endpoints. Run: node server/index.js (or npm run dev)
import express from "express"
import cors from "cors"
import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import path from "node:path"
import fs from "node:fs"
import { fileURLToPath } from "node:url"
import db from "./db.js"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = process.env.QSUN_PORT || 4001
const JWT_SECRET = process.env.JWT_SECRET || "quantsun-local-dev-secret"

if (!process.env.JWT_SECRET) {
  console.warn("[quantsum] JWT_SECRET not set — using the local development default. Fine for local use, not for deployment.")
}

const app = express()
app.use(cors())
app.use(express.json({ limit: "2mb" }))

// ── Helpers ──────────────────────────────────────────────────────────────────
const j = (s, fb) => { try { return JSON.parse(s) } catch { return fb } }

const auth = (req, res, next) => {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "")
  if (!token) return res.status(401).json({ error: "Authentication required" })
  try {
    req.admin = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    return res.status(401).json({ error: "Session expired — sign in again" })
  }
}

const str = (v) => (v == null ? "" : String(v)).trim()
const DATE_LIKE = /^\d{4}-\d{2}-\d{2}/

function validate(body, spec) {
  const out = {}
  const fields = {}
  for (const [key, rule] of Object.entries(spec)) {
    let v = body?.[key]
    if (rule.type === "int") {
      v = v == null || v === "" ? null : Number(v)
      if (v != null && !Number.isInteger(v)) { fields[key] = "Must be a whole number"; continue }
    } else if (rule.type === "list") {
      if (v == null) v = []
      if (!Array.isArray(v) || v.some(x => typeof x !== "string")) { fields[key] = "Must be a list of strings"; continue }
      v = v.map(s => s.trim()).filter(Boolean)
    } else {
      v = str(v)
      if (rule.max && v.length > rule.max) { fields[key] = `Max ${rule.max} characters`; continue }
    }
    if (rule.required && (v == null || v === "")) { fields[key] = "Required field"; continue }
    if (rule.enum && v != null && v !== "" && !rule.enum.includes(v)) { fields[key] = `Must be one of: ${rule.enum.join(", ")}`; continue }
    if (rule.date && v && !/^(TBA|N\/A|Rolling)/i.test(v) && !DATE_LIKE.test(v)) { fields[key] = "Use YYYY-MM-DD or TBA"; continue }
    out[key] = v == null ? rule.default ?? "" : v
  }
  return Object.keys(fields).length ? { fields } : { value: out }
}

// ── Auth ─────────────────────────────────────────────────────────────────────
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body || {}
  if (!username || !password) return res.status(400).json({ error: "Username and password required" })
  const admin = db.prepare("SELECT * FROM admins WHERE username = ?").get(String(username))
  if (!admin || !bcrypt.compareSync(String(password), admin.password_hash)) {
    return res.status(401).json({ error: "Invalid credentials" })
  }
  const token = jwt.sign({ sub: admin.username, role: admin.role }, JWT_SECRET, { expiresIn: "12h" })
  res.json({ token, user: { username: admin.username, role: admin.role } })
})

// ── Public read API (frontend content shape) ────────────────────────────────
app.get("/api/courses", (req, res) => {
  const rows = db.prepare("SELECT * FROM courses ORDER BY course_id").all()
  res.json(rows.map(r => ({
    id: r.course_id, subject: r.subject, institution: r.institution, code: r.code,
    name: r.name, source: r.source, link: r.link, lectures: r.lectures, priority: r.priority, status: r.status,
  })))
})

app.get("/api/prereqs", (req, res) => {
  const rows = db.prepare("SELECT course_id, prerequisite_id FROM course_prerequisites").all()
  const map = {}
  for (const r of rows) (map[r.course_id] ||= []).push(r.prerequisite_id)
  res.json(map)
})

app.get("/api/competitions", (req, res) => {
  const rows = db.prepare("SELECT * FROM competitions ORDER BY comp_id").all()
  res.json(rows.map(r => ({
    id: r.comp_id, name: r.name, org: r.org, deadline: r.deadline, start: r.start_date, end: r.end_date,
    mode: r.mode, location: r.location, status: r.status, category: r.category, prize: r.prize, link: r.link, desc: r.description,
  })))
})

app.get("/api/internships", (req, res) => {
  const rows = db.prepare("SELECT * FROM internships ORDER BY internship_id").all()
  res.json(rows.map(r => ({
    id: r.internship_id, company: r.company, role: r.role, location: r.location,
    deadline: r.deadline, link: r.link, type: r.type, status: r.status, notes: r.notes,
  })))
})

app.get("/api/jobs", (req, res) => {
  const rows = db.prepare("SELECT * FROM jobs ORDER BY job_id").all()
  res.json(rows.map(r => ({
    id: r.job_id, company: r.company, role: r.role, type: r.type, location: r.location,
    status: r.status, link: r.link, notes: r.notes, posted: r.posted,
  })))
})

app.get("/api/schedules", (req, res) => {
  const metas = db.prepare("SELECT * FROM schedule_meta").all()
  const out = {}
  for (const m of metas) {
    out[m.course_id] = {
      code: m.code, fullName: m.full_name, textbook: m.textbook, playlistUrl: m.playlist_url,
      ocwUrl: m.ocw_url, notesPage: m.notes_page, psPage: m.ps_page, lectures: [],
    }
  }
  const rows = db.prepare("SELECT * FROM schedules ORDER BY course_id, lecture_no").all()
  for (const r of rows) {
    out[r.course_id]?.lectures.push({ n: r.lecture_no, title: r.title, videoId: r.video_id || null, ps: r.ps || null })
  }
  res.json(out)
})

app.get("/api/career-paths", (req, res) => {
  const paths = db.prepare("SELECT * FROM career_paths ORDER BY path_id").all()
  const rows = db.prepare("SELECT * FROM career_path_courses ORDER BY sort").all()
  const out = {}
  for (const p of paths) {
    out[p.path_id] = {
      id: p.path_id, title: p.name, icon: p.icon, color: p.color, desc: p.description,
      timeline: p.estimated_timeline, courses: [], interview_cats: j(p.interview_cats, []),
      comp_keywords: j(p.comp_keywords, []), firms: j(p.firms, []), milestones: [],
    }
  }
  const msIndex = {}
  for (const r of rows) {
    const t = out[r.path_id]
    if (!t) continue
    if (r.milestone_id == null) {
      if (r.course_id) t.courses.push(r.course_id)
    } else {
      const key = `${r.path_id}::${r.milestone_id}`
      msIndex[key] ??= { id: r.milestone_id, label: r.milestone || "", courses: [] }
      if (r.course_id) msIndex[key].courses.push(r.course_id)
    }
  }
  for (const t of Object.values(out)) {
    const seen = new Set()
    for (const r of rows.filter(r => r.path_id === t.id && r.milestone_id != null)) {
      const key = `${r.path_id}::${r.milestone_id}`
      if (seen.has(key)) continue
      seen.add(key)
      t.milestones.push(msIndex[key])
    }
  }
  res.json(out)
})

// ── Admin: overview ──────────────────────────────────────────────────────────
app.get("/api/admin/overview", auth, (req, res) => {
  const tables = ["courses", "competitions", "internships", "jobs", "career_paths", "schedules"]
  const counts = Object.fromEntries(tables.map(t => [t, db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get().n]))
  res.json({ counts })
})

// ── Admin: courses ───────────────────────────────────────────────────────────
const courseSpec = {
  id: { required: true, max: 16 }, subject: { required: true, max: 60 },
  institution: { max: 60 }, code: { max: 40 }, name: { required: true, max: 160 },
  source: { max: 40 }, link: { max: 500 }, lectures: { max: 20 },
  priority: { enum: ["A", "B", "C"] }, status: { type: "int" },
}

app.get("/api/admin/courses", auth, (req, res) => {
  const courses = db.prepare("SELECT * FROM courses ORDER BY course_id").all()
  const prereqRows = db.prepare("SELECT course_id, prerequisite_id FROM course_prerequisites").all()
  const prereqs = {}
  for (const r of prereqRows) (prereqs[r.course_id] ||= []).push(r.prerequisite_id)
  res.json({ courses: courses.map(r => ({ ...r, id: r.course_id, prereqs: prereqs[r.course_id] || [] })), prereqs })
})

app.post("/api/admin/courses", auth, (req, res) => {
  const { value, fields } = validate(req.body, courseSpec)
  if (fields) return res.status(400).json({ error: "Validation failed", fields })
  if (db.prepare("SELECT 1 FROM courses WHERE course_id = ?").get(value.id)) {
    return res.status(400).json({ error: "Validation failed", fields: { id: "A course with this id already exists" } })
  }
  const prereqList = Array.isArray(req.body?.prereqs) ? req.body.prereqs.map(s => String(s).trim()).filter(Boolean) : []
  const bad = prereqList.filter(p => !db.prepare("SELECT 1 FROM courses WHERE course_id = ?").get(p))
  if (bad.length) return res.status(400).json({ error: `Unknown prerequisite course id(s): ${bad.join(", ")}` })
  const tx = db.transaction(() => {
    db.prepare(`INSERT INTO courses (course_id, subject, institution, code, name, source, link, lectures, priority, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(value.id, value.subject, value.institution, value.code, value.name, value.source, value.link, value.lectures || "0/?", value.priority || "B", value.status ?? 0)
    const ins = db.prepare("INSERT OR IGNORE INTO course_prerequisites (course_id, prerequisite_id) VALUES (?, ?)")
    for (const p of prereqList) ins.run(value.id, p)
  })
  tx()
  res.status(201).json({ ok: true, id: value.id })
})

app.put("/api/admin/courses/:id", auth, (req, res) => {
  const existing = db.prepare("SELECT * FROM courses WHERE course_id = ?").get(req.params.id)
  if (!existing) return res.status(404).json({ error: "Course not found" })
  const { value, fields } = validate({ ...req.body, id: req.params.id }, courseSpec)
  if (fields) return res.status(400).json({ error: "Validation failed", fields })
  const prereqList = Array.isArray(req.body?.prereqs) ? req.body.prereqs.map(s => String(s).trim()).filter(Boolean) : []
  const bad = prereqList.filter(p => !db.prepare("SELECT 1 FROM courses WHERE course_id = ?").get(p))
  if (bad.length) return res.status(400).json({ error: `Unknown prerequisite course id(s): ${bad.join(", ")}` })
  const tx = db.transaction(() => {
    db.prepare(`UPDATE courses SET subject=?, institution=?, code=?, name=?, source=?, link=?, lectures=?, priority=?, status=?
      WHERE course_id=?`)
      .run(value.subject, value.institution, value.code, value.name, value.source, value.link, value.lectures, value.priority, value.status ?? 0, req.params.id)
    db.prepare("DELETE FROM course_prerequisites WHERE course_id = ?").run(req.params.id)
    const ins = db.prepare("INSERT OR IGNORE INTO course_prerequisites (course_id, prerequisite_id) VALUES (?, ?)")
    for (const p of prereqList) if (p !== req.params.id) ins.run(req.params.id, p)
  })
  tx()
  res.json({ ok: true })
})

app.delete("/api/admin/courses/:id", auth, (req, res) => {
  const r = db.prepare("DELETE FROM courses WHERE course_id = ?").run(req.params.id)
  if (!r.changes) return res.status(404).json({ error: "Course not found" })
  res.json({ ok: true })
})

// ── Admin: schedules (lecture mapping, child of courses) ─────────────────────
app.get("/api/admin/schedules/:courseId", auth, (req, res) => {
  const meta = db.prepare("SELECT * FROM schedule_meta WHERE course_id = ?").get(req.params.courseId) || {}
  const lectures = db.prepare("SELECT * FROM schedules WHERE course_id = ? ORDER BY lecture_no").all(req.params.courseId)
  res.json({
    meta: {
      code: meta.code || "", fullName: meta.full_name || "", textbook: meta.textbook || "",
      playlistUrl: meta.playlist_url || "", ocwUrl: meta.ocw_url || "", notesPage: meta.notes_page || "", psPage: meta.ps_page || "",
    },
    lectures: lectures.map(l => ({ n: l.lecture_no, title: l.title, videoId: l.video_id || "", ps: l.ps || "" })),
  })
})

app.put("/api/admin/schedules/:courseId", auth, (req, res) => {
  if (!db.prepare("SELECT 1 FROM courses WHERE course_id = ?").get(req.params.courseId)) {
    return res.status(404).json({ error: "Course not found" })
  }
  const meta = req.body?.meta || {}
  const lectures = req.body?.lectures
  if (!Array.isArray(lectures)) return res.status(400).json({ error: "lectures must be an array" })
  for (const [i, l] of lectures.entries()) {
    if (!Number.isInteger(l.n) || !str(l.title)) {
      return res.status(400).json({ error: `Lecture row ${i + 1}: lecture number (whole) and title are required` })
    }
  }
  const tx = db.transaction(() => {
    db.prepare(`INSERT INTO schedule_meta (course_id, code, full_name, textbook, playlist_url, ocw_url, notes_page, ps_page)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(course_id) DO UPDATE SET code=excluded.code, full_name=excluded.full_name, textbook=excluded.textbook,
        playlist_url=excluded.playlist_url, ocw_url=excluded.ocw_url, notes_page=excluded.notes_page, ps_page=excluded.ps_page`)
      .run(req.params.courseId, str(meta.code), str(meta.fullName), str(meta.textbook), str(meta.playlistUrl), str(meta.ocwUrl), str(meta.notesPage), str(meta.psPage))
    db.prepare("DELETE FROM schedules WHERE course_id = ?").run(req.params.courseId)
    const ins = db.prepare("INSERT INTO schedules (course_id, lecture_no, title, video_id, ps) VALUES (?, ?, ?, ?, ?)")
    for (const l of lectures) ins.run(req.params.courseId, l.n, str(l.title), str(l.videoId), str(l.ps))
  })
  tx()
  res.json({ ok: true })
})

// ── Admin: competitions / internships / jobs ────────────────────────────────
const compSpec = {
  id: { required: true, max: 24 }, name: { required: true, max: 160 }, org: { max: 80 },
  deadline: { max: 40, date: true }, start: { max: 40, date: true }, end: { max: 40, date: true },
  mode: { max: 60 }, location: { max: 80 }, status: { enum: ["open", "tba", "closed"] },
  category: { max: 60 }, prize: { max: 80 }, link: { max: 500 }, desc: { max: 600 },  // key sent by the frontend
}
const internSpec = {
  id: { required: true, max: 24 }, company: { required: true, max: 80 }, role: { required: true, max: 120 },
  location: { max: 120 }, deadline: { max: 40, date: true }, link: { max: 500 },
  type: { max: 40 }, status: { enum: ["open", "tba", "closed"] }, notes: { max: 600 },
}
const jobSpec = {
  id: { required: true, max: 24 }, company: { required: true, max: 80 }, role: { required: true, max: 120 },
  type: { max: 40 }, location: { max: 120 }, status: { enum: ["open", "rolling", "closed"] },
  link: { max: 500 }, notes: { max: 600 }, posted: { max: 40 },
}

const listRoutes = (table, idCol, spec, colMap) => {
  const all = () => db.prepare(`SELECT * FROM ${table} ORDER BY ${idCol}`).all()

  app.get(`/api/admin/${table}`, auth, (req, res) => res.json(all().map(r => ({ ...r, id: r[idCol] }))))

  app.post(`/api/admin/${table}`, auth, (req, res) => {
    const { value, fields } = validate(req.body, spec)
    if (fields) return res.status(400).json({ error: "Validation failed", fields })
    if (db.prepare(`SELECT 1 FROM ${table} WHERE ${idCol} = ?`).get(value.id)) {
      return res.status(400).json({ error: "Validation failed", fields: { id: "An entry with this id already exists" } })
    }
    const cols = Object.keys(colMap)
    const vals = cols.map(c => value[c] ?? "")
    db.prepare(`INSERT INTO ${table} (${idCol}, ${cols.map(c => colMap[c]).join(", ")}) VALUES (?, ${cols.map(() => "?").join(", ")})`).run(value.id, ...vals)
    res.status(201).json({ ok: true, id: value.id })
  })

  app.put(`/api/admin/${table}/:id`, auth, (req, res) => {
    if (!db.prepare(`SELECT 1 FROM ${table} WHERE ${idCol} = ?`).get(req.params.id)) return res.status(404).json({ error: "Not found" })
    const { value, fields } = validate({ ...req.body, id: req.params.id }, spec)
    if (fields) return res.status(400).json({ error: "Validation failed", fields })
    const cols = Object.keys(colMap)
    db.prepare(`UPDATE ${table} SET ${cols.map(c => `${colMap[c]} = ?`).join(", ")} WHERE ${idCol} = ?`)
      .run(...cols.map(c => value[c] ?? ""), req.params.id)
    res.json({ ok: true })
  })

  app.delete(`/api/admin/${table}/:id`, auth, (req, res) => {
    const r = db.prepare(`DELETE FROM ${table} WHERE ${idCol} = ?`).run(req.params.id)
    if (!r.changes) return res.status(404).json({ error: "Not found" })
    res.json({ ok: true })
  })
}

listRoutes("competitions", "comp_id", compSpec, {
  name: "name", org: "org", deadline: "deadline", start: "start_date", end: "end_date",
  mode: "mode", location: "location", status: "status", category: "category", prize: "prize", link: "link", desc: "description",
})
listRoutes("internships", "internship_id", internSpec, {
  company: "company", role: "role", location: "location", deadline: "deadline",
  link: "link", type: "type", status: "status", notes: "notes",
})
listRoutes("jobs", "job_id", jobSpec, {
  company: "company", role: "role", type: "type", location: "location",
  status: "status", link: "link", notes: "notes", posted: "posted",
})

// ── Admin: career paths ──────────────────────────────────────────────────────
const pathSpec = {
  id: { required: true, max: 16 }, title: { required: true, max: 80 }, desc: { max: 400 },
  timeline: { max: 40 }, icon: { max: 4 }, color: { max: 20 },
  interview_cats: { type: "list" }, comp_keywords: { type: "list" }, firms: { type: "list" },
}

app.get("/api/admin/career-paths", auth, (req, res) => {
  const paths = db.prepare("SELECT * FROM career_paths ORDER BY path_id").all()
  res.json(paths.map(p => ({
    id: p.path_id, title: p.name, desc: p.description, timeline: p.estimated_timeline,
    icon: p.icon, color: p.color, interview_cats: j(p.interview_cats, []),
    comp_keywords: j(p.comp_keywords, []), firms: j(p.firms, []),
    courses: db.prepare("SELECT course_id FROM career_path_courses WHERE path_id = ? AND milestone_id IS NULL ORDER BY sort").all(p.path_id).map(r => r.course_id),
    milestones: db.prepare("SELECT DISTINCT milestone_id, milestone FROM career_path_courses WHERE path_id = ? AND milestone_id IS NOT NULL ORDER BY sort").all(p.path_id)
      .map(m => ({
        id: m.milestone_id, label: m.milestone,
        courses: db.prepare("SELECT course_id FROM career_path_courses WHERE path_id = ? AND milestone_id = ? ORDER BY sort").all(p.path_id, m.milestone_id).map(r => r.course_id),
      })),
  })))
})

const savePathCourses = (pathId, track) => {
  db.prepare("DELETE FROM career_path_courses WHERE path_id = ?").run(pathId)
  const insCourse = db.prepare("INSERT INTO career_path_courses (path_id, course_id, milestone_id, milestone, sort) VALUES (?, ?, NULL, NULL, ?)")
  const insMs = db.prepare("INSERT INTO career_path_courses (path_id, course_id, milestone_id, milestone, sort) VALUES (?, ?, ?, ?, ?)")
  track.courses.forEach((cid, i) => insCourse.run(pathId, cid, i))
  track.milestones.forEach((m, i) => {
    if (!m.id || !m.label) throw new Error("Each milestone needs an id and a label")
    if (!m.courses.length) { insMs.run(pathId, null, m.id, m.label, i); return }
    for (const cid of m.courses) insMs.run(pathId, cid, m.id, m.label, i)
  })
}

const checkPathCourses = (track) => {
  const refs = [...track.courses, ...track.milestones.flatMap(m => m.courses)]
  const bad = refs.filter(cid => !db.prepare("SELECT 1 FROM courses WHERE course_id = ?").get(cid))
  if (bad.length) throw new Error(`Unknown course id(s): ${[...new Set(bad)].join(", ")}`)
  const msIds = track.milestones.map(m => m.id)
  if (new Set(msIds).size !== msIds.length) throw new Error("Milestone ids must be unique within a track")
}

app.post("/api/admin/career-paths", auth, (req, res) => {
  const { value, fields } = validate(req.body, pathSpec)
  if (fields) return res.status(400).json({ error: "Validation failed", fields })
  if (db.prepare("SELECT 1 FROM career_paths WHERE path_id = ?").get(value.id)) {
    return res.status(400).json({ error: "Validation failed", fields: { id: "A track with this id already exists" } })
  }
  const track = {
    courses: Array.isArray(req.body?.courses) ? req.body.courses.map(s => String(s).trim()).filter(Boolean) : [],
    milestones: Array.isArray(req.body?.milestones) ? req.body.milestones : [],
  }
  try {
    checkPathCourses(track)
    const tx = db.transaction(() => {
      db.prepare(`INSERT INTO career_paths (path_id, name, description, estimated_timeline, icon, color, interview_cats, comp_keywords, firms)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .run(value.id, value.title, value.desc, value.timeline, value.icon, value.color,
          JSON.stringify(value.interview_cats), JSON.stringify(value.comp_keywords), JSON.stringify(value.firms))
      savePathCourses(value.id, track)
    })
    tx()
  } catch (e) {
    return res.status(400).json({ error: e.message })
  }
  res.status(201).json({ ok: true, id: value.id })
})

app.put("/api/admin/career-paths/:id", auth, (req, res) => {
  if (!db.prepare("SELECT 1 FROM career_paths WHERE path_id = ?").get(req.params.id)) return res.status(404).json({ error: "Track not found" })
  const { value, fields } = validate({ ...req.body, id: req.params.id }, pathSpec)
  if (fields) return res.status(400).json({ error: "Validation failed", fields })
  const track = {
    courses: Array.isArray(req.body?.courses) ? req.body.courses.map(s => String(s).trim()).filter(Boolean) : [],
    milestones: Array.isArray(req.body?.milestones) ? req.body.milestones : [],
  }
  try {
    checkPathCourses(track)
    const tx = db.transaction(() => {
      db.prepare(`UPDATE career_paths SET name=?, description=?, estimated_timeline=?, icon=?, color=?, interview_cats=?, comp_keywords=?, firms=?,
        updated_at=datetime('now') WHERE path_id=?`)
        .run(value.title, value.desc, value.timeline, value.icon, value.color,
          JSON.stringify(value.interview_cats), JSON.stringify(value.comp_keywords), JSON.stringify(value.firms), req.params.id)
      savePathCourses(req.params.id, track)
    })
    tx()
  } catch (e) {
    return res.status(400).json({ error: e.message })
  }
  res.json({ ok: true })
})

app.delete("/api/admin/career-paths/:id", auth, (req, res) => {
  const r = db.prepare("DELETE FROM career_paths WHERE path_id = ?").run(req.params.id)
  if (!r.changes) return res.status(404).json({ error: "Track not found" })
  res.json({ ok: true })
})

// ── Static frontend (production: npm run build && npm start) ────────────────
const dist = path.join(__dirname, "..", "dist")
if (fs.existsSync(dist)) {
  app.use(express.static(dist))
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api")) return res.sendFile(path.join(dist, "index.html"))
    next()
  })
}

app.use((err, req, res, _next) => {
  if (err?.type === "entity.parse.failed") return res.status(400).json({ error: "Malformed JSON body" })
  console.error("[quantsum] Unexpected error:", err)
  res.status(500).json({ error: "Internal server error" })
})

app.listen(PORT, () => {
  console.log(`[quantsum] API ready on http://localhost:${PORT}`)
})
