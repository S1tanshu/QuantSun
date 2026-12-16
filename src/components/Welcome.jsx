import React, { useState } from "react"
import { APP_VERSION } from "../lib/theme"

const AVATARS = ["🧑‍💻","👩‍💻","🧑‍🔬","👩‍🔬","🧑‍🎓","👩‍🎓","🦊","🐺","🦁","🐯","🦅","🐉"]


const WelcomeScreen = ({ onLogin, isDark }) => {
  const [name, setName]     = useState("")
  const [avatar, setAvatar] = useState("🧑‍💻")
  const [step, setStep]     = useState(0) // 0=intro, 1=setup

  const text = "#E8D5C0"
  const sub  = "#9A7A62"
  const bdr  = "rgba(180, 90, 40, 0.22)"
  const card = "rgba(255,255,255,0.04)"

  const bgMesh = `#110703`

  const handleStart = () => {
    const finalName = name.trim() || "Quant Student"
    onLogin({ name: finalName, avatar, email: null, picture: null })
  }

  return (
    <div style={{ minHeight:"100vh", width:"100%", background:bgMesh, display:"flex", alignItems:"center",
      justifyContent:"center", fontFamily:"'DM Sans',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=JetBrains+Mono:wght@400;500&family=DM+Sans:wght@400;500;600&display=swap');
        html, body, #root { margin: 0; padding: 0; width: 100%; background: #110703; }
        *, *::before, *::after { box-sizing: border-box; }
      `}</style>

      <div style={{ textAlign:"center", width:"100%", maxWidth:420, padding:"0 24px" }}>

        {/* Logo — wordmark only */}
        <div style={{ marginBottom: step === 0 ? 40 : 24 }}>
          <div style={{ fontSize:42, fontWeight:800, fontFamily:"'Syne',sans-serif", letterSpacing:"-0.03em", lineHeight:1 }}>
            <span style={{ color:"#C17F3A" }}>QUANT</span><span style={{ color:text }}>SUN</span>
          </div>
          <div style={{ fontSize:10, color:sub, fontFamily:"'JetBrains Mono',monospace", letterSpacing:"0.14em", marginTop:6 }}>
            QUANT CAREER PLATFORM · {APP_VERSION}
          </div>
        </div>

        {/* Card */}
        <div style={{ background:card, backdropFilter:"blur(20px)", WebkitBackdropFilter:"blur(20px)",
          border:`1px solid ${bdr}`, borderRadius:24, padding:"36px 32px",
          boxShadow: isDark ? "0 8px 32px rgba(0,0,0,0.40)" : "0 8px 40px rgba(0,0,0,0.08)" }}>

          {step === 0 ? (
            /* ── Intro step ── */
            <>
              <div style={{ fontSize:22, marginBottom:12 }}>👋</div>
              <h2 style={{ fontSize:18, fontWeight:700, color:text, marginBottom:8, letterSpacing:"-0.01em" }}>
                Free. Open source. Yours.
              </h2>
              <p style={{ fontSize:13, color:sub, lineHeight:1.7, marginBottom:28 }}>
                Everything runs on your device — no accounts, no servers, no data leaves your browser.
                Your progress is always private and always yours.
              </p>

              {/* Feature pills */}
              {[
                ["📚","Courses & Skill Tree"],
                ["🏆","Competition Tracker"],
                ["🎯","Interview Practice"],
                ["🗺","Career Roadmap"],
              ].map(([icon, label]) => (
                <div key={label} style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 0",
                  borderBottom:`1px solid ${bdr}`, textAlign:"left" }}>
                  <span style={{ fontSize:14 }}>{icon}</span>
                  <span style={{ fontSize:12, color:sub }}>{label}</span>
                </div>
              ))}

              <button onClick={() => setStep(1)}
                style={{ marginTop:24, width:"100%", padding:"12px", borderRadius:12, border:"none",
                  background:"#C17F3A", color:"#000", fontSize:14, fontWeight:700,
                  cursor:"pointer", fontFamily:"'Syne',sans-serif", letterSpacing:"0.01em" }}>
                Get Started →
              </button>
            </>
          ) : (
            /* ── Profile setup step ── */
            <>
              <h2 style={{ fontSize:17, fontWeight:700, color:text, marginBottom:4 }}>Quick setup</h2>
              <p style={{ fontSize:12, color:sub, marginBottom:24 }}>Takes 10 seconds. You can change this later.</p>

              {/* Avatar picker */}
              <div style={{ marginBottom:20 }}>
                <div style={{ fontSize:10, color:sub, textTransform:"uppercase", letterSpacing:"0.08em",
                  fontFamily:"'JetBrains Mono',monospace", marginBottom:10, textAlign:"left" }}>Pick an avatar</div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:8, justifyContent:"center" }}>
                  {AVATARS.map(a => (
                    <button key={a} onClick={() => setAvatar(a)}
                      style={{ width:42, height:42, borderRadius:10, border:`2px solid ${a===avatar?"#C17F3A":bdr}`,
                        background: a===avatar ? "rgba(193,127,58,0.12)" : "transparent",
                        fontSize:20, cursor:"pointer", transition:"all 0.15s" }}>
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name input */}
              <div style={{ marginBottom:24, textAlign:"left" }}>
                <div style={{ fontSize:10, color:sub, textTransform:"uppercase", letterSpacing:"0.08em",
                  fontFamily:"'JetBrains Mono',monospace", marginBottom:8 }}>Your name (optional)</div>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleStart()}
                  placeholder="e.g. Arjun, Sarah, Anonymous..."
                  maxLength={32}
                  style={{ width:"100%", padding:"10px 14px", borderRadius:10,
                    border:`1px solid ${bdr}`,
                    background: "rgba(255,255,255,0.05)",
                    color:text, fontSize:13, outline:"none", boxSizing:"border-box",
                    fontFamily:"'DM Sans',sans-serif" }}
                />
              </div>

              {/* Preview */}
              <div style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 14px",
                borderRadius:10, background: isDark ? "rgba(193,127,58,0.06)" : "rgba(193,127,58,0.05)",
                border:"1px solid rgba(193,127,58,0.15)", marginBottom:20 }}>
                <span style={{ fontSize:24 }}>{avatar}</span>
                <div style={{ textAlign:"left" }}>
                  <div style={{ fontSize:13, fontWeight:600, color:text }}>{name.trim() || "Quant Student"}</div>
                  <div style={{ fontSize:10, color:sub, fontFamily:"'JetBrains Mono',monospace" }}>All data saved locally on this device</div>
                </div>
              </div>

              <button onClick={handleStart}
                style={{ width:"100%", padding:"12px", borderRadius:12, border:"none",
                  background:"#C17F3A", color:"#000", fontSize:14, fontWeight:700,
                  cursor:"pointer", fontFamily:"'Syne',sans-serif" }}>
                Enter QUANTSUN →
              </button>

              <button onClick={() => setStep(0)}
                style={{ marginTop:10, background:"none", border:"none", color:sub,
                  fontSize:12, cursor:"pointer", padding:4 }}>← Back</button>
            </>
          )}
        </div>

        <p style={{ marginTop:16, fontSize:11, color:sub, lineHeight:1.6 }}>
          Open source · No accounts · No tracking · Your data stays on your device
        </p>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
//  RESPONSIVE BREAKPOINT HOOK
// ─────────────────────────────────────────────

export { AVATARS, WelcomeScreen }
