import { useState, useEffect, useRef } from "react";

// ─── Design System ───────────────────────────────────────────────────────────
const T = {
  paper: "#F2F0E8",
  paper2: "#EAE7DC",
  ink: "#0A0A0F",
  ink2: "#2A2A35",
  rule: "rgba(10,10,15,0.14)",
  ruleStrong: "rgba(10,10,15,0.55)",
  blue: "#1A35E8",
  blueInk: "#0E1D8C",
  hl: "#E8F53C",
  grid: "rgba(26,53,232,0.08)",
  mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  display: '"Space Grotesk", ui-sans-serif, system-ui, sans-serif',
};

// ─── Global Styles ───────────────────────────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap');
    
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    
    body {
      background: ${T.paper};
      color: ${T.ink};
      font-family: ${T.mono};
      font-size: 13px;
      line-height: 1.45;
      -webkit-font-smoothing: antialiased;
      background-image: linear-gradient(${T.grid} 1px, transparent 1px),
        linear-gradient(90deg, ${T.grid} 1px, transparent 1px);
      background-size: 32px 32px;
      background-position: -1px -1px;
    }
    
    ::selection { background: ${T.hl}; color: ${T.ink}; }
    
    @keyframes blink { 50% { opacity: 0; } }
    @keyframes pulse { 50% { opacity: 0.3; } }
    @keyframes slide { to { transform: translateX(-50%); } }
    @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes scanline { 0% { top: -2px; } 100% { top: 100%; } }
    
    .reveal { opacity: 0; transform: translateY(16px); transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.2,0.7,0.2,1); }
    .reveal.in { opacity: 1; transform: translateY(0); }
    
    .faq-item .faq-ans {
      max-height: 0; overflow: hidden; opacity: 0;
      color: ${T.ink2}; font-size: 13px; line-height: 1.55;
      transition: max-height 0.3s ease, opacity 0.2s, margin-top 0.2s;
    }
    .faq-item.open .faq-ans { max-height: 240px; opacity: 1; margin-top: 12px; }
    .faq-item .faq-plus { transition: transform 0.2s; }
    .faq-item.open .faq-plus { transform: rotate(45deg); color: ${T.blue}; }
    
    .listing { cursor: pointer; transition: background 0.15s; }
    .listing:hover { background: rgba(26,53,232,0.04); }
    .listing:hover .list-arrow { transform: translate(4px,-4px); color: ${T.blue}; }
    .list-arrow { transition: transform 0.2s; }
    
    .btn-main { transition: transform 0.15s; }
    .btn-main:hover { transform: translate(-2px,-2px); box-shadow: 4px 4px 0 ${T.blue}; }
    .btn-ghost:hover { box-shadow: 4px 4px 0 ${T.ink}; }
    
    .toggle-btn { transition: all 0.2s; }
    
    .chip:hover:not(.chip-active) { color: ${T.blue}; }
    
    a { color: inherit; }
    button { font-family: ${T.mono}; cursor: pointer; }
    
    @media (max-width: 900px) {
      .hero-grid { grid-template-columns: 1fr !important; }
      .stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
      .steps-grid { grid-template-columns: repeat(2, 1fr) !important; }
      .listings-grid { grid-template-columns: 1fr !important; }
      .why-grid { grid-template-columns: 1fr !important; }
      .testimonials-grid { grid-template-columns: 1fr !important; }
      .waitlist-grid { grid-template-columns: 1fr !important; }
      .footer-grid { grid-template-columns: 1fr 1fr !important; }
      .nav-spec { display: none !important; }
      .tick-row { grid-template-columns: 1fr 1fr !important; }
    }
  `}</style>
);

// ─── Shell ───────────────────────────────────────────────────────────────────
const S = {
  shell: {
    maxWidth: 1440, margin: "0 auto",
    borderLeft: `1px solid ${T.rule}`,
    borderRight: `1px solid ${T.rule}`,
    position: "relative",
  },
  section: { borderBottom: `1px solid ${T.rule}`, position: "relative" },
  sectionHead: {
    display: "flex", justifyContent: "space-between",
    padding: "14px 28px",
    borderBottom: `1px solid ${T.rule}`,
    fontSize: 10.5, textTransform: "uppercase",
    letterSpacing: "0.12em", color: T.ink2,
  },
};

// ─── Nav ─────────────────────────────────────────────────────────────────────
function Nav({ mode, onToggle }) {
  return (
    <nav style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "14px 28px",
      borderBottom: `1px solid ${T.rule}`,
      background: T.paper,
      position: "sticky", top: 0, zIndex: 50,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {/* HUNT wordmark as SVG */}
        <svg width="68" height="20" viewBox="0 0 68 20" fill="none">
          <text x="0" y="17" fontFamily={T.display} fontSize="20" fontWeight="700" fill={T.blue} letterSpacing="-1">HUNT</text>
        </svg>
        <div className="nav-spec" style={{ display: "flex", gap: 18, color: T.ink2, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em" }}>
          <span>REV 03.2</span><span>BLR/IN</span>
        </div>
      </div>

      <div style={{ display: "flex", gap: 22, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em" }}>
        {["Roles", "How it works", "Why HUNT", "FAQ"].map(l => (
          <a key={l} href={`#${l.toLowerCase().replace(/ /g, "-")}`}
            style={{ color: T.ink, textDecoration: "none" }}
            onMouseEnter={e => e.currentTarget.style.color = T.blue}
            onMouseLeave={e => e.currentTarget.style.color = T.ink}
          >{l}</a>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {/* Audience toggle */}
        <div style={{
          display: "flex", border: `1px solid ${T.ink}`,
          fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em",
        }}>
          {[["student", "I'M BUILDING"], ["startup", "I'M HIRING"]].map(([k, label]) => (
            <button key={k} className="toggle-btn"
              onClick={() => onToggle(k)}
              style={{
                padding: "8px 14px", border: 0,
                background: mode === k ? T.ink : "transparent",
                color: mode === k ? T.paper : T.ink2,
                fontFamily: T.mono,
              }}
            >{label}</button>
          ))}
        </div>
        <a href="#waitlist" style={{
          background: mode === "startup" ? T.blue : T.ink,
          color: T.paper,
          padding: "8px 14px", textDecoration: "none",
          fontFamily: T.mono, fontSize: 11,
          border: `1px solid ${mode === "startup" ? T.blue : T.ink}`,
          display: "inline-flex", alignItems: "center", gap: 8,
          textTransform: "uppercase", letterSpacing: "0.08em",
        }}>
          {mode === "startup" ? "POST A ROLE" : "START HUNT"} <span>↗</span>
        </a>
      </div>
    </nav>
  );
}

