import React, { useState, useEffect, useCallback } from "react"
import { QuantSunLogo } from "../components/Logo"
import { APP_VERSION } from "../lib/theme"

// ─────────────────────────────────────────────
//  ADMIN PANEL — authenticated CRUD over the REST API.
//  Content lives in the SQLite database; every write is validated server-side.
// ─────────────────────────────────────────────

const TOKEN_KEY = "admin_token_v1"

const useTheme = () => ({
  bg: "#110703", cardBg: "rgba(255,255,255,0.035)", cardBorder: "rgba(180,90,40,0.18)",
  border: "rgba(180,90,40,0.18)", borderGlow: "rgba(193,127,58,0.32)",
  textHeading: "#C8956A", text: "#E8D5C0", textSub: "#9A7A62", textMuted: "#5a3828",
  accent: "#C17F3A", accentHi: "#D4923F", accentDim: "rgba(193,127,58,0.15)",
  inputBg: "rgba(255,255,255,0.055)", rowBg: "rgba(255,255,255,0.02)",
  danger: "#ef4444", ok: "#10b981",
})

const apiFetch = async (url, token, opts = {}) => {
  const res = await fetch(url, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(opts.headers || {}) },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`)
    err.fields = data.fields
    err.status = res.status
    throw err
  }
  return data
}

// ── Small form primitives ────────────────────────────────────────────────────
const Field = ({ label, value, onChange, T, type = "text", placeholder = "", error }) => (
  <label style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1, minWidth: 140 }}>
    <span style={{ fontSize: 11, color: T.textSub, fontFamily: "'JetBrains Mono',monospace", letterSpacing: "0.05em" }}>{label}</span>
    <input type={type} value={value} placeholder={placeholder}
      onChange={e => onChange(e.target.value)}
      style={{ background: T.inputBg, border: `1px solid ${error ? T.danger : T.border}`, borderRadius: 8, color: T.text, padding: "8px 10px", fontSize: 13, outline: "none" }} />
    {error && <span style={{ fontSize: 11, color: T.danger }}>{error}</span>}
  </label>
)

const Select = ({ label, value, onChange, options, T }) => (
  <label style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1, minWidth: 120 }}>
    <span style={{ fontSize: 11, color: T.textSub, fontFamily: "'JetBrains Mono',monospace", letterSpacing: "0.05em" }}>{label}</span>
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{ background: "#1a0b05", border: `1px solid ${T.border}`, borderRadius: 8, color: T.text, padding: "8px 10px", fontSize: 13, outline: "none" }}>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  </label>
)

const Btn = ({ children, onClick, T, kind = "ghost", disabled }) => {
  const styles = {
    primary: { background: T.accent, color: "#1a0b05", border: "none" },
    ghost:   { background: "transparent", color: T.textSub, border: `1px solid ${T.border}` },
    danger:  { background: "transparent", color: T.danger, border: `1px solid rgba(239,68,68,0.35)` },
  }
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ borderRadius: 8, padding: "8px 14px", fontSize: 12, cursor: disabled ? "wait" : "pointer", fontFamily: "'JetBrains Mono',monospace", ...styles[kind] }}>
      {children}
    </button>
  )
}

const CSV = ({ label, value, onChange, T, placeholder }) => (
  <Field label={label} value={Array.isArray(value) ? value.join(", ") : (value || "")}
    onChange={v => onChange(v.split(",").map(s => s.trim()).filter(Boolean))}
    T={T} placeholder={placeholder} />
)

// ── Generic record list + form editor ───────────────────────────────────────
const RecordEditor = ({ T, title, endpoint, fields, columns, empty, renderFormExtra }) => {
  const token = localStorage.getItem(TOKEN_KEY)
  const [records, setRecords] = useState(null)
  const [editing, setEditing] = useState(null)   // null | {} (new) | record
  const [error, setError] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [flash, setFlash] = useState("")

  const load = useCallback(async () => {
    try {
      const data = await apiFetch(endpoint, token)
      setRecords(Array.isArray(data) ? data : data.courses || [])
    } catch (e) {
      setError(e.message)
      if (e.status === 401) { localStorage.removeItem(TOKEN_KEY); window.location.reload() }
    }
  }, [endpoint, token])

  useEffect(() => { load() }, [load])

  const save = async () => {
    setBusy(true); setError(null); setFieldErrors({})
    try {
      const isNew = !editing._exists
      await apiFetch(isNew ? endpoint : `${endpoint}/${editing.id}`, token, {
        method: isNew ? "POST" : "PUT",
        body: JSON.stringify(editing),
      })
      setEditing(null); setFlash("Saved ✓"); setTimeout(() => setFlash(""), 2000)
      load()
    } catch (e) {
      setError(e.message); setFieldErrors(e.fields || {})
    } finally { setBusy(false) }
  }

  const remove = async (id) => {
    if (!window.confirm(`Delete "${id}"? This cannot be undone.`)) return
    try {
      await apiFetch(`${endpoint}/${id}`, token, { method: "DELETE" })
      setFlash("Deleted ✓"); setTimeout(() => setFlash(""), 2000)
      load()
    } catch (e) { setError(e.message) }
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Syne',sans-serif", color: T.textHeading, margin: 0 }}>{title}</h2>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {flash && <span style={{ fontSize: 12, color: T.ok, fontFamily: "'JetBrains Mono',monospace" }}>{flash}</span>}
          <Btn T={T} kind="primary" onClick={() => { setEditing({ ...empty }); setFieldErrors({}); setError(null) }}>+ Add new</Btn>
        </div>
      </div>

      {error && !editing && <div style={{ color: T.danger, fontSize: 13, marginBottom: 10 }}>{error}</div>}

      {editing && (
        <div style={{ background: T.cardBg, border: `1px solid ${T.borderGlow}`, borderRadius: 14, padding: 18, marginBottom: 18 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            {fields.map(f => f.type === "select"
              ? <Select key={f.key} label={f.label} value={editing[f.key] ?? ""} options={f.options}
                  onChange={v => setEditing(p => ({ ...p, [f.key]: v }))} T={T} />
              : f.type === "csv"
              ? <CSV key={f.key} label={f.label} value={editing[f.key]} placeholder={f.placeholder}
                  onChange={v => setEditing(p => ({ ...p, [f.key]: v }))} T={T} />
              : <Field key={f.key} label={f.label} value={editing[f.key] ?? ""} placeholder={f.placeholder}
                  onChange={v => setEditing(p => ({ ...p, [f.key]: v }))} T={T} error={fieldErrors[f.key]} />)}
            {renderFormExtra?.(editing, setEditing, T)}
          </div>
          {error && <div style={{ color: T.danger, fontSize: 12, marginTop: 10 }}>{error}</div>}
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <Btn T={T} kind="primary" onClick={save} disabled={busy}>{busy ? "Saving..." : "Save"}</Btn>
            <Btn T={T} onClick={() => { setEditing(null); setError(null); setFieldErrors({}) }}>Cancel</Btn>
          </div>
        </div>
      )}

      <div style={{ background: T.cardBg, border: `1px solid ${T.border}`, borderRadius: 14, overflow: "hidden" }}>
        {!records ? <div style={{ padding: 20, color: T.textSub, fontSize: 13 }}>Loading…</div>
          : records.length === 0 ? <div style={{ padding: 20, color: T.textSub, fontSize: 13 }}>No records yet.</div>
          : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr>{columns.map(c => (
                    <th key={c.key} style={{ textAlign: "left", padding: "10px 12px", color: T.textSub, borderBottom: `1px solid ${T.border}`, fontFamily: "'JetBrains Mono',monospace", fontSize: 10, letterSpacing: "0.06em", textTransform: "uppercase" }}>{c.label}</th>
                  ))}
                    <th style={{ borderBottom: `1px solid ${T.border}` }} />
                  </tr>
                </thead>
                <tbody>
                  {records.map(r => (
                    <tr key={r.id} style={{ background: T.rowBg }}>
                      {columns.map(c => (
                        <td key={c.key} style={{ padding: "9px 12px", color: T.text, borderBottom: `1px solid ${T.border}`, maxWidth: c.max || 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {String(r[c.key] ?? "")}
                        </td>
                      ))}
                      <td style={{ padding: "9px 12px", borderBottom: `1px solid ${T.border}`, whiteSpace: "nowrap", textAlign: "right" }}>
                        <button onClick={() => { setEditing({ ...r, _exists: true }); setFieldErrors({}); setError(null) }}
                          style={{ background: "none", border: "none", color: T.accent, cursor: "pointer", fontSize: 12, marginRight: 10 }}>edit</button>
                        <button onClick={() => remove(r.id)}
                          style={{ background: "none", border: "none", color: T.danger, cursor: "pointer", fontSize: 12 }}>del</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </div>
  )
}

// ── Tab content: schedules editor (child of courses) ────────────────────────
const SchedulesEditor = ({ T }) => {
  const token = localStorage.getItem(TOKEN_KEY)
  const [courseId, setCourseId] = useState("")
  const [courses, setCourses] = useState([])
  const [meta, setMeta] = useState({ code: "", fullName: "", textbook: "", playlistUrl: "", ocwUrl: "", notesPage: "", psPage: "" })
  const [lectures, setLectures] = useState([])
  const [status, setStatus] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    apiFetch("/api/admin/courses", token).then(d => setCourses(d.courses.map(c => c.id))).catch(() => {})
  }, [token])

  const loadSched = async (id) => {
    setCourseId(id); setStatus("")
    if (!id) { setLectures([]); return }
    try {
      const d = await apiFetch(`/api/admin/schedules/${id}`, token)
      setMeta(d.meta); setLectures(d.lectures)
      setStatus(`Loaded ${d.lectures.length} lectures`)
    } catch (e) { setStatus(e.message) }
  }

  const saveSched = async () => {
    if (!courseId) return
    setBusy(true); setStatus("Saving…")
    try {
      await apiFetch(`/api/admin/schedules/${courseId}`, token, { method: "PUT", body: JSON.stringify({ meta, lectures }) })
      setStatus(`Saved ✓ (${lectures.length} lectures)`)
    } catch (e) { setStatus(e.message) } finally { setBusy(false) }
  }

  const setLec = (i, key, val) => setLectures(p => p.map((l, j) => j === i ? { ...l, [key]: val } : l))

  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Syne',sans-serif", color: T.textHeading, margin: "0 0 14px" }}>Lecture Schedules</h2>
      <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap", marginBottom: 14 }}>
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ fontSize: 11, color: T.textSub, fontFamily: "'JetBrains Mono',monospace" }}>Course</span>
          <select value={courseId} onChange={e => loadSched(e.target.value)}
            style={{ background: "#1a0b05", border: `1px solid ${T.border}`, borderRadius: 8, color: T.text, padding: "8px 10px", fontSize: 13 }}>
            <option value="">— select course —</option>
            {courses.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <Btn T={T} kind="primary" onClick={saveSched} disabled={!courseId || busy}>{busy ? "Saving..." : "Save schedule"}</Btn>
        <Btn T={T} onClick={() => setLectures(p => [...p, { n: (p[p.length - 1]?.n || 0) + 1, title: "", videoId: "", ps: "" }])} disabled={!courseId}>+ Add lecture</Btn>
        {status && <span style={{ fontSize: 12, color: T.textSub, fontFamily: "'JetBrains Mono',monospace" }}>{status}</span>}
      </div>

      {courseId && (
        <>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
            <Field label="Code" value={meta.code} onChange={v => setMeta(p => ({ ...p, code: v }))} T={T} />
            <Field label="Full name" value={meta.fullName} onChange={v => setMeta(p => ({ ...p, fullName: v }))} T={T} />
            <Field label="Textbook" value={meta.textbook} onChange={v => setMeta(p => ({ ...p, textbook: v }))} T={T} />
            <Field label="Playlist URL" value={meta.playlistUrl} onChange={v => setMeta(p => ({ ...p, playlistUrl: v }))} T={T} />
            <Field label="OCW URL" value={meta.ocwUrl} onChange={v => setMeta(p => ({ ...p, ocwUrl: v }))} T={T} />
            <Field label="Notes page URL" value={meta.notesPage} onChange={v => setMeta(p => ({ ...p, notesPage: v }))} T={T} />
            <Field label="Problem sets page URL" value={meta.psPage} onChange={v => setMeta(p => ({ ...p, psPage: v }))} T={T} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {lectures.map((l, i) => (
              <div key={i} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input type="number" value={l.n} onChange={e => setLec(i, "n", Number(e.target.value))}
                  style={{ width: 64, background: T.inputBg, border: `1px solid ${T.border}`, borderRadius: 6, color: T.text, padding: "6px 8px", fontSize: 12 }} />
                <input value={l.title} placeholder="Lecture title" onChange={e => setLec(i, "title", e.target.value)}
                  style={{ flex: 2, background: T.inputBg, border: `1px solid ${T.border}`, borderRadius: 6, color: T.text, padding: "6px 8px", fontSize: 12 }} />
                <input value={l.videoId || ""} placeholder="YouTube video id" onChange={e => setLec(i, "videoId", e.target.value)}
                  style={{ flex: 1, background: T.inputBg, border: `1px solid ${T.border}`, borderRadius: 6, color: T.text, padding: "6px 8px", fontSize: 12, fontFamily: "'JetBrains Mono',monospace" }} />
                <input value={l.ps || ""} placeholder="ps" onChange={e => setLec(i, "ps", e.target.value)}
                  style={{ width: 70, background: T.inputBg, border: `1px solid ${T.border}`, borderRadius: 6, color: T.text, padding: "6px 8px", fontSize: 12, fontFamily: "'JetBrains Mono',monospace" }} />
                <button onClick={() => setLectures(p => p.filter((_, j) => j !== i))}
                  style={{ background: "none", border: "none", color: T.danger, cursor: "pointer", fontSize: 13 }}>✕</button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// ── Career path editor (courses + milestones structure) ─────────────────────
const CareerPathEditor = ({ T }) => {
  const token = localStorage.getItem(TOKEN_KEY)
  const empty = { id: "", title: "", desc: "", timeline: "", icon: "", color: "#C17F3A", interview_cats: [], comp_keywords: [], firms: [], courses: [], milestones: [] }
  const [paths, setPaths] = useState(null)
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState(null)
  const [flash, setFlash] = useState("")

  const load = useCallback(() => apiFetch("/api/admin/career-paths", token).then(setPaths).catch(e => setError(e.message)), [token])
  useEffect(() => { load() }, [load])

  const save = async () => {
    setBusy(true); setError(null)
    try {
      const isNew = !editing._exists
      await apiFetch(isNew ? "/api/admin/career-paths" : `/api/admin/career-paths/${editing.id}`, token, {
        method: isNew ? "POST" : "PUT", body: JSON.stringify(editing),
      })
      setEditing(null); setFlash("Saved ✓"); setTimeout(() => setFlash(""), 2000); load()
    } catch (e) { setError(e.message) } finally { setBusy(false) }
  }
  const [busy, setBusy] = useState(false)

  const remove = async (id) => {
    if (!window.confirm(`Delete track "${id}"?`)) return
    try { await apiFetch(`/api/admin/career-paths/${id}`, token, { method: "DELETE" }); load() } catch (e) { setError(e.message) }
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Syne',sans-serif", color: T.textHeading, margin: 0 }}>Career Paths</h2>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {flash && <span style={{ fontSize: 12, color: T.ok, fontFamily: "'JetBrains Mono',monospace" }}>{flash}</span>}
          <Btn T={T} kind="primary" onClick={() => { setEditing({ ...empty }); setError(null) }}>+ Add track</Btn>
        </div>
      </div>
      {error && <div style={{ color: T.danger, fontSize: 13, marginBottom: 10 }}>{error}</div>}

      {editing && (
        <div style={{ background: T.cardBg, border: `1px solid ${T.borderGlow}`, borderRadius: 14, padding: 18, marginBottom: 18 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Field label="Track id" value={editing.id} onChange={v => setEditing(p => ({ ...p, id: v }))} T={T} placeholder="qr" />
            <Field label="Title" value={editing.title} onChange={v => setEditing(p => ({ ...p, title: v }))} T={T} />
            <Field label="Description" value={editing.desc} onChange={v => setEditing(p => ({ ...p, desc: v }))} T={T} />
            <Field label="Timeline" value={editing.timeline} onChange={v => setEditing(p => ({ ...p, timeline: v }))} T={T} placeholder="12–18 months" />
            <Field label="Icon" value={editing.icon} onChange={v => setEditing(p => ({ ...p, icon: v }))} T={T} />
            <Field label="Color" value={editing.color} onChange={v => setEditing(p => ({ ...p, color: v }))} T={T} />
            <CSV label="Interview categories" value={editing.interview_cats} onChange={v => setEditing(p => ({ ...p, interview_cats: v }))} T={T} />
            <CSV label="Competition keywords" value={editing.comp_keywords} onChange={v => setEditing(p => ({ ...p, comp_keywords: v }))} T={T} />
            <CSV label="Firms" value={editing.firms} onChange={v => setEditing(p => ({ ...p, firms: v }))} T={T} />
            <CSV label="Track course ids" value={editing.courses} onChange={v => setEditing(p => ({ ...p, courses: v }))} T={T} placeholder="m0, m1, c7" />
          </div>

          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 12, color: T.textSub, fontFamily: "'JetBrains Mono',monospace", marginBottom: 8 }}>Milestones</div>
            {editing.milestones.map((m, i) => (
              <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                <input value={m.id} placeholder="id (ms_qr1)" onChange={e => setEditing(p => ({ ...p, milestones: p.milestones.map((x, j) => j === i ? { ...x, id: e.target.value } : x) }))}
                  style={{ width: 110, background: T.inputBg, border: `1px solid ${T.border}`, borderRadius: 6, color: T.text, padding: "6px 8px", fontSize: 12, fontFamily: "'JetBrains Mono',monospace" }} />
                <input value={m.label} placeholder="Milestone label" onChange={e => setEditing(p => ({ ...p, milestones: p.milestones.map((x, j) => j === i ? { ...x, label: e.target.value } : x) }))}
                  style={{ flex: 1, background: T.inputBg, border: `1px solid ${T.border}`, borderRadius: 6, color: T.text, padding: "6px 8px", fontSize: 12 }} />
                <input value={m.courses.join(", ")} placeholder="course ids (auto-checked when done)"
                  onChange={e => setEditing(p => ({ ...p, milestones: p.milestones.map((x, j) => j === i ? { ...x, courses: e.target.value.split(",").map(s => s.trim()).filter(Boolean) } : x) }))}
                  style={{ flex: 1, background: T.inputBg, border: `1px solid ${T.border}`, borderRadius: 6, color: T.text, padding: "6px 8px", fontSize: 12, fontFamily: "'JetBrains Mono',monospace" }} />
                <button onClick={() => setEditing(p => ({ ...p, milestones: p.milestones.filter((_, j) => j !== i) }))}
                  style={{ background: "none", border: "none", color: T.danger, cursor: "pointer", fontSize: 13 }}>✕</button>
              </div>
            ))}
            <Btn T={T} onClick={() => setEditing(p => ({ ...p, milestones: [...p.milestones, { id: "", label: "", courses: [] }] }))}>+ Add milestone</Btn>
          </div>

          {error && <div style={{ color: T.danger, fontSize: 12, marginTop: 10 }}>{error}</div>}
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <Btn T={T} kind="primary" onClick={save} disabled={busy}>{busy ? "Saving..." : "Save"}</Btn>
            <Btn T={T} onClick={() => setEditing(null)}>Cancel</Btn>
          </div>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {!paths ? <span style={{ color: T.textSub, fontSize: 13 }}>Loading…</span>
          : paths.map(p => (
            <div key={p.id} style={{ background: T.cardBg, border: `1px solid ${T.border}`, borderRadius: 12, padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ color: p.color || T.accent, fontWeight: 700, fontSize: 14 }}>{p.icon} {p.title} <span style={{ color: T.textMuted, fontFamily: "'JetBrains Mono',monospace", fontSize: 11 }}>({p.id})</span></div>
                <div style={{ color: T.textSub, fontSize: 12, marginTop: 2 }}>{p.timeline} · {p.courses.length} courses · {p.milestones.length} milestones</div>
              </div>
              <div>
                <button onClick={() => { setEditing({ ...p, _exists: true }); setError(null) }}
                  style={{ background: "none", border: "none", color: T.accent, cursor: "pointer", fontSize: 12, marginRight: 10 }}>edit</button>
                <button onClick={() => remove(p.id)} style={{ background: "none", border: "none", color: T.danger, cursor: "pointer", fontSize: 12 }}>del</button>
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}

// ── Tab definitions ──────────────────────────────────────────────────────────
const TABS = [
  {
    id: "courses", label: "Courses",
    columns: [
      { key: "id", label: "Id", max: 70 }, { key: "subject", label: "Subject", max: 110 },
      { key: "code", label: "Code", max: 90 }, { key: "name", label: "Name", max: 320 },
      { key: "priority", label: "Pri", max: 40 }, { key: "prereqs", label: "Prereqs", max: 160 },
    ],
    fields: [
      { key: "id", label: "Course id" }, { key: "subject", label: "Subject" },
      { key: "institution", label: "Institution" }, { key: "code", label: "Code" },
      { key: "name", label: "Name" }, { key: "source", label: "Source" },
      { key: "link", label: "Link" }, { key: "lectures", label: "Lectures" },
      { key: "priority", label: "Priority", type: "select", options: ["A", "B", "C"] },
      { key: "prereqs", label: "Prerequisite ids", type: "csv" },
    ],
    empty: { subject: "", name: "", priority: "B", prereqs: [], lectures: "0/?" },
  },
  {
    id: "competitions", label: "Competitions",
    columns: [
      { key: "id", label: "Id", max: 80 }, { key: "name", label: "Name", max: 240 },
      { key: "org", label: "Org", max: 130 }, { key: "deadline", label: "Deadline", max: 100 },
      { key: "status", label: "Status", max: 70 }, { key: "category", label: "Category", max: 130 },
    ],
    fields: [
      { key: "id", label: "Id" }, { key: "name", label: "Name" }, { key: "org", label: "Organiser" },
      { key: "deadline", label: "Deadline" }, { key: "start", label: "Start" }, { key: "end", label: "End" },
      { key: "mode", label: "Mode" }, { key: "location", label: "Location" },
      { key: "status", label: "Status", type: "select", options: ["open", "tba", "closed"] },
      { key: "category", label: "Category" }, { key: "prize", label: "Prize" }, { key: "link", label: "Link" }, { key: "desc", label: "Description" },
    ],
    empty: { status: "tba", deadline: "TBA" },
  },
  {
    id: "internships", label: "Internships",
    columns: [
      { key: "id", label: "Id", max: 80 }, { key: "company", label: "Company", max: 160 },
      { key: "role", label: "Role", max: 240 }, { key: "deadline", label: "Deadline", max: 100 },
      { key: "status", label: "Status", max: 70 }, { key: "type", label: "Type", max: 90 },
    ],
    fields: [
      { key: "id", label: "Id" }, { key: "company", label: "Company" }, { key: "role", label: "Role" },
      { key: "location", label: "Location" }, { key: "deadline", label: "Deadline" }, { key: "link", label: "Link" },
      { key: "type", label: "Type" }, { key: "status", label: "Status", type: "select", options: ["open", "tba", "closed"] },
      { key: "notes", label: "Notes" },
    ],
    empty: { status: "tba", deadline: "TBA" },
  },
  {
    id: "jobs", label: "Jobs",
    columns: [
      { key: "id", label: "Id", max: 80 }, { key: "company", label: "Company", max: 160 },
      { key: "role", label: "Role", max: 240 }, { key: "status", label: "Status", max: 80 },
      { key: "type", label: "Type", max: 70 }, { key: "posted", label: "Posted", max: 90 },
    ],
    fields: [
      { key: "id", label: "Id" }, { key: "company", label: "Company" }, { key: "role", label: "Role" },
      { key: "type", label: "Type" }, { key: "location", label: "Location" },
      { key: "status", label: "Status", type: "select", options: ["open", "rolling", "closed"] },
      { key: "link", label: "Link" }, { key: "notes", label: "Notes" }, { key: "posted", label: "Posted" },
    ],
    empty: { status: "open" },
  },
]

// ── Login screen ─────────────────────────────────────────────────────────────
const Login = ({ T, onLogin }) => {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError(null)
    try {
      const data = await apiFetch("/api/auth/login", null, { method: "POST", body: JSON.stringify({ username, password }) })
      localStorage.setItem(TOKEN_KEY, data.token)
      onLogin(data.user)
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: T.bg, fontFamily: "'Inter',system-ui,sans-serif" }}>
      <form onSubmit={submit} style={{ width: 340, background: T.cardBg, border: `1px solid ${T.borderGlow}`, borderRadius: 20, padding: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <QuantSunLogo size={26} />
          <span style={{ fontSize: 18, fontWeight: 800, fontFamily: "'Syne',sans-serif" }}>
            <span style={{ color: T.accent }}>Quant</span><span style={{ color: T.text }}>SUN</span>
          </span>
        </div>
        <div style={{ fontSize: 11, color: T.textMuted, fontFamily: "'JetBrains Mono',monospace", marginBottom: 20, letterSpacing: "0.08em" }}>
          ADMIN PANEL · {APP_VERSION}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Field label="Username" value={username} onChange={setUsername} T={T} />
          <Field label="Password" type="password" value={password} onChange={setPassword} T={T} />
          {error && <div style={{ color: T.danger, fontSize: 12 }}>{error}</div>}
          <button type="submit" disabled={busy}
            style={{ background: T.accent, color: "#1a0b05", border: "none", borderRadius: 8, padding: "10px 0", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'JetBrains Mono',monospace" }}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </div>
      </form>
    </div>
  )
}

// ── Main panel ───────────────────────────────────────────────────────────────
export const AdminPanel = ({ T: themeProp }) => {
  const defaultTheme = useTheme()
  const T = themeProp || defaultTheme
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [tab, setTab] = useState("courses")
  const [counts, setCounts] = useState(null)

  useEffect(() => {
    if (!token) return
    apiFetch("/api/admin/overview", token).then(setCounts).catch(e => {
      if (e.status === 401) { localStorage.removeItem(TOKEN_KEY); setToken(null) }
    })
  }, [token, tab])

  if (!token) return <Login T={T} onLogin={() => setToken(localStorage.getItem(TOKEN_KEY))} />

  const activeTab = TABS.find(t => t.id === tab)

  return (
    <div style={{ minHeight: "100vh", background: T.bg, fontFamily: "'Inter',system-ui,sans-serif", color: T.text, padding: "28px 36px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <QuantSunLogo size={30} />
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, fontFamily: "'Syne',sans-serif" }}>
                <span style={{ color: T.accent }}>Quant</span><span style={{ color: T.text }}>SUN</span>
                <span style={{ fontSize: 11, color: T.textMuted, marginLeft: 10, fontFamily: "'JetBrains Mono',monospace" }}>ADMIN</span>
              </div>
              {counts && (
                <div style={{ fontSize: 11, color: T.textSub, fontFamily: "'JetBrains Mono',monospace", marginTop: 2 }}>
                  {TABS.map(t => `${counts.counts[t.id] ?? 0} ${t.id}`).join(" · ")}{counts.counts.schedules != null ? ` · ${counts.counts.schedules} schedule rows` : ""}
                </div>
              )}
            </div>
          </div>
          <button onClick={() => { localStorage.removeItem(TOKEN_KEY); setToken(null) }}
            style={{ background: "transparent", border: `1px solid ${T.border}`, color: T.textSub, borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 12, fontFamily: "'JetBrains Mono',monospace" }}>
            Sign out
          </button>
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" }}>
          {[...TABS.map(t => ({ id: t.id, label: t.label })), { id: "schedules", label: "Schedules" }, { id: "career-paths", label: "Career Paths" }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              style={{
                borderRadius: 9, padding: "8px 16px", fontSize: 12, cursor: "pointer",
                fontFamily: "'JetBrains Mono',monospace",
                background: tab === t.id ? T.accentDim : "transparent",
                color: tab === t.id ? T.accent : T.textSub,
                border: `1px solid ${tab === t.id ? "rgba(193,127,58,0.4)" : T.border}`,
              }}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === "schedules" ? <SchedulesEditor T={T} />
          : tab === "career-paths" ? <CareerPathEditor T={T} />
          : <RecordEditor key={tab} T={T} title={activeTab.label} endpoint={`/api/admin/${tab}`}
              fields={activeTab.fields} columns={activeTab.columns} empty={activeTab.empty} />}
      </div>
    </div>
  )
}

export default AdminPanel
