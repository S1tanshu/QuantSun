import React, { useState } from "react"

const TOUR_STEPS = [
  {
    icon:"🎯",
    title:"Welcome to QUANT SUN",
    body:"Your all-in-one quant career platform. Track 118 courses, competitions, interview prep, research papers and networking — all in one place.",
    cta:"Let's go →",
  },
  {
    icon:"📐",
    title:"Build your skill tree",
    body:"Head to Learning Path → Tree View to see a visual map of your quant curriculum. Courses unlock as you complete prerequisites. Right-click any node to mark progress.",
    cta:"Got it →",
  },
  {
    icon:"🏆",
    title:"Track competitions",
    body:"Open Competitions to see every quant challenge with live deadlines. Export all deadlines to your calendar in one click. Apply early — spots fill fast.",
    cta:"Next →",
  },
  {
    icon:"🧠",
    title:"Practice interviews",
    body:"Interview Prep uses AI to generate custom questions and grade your answers. Weak categories are surfaced automatically so you know exactly what to practice next.",
    cta:"Next →",
  },
  {
    icon:"⬡",
    title:"Your Quant Readiness Score",
    body:"Mission Control shows a live pentagon radar tracking your strength across Math, CS, ML, Finance and Interview Prep. Every course you complete moves the needle.",
    cta:"Start →",
  },
]


const Onboarding = ({ onDone, isDark }) => {
  const [step, setStep] = useState(0)
  const s = TOUR_STEPS[step]
  const isLast = step === TOUR_STEPS.length - 1

  return (
    <div style={{
      position:"fixed", inset:0, zIndex:9999,
      background:"rgba(4,4,12,0.88)",
      backdropFilter:"blur(18px)", WebkitBackdropFilter:"blur(18px)",
      display:"flex", alignItems:"center", justifyContent:"center",
      animation:"qsun-fade 0.25s ease",
    }}>
      <div style={{
        width:440, borderRadius:24,
        background: isDark ? "rgba(10,10,26,0.97)" : "rgba(255,255,255,0.97)",
        border:"1px solid rgba(193,127,58,0.22)",
        boxShadow:"0 40px 120px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04) inset",
        overflow:"hidden",
        animation:"qsun-fade 0.2s ease",
      }}>
        {/* Progress bar */}
        <div style={{height:3, background:"rgba(255,255,255,0.06)"}}>
          <div style={{height:"100%", background:"linear-gradient(90deg,#C17F3A,#A86B2E)",
            width:`${((step+1)/TOUR_STEPS.length)*100}%`, transition:"width 0.35s ease"}}/>
        </div>

        <div style={{padding:"40px 40px 36px"}}>
          {/* Icon */}
          <div style={{fontSize:52, marginBottom:20, textAlign:"center", lineHeight:1}}>{s.icon}</div>

          {/* Step counter */}
          <div style={{fontSize:10, color:"#C17F3A", fontFamily:"'JetBrains Mono',monospace",
            letterSpacing:"0.14em", textAlign:"center", marginBottom:12}}>
            STEP {step+1} OF {TOUR_STEPS.length}
          </div>

          {/* Title */}
          <div style={{fontSize:22, fontWeight:800, fontFamily:"'Syne',sans-serif",
            color: isDark?"#f1f5f9":"#1a1a2e", textAlign:"center", marginBottom:14, lineHeight:1.25}}>
            {s.title}
          </div>

          {/* Body */}
          <div style={{fontSize:14, color: isDark?"#8896aa":"#64748b",
            lineHeight:1.75, textAlign:"center", marginBottom:32}}>
            {s.body}
          </div>

          {/* Step dots */}
          <div style={{display:"flex", justifyContent:"center", gap:6, marginBottom:28}}>
            {TOUR_STEPS.map((_,i)=>(
              <div key={i} onClick={()=>setStep(i)} style={{
                width: i===step ? 20 : 6, height:6, borderRadius:3,
                background: i===step ? "#C17F3A" : "rgba(193,127,58,0.22)",
                transition:"all 0.25s", cursor:"pointer",
              }}/>
            ))}
          </div>

          {/* Actions */}
          <div style={{display:"flex", gap:10}}>
            <button onClick={onDone}
              style={{flex:1, padding:"11px 0", borderRadius:12,
                border:`1px solid ${isDark?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.07)"}`,
                background:"transparent", color:"#475569",
                fontSize:13, cursor:"pointer"}}>
              Skip tour
            </button>
            <button onClick={()=> isLast ? onDone() : setStep(s=>s+1)}
              style={{flex:2, padding:"11px 0", borderRadius:12,
                border:"1px solid rgba(193,127,58,0.4)",
                background:"linear-gradient(135deg,rgba(193,127,58,0.22),rgba(217,119,6,0.18))",
                color:"#C17F3A", fontSize:13, fontWeight:700, cursor:"pointer"}}>
              {s.cta}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// COMPONENT: QuantReadinessRadar — SVG pentagon web chart
// 5 axes: Math · CS & Prog · Machine Learning · Finance · Interview
// Values derived live from courseProgress + interview_history
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export { TOUR_STEPS, Onboarding }
