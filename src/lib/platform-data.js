import { createContext, useContext, useEffect, useState } from "react"

// ─────────────────────────────────────────────
//  PLATFORM DATA — content served by the Express API (SQLite), with the
//  bundled static data as offline fallback when the server is unreachable.
// ─────────────────────────────────────────────
const ENDPOINTS = {
  courses:      "/api/courses",
  competitions: "/api/competitions",
  internships:  "/api/internships",
  jobs:         "/api/jobs",
  schedules:    "/api/schedules",
  "career-paths": "/api/career-paths",
  prereqs:      "/api/prereqs",
}

export const usePlatformData = () => {
  const [githubData, setGithubData] = useState({})
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState(null)

  useEffect(() => {
    const fetchAll = async () => {
      const settled = await Promise.allSettled(
        Object.entries(ENDPOINTS).map(async ([key, url]) => {
          const res = await fetch(url)
          if (!res.ok) throw new Error(`${key}: ${res.status}`)
          return [key, await res.json()]
        })
      )
      const loaded = {}
      const failed = []
      settled.forEach((r, i) => {
        const key = Object.keys(ENDPOINTS)[i]
        if (r.status === "fulfilled") loaded[key] = r.value[1]
        else failed.push(`${key}(${r.reason?.message})`)
      })
      if (failed.length) console.warn("QuantSun API fetch failed — falling back to bundled data:", failed.join(", "))
      if (failed.length === Object.keys(ENDPOINTS).length) setError("API unreachable")
      setGithubData(loaded)
      setLoading(false)
    }
    fetchAll()
  }, [])

  const loadedKeys = Object.keys(githubData)
  return { githubData, loading, error, isLive: loadedKeys.length > 0, loadedKeys }
}

export const PlatformContext = createContext({ githubData: {}, loading: true, error: null, isLive: false, loadedKeys: [] })

export const usePlatform = () => useContext(PlatformContext)