// ─── TickRow ──────────────────────────────────────────────────────────────────
function TickRow({ mode }) {
  return (
    <div className="tick-row" style={{
      display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr",
      borderBottom: `1px solid ${T.rule}`,
      fontSize: 10, color: T.ink2, textTransform: "uppercase", letterSpacing: "0.1em",
    }}>
      {["FIG_001 — HUNT PLATFORM", "SHEET 01 / 05",
        `AUDIENCE — ${mode === "startup" ? "STARTUP" : "STUDENT"}`,
        "LAST UPDATED — OCT 2025"
      ].map((t, i) => (
        <div key={i} style={{
          padding: "6px 16px",
          borderRight: i < 3 ? `1px solid ${T.rule}` : 0,
          textAlign: i === 3 ? "right" : "left",
        }}>{t}</div>
      ))}
    </div>
  );
}

// ─── Blueprint grid diagram ───────────────────────────────────────────────────
function BlueprintDiagram({ mode }) {
  const isStartup = mode === "startup";
  return (
    <div style={{
      position: "relative",
      aspectRatio: "1/1",
      border: `1px solid ${T.rule}`,
      background: `
        linear-gradient(${T.grid} 1px, transparent 1px),
        linear-gradient(90deg, ${T.grid} 1px, transparent 1px),
        rgba(255,255,255,0.35)`,
      backgroundSize: "16px 16px",
      overflow: "hidden",
    }}>
      {/* Corner marks */}
      {[["tl","0,0"], ["tr","0,auto"], ["bl","auto,0"], ["br","auto,auto"]].map(([pos, _]) => {
        const [vt, vl] = pos === "tl" ? [10,10] : pos === "tr" ? [10,"auto"] : pos === "bl" ? ["auto",10] : ["auto","auto"];
        const [vb, vr] = pos === "bl" ? [10,null] : pos === "br" ? [10,null] : [null,null];
        return (
          <div key={pos} style={{
            position: "absolute",
            top: vt, left: pos.includes("l") ? 10 : "auto",
            right: pos.includes("r") ? 10 : "auto",
            bottom: pos.includes("b") ? 10 : "auto",
            width: 14, height: 14,
            borderTop: pos.includes("t") ? `1.5px solid ${T.blue}` : 0,
            borderBottom: pos.includes("b") ? `1.5px solid ${T.blue}` : 0,
            borderLeft: pos.includes("l") ? `1.5px solid ${T.blue}` : 0,
            borderRight: pos.includes("r") ? `1.5px solid ${T.blue}` : 0,
          }} />
        );
      })}

      <div style={{ position: "absolute", top: 12, left: 32, fontSize: 10, color: T.blue, letterSpacing: "0.2em" }}>
        FIG_001 — {isStartup ? "SHORTLIST, EXPLODED" : "PIPELINE, EXPLODED"}
      </div>
      <div style={{
        position: "absolute", top: 32, right: 12,
        fontSize: 10, color: T.blue, letterSpacing: "0.2em",
        writingMode: "vertical-rl",
      }}>SCALE 1 : 1</div>

      <svg viewBox="0 0 400 400" style={{ width: "100%", height: "100%", padding: "40px 20px 20px" }}>
        {isStartup ? (
          // Startup view: candidate cards exploded
          <>
            {/* Role brief */}
            <rect x="50" y="60" width="300" height="40" fill="none" stroke={T.blue} strokeWidth="1.5" />
            <text x="200" y="85" textAnchor="middle" fontFamily={T.mono} fontSize="9" fill={T.blue} letterSpacing="3">ROLE BRIEF ↓</text>
            {/* HUNT score arrow */}
            <line x1="200" y1="100" x2="200" y2="130" stroke={T.blue} strokeWidth="1" strokeDasharray="4,3" />
            <polygon points="195,130 205,130 200,140" fill={T.blue} />
            {/* Candidates */}
            {[0,1,2].map(i => (
              <g key={i} transform={`translate(${50 + i*120},${155 + i*8})`}>
                <rect width="100" height="56" fill="rgba(255,255,255,0.5)" stroke={i===0 ? T.blue : T.rule} strokeWidth={i===0 ? 2 : 1} />
                <text x="50" y="16" textAnchor="middle" fontFamily={T.mono} fontSize="8" fill={T.blue}>0{i+1}</text>
                <text x="50" y="30" textAnchor="middle" fontFamily={T.display} fontSize="14" fontWeight="600" fill={T.ink}>{["91%","87%","82%"][i]}</text>
                <text x="50" y="46" textAnchor="middle" fontFamily={T.mono} fontSize="7" fill={T.ink2}>HUNT SCORE</text>
              </g>
            ))}
            {/* Hire mark */}
            <rect x="50" y="290" width="100" height="24" fill={T.blue} />
            <text x="100" y="307" textAnchor="middle" fontFamily={T.mono} fontSize="8" fill={T.paper} letterSpacing="2">● HIRED</text>
            <text x="200" y="340" textAnchor="middle" fontFamily={T.mono} fontSize="9" fill={T.ink2}>MAX 6 SHORTLISTED PER ROLE</text>
          </>
        ) : (
          // Student view: skills → hunt score → opportunity
          <>
            {/* Skills layer */}
            {["React","Python","PostgreSQL","Git","REST APIs"].map((sk, i) => (
              <g key={sk} transform={`translate(${30 + (i % 3) * 120}, ${40 + Math.floor(i/3) * 50})`}>
                <rect width="90" height="28" fill="rgba(255,255,255,0.4)" stroke={T.rule} strokeWidth="1" />
                <text x="45" y="18" textAnchor="middle" fontFamily={T.mono} fontSize="9" fill={T.ink2}>{sk}</text>
              </g>
            ))}
            {/* Arrow to score */}
            <line x1="200" y1="140" x2="200" y2="170" stroke={T.blue} strokeWidth="1.5" strokeDasharray="5,3" />
            <polygon points="195,170 205,170 200,180" fill={T.blue} />
            {/* Hunt Score */}
            <rect x="120" y="185" width="160" height="70" fill="rgba(26,53,232,0.06)" stroke={T.blue} strokeWidth="2" />
            <text x="200" y="210" textAnchor="middle" fontFamily={T.mono} fontSize="9" fill={T.blue} letterSpacing="2">HUNT SCORE</text>
            <text x="200" y="242" textAnchor="middle" fontFamily={T.display} fontSize="32" fontWeight="700" fill={T.blue}>92%</text>
            {/* Arrow to match */}
            <line x1="200" y1="260" x2="200" y2="290" stroke={T.blue} strokeWidth="1.5" strokeDasharray="5,3" />
            <polygon points="195,290 205,290 200,300" fill={T.blue} />
            {/* Opportunity */}
            <rect x="90" y="305" width="220" height="40" fill={T.ink} />
            <text x="200" y="330" textAnchor="middle" fontFamily={T.mono} fontSize="9" fill={T.paper} letterSpacing="2">SHORTLISTED — INDRI AI</text>
          </>
        )}
      </svg>
    </div>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero({ mode }) {
  const isStartup = mode === "startup";
  const [typed, setTyped] = useState("");
  const target = "Hiring, disassembled.";

  useEffect(() => {
    setTyped("");
    let i = 0;
    const iv = setInterval(() => {
      i++;
      setTyped(target.slice(0, i));
      if (i >= target.length) clearInterval(iv);
    }, 55);
    return () => clearInterval(iv);
  }, []);

  const done = typed.length >= target.length;
  const commaIdx = typed.indexOf(",");

  return (
    <section style={{ padding: "48px 28px 32px", position: "relative", borderBottom: `1px solid ${T.rule}` }}>
      <div className="hero-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, alignItems: "start" }}>
        <div>
          <div style={{ fontSize: 10, color: T.blue, letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 24 }}>
            [ FIG_001 · {isStartup ? "STARTUP" : "STUDENT"} · 001-A ]
          </div>
          <h1 style={{
            fontFamily: T.display,
            fontSize: "clamp(56px, 8vw, 110px)",
            lineHeight: 0.88,
            letterSpacing: "-0.035em",
            fontWeight: 500,
          }}>
            {commaIdx === -1 ? (
              <>{typed || "\u00A0"}{!done && <span style={{ display: "inline-block", width: "0.4em", background: T.ink, height: "0.85em", verticalAlign: "-6%", animation: "blink 1s steps(2,end) infinite" }} />}</>
            ) : (
              <>
                {typed.slice(0, commaIdx)},<br />
                <span style={{ color: T.blue }}>{typed.slice(commaIdx + 1).trimStart()}</span>
                {!done && <span style={{ display: "inline-block", width: "0.4em", background: T.blue, height: "0.85em", verticalAlign: "-6%", animation: "blink 1s steps(2,end) infinite" }} />}
              </>
            )}
          </h1>

          <p style={{ marginTop: 28, maxWidth: 460, fontSize: 14, lineHeight: 1.6, color: T.ink2 }}>
            {isStartup ? (
              <>Stop reviewing 400 applications to hire one candidate. HUNT lets startups hire skilled candidates without touching a resume. You get a <strong style={{ color: T.ink }}>shortlist of 6</strong>, ranked by skill. Ready to review in <span style={{ background: T.hl, padding: "0 4px", color: T.ink }}>48 hours.</span></>
            ) : (
              <>Skills got you here. Let them get you hired. Stop mass applying and getting ignored — HUNT matches you to internships based on <strong style={{ color: T.ink }}>what you can actually build</strong>, then puts you in front of recruiters who care. <span style={{ background: T.hl, padding: "0 4px", color: T.ink }}>No resume needed.</span></>
            )}
          </p>

          <div style={{
            display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14,
            marginTop: 32, maxWidth: 520,
          }}>
            {(isStartup ? [
              ["Dim. A", "Skill-first, not college-first"],
              ["Dim. B", "Max 6 candidates per role"],
              ["Turnaround", "48h shortlist"],
              ["Cost", "₹0 during early access"],
            ] : [
              ["Applications", "5 per week limit"],
              ["Interview rate", "40-60% for matched"],
              ["Profile", "GitHub / projects"],
              ["Cost", "Always free for students"],
            ]).map(([k, v]) => (
              <div key={k} style={{ border: `1px solid ${T.rule}`, padding: "12px 14px", background: "rgba(255,255,255,0.4)" }}>
                <div style={{ fontSize: 10, color: T.ink2, textTransform: "uppercase", letterSpacing: "0.1em" }}>{k}</div>
                <div style={{ fontSize: 14, marginTop: 4 }}>{v}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 12, marginTop: 32, flexWrap: "wrap" }}>
            <a href="#waitlist" className="btn-main" style={{
              fontFamily: T.mono, fontSize: 12, padding: "12px 18px",
              border: `1px solid ${isStartup ? T.blue : T.ink}`,
              background: isStartup ? T.blue : T.ink,
              color: T.paper,
              textDecoration: "none",
              display: "inline-flex", alignItems: "center", gap: 10,
              textTransform: "uppercase", letterSpacing: "0.08em",
            }}>
              {isStartup ? "RESERVE EARLY ACCESS" : "START YOUR HUNT"} <span>→</span>
            </a>
            <a href={isStartup ? "#roles" : "#how-it-works"} className="btn-ghost" style={{
              fontFamily: T.mono, fontSize: 12, padding: "12px 18px",
              border: `1px solid ${T.ink}`,
              background: "transparent", color: T.ink,
              textDecoration: "none",
              display: "inline-flex", alignItems: "center", gap: 10,
              textTransform: "uppercase", letterSpacing: "0.08em",
            }}>
              {isStartup ? "TALK TO FOUNDER" : "BROWSE ROLES"}
            </a>
          </div>

          <div style={{ marginTop: 28, display: "flex", gap: 24, fontSize: 11, color: T.ink2 }}>
            <span>● SYSTEM ONLINE</span>
            <span>{isStartup ? "140 COMPANIES HIRING" : "42 LIVE BRIEFS"}</span>
            <span>{isStartup ? "AVG HIRE: 11 DAYS" : "FREE FOR STUDENTS"}</span>
          </div>
        </div>

        <BlueprintDiagram mode={mode} />
      </div>
    </section>
  );
}

// ─── Stats ────────────────────────────────────────────────────────────────────
function Stats({ mode }) {
  const isStartup = mode === "startup";
  const stats = isStartup ? [
    { n: "400", unit: "+", label: "Resumes per role", desc: "The pile you currently have to dig through." },
    { n: "2–3", unit: "wk", label: "Founder time wasted", desc: "Screening, filtering, never knowing who can actually build." },
    { n: "6", unit: "", label: "Shortlist, max", desc: "Skill-first. Ranked. Ready to review in 48h." },
    { n: "11", unit: "d", label: "Avg time-to-hire", desc: "From brief to signed offer. Resumes never opened." },
  ] : [
    { n: "5", unit: "", label: "Applications/week", desc: "Forced intent. You think before you apply." },
    { n: "40", unit: "%+", label: "Interview rate", desc: "For matched candidates. Not the 2% you see elsewhere." },
    { n: "50", unit: "", label: "Max applicants/role", desc: "Capped. Your application actually gets read." },
    { n: "₹0", unit: "", label: "Always free for students", desc: "No premium tiers. No pay-to-play." },
  ];

  return (
    <section style={S.section}>
      <div style={S.sectionHead}>
        <span><span style={{ color: T.blue }}>FIG_002</span> · {isStartup ? "PROBLEM METRICS" : "SYSTEM METRICS"}</span>
        <span>SHEET 02 / 05</span>
      </div>
      <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)" }}>
        {stats.map((s, i) => (
          <div key={i} className="reveal" style={{
            padding: "32px 24px",
            borderRight: i < 3 ? `1px solid ${T.rule}` : 0,
            position: "relative",
          }}>
            <span style={{ position: "absolute", top: 12, right: 14, fontSize: 10, color: T.ink2 }}>0{i+1}</span>
            <div style={{ fontFamily: T.display, fontSize: 72, lineHeight: 1, fontWeight: 500, letterSpacing: "-0.03em" }}>
              {s.n}<span style={{ fontSize: 24, color: T.blue, verticalAlign: "top", marginLeft: 2 }}>{s.unit}</span>
            </div>
            <div style={{ marginTop: 10, fontSize: 11, color: T.ink2, textTransform: "uppercase", letterSpacing: "0.1em" }}>{s.label}</div>
            <div style={{ marginTop: 6, fontSize: 12, color: T.ink, maxWidth: 200 }}>{s.desc}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── How It Works ─────────────────────────────────────────────────────────────
function HowItWorks({ mode }) {
  const isStartup = mode === "startup";
  const steps = isStartup ? [
    { num: "01", title: "Post a brief.", body: "Not a JD. A real task — scoped with stack, deadline, and deliverable. We auto-spec it." },
    { num: "02", title: "We match candidates.", body: "HUNT scores every student against your role — projects, skills, GitHub. Not pretty resumes." },
    { num: "03", title: "Review the shortlist.", body: "Max 6 candidates. Each with a Hunt Score, project evidence, and match breakdown." },
    { num: "04", title: "Hire on merit.", body: "Interview, hire, done. Post-placement ratings update both profiles — system gets smarter." },
  ] : [
    { num: "01", title: "Build your profile.", body: "Add skills, projects, GitHub. Link your work. Takes 3 minutes. No resume required." },
    { num: "02", title: "Get matched.", body: "Hunt evaluates skills and projects — builds your Hunt Score. Not your college, your code." },
    { num: "03", title: "Swipe your top 5.", body: "See internships ranked by match score. 5 applications per week. Forces intent." },
    { num: "04", title: "Get hired.", body: "Recruiters see your ranked profile — skills first, nothing else. Hear back faster." },
  ];

  return (
    <section style={S.section} id="how-it-works">
      <div style={{ padding: "40px 28px 60px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 40 }}>
          <h2 style={{ fontFamily: T.display, fontSize: "clamp(36px, 4.5vw, 56px)", letterSpacing: "-0.025em", lineHeight: 0.95, fontWeight: 500 }}>
            {isStartup ? <>Four moves.<br /><span style={{ color: T.blue }}>No theatre.</span></> : <>The loop.<br /><span style={{ color: T.blue }}>How it works.</span></>}
          </h2>
          <div style={{ fontSize: 10, color: T.ink2, textTransform: "uppercase", letterSpacing: "0.12em", textAlign: "right" }}>
            <div>FIG_003 · OPERATING LOOP</div>
            <div style={{ marginTop: 4 }}>SHEET 03 / 05</div>
          </div>
        </div>

        <div className="steps-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", borderTop: `1px solid ${T.rule}` }}>
          {steps.map((s) => (
            <div key={s.num} className="reveal" style={{
              padding: "24px 20px 28px",
              borderRight: `1px solid ${T.rule}`,
            }}>
              <div style={{ fontFamily: T.mono, fontSize: 10, color: T.blue, letterSpacing: "0.15em" }}>{s.num} —</div>
              <h3 style={{ fontFamily: T.display, fontSize: 26, letterSpacing: "-0.02em", margin: "18px 0 10px", fontWeight: 500, lineHeight: 1.05 }}>{s.title}</h3>
              <p style={{ color: T.ink2, fontSize: 12.5, lineHeight: 1.55 }}>{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Listings (Student) / Demo (Startup) ─────────────────────────────────────
const LISTINGS = [
  { tag: "ENG · FULLSTACK", title: "Build a realtime collab editor", co: "Ligma Labs · YC W25", meta: ["Remote", "6 weeks", "TypeScript", "CRDTs"], pay: "₹80K", payUnit: "/ sprint", live: true, cat: "eng" },
  { tag: "DESIGN", title: "Rewire the onboarding for a note-taking app", co: "Mossy · Seed", meta: ["Remote", "4 weeks", "Figma", "Motion"], pay: "₹60K", payUnit: "/ sprint", live: true, cat: "design" },
  { tag: "ENG · ML", title: "Evals harness for a reasoning model", co: "Indri AI", meta: ["Bangalore", "8 weeks", "Python", "Evals"], pay: "₹1.2L", payUnit: "/ sprint", live: true, cat: "eng" },
  { tag: "PRODUCT", title: "Ship a 0→1 growth loop for a creator tool", co: "Frame Zero", meta: ["Remote", "6 weeks", "SQL", "Analytics"], pay: "₹75K", payUnit: "/ sprint", live: false, cat: "product" },
  { tag: "DESIGN · BRAND", title: "Identity system for a hardware startup", co: "Spool", meta: ["Hybrid · Mumbai", "5 weeks", "Brand", "Type"], pay: "₹90K", payUnit: "/ sprint", live: true, cat: "design" },
  { tag: "ENG · INFRA", title: "Migrate a monolith to event-driven", co: "Kettle", meta: ["Remote", "10 weeks", "Go", "Kafka"], pay: "₹1.5L", payUnit: "/ sprint", live: false, cat: "eng" },
];

function RolesSection({ mode }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const isStartup = mode === "startup";

  const filtered = LISTINGS.filter(l => {
    const m1 = cat === "all" || l.cat === cat;
    const s = q.trim().toLowerCase();
    const hay = (l.title + " " + l.co + " " + l.tag + " " + l.meta.join(" ")).toLowerCase();
    return m1 && (!s || hay.includes(s));
  });

  return (
    <section style={S.section} id="roles">
      <div style={S.sectionHead}>
        <span><span style={{ color: T.blue }}>FIG_004</span> · LIVE BRIEFS · INDEX</span>
        <span>{filtered.length} / {LISTINGS.length} SHOWN</span>
      </div>

      {/* Filter bar */}
      <div style={{
        display: "flex", alignItems: "stretch",
        borderBottom: `1px solid ${T.rule}`,
        background: "rgba(255,255,255,0.4)",
      }}>
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", borderRight: `1px solid ${T.rule}` }}>
          <span style={{ color: T.blue }}>⌕</span>
          <input
            placeholder="Search by stack, company, role…"
            value={q}
            onChange={e => setQ(e.target.value)}
            style={{
              flex: 1, background: "transparent", border: 0, outline: "none",
              fontFamily: T.mono, fontSize: 13, padding: "16px 0", color: T.ink,
            }}
          />
          <span style={{ fontSize: 10, color: T.ink2, textTransform: "uppercase", letterSpacing: "0.1em" }}>⌘K</span>
        </div>
        <div style={{ display: "flex" }}>
          {["all", "eng", "design", "product"].map(c => (
            <button key={c} className={`chip ${cat === c ? "chip-active" : ""}`}
              onClick={() => setCat(c)}
              style={{
                padding: "0 16px", border: 0, borderRight: `1px solid ${T.rule}`,
                fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em",
                color: cat === c ? T.paper : T.ink2,
                background: cat === c ? T.ink : "transparent",
                fontFamily: T.mono,
              }}
            >{c === "all" ? "ALL" : c.toUpperCase()}</button>
          ))}
        </div>
      </div>

      <div className="listings-grid" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)" }}>
        {filtered.map((l, i) => (
          <div key={i} className="listing" style={{
            padding: "22px 24px",
            borderRight: i % 2 === 0 ? `1px solid ${T.rule}` : 0,
            borderBottom: `1px solid ${T.rule}`,
            position: "relative",
          }}>
            {/* Live badge */}
            <span style={{ position: "absolute", top: 16, right: 20, fontSize: 9.5, letterSpacing: "0.15em", color: T.blue }}>
              {l.live && <span style={{ color: "#22C55E", marginRight: 6, animation: "pulse 1.6s ease-in-out infinite" }}>●</span>}
              {l.live ? "LIVE" : "QUEUED"}
            </span>
            <div style={{ fontSize: 10, color: T.blue, letterSpacing: "0.15em" }}>{l.tag}</div>
            <h4 style={{ fontFamily: T.display, fontSize: 22, margin: "8px 0 4px", letterSpacing: "-0.015em", fontWeight: 500 }}>{l.title}</h4>
            <div style={{ color: T.ink2, fontSize: 12.5 }}>{l.co}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
              {l.meta.map((m, j) => (
                <span key={j} style={{ fontSize: 10.5, padding: "3px 8px", border: `1px solid ${T.rule}`, color: T.ink2, textTransform: "uppercase", letterSpacing: "0.08em" }}>{m}</span>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 18 }}>
              <div style={{ fontFamily: T.display, fontSize: 20, letterSpacing: "-0.01em" }}>
                {l.pay} <span style={{ fontSize: 10, fontFamily: T.mono, color: T.ink2 }}>{l.payUnit}</span>
              </div>
              <div className="list-arrow" style={{ fontSize: 20, color: T.ink }}>↗</div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ gridColumn: "1/-1", padding: 40, textAlign: "center", color: T.ink2 }}>
            No briefs match. Try clearing filters.
          </div>
        )}
      </div>
    </section>
  );
}

// ─── Why HUNT ─────────────────────────────────────────────────────────────────
function Why({ mode }) {
  const isStartup = mode === "startup";
  const oldRows = [
    { n: "01", t: "The resume", d: "A one-page fiction, graded in six seconds by someone who'll never reply." },
    { n: "02", t: "The tier list", d: "IIT or Tier-2? Your college decides the shortlist before anyone sees the work." },
    { n: "03", t: "The interview loop", d: "4 rounds, 3 weeks, 0 artefacts. Everyone performs. No one ships anything." },
    { n: "04", t: "The gatekeepers", d: "Referrals, DMs, LinkedIn theatre. Who you know beats what you built." },
    { n: "05", t: "Resume says skills", d: "No proof of use. No context. Just words on a page." },
    { n: "06", t: "No insight into mindset", d: "One-way. No accountability. Cheat once, no consequence." },
  ];
  const newRows = [
    { n: "01", t: "The brief", d: "A real task, scoped. If you can build it, you're in the running." },
    { n: "02", t: "The shipped thing", d: "Repo, demo, artefacts speak first. The proof of work is the filter." },
    { n: "03", t: "The conversation", d: "One meeting, with someone who's already read your work." },
    { n: "04", t: "The offer", d: "Signed in hours/days, not months. Hiring on merit." },
    { n: "05", t: "Hunt Score verifies", d: "Skill + proof of use. See the 'Why' section — what drives them, not just what they coded." },
    { n: "06", t: "Two-way ratings", d: "Startups rate candidates, candidates rate startups. Score reflects real performance over time." },
  ];

  return (
    <section style={{ ...S.section, display: "grid", gridTemplateColumns: "1fr 1fr" }} id="why">
      <div style={{ padding: "40px 28px", borderRight: `1px solid ${T.rule}` }}>
        <div style={{ fontSize: 10, color: T.ink2, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 12 }}>FIG_005A · THE OLD SYSTEM</div>
        <h2 style={{ fontFamily: T.display, fontSize: 36, letterSpacing: "-0.02em", fontWeight: 500, lineHeight: 1, color: T.ink2, textDecoration: "line-through", textDecorationColor: T.blue, textDecorationThickness: 2 }}>
          How hiring works<br />everywhere else.
        </h2>
        <div style={{ marginTop: 20 }}>
          {oldRows.map(r => (
            <div key={r.n} style={{ display: "grid", gridTemplateColumns: "30px 1fr", gap: 14, padding: "16px 0", borderTop: `1px solid ${T.rule}`, alignItems: "start" }}>
              <div style={{ fontSize: 10, color: T.blue, paddingTop: 3 }}>{r.n}</div>
              <div>
                <div style={{ fontFamily: T.display, fontSize: 18, letterSpacing: "-0.01em", fontWeight: 500, color: T.ink2, textDecoration: "line-through" }}>{r.t}</div>
                <div style={{ fontSize: 12, color: T.ink2, marginTop: 4, lineHeight: 1.5 }}>{r.d}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 16, padding: 16, background: "rgba(10,10,15,0.04)", fontSize: 12, color: T.ink2, lineHeight: 1.6 }}>
          Your {isStartup ? "score grows" : "effort disappears"} into a pile. No feedback. No accountability.
        </div>
      </div>

      <div style={{ padding: "40px 28px", background: "rgba(26,53,232,0.04)" }}>
        <div style={{ fontSize: 10, color: T.blue, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 12 }}>FIG_005B · ON HUNT</div>
        <h2 style={{ fontFamily: T.display, fontSize: 36, letterSpacing: "-0.02em", fontWeight: 500, lineHeight: 1 }}>
          How hiring works <span style={{ color: T.blue }}>on HUNT.</span>
        </h2>
        <div style={{ marginTop: 20 }}>
          {newRows.map(r => (
            <div key={r.n} style={{ display: "grid", gridTemplateColumns: "30px 1fr", gap: 14, padding: "16px 0", borderTop: `1px solid ${T.rule}`, alignItems: "start" }}>
              <div style={{ fontSize: 10, color: T.blue, paddingTop: 3 }}>{r.n}</div>
              <div>
                <div style={{ fontFamily: T.display, fontSize: 18, letterSpacing: "-0.01em", fontWeight: 500 }}>{r.t}</div>
                <div style={{ fontSize: 12, color: T.ink2, marginTop: 4, lineHeight: 1.5 }}>{r.d}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 16, padding: 16, background: "rgba(26,53,232,0.08)", borderLeft: `3px solid ${T.blue}`, fontSize: 12, lineHeight: 1.6 }}>
          {isStartup
            ? "Scores aren't just earned. They're maintained. Post-placement ratings feed back into Hunt Score — so it reflects real performance, not just a good test day."
            : "Your score grows with you. Every project you ship and rating you earn updates your Hunt Score — so your effort actually compounds, instead of disappearing into a pile."}
        </div>
      </div>
    </section>
  );
}

// ─── Companies Marquee ────────────────────────────────────────────────────────
function Marquee() {
  const cos = ["Ligma Labs", "Mossy", "Indri AI", "Frame Zero", "Spool", "Kettle", "Parcel", "Wavelet", "Biscuit", "Tellus", "Orbit", "Drift", "Kilo", "Nori"];
  const row = [...cos, ...cos];
  return (
    <section style={S.section}>
      <div style={S.sectionHead}>
        <span><span style={{ color: T.blue }}>FIG_006</span> · COMPANIES ON HUNT</span>
        <span>{cos.length} ACTIVE</span>
      </div>
      <div style={{ display: "flex", overflow: "hidden", whiteSpace: "nowrap", background: "rgba(255,255,255,0.3)" }}>
        <div style={{ display: "inline-flex", animation: "slide 40s linear infinite" }}>
          {row.map((c, i) => (
            <span key={i} style={{
              padding: "22px 36px", fontFamily: T.display, fontSize: 24,
              letterSpacing: "-0.01em",
              borderRight: `1px solid ${T.rule}`,
              color: T.ink, display: "inline-flex", alignItems: "center", gap: 10,
            }}>
              <span style={{ width: 6, height: 6, background: T.blue, borderRadius: "50%", display: "inline-block" }} />
              {c}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Testimonials ─────────────────────────────────────────────────────────────
function Testimonials({ mode }) {
  const isStartup = mode === "startup";
  const ts = isStartup ? [
    { q: <>We stopped doing coding rounds. The <mark style={{ background: T.hl, padding: "0 3px" }}>HUNT output is the round.</mark> Hiring speed 3×.</>, name: "Dev Mehrotra", role: "Founder — Mossy", initials: "DM", id: "TM.001" },
    { q: <>Post a role. Get 6 candidates who can build it. <mark style={{ background: T.hl, padding: "0 3px" }}>Hired in 9 days.</mark> No resume pile.</>, name: "Priya Kapoor", role: "CTO — Kettle", initials: "PK", id: "TM.002" },
    { q: <>First time I felt like the <mark style={{ background: T.hl, padding: "0 3px" }}>platform was on my side</mark> as a hiring manager. No noise.</>, name: "Arjun Bhatt", role: "CEO — Indri AI", initials: "AB", id: "TM.003" },
  ] : [
    { q: <>I shipped the <mark style={{ background: T.hl, padding: "0 3px" }}>brief in 36 hours,</mark> got an offer the next week. No one asked for my CGPA.</>, name: "Aanya Raghavan", role: "Hired — Ligma Labs", initials: "AR", id: "TM.001" },
    { q: <>Rejected by 40 places on LinkedIn. Got shortlisted by 2 out of 3 here. The <mark style={{ background: T.hl, padding: "0 3px" }}>intentional limit actually helps.</mark></>, name: "Karan Bhatt", role: "Hired — Indri AI", initials: "KB", id: "TM.002" },
    { q: <>First time I felt hiring was <mark style={{ background: T.hl, padding: "0 3px" }}>about my work,</mark> not my school. Got hired from a Tier-3 college.</>, name: "Sara Khan", role: "Hired — Mossy", initials: "SK", id: "TM.003" },
  ];

  return (
    <section style={S.section}>
      <div style={S.sectionHead}>
        <span><span style={{ color: T.blue }}>FIG_007</span> · FIELD REPORTS — UNFILTERED. UNEDITED. REAL.</span>
        <span>N = 3 OF 420</span>
      </div>
      <div className="testimonials-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)" }}>
        {ts.map((t, i) => (
          <div key={i} style={{
            padding: "28px 24px",
            borderRight: i < 2 ? `1px solid ${T.rule}` : 0,
            display: "flex", flexDirection: "column", justifyContent: "space-between",
            minHeight: 280, position: "relative",
          }}>
            <div style={{ position: "absolute", top: 12, right: 16, fontSize: 9.5, color: T.ink2, letterSpacing: "0.15em" }}>{t.id}</div>
            <div style={{ fontFamily: T.display, fontSize: 22, letterSpacing: "-0.015em", lineHeight: 1.2, fontWeight: 500 }}>"{t.q}"</div>
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 28 }}>
              <div style={{
                width: 40, height: 40, background: T.blue, color: T.paper,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: T.mono, fontSize: 12, flexShrink: 0,
              }}>{t.initials}</div>
              <div>
                <div style={{ fontSize: 13 }}>{t.name}</div>
                <div style={{ fontSize: 11, color: T.ink2 }}>{t.role}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────
function FAQ({ mode }) {
  const isStartup = mode === "startup";
  const items = isStartup ? [
    { q: "Who is HUNT for (hiring side)?", a: "Startups who want to hire on actual output instead of resumes. If you've spent a weekend reading applications and still aren't sure who can build — HUNT is for you." },
    { q: "How does the brief work?", a: "Post a real task — scoped with a stack, a scope, and a deadline. We auto-spec it and match it to students. No JD writing required." },
    { q: "What does a company pay?", a: "Flat fee per brief + success fee on hire. No ATS clutter, no subscription. We only win when you hire someone great." },
    { q: "Max 6 candidates — is that enough?", a: "Yes. Every candidate in the shortlist has already been scored against your role. You're not picking from 400 — you're choosing between 6 people who can all actually do the job." },
    { q: "Is this Indian-only?", a: "We're starting in India. Remote briefs are open globally. Companies from anywhere can post." },
    { q: "What if no one is a good fit?", a: "We refund the brief fee and rerun. This hasn't happened yet — the matching engine is tight." },
  ] : [
    { q: "Who is HUNT for (student side)?", a: "Students who can build something — regardless of college, tier, or prior experience. If you have a GitHub and skills, you're in." },
    { q: "How does the 5 applications/week limit work?", a: "You get 5 applications per week. This forces intent — you actually think before applying. Result: higher match rate, faster responses." },
    { q: "How does payment work?", a: "Students get paid per shipped brief, even if they don't get hired. Hiring is an outcome, not a gate to getting paid for your work." },
    { q: "Is it really free for students?", a: "Always. No premium tiers, no pay-to-play. The only gate is your skills and the work you ship." },
    { q: "What if I'm from a Tier-3 college?", a: "That's actually the point. HUNT doesn't see your college. Recruiters see your Hunt Score, your projects, and your shipped output. Many of our most-hired students are from non-IIT schools." },
    { q: "How do I start?", a: "Join the waitlist, browse live briefs, pick one that matches your stack, and hit start. You get a scoped challenge and a submit button." },
  ];

  const [open, setOpen] = useState(0);
  return (
    <section style={S.section} id="faq">
      <div style={S.sectionHead}>
        <span><span style={{ color: T.blue }}>FIG_008</span> · FAQ INDEX</span>
        <span>{items.length} ENTRIES</span>
      </div>
      {items.map((it, i) => (
        <div key={i} className={`faq-item ${open === i ? "open" : ""}`}
          onClick={() => setOpen(open === i ? -1 : i)}
          style={{
            borderBottom: `1px solid ${T.rule}`,
            padding: "22px 28px",
            cursor: "pointer",
            display: "grid",
            gridTemplateColumns: "50px 1fr 40px",
            gap: 20, alignItems: "start",
            background: open === i ? "rgba(26,53,232,0.03)" : "transparent",
            transition: "background 0.15s",
          }}
        >
          <div style={{ fontSize: 10.5, color: T.blue, letterSpacing: "0.15em", paddingTop: 4 }}>Q.{String(i+1).padStart(2,"0")}</div>
          <div>
            <div style={{ fontFamily: T.display, fontSize: 20, letterSpacing: "-0.015em", fontWeight: 500, lineHeight: 1.25 }}>{it.q}</div>
            <div className="faq-ans">{it.a}</div>
          </div>
          <div className="faq-plus" style={{ fontFamily: T.mono, fontSize: 18, color: T.ink, justifySelf: "end", paddingTop: 2 }}>+</div>
        </div>
      ))}
    </section>
  );
}

// ─── Waitlist / CTA ───────────────────────────────────────────────────────────
function Waitlist({ mode }) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [role, setRole] = useState(mode === "startup" ? "company" : "student");
  const isStartup = mode === "startup";

  return (
    <section style={{ ...S.section, padding: "60px 28px", background: T.ink, color: T.paper, position: "relative" }} id="waitlist">
      {/* Grid overlay */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
        backgroundSize: "24px 24px", pointerEvents: "none",
      }} />

      <div className="waitlist-grid" style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, alignItems: "end" }}>
        <div>
          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.6)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 18 }}>FIG_009 · ENROLMENT</div>
          <h2 style={{ fontFamily: T.display, fontSize: "clamp(48px, 6vw, 80px)", letterSpacing: "-0.03em", fontWeight: 500, lineHeight: 0.9 }}>
            {isStartup ? (
              <>Stop reviewing<br /><span style={{ textDecoration: "line-through", color: "rgba(255,255,255,0.4)" }}>resumes</span>.<br />Start reading <span style={{ background: T.hl, color: T.ink, padding: "0 6px" }}>output.</span></>
            ) : (
              <>Skills got<br />you here. Let them<br /><span style={{ color: "#6B83FF" }}>get you hired.</span></>
            )}
          </h2>
          <div style={{ marginTop: 22, display: "flex", gap: 10, flexWrap: "wrap", fontSize: 10.5, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
            {(isStartup
              ? ["SKILL VERIFIED", "ROLLING INTAKE", "NO RESUMES"]
              : ["SKILL VERIFIED", "ROLLING INTAKE", "NO RESUMES"]
            ).map(tag => (
              <span key={tag}>
                <span style={{ color: "#6B83FF" }}>[ </span>{tag}<span style={{ color: "#6B83FF" }}> ]</span>
              </span>
            ))}
          </div>
        </div>

        <div>
          {/* Role toggle */}
          <div style={{ display: "flex", marginBottom: 14, border: "1px solid rgba(255,255,255,0.3)" }}>
            {[["company", "I'M HIRING"], ["student", "I'M BUILDING"]].map(([k, label]) => (
              <button key={k} onClick={() => setRole(k)} style={{
                flex: 1, padding: 14, border: 0, cursor: "pointer",
                background: role === k ? T.hl : "transparent",
                color: role === k ? T.ink : T.paper,
                fontFamily: T.mono, fontSize: 11,
                textTransform: "uppercase", letterSpacing: "0.1em",
              }}>{label}</button>
            ))}
          </div>

          {!submitted ? (
            <form onSubmit={e => { e.preventDefault(); if (email) setSubmitted(true); }} style={{ display: "flex", border: "1px solid rgba(255,255,255,0.3)" }}>
              <input
                type="email" required
                placeholder={role === "company" ? "founder@yourstartup.com" : "you@college.edu"}
                value={email}
                onChange={e => setEmail(e.target.value)}
                style={{
                  flex: 1, background: "transparent", border: 0, outline: "none",
                  color: T.paper, padding: "16px 20px",
                  fontFamily: T.mono, fontSize: 13,
                }}
              />
              <button type="submit" style={{
                background: T.hl, color: T.ink, border: 0,
                padding: "0 24px", fontFamily: T.mono,
                textTransform: "uppercase", letterSpacing: "0.1em", fontSize: 11.5,
                cursor: "pointer",
              }}>GET ACCESS →</button>
            </form>
          ) : (
            <div style={{ border: `1px solid ${T.hl}`, padding: 20, background: "rgba(232,245,60,0.08)" }}>
              <div style={{ fontSize: 10, color: T.hl, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.15em" }}>● ENROLLED</div>
              <div style={{ fontSize: 15 }}>You're in. We'll reach out within 48h with your {role === "company" ? "posting access" : "first brief match"}.</div>
            </div>
          )}

          <div style={{ marginTop: 18, fontSize: 11, color: "rgba(255,255,255,0.5)", lineHeight: 1.6 }}>
            By joining, you agree that merit beats credential. No spam. Unsubscribe via reply.
          </div>

          {isStartup && (
            <div style={{ marginTop: 24, padding: "14px 18px", border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.05)" }}>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 8 }}>OR TALK TO A HUMAN</div>
              <a href="https://wa.me/916367146875?text=Hi%20Purav%2C%20I%20found%20HUNT%20and%20want%20to%20hire%20an%20intern"
                target="_blank" rel="noreferrer"
                style={{
                  color: T.paper, textDecoration: "none",
                  fontFamily: T.display, fontSize: 15,
                  borderBottom: `1px solid rgba(255,255,255,0.3)`,
                  paddingBottom: 2,
                }}>
                Talk to the founder → Purav on WhatsApp
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  const cols = [
    ["Platform", ["Live Briefs", "How it works", "Why HUNT", "Pricing", "Research", "About"]],
    ["For Companies", ["Post a brief", "Case studies", "Enterprise"]],
    ["For Candidates", ["Start hunting", "The field guide", "Paid briefs"]],
    ["Co.", ["Manifesto", "Twitter / X", "LinkedIn", "Instagram"]],
  ];

  return (
    <footer style={{ padding: "36px 28px 24px", fontSize: 11.5, color: T.ink2 }}>
      <div className="footer-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 32, marginBottom: 32 }}>
        <div>
          <svg width="72" height="22" viewBox="0 0 72 22" style={{ display: "block", marginBottom: 14 }}>
            <text x="0" y="19" fontFamily={T.display} fontSize="22" fontWeight="700" fill={T.blue} letterSpacing="-1">HUNT</text>
          </svg>
          <div style={{ fontSize: 12, color: T.ink2, maxWidth: 280, lineHeight: 1.55 }}>
            Hiring, disassembled. A platform where output outranks the résumé.
          </div>
          <div style={{ marginTop: 20, fontSize: 10.5, color: T.ink2, textTransform: "uppercase", letterSpacing: "0.1em" }}>MADE IN BLR · 2026</div>
        </div>
        {cols.map(([title, links]) => (
          <div key={title}>
            <h4 style={{ fontFamily: T.mono, fontSize: 10.5, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14, color: T.ink }}>
              {title}
            </h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
              {links.map(l => (
                <li key={l}>
                  <a href="#" style={{ color: T.ink2, textDecoration: "none" }}
                    onMouseEnter={e => e.currentTarget.style.color = T.blue}
                    onMouseLeave={e => e.currentTarget.style.color = T.ink2}
                  >{l}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        paddingTop: 20, borderTop: `1px solid ${T.rule}`,
        fontSize: 10.5, textTransform: "uppercase", letterSpacing: "0.1em",
      }}>
        <div>© 2026 HUNT · ALL RIGHTS RESERVED &nbsp;·&nbsp; Privacy Policy &nbsp;·&nbsp; Terms &nbsp;·&nbsp; Cookie Policy</div>
        <div style={{ color: T.ink2 }}>FIG_010 · EOF — SHEET 05 / 05</div>
      </div>
    </footer>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function HuntLanding() {
  const [mode, setMode] = useState("student");

  // Scroll reveal
  useEffect(() => {
    const io = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("in"); }),
      { threshold: 0.15 }
    );
    const attach = () => document.querySelectorAll(".reveal").forEach(el => io.observe(el));
    const t1 = setTimeout(attach, 500);
    const t2 = setTimeout(attach, 1500);
    return () => { clearTimeout(t1); clearTimeout(t2); io.disconnect(); };
  }, [mode]);

  return (
    <>
      <GlobalStyles />
      <div style={S.shell}>
        <Nav mode={mode} onToggle={setMode} />
        <TickRow mode={mode} />
        <Hero mode={mode} />
        <Stats mode={mode} />
        <HowItWorks mode={mode} />
        <RolesSection mode={mode} />
        <Why mode={mode} />
        <Marquee />
        <Testimonials mode={mode} />
        <FAQ mode={mode} />
        <Waitlist mode={mode} />
        <Footer />
      </div>
    </>
  );
}
