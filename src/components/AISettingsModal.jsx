import React, { useState } from "react"
import { AI_PROVIDERS, callAI } from "../lib/ai"

const AISettingsModal = ({ onClose, aiSettings, setAiSettings, T, isDark }) => {
  const [localProvider, setLocalProvider] = useState(aiSettings.provider || "groq")
  const [localKey, setLocalKey]           = useState(aiSettings.key || "")
  const [showKey, setShowKey]             = useState(false)
  const [testStatus, setTestStatus]       = useState(null) // null | "testing" | "ok" | "fail"

  const txt  = T?.text    || "#f1f5f9"
  const sub  = T?.textSub || "#64748b"
  const bg   = T?.bg      || "#050510"
  const card = T?.cardBg  || "rgba(255,255,255,0.04)"
  const bdr  = T?.cardBorder || "rgba(255,255,255,0.08)"
  const muted= T?.textMuted || "#475569"

  const p = AI_PROVIDERS[localProvider]

  const testConnection = async () => {
    setTestStatus("testing")
    try {
      const result = await callAI({
        system: "You are a test assistant.",
        prompt: "Reply with exactly: OK",
        maxTokens: 10,
        aiSettings: { provider: localProvider, key: localKey }
      })
      setTestStatus(result.includes("OK") || result.length > 0 ? "ok" : "fail")
    } catch { setTestStatus("fail") }
  }

  const save = () => {
    setAiSettings({ provider: localProvider, key: localKey })
    onClose()
  }

  return (
    <div style={{ position:"fixed", inset:0, zIndex:9999, display:"flex", alignItems:"center", justifyContent:"center",
      background:"rgba(0,0,0,0.6)", backdropFilter:"blur(8px)" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()}
        style={{ width:"min(480px, 92vw)", borderRadius:20, background: "#1a0b05",
          border:`1px solid ${bdr}`, padding:"28px 28px 24px",
          boxShadow: "0 24px 80px rgba(0,0,0,0.6)" }}>

        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24 }}>
          <div>
            <div style={{ fontSize:17, fontWeight:800, color:txt, fontFamily:"'Syne',sans-serif" }}>⚙ AI Settings</div>
            <div style={{ fontSize:11, color:muted, marginTop:2 }}>Your key stays on your device. We never see it.</div>
          </div>
          <button onClick={onClose} style={{ background:"none", border:"none", color:muted, fontSize:20, cursor:"pointer", padding:4 }}>✕</button>
        </div>

        {/* Provider selector */}
        <div style={{ marginBottom:20 }}>
          <div style={{ fontSize:10, color:muted, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:10,
            fontFamily:"'JetBrains Mono',monospace" }}>Choose provider</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
            {Object.entries(AI_PROVIDERS).map(([id, prov]) => (
              <button key={id} onClick={() => { setLocalProvider(id); setTestStatus(null) }}
                style={{ padding:"10px 12px", borderRadius:10, cursor:"pointer", textAlign:"left",
                  border:`1px solid ${localProvider === id ? prov.badgeColor+"60" : bdr}`,
                  background: localProvider === id ? `${prov.badgeColor}10` : card,
                  transition:"all 0.15s" }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:3 }}>
                  <span style={{ fontSize:12, fontWeight:700, color: localProvider === id ? prov.badgeColor : txt }}>{prov.label}</span>
                  <span style={{ fontSize:8, color: prov.badgeColor, background:`${prov.badgeColor}18`,
                    border:`1px solid ${prov.badgeColor}30`, padding:"1px 5px", borderRadius:4,
                    fontFamily:"'JetBrains Mono',monospace", fontWeight:700 }}>{prov.badge}</span>
                </div>
                <div style={{ fontSize:9, color:muted, lineHeight:1.4 }}>{prov.hint}</div>
              </button>
            ))}
          </div>
        </div>

        {/* API Key input */}
        <div style={{ marginBottom:16 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
            <div style={{ fontSize:10, color:muted, textTransform:"uppercase", letterSpacing:"0.08em",
              fontFamily:"'JetBrains Mono',monospace" }}>API Key</div>
            <a href={p.keyUrl} target="_blank" rel="noreferrer"
              style={{ fontSize:10, color:"#C17F3A", textDecoration:"none", fontFamily:"'JetBrains Mono',monospace" }}>
              Get free key →
            </a>
          </div>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            <input
              type={showKey ? "text" : "password"}
              value={localKey}
              onChange={e => { setLocalKey(e.target.value); setTestStatus(null) }}
              placeholder={p.keyPlaceholder}
              style={{ flex:1, background: "rgba(255,255,255,0.055)",
                border:`1px solid ${bdr}`, borderRadius:8, padding:"9px 12px",
                color:txt, fontSize:12, outline:"none", fontFamily:"'JetBrains Mono',monospace" }}
            />
            <button onClick={() => setShowKey(s => !s)}
              style={{ padding:"9px 12px", borderRadius:8, border:`1px solid ${bdr}`,
                background:card, color:muted, fontSize:11, cursor:"pointer" }}>
              {showKey ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {/* Test + status */}
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:20 }}>
          <button onClick={testConnection} disabled={!localKey.trim() || testStatus === "testing"}
            style={{ padding:"7px 16px", borderRadius:8, border:"1px solid rgba(99,102,241,0.4)",
              background:"rgba(99,102,241,0.08)", color:"#818cf8", fontSize:11, cursor:"pointer",
              fontFamily:"'JetBrains Mono',monospace", opacity: !localKey.trim() ? 0.5 : 1 }}>
            {testStatus === "testing" ? "Testing…" : "Test connection"}
          </button>
          {testStatus === "ok"   && <span style={{ fontSize:11, color:"#10b981" }}>✓ Connected</span>}
          {testStatus === "fail" && <span style={{ fontSize:11, color:"#ef4444" }}>✗ Failed — check key</span>}
        </div>

        {/* Save */}
        <button onClick={save}
          style={{ width:"100%", padding:"11px", borderRadius:10, border:"none",
            background: localKey.trim() ? "#C17F3A" : "rgba(193,127,58,0.2)",
            color: localKey.trim() ? "#000" : "#C17F3A",
            fontSize:13, fontWeight:700, cursor: localKey.trim() ? "pointer" : "default",
            fontFamily:"'Syne',sans-serif", transition:"all 0.2s" }}>
          {localKey.trim() ? "Save & Enable AI Features" : "Enter a key to enable AI"}
        </button>

        {/* No key message */}
        {!aiSettings.key && (
          <div style={{ marginTop:12, padding:"10px 14px", borderRadius:8,
            background:"rgba(193,127,58,0.06)", border:"1px solid rgba(193,127,58,0.15)" }}>
            <div style={{ fontSize:11, color:"#C17F3A", lineHeight:1.6 }}>
              💡 AI features (interview feedback, career advice, competition search) need a key.
              Everything else works without one — progress tracking, courses, competitions list, skill tree.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// COMPONENT: CareerPrep — mobile-only tab merging Practice + Networking
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export { AISettingsModal }
