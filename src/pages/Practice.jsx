import React, { useState } from "react"
import { useStorage } from "../lib/utils"
import { callAI } from "../lib/ai"
import { INTERVIEW_QS, FLASHCARD_DECKS } from "../data/interview"

const PracticeHub = ({ T, isMobile, aiSettings, markStudyToday = ()=>{} }) => {
  const bg   = T?.cardBg    || "rgba(255,255,255,0.04)"
  const bdr  = T?.cardBorder|| "rgba(255,255,255,0.08)"
  const txt  = T?.text      || "#f1f5f9"
  const sub  = T?.textSub   || "#64748b"
  const muted= T?.textMuted || "#475569"
  const inBg = T?.inputBg   || "rgba(255,255,255,0.055)"
  const selBg= T?.selectBg  || "#0c0c1e"

  // ── Top-level tab ──────────────────────────────────────────────────────────
  const [mainTab, setMainTab] = useState("interview")  // "interview" | "flashcards"

  // ══ INTERVIEW STATE ════════════════════════════════════════════════════════
  const [category,        setCategory]       = useState("Probability & Stats")
  const [difficulty,      setDifficulty]     = useState("Medium")
  const [question,        setQuestion]       = useState("")
  const [userAnswer,      setUserAnswer]     = useState("")
  const [feedback,        setFeedback]       = useState(null)
  const [loading,         setLoading]        = useState(false)
  const [loadingQ,        setLoadingQ]       = useState(false)
  const [score,           setScore]          = useState(null)
  const [history,         setHistory]        = useStorage("interview_history", [])
  const [customCards,     setCustomCards]    = useStorage("custom_flashcards_v1", [])
  const [savedToFlashcard,setSavedToFlashcard] = useState(false)
  const [mode,            setMode]           = useState("ai")  // "ai" | "bank"
  const [bankIdx,         setBankIdx]        = useState(0)

  // ══ FLASHCARD STATE ════════════════════════════════════════════════════════
  const CUSTOM_DECK = { id:"custom", name:"📌 From Interview", color:"#818cf8",
    cards: customCards.map(c => ({ q:c.q, a:c.a })) }
  const ALL_DECKS   = customCards.length > 0 ? [...FLASHCARD_DECKS, CUSTOM_DECK] : FLASHCARD_DECKS

  const [activeDeck, setActiveDeck] = useState(FLASHCARD_DECKS[0].id)
  const [cardIdx,    setCardIdx]    = useState(0)
  const [flipped,    setFlipped]    = useState(false)
  const [scores,     setScores]     = useStorage("flashcard_scores_v1", {})

  const deck    = ALL_DECKS.find(d => d.id === activeDeck) || ALL_DECKS[0]
  const card    = deck.cards[cardIdx % Math.max(deck.cards.length, 1)]
  const total   = deck.cards.length
  const cardKey = `${deck.id}_${cardIdx}`

  const rate = (rating) => {
    markStudyToday(); setScores(prev => ({ ...prev, [cardKey]: rating }))
    setCardIdx(i => (i + 1) % Math.max(total, 1))
    setFlipped(false)
  }

  const deckStats = (d) => {
    const easy = d.cards.filter((_, i) => scores[`${d.id}_${i}`] === "easy").length
    return { easy, pct: Math.round(d.cards.length ? (easy / d.cards.length) * 100 : 0) }
  }

  // ══ INTERVIEW HELPERS ══════════════════════════════════════════════════════
  const DIFF_PROMPTS = { Easy:"beginner-friendly", Medium:"intermediate", Hard:"challenging hedge fund interview level" }

  const generateQuestion = async () => {
    setLoadingQ(true); setQuestion(""); setFeedback(null); setUserAnswer(""); setScore(null)
    try {
      if (!aiSettings?.key) { setQuestion("Set your AI provider key in ⚙ Settings to generate questions."); setLoadingQ(false); return }
      const result = await callAI({
        system: `You are an expert quant finance interviewer at a top HFT firm. Generate a single ${DIFF_PROMPTS[difficulty]} interview question for the category: ${category}. Output ONLY the question text, no preamble, no answer.`,
        prompt: `Generate a ${difficulty} ${category} question. Just the question, no explanation.`,
        maxTokens: 500, aiSettings
      })
      setQuestion(result || "Failed to generate.")
    } catch { setQuestion("Could not connect to AI. Try the Question Bank instead.") }
    setLoadingQ(false)
  }

  const evalAnswer = async () => {
    if (!userAnswer.trim()) return
    setLoading(true); setFeedback(null)
    try {
      if (!aiSettings?.key) { setFeedback("Set your AI provider key in ⚙ Settings to get feedback."); setLoading(false); return }
      const text = await callAI({
        system: "You are an expert quant interviewer. Evaluate the student's answer. Be constructive. Format: SCORE: X/10\n\nFEEDBACK: ...\n\nIDEAL ANSWER: ...",
        prompt: `Question: ${question}\n\nStudent Answer: ${userAnswer}\n\nEvaluate this answer. Difficulty: ${difficulty}.`,
        maxTokens: 800, aiSettings
      })
      setFeedback(text)
      const match = text.match(/SCORE:\s*(\d+)\/10/)
      const s = match ? parseInt(match[1]) : null
      setScore(s)
      if (s !== null) { markStudyToday(); setHistory(prev => [{ question, answer:userAnswer, score:s, category, difficulty, date:new Date().toLocaleDateString() }, ...prev].slice(0,20)) }
    } catch { setFeedback("Could not evaluate. Check connection.") }
    setLoading(false)
  }

  const saveToFlashcard = () => {
    const q = mode === "bank" ? bankQ[bankIdx % bankQ.length] : question
    if (!q || !feedback) return
    const idealMatch = feedback.match(/IDEAL ANSWER:\s*([\s\S]+)/)
    const a = idealMatch ? idealMatch[1].trim().slice(0,400) : feedback.slice(0,400)
    setCustomCards(prev => [{ q, a, category, addedAt:new Date().toLocaleDateString() }, ...prev].slice(0,50))
    setSavedToFlashcard(true)
    setTimeout(() => setSavedToFlashcard(false), 2000)
  }

  const bankQ = INTERVIEW_QS[category] || []
  const currentBankQ = bankQ[bankIdx % Math.max(bankQ.length, 1)]
  const avgScore = history.length > 0 ? Math.round(history.reduce((a,b) => a+b.score, 0) / history.length * 10) / 10 : null
  const totalCards = ALL_DECKS.reduce((a,d) => a+d.cards.length, 0)

  return (
    <div>
      {/* ── Header ── */}
      <div style={{ marginBottom:20 }}>
        <h1 style={{ fontSize:26, fontWeight:700, color:txt, fontFamily:"'Syne',sans-serif", margin:0 }}>Practice</h1>
        <p style={{ color:sub, margin:"4px 0 0", fontSize:13 }}>
          {history.length} interview sessions{avgScore ? ` · avg ${avgScore}/10` : ""} · {totalCards} flashcards across {ALL_DECKS.length} decks
        </p>
      </div>

      {/* ── Main tab switcher ── */}
      <div style={{ display:"flex", gap:8, marginBottom:22, borderBottom:`1px solid ${bdr}`, paddingBottom:14 }}>
        {[["interview","◉ Interview Prep"],["flashcards","▣ Flashcards"]].map(([id,label]) => (
          <button key={id} onClick={() => setMainTab(id)} style={{
            padding:"9px 22px", borderRadius:10, border:"1px solid", fontSize:13, cursor:"pointer", fontWeight:600,
            borderColor: mainTab===id ? "#6366f1" : bdr,
            background:  mainTab===id ? "rgba(99,102,241,0.15)" : "transparent",
            color:       mainTab===id ? "#818cf8" : sub,
            boxShadow:   mainTab===id ? "0 0 0 1px rgba(99,102,241,0.2) inset" : "none",
          }}>{label}</button>
        ))}
        {customCards.length > 0 && mainTab === "flashcards" && (
          <span style={{ marginLeft:"auto", fontSize:11, color:"#818cf8", alignSelf:"center", fontFamily:"'JetBrains Mono',monospace" }}>
            {customCards.length} saved from Interview
          </span>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          INTERVIEW PREP TAB
      ══════════════════════════════════════════════════════════════════════ */}
      {mainTab === "interview" && (
        <div style={{ display:"grid", gridTemplateColumns:isMobile?"1fr":"1fr 280px", gap:18 }}>
          <div>
            {/* Controls */}
            <div style={{ display:"flex", gap:10, marginBottom:16, flexWrap:"wrap", alignItems:"center" }}>
              <select value={category} onChange={e => setCategory(e.target.value)}
                style={{ background:selBg, border:`1px solid ${bdr}`, borderRadius:8, padding:"8px 12px", color:txt, fontSize:13, cursor:"pointer" }}>
                {Object.keys(INTERVIEW_QS).map(c => <option key={c}>{c}</option>)}
              </select>
              <select value={difficulty} onChange={e => setDifficulty(e.target.value)}
                style={{ background:selBg, border:`1px solid ${bdr}`, borderRadius:8, padding:"8px 12px", color:txt, fontSize:13, cursor:"pointer" }}>
                {["Easy","Medium","Hard"].map(d => <option key={d}>{d}</option>)}
              </select>
              <div style={{ display:"flex", gap:6 }}>
                {[["ai","🤖 AI Generate"],["bank","📚 Question Bank"]].map(([m,label]) => (
                  <button key={m} onClick={() => setMode(m)} style={{ padding:"7px 14px", borderRadius:8, border:"1px solid", fontSize:12, cursor:"pointer",
                    borderColor: mode===m ? "#6366f1" : bdr,
                    background:  mode===m ? "rgba(99,102,241,0.2)" : "transparent",
                    color:       mode===m ? "#818cf8" : sub }}>{label}</button>
                ))}
              </div>
            </div>

            {/* Question Card */}
            <div style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"20px 24px", marginBottom:14 }}>
              {mode === "ai" ? (
                <>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
                    <span style={{ fontSize:11, color:"#6366f1", fontFamily:"'JetBrains Mono',monospace", textTransform:"uppercase" }}>AI Question · {category}</span>
                    <button onClick={generateQuestion} disabled={loadingQ}
                      style={{ background:"rgba(99,102,241,0.2)", border:"1px solid rgba(99,102,241,0.4)", borderRadius:8, padding:"7px 16px", color:"#818cf8", fontSize:12, cursor:"pointer" }}>
                      {loadingQ ? "Generating..." : "Generate Question →"}
                    </button>
                  </div>
                  <div style={{ fontSize:15, color:question ? txt : muted, lineHeight:1.6, minHeight:60 }}>
                    {question || "Click 'Generate Question' to get an AI-crafted interview question."}
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
                    <span style={{ fontSize:11, color:"#C17F3A", fontFamily:"'JetBrains Mono',monospace", textTransform:"uppercase" }}>Question Bank · {bankIdx+1}/{bankQ.length}</span>
                    <div style={{ display:"flex", gap:8 }}>
                      <button onClick={() => { setBankIdx(b => Math.max(0,b-1)); setFeedback(null); setUserAnswer(""); setScore(null) }}
                        style={{ background:"rgba(193,127,58,0.1)", border:"1px solid rgba(193,127,58,0.3)", borderRadius:6, padding:"6px 12px", color:"#C17F3A", fontSize:12, cursor:"pointer" }}>←</button>
                      <button onClick={() => { setBankIdx(b => (b+1)%bankQ.length); setFeedback(null); setUserAnswer(""); setScore(null) }}
                        style={{ background:"rgba(193,127,58,0.1)", border:"1px solid rgba(193,127,58,0.3)", borderRadius:6, padding:"6px 12px", color:"#C17F3A", fontSize:12, cursor:"pointer" }}>→</button>
                    </div>
                  </div>
                  <div style={{ fontSize:15, color:txt, lineHeight:1.6 }}>{currentBankQ}</div>
                </>
              )}
            </div>

            {/* Answer Box */}
            {(question || mode === "bank") && (
              <div style={{ marginBottom:14 }}>
                <textarea value={userAnswer} onChange={e => setUserAnswer(e.target.value)}
                  placeholder="Type your answer here..."
                  style={{ width:"100%", minHeight:120, background:inBg, border:`1px solid ${bdr}`, borderRadius:10, padding:"14px 16px", color:txt, fontSize:13, resize:"vertical", outline:"none", fontFamily:"inherit", boxSizing:"border-box", lineHeight:1.6 }}
                />
                <button onClick={async () => {
                  if (mode === "bank") {
                    setLoading(true); setFeedback(null)
                    try {
                      if (!aiSettings?.key) { setFeedback("Set your AI key in ⚙ Settings to get feedback."); setLoading(false); return }
                      const text = await callAI({
                        system: "You are an expert quant interviewer. Evaluate the answer. Format: SCORE: X/10\n\nFEEDBACK: ...\n\nIDEAL ANSWER: ...",
                        prompt: `Question: ${currentBankQ}\n\nAnswer: ${userAnswer}\n\nCategory: ${category}, Difficulty: ${difficulty}`,
                        maxTokens: 800, aiSettings
                      })
                      setFeedback(text)
                      const m = text.match(/SCORE:\s*(\d+)\/10/)
                      if (m) { const s=parseInt(m[1]); setScore(s); markStudyToday(); setHistory(prev=>[{ question:currentBankQ, answer:userAnswer, score:s, category, difficulty, date:new Date().toLocaleDateString() },...prev].slice(0,20)) }
                    } catch { setFeedback("Eval failed.") }
                    setLoading(false)
                  } else { evalAnswer() }
                }} disabled={loading||!userAnswer.trim()}
                  style={{ marginTop:10, background:"rgba(16,185,129,0.2)", border:"1px solid rgba(16,185,129,0.4)", borderRadius:8, padding:"9px 20px", color:"#10b981", fontSize:13, cursor:"pointer", fontWeight:600 }}>
                  {loading ? "Evaluating..." : "Submit Answer for AI Review →"}
                </button>
              </div>
            )}

            {/* Feedback */}
            {feedback && (
              <div style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"20px 24px" }}>
                {score !== null && (
                  <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
                    <div style={{ fontSize:42, fontWeight:800, fontFamily:"'Syne',sans-serif", color: score>=8?"#10b981":score>=5?"#C17F3A":"#ef4444" }}>{score}</div>
                    <div>
                      <div style={{ fontSize:16, color:sub }}>/ 10</div>
                      <div style={{ fontSize:11, color:muted }}>{score>=8?"Excellent!":score>=5?"Good progress":"Keep practicing"}</div>
                    </div>
                    <button onClick={() => { saveToFlashcard(); if(!savedToFlashcard) setMainTab("flashcards") }}
                      style={{ marginLeft:"auto", padding:"7px 14px", borderRadius:8, whiteSpace:"nowrap", transition:"all 0.2s",
                        border:`1px solid ${savedToFlashcard?"rgba(16,185,129,0.4)":"rgba(99,102,241,0.3)"}`,
                        background:savedToFlashcard?"rgba(16,185,129,0.12)":"rgba(99,102,241,0.10)",
                        color:savedToFlashcard?"#10b981":"#818cf8",
                        fontSize:11, cursor:"pointer", fontFamily:"'JetBrains Mono',monospace" }}>
                      {savedToFlashcard ? "✓ Saved! → Flashcards" : "▣ Save to Flashcards"}
                    </button>
                  </div>
                )}
                <div style={{ fontSize:13, color:txt, lineHeight:1.8, whiteSpace:"pre-wrap" }}>{feedback}</div>
              </div>
            )}
          </div>

          {/* ── History Sidebar ── */}
          <div>
            <div style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:12, padding:"16px 18px" }}>

              {/* Spaced Repetition — weak categories */}
              {history.length >= 3 && (() => {
                const catScores = Object.keys(INTERVIEW_QS).map(cat => {
                  const sessions = history.filter(h => h.category===cat)
                  if (!sessions.length) return null
                  const avg = sessions.reduce((a,b) => a+b.score,0)/sessions.length
                  return { cat, avg, count:sessions.length }
                }).filter(Boolean).sort((a,b) => a.avg-b.avg)
                const weak = catScores.filter(c => c.avg < 6)
                if (!weak.length) return null
                return (
                  <div style={{ marginBottom:14, padding:"10px 12px", background:"rgba(239,68,68,0.06)", borderRadius:8, border:"1px solid rgba(239,68,68,0.18)" }}>
                    <div style={{ fontSize:9, color:"#ef4444", fontFamily:"'JetBrains Mono',monospace", letterSpacing:"0.1em", marginBottom:6 }}>🔁 REVIEW NEEDED</div>
                    <div style={{ fontSize:11, color:sub, marginBottom:8, lineHeight:1.5 }}>Your weakest areas:</div>
                    {weak.slice(0,3).map(w => (
                      <div key={w.cat} onClick={() => { setCategory(w.cat); setMode("bank") }}
                        style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"5px 8px", borderRadius:6, cursor:"pointer", marginBottom:4, background:"rgba(239,68,68,0.04)", border:"1px solid rgba(239,68,68,0.1)" }}>
                        <span style={{ fontSize:11, color:txt }}>{w.cat}</span>
                        <span style={{ fontSize:10, color:"#ef4444", fontFamily:"'JetBrains Mono',monospace", fontWeight:700 }}>avg {w.avg.toFixed(1)}/10</span>
                      </div>
                    ))}
                  </div>
                )
              })()}

              {/* Score trend sparkline */}
              {history.length >= 3 && (() => {
                const last10 = history.slice(0,10).reverse()
                const W=240, H=48, max=10
                return (
                  <div style={{ marginBottom:14, padding:"12px 14px", background:"rgba(99,102,241,0.06)", borderRadius:8, border:"1px solid rgba(99,102,241,0.15)" }}>
                    <div style={{ fontSize:10, color:muted, fontFamily:"'JetBrains Mono',monospace", marginBottom:8 }}>SCORE TREND (last {last10.length})</div>
                    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ overflow:"visible" }}>
                      <polyline
                        points={last10.map((s,i) => `${(i/(last10.length-1))*(W-16)+8},${H-((s.score/max)*(H-8))-4}`).join(" ")}
                        fill="none" stroke="#6366f1" strokeWidth="2" strokeLinejoin="round" />
                      {last10.map((s,i) => {
                        const x=(i/(last10.length-1))*(W-16)+8, y=H-((s.score/max)*(H-8))-4
                        return <circle key={i} cx={x} cy={y} r="3" fill={s.score>=8?"#10b981":s.score>=5?"#C17F3A":"#ef4444"} />
                      })}
                    </svg>
                    {(() => {
                      const cc=history.reduce((a,h)=>{a[h.category]=(a[h.category]||0)+1;return a},{})
                      const top=Object.entries(cc).sort((a,b)=>b[1]-a[1])[0]
                      return top && <div style={{ fontSize:10, color:muted, marginTop:4 }}>Most practiced: <span style={{ color:"#818cf8" }}>{top[0]}</span> ({top[1]}×)</div>
                    })()}
                  </div>
                )
              })()}

              <div style={{ fontSize:11, color:muted, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:12, fontFamily:"'JetBrains Mono',monospace" }}>Recent Sessions</div>
              {history.length===0 && <p style={{ color:muted, fontSize:12 }}>No sessions yet. Start practicing!</p>}
              {history.slice(0,10).map((h,i) => (
                <div key={i} style={{ marginBottom:10, padding:"10px 12px", background:bg, borderRadius:8, borderLeft:`3px solid ${h.score>=8?"#10b981":h.score>=5?"#C17F3A":"#ef4444"}` }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                    <span style={{ fontSize:12, fontWeight:700, color:h.score>=8?"#10b981":h.score>=5?"#C17F3A":"#ef4444" }}>{h.score}/10</span>
                    <span style={{ fontSize:10, color:muted }}>{h.date}</span>
                  </div>
                  <div style={{ fontSize:11, color:sub }}>{h.category} · {h.difficulty}</div>
                  <div style={{ fontSize:11, color:sub, marginTop:3, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{h.question?.slice(0,55)}...</div>
                </div>
              ))}
              {history.length > 0 && (
                <button onClick={() => setHistory([])} style={{ marginTop:8, fontSize:11, color:"#ef4444", background:"none", border:"none", cursor:"pointer", padding:0 }}>Clear History</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          FLASHCARDS TAB
      ══════════════════════════════════════════════════════════════════════ */}
      {mainTab === "flashcards" && (
        <div>
          {/* Deck selector */}
          <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:24 }}>
            {ALL_DECKS.map(d => {
              const s = deckStats(d)
              return (
                <button key={d.id} onClick={() => { setActiveDeck(d.id); setCardIdx(0); setFlipped(false) }}
                  style={{ padding:"10px 16px", borderRadius:10, border:"1px solid", cursor:"pointer", textAlign:"left", minWidth:140,
                    borderColor: activeDeck===d.id ? d.color : bdr,
                    background:  activeDeck===d.id ? `${d.color}15` : bg }}>
                  <div style={{ fontSize:13, fontWeight:600, color: activeDeck===d.id ? d.color : txt }}>{d.name}</div>
                  <div style={{ fontSize:10, color:muted, marginTop:3 }}>{d.cards.length} cards · {s.pct}% mastered</div>
                  <div style={{ height:3, borderRadius:2, background:"rgba(255,255,255,0.06)", marginTop:6, overflow:"hidden" }}>
                    <div style={{ height:"100%", borderRadius:2, background:d.color, width:`${s.pct}%`, transition:"width 0.5s ease" }} />
                  </div>
                </button>
              )
            })}
          </div>

          {/* Card area */}
          <div style={{ maxWidth:680, margin:"0 auto" }}>
            <div style={{ marginBottom:12, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <span style={{ fontSize:11, color:muted, fontFamily:"'JetBrains Mono',monospace" }}>
                {deck.name} · Card {(cardIdx % Math.max(total,1))+1} / {total}
              </span>
              <div style={{ display:"flex", gap:6 }}>
                <button onClick={() => { setCardIdx(i => (i-1+total)%total); setFlipped(false) }}
                  style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:6, padding:"4px 12px", color:sub, fontSize:12, cursor:"pointer" }}>←</button>
                <button onClick={() => { setCardIdx(i => (i+1)%total); setFlipped(false) }}
                  style={{ background:bg, border:`1px solid ${bdr}`, borderRadius:6, padding:"4px 12px", color:sub, fontSize:12, cursor:"pointer" }}>→</button>
              </div>
            </div>

            {/* Flip card */}
            <div onClick={() => setFlipped(f => !f)}
              style={{ cursor:"pointer", background:bg, border:`2px solid ${flipped?deck.color+"60":bdr}`, borderRadius:16, padding:"40px 36px", minHeight:200, display:"flex", flexDirection:"column", justifyContent:"center", transition:"border-color 0.25s", position:"relative" }}>
              <div style={{ position:"absolute", top:14, right:18, fontSize:10, color:muted, fontFamily:"'JetBrains Mono',monospace" }}>
                {flipped ? "ANSWER" : "QUESTION — click to reveal"}
              </div>
              <div style={{ fontSize:16, color:flipped?txt:sub, lineHeight:1.65, transition:"color 0.2s" }}>
                {card ? (flipped ? card.a : card.q) : "No cards in this deck."}
              </div>
            </div>

            {/* Rating buttons */}
            {flipped && (
              <div style={{ display:"flex", gap:10, marginTop:14, justifyContent:"center" }}>
                <button onClick={() => rate("skip")} style={{ flex:1, padding:"11px 0", borderRadius:8, border:`1px solid ${bdr}`, background:"transparent", color:muted, fontSize:13, cursor:"pointer" }}>⏭ Skip</button>
                <button onClick={() => rate("hard")} style={{ flex:1, padding:"11px 0", borderRadius:8, border:"1px solid rgba(239,68,68,0.4)", background:"rgba(239,68,68,0.1)", color:"#ef4444", fontSize:13, cursor:"pointer", fontWeight:600 }}>😓 Hard</button>
                <button onClick={() => rate("easy")} style={{ flex:2, padding:"11px 0", borderRadius:8, border:"1px solid rgba(16,185,129,0.4)", background:"rgba(16,185,129,0.12)", color:"#10b981", fontSize:13, cursor:"pointer", fontWeight:700 }}>✓ Got it!</button>
              </div>
            )}
            {!flipped && total > 0 && (
              <div style={{ textAlign:"center", marginTop:14 }}>
                <button onClick={() => setFlipped(true)}
                  style={{ padding:"11px 40px", borderRadius:8, border:`1px solid ${deck.color}50`, background:`${deck.color}12`, color:deck.color, fontSize:13, cursor:"pointer", fontWeight:600 }}>
                  Reveal Answer
                </button>
              </div>
            )}

            {/* Custom deck management */}
            {activeDeck === "custom" && customCards.length > 0 && (
              <div style={{ marginTop:20, padding:"14px 18px", background:bg, border:`1px solid ${"#818cf8"}25`, borderRadius:12 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span style={{ fontSize:11, color:"#818cf8", fontFamily:"'JetBrains Mono',monospace" }}>
                    {customCards.length} cards saved from Interview Prep
                  </span>
                  <button onClick={() => { setCustomCards([]); setActiveDeck(FLASHCARD_DECKS[0].id) }}
                    style={{ fontSize:11, color:"#ef4444", background:"none", border:"none", cursor:"pointer" }}>
                    Clear all
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
//  MODULE: RESOURCE HUB
// ─────────────────────────────────────────────


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: src/components/modules/ResourceHub.jsx  (when splitting)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export { PracticeHub }
