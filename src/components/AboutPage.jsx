import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const T = {
  paper:   '#F2F0E8',
  paper2:  '#EAE7DC',
  ink:     '#0A0A0F',
  ink2:    '#2A2A35',
  rule:    'rgba(10,10,15,0.14)',
  blue:    '#1A35E8',
  hl:      '#E8F53C',
  mono:    '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  display: '"Space Grotesk", ui-sans-serif, system-ui, sans-serif',
};

const FOUNDER_WA  = 'https://wa.me/916367146875?text=Hi%20Purav%2C%20I%20found%20HUNT%20and%20want%20to%20connect';
const FOUNDER_MAIL = 'mailto:purav@hunt.so';

// ─── LOGO ─────────────────────────────────────────────────────────────────────
const HuntLogo = ({ height = 26, bg = '#F2F0E8' }) => (
  <svg height={height} viewBox="0 0 680 220" role="img" xmlns="http://www.w3.org/2000/svg" aria-label="HUNT" style={{ display:'block', width:'auto' }}>
    {[40,54,68,82,96,110,124,138].map(y=><rect key={`hl${y}`} x="60"  y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[74,88,102].map(x=><rect key={`hc${x}`}  x={x}  y="96" width="14" height="14" fill="#1A35E8"/>)}
    {[40,54,68,82,96,110,124,138].map(y=><rect key={`hr${y}`} x="116" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[40,54,68,82,96,110,124].map(y=><rect key={`ul${y}`}  x="160" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[174,188,202].map(x=><rect key={`ub${x}`} x={x}  y="138" width="14" height="14" fill="#1A35E8"/>)}
    {[40,54,68,82,96,110,124].map(y=><rect key={`ur${y}`}  x="216" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[40,54,68,82,96,110,124,138].map(y=><rect key={`nl${y}`} x="260" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[[274,54],[288,68],[302,82],[316,96],[330,110]].map(([x,y])=><rect key={`nd${x}`} x={x} y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[40,54,68,82,96,110,124,138].map(y=><rect key={`nr${y}`} x="344" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[390,404,418,432,446,460,474].map(x=><rect key={`tt${x}`} x={x}  y="40"  width="14" height="14" fill="#1A35E8"/>)}
    {[54,68,82,96,110,124,138].map(y=><rect key={`ts${y}`}  x="432" y={y}  width="14" height="14" fill="#1A35E8"/>)}
    <rect x="60"  y="40"  width="7" height="7" fill={bg}/>
    <rect x="116" y="40"  width="7" height="7" fill={bg}/>
    <rect x="160" y="138" width="7" height="7" fill={bg}/>
    <rect x="216" y="124" width="7" height="7" fill={bg}/>
    <rect x="344" y="40"  width="7" height="7" fill={bg}/>
    <rect x="390" y="40"  width="7" height="7" fill={bg}/>
    <rect x="474" y="40"  width="7" height="7" fill={bg}/>
  </svg>
);

// ─── CORNER MARK helper ───────────────────────────────────────────────────────
const Corner = ({ pos }) => {
  const s = {
    tl: { top:10, left:10,  borderRight:'none', borderBottom:'none' },
    tr: { top:10, right:10, borderLeft:'none',  borderBottom:'none' },
    bl: { bottom:10, left:10,  borderRight:'none', borderTop:'none' },
    br: { bottom:10, right:10, borderLeft:'none',  borderTop:'none' },
  }[pos];
  return <div style={{ position:'absolute', width:14, height:14, border:`1.5px solid ${T.blue}`, ...s }}/>;
};

// ─── SECTION HEAD ─────────────────────────────────────────────────────────────
const SectionHead = ({ left, right }) => (
  <div style={{ display:'flex', justifyContent:'space-between', padding:'12px 28px', borderBottom:`1px solid ${T.rule}`, fontSize:10.5, textTransform:'uppercase', letterSpacing:'0.12em', color:T.ink2, fontFamily:T.mono }}>
    <span>{left}</span>
    {right && <span>{right}</span>}
  </div>
);

// ─── ABOUT PAGE ───────────────────────────────────────────────────────────────
export default function AboutPage() {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText('purav@hunt.so').then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet"/>
      <style>{`
        *{box-sizing:border-box}
        html,body{margin:0;padding:0;background:${T.paper};-webkit-font-smoothing:antialiased}
        ::selection{background:${T.hl};color:${T.ink}}
        @media(max-width:760px){
          .about-2col{grid-template-columns:1fr!important}
          .about-cta-row{flex-direction:column!important;align-items:stretch!important}
        }
      `}</style>

      <div style={{ maxWidth:1440, margin:'0 auto', borderLeft:`1px solid ${T.rule}`, borderRight:`1px solid ${T.rule}`, background:T.paper, minHeight:'100vh' }}>

        {/* ── NAV ── */}
        <nav style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 28px', borderBottom:`1px solid ${T.rule}`, background:T.paper, position:'sticky', top:0, zIndex:50 }}>
          <button onClick={() => navigate('/')} style={{ background:'transparent', border:'none', cursor:'pointer', padding:0 }}>
            <HuntLogo height={26} bg={T.paper}/>
          </button>
          <div style={{ display:'flex', gap:20, alignItems:'center' }}>
            <button onClick={() => navigate('/')} style={{ background:'transparent', border:'none', color:T.ink2, fontSize:11, textTransform:'uppercase', letterSpacing:'0.08em', fontFamily:T.mono, cursor:'pointer' }}>← Back to Hunt</button>
            <a href={FOUNDER_WA} target="_blank" rel="noopener noreferrer"
              style={{ background:T.blue, color:T.paper, border:`1px solid ${T.blue}`, padding:'7px 14px', fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', textDecoration:'none', display:'inline-flex', alignItems:'center', gap:8 }}>
              Talk to Purav →
            </a>
          </div>
        </nav>

        {/* ── PAGE HEADER ── */}
        <div style={{ borderBottom:`1px solid ${T.rule}`, padding:'56px 28px 48px', position:'relative' }}>
          <Corner pos="tl"/><Corner pos="tr"/><Corner pos="bl"/><Corner pos="br"/>
          <div style={{ fontSize:11, color:T.ink2, textTransform:'uppercase', letterSpacing:'0.14em', fontFamily:T.mono, marginBottom:24, display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ width:20, height:1, background:T.ink2, display:'inline-block' }}/>
            HUNT · About
          </div>
          <h1 style={{ fontFamily:T.display, fontSize:'clamp(48px,8vw,100px)', fontWeight:500, lineHeight:0.9, letterSpacing:'-0.035em', color:T.ink, margin:'0 0 24px', maxWidth:800 }}>
            I'm on<br/><em style={{ fontStyle:'italic', color:T.blue }}>a hunt.</em>
          </h1>
          <p style={{ fontFamily:T.mono, fontSize:14, color:T.ink2, maxWidth:520, lineHeight:1.65, margin:0 }}>
            A note from the founder. Why HUNT exists. What we're building toward.
          </p>
        </div>

        {/* ── FOUNDER NOTE ── */}
        <section style={{ borderBottom:`1px solid ${T.rule}` }}>
          <SectionHead left="Founder's Note" right="Purav — v0"/>
          <div className="about-2col" style={{ display:'grid', gridTemplateColumns:'1fr 1fr' }}>

            {/* Left col: photo + byline */}
            <div style={{ padding:'40px 28px', borderRight:`1px solid ${T.rule}`, display:'flex', flexDirection:'column', gap:24 }}>
              {/* Photo placeholder */}
              <div style={{ width:'100%', aspectRatio:'4/5', maxWidth:340, background:'rgba(255,255,255,0.5)', border:`1px solid ${T.rule}`, display:'flex', alignItems:'center', justifyContent:'center', position:'relative' }}>
                <Corner pos="tl"/><Corner pos="tr"/><Corner pos="bl"/><Corner pos="br"/>
                <div style={{ textAlign:'center' }}>
                  <div style={{ fontSize:9, color:T.blue, letterSpacing:'0.2em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:10 }}>FIG_001 — PHOTO</div>
                  <div style={{ fontSize:12, color:T.ink2, fontFamily:T.mono }}>[ Founder image ]</div>
                </div>
              </div>
              {/* Byline */}
              <div>
                <div style={{ fontFamily:T.display, fontSize:22, fontWeight:500, letterSpacing:'-0.02em', color:T.ink, marginBottom:4 }}>Purav</div>
                <div style={{ fontSize:11, color:T.ink2, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em' }}>Founder, HUNT · v0</div>
              </div>
              {/* Contact quick links */}
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                <a href={FOUNDER_WA} target="_blank" rel="noopener noreferrer"
                  style={{ display:'inline-flex', alignItems:'center', gap:10, padding:'10px 16px', border:`1px solid ${T.rule}`, background:'transparent', color:T.ink, textDecoration:'none', fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em' }}>
                  WhatsApp →
                </a>
                <button onClick={handleCopy}
                  style={{ display:'inline-flex', alignItems:'center', gap:10, padding:'10px 16px', border:`1px solid ${T.rule}`, background:'transparent', color:T.ink, cursor:'pointer', fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em' }}>
                  {copied ? '✓ Copied' : 'purav@hunt.so'}
                </button>
              </div>
            </div>

            {/* Right col: the note */}
            <div style={{ padding:'40px 28px' }}>
              <div style={{ fontSize:11, color:T.blue, letterSpacing:'0.12em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:24 }}>— A note from the founder</div>

              {[
                `I'm Purav.`,
                `I don't believe in spending life the way it was handed to you. Just working, just existing, just waiting for it to end.`,
                `I believe you should find something worth giving your life to — something that makes this whole thing feel worth it. For me, it's experiencing life fully. And creating something meaningful. Leaving the world a little better than I found it.`,
                `Right now, it's this step — making HUNT.`,
                `HUNT exists because I ran Toodlers — a toy brand startup — and spent weeks trying to hire the right interns. No good signal. Wasted time. Wrong hires anyway. Couldn't find a platform that solved it. So I started building one.`,
                `Maybe it's not a job you want to do. Maybe it's something else entirely — it can be anything. We want to stay honest with you: we're making HUNT because we love what we're doing and believe it can make an impact. Bring a change to a world where we see the real things, not the vanity.`,
                `Maybe you don't want to work at a startup. Find your thing. Hunt it. I haven't fully gotten there yet myself — so I can't tell you it's worth it. But we've only got one life. Let's try doing something we think is worth pursuing.`,
                `I remember someone telling me while I was travelling: it's not the destination, it's the routes, the paths.`,
              ].map((para, i) => (
                <p key={i} style={{ fontFamily: i === 0 ? T.display : T.mono, fontSize: i === 0 ? 18 : 14, fontWeight: i === 0 ? 600 : 400, lineHeight:1.75, color: i === 0 ? T.ink : T.ink2, margin:'0 0 20px' }}>
                  {para}
                </p>
              ))}

              {/* Signature highlight */}
              <div style={{ borderLeft:`3px solid ${T.blue}`, paddingLeft:20, margin:'32px 0' }}>
                <p style={{ fontFamily:T.display, fontSize:20, fontWeight:500, letterSpacing:'-0.01em', color:T.ink, margin:0, lineHeight:1.35, fontStyle:'italic' }}>
                  "So what's Your Hunt?"
                </p>
                <p style={{ fontFamily:T.mono, fontSize:11, color:T.ink2, margin:'10px 0 0', letterSpacing:'0.04em' }}>(Share option coming soon)</p>
              </div>

              <p style={{ fontFamily:T.mono, fontSize:12, color:T.ink2, lineHeight:1.65, margin:'0 0 8px' }}>
                <strong style={{ color:T.ink }}>P.S:</strong> I believe startups are cool as fuck.
              </p>
            </div>
          </div>
        </section>

        {/* ── STATUS BAR ── */}
        <section style={{ borderBottom:`1px solid ${T.rule}` }}>
          <SectionHead left="Build Status" right="v0 · Early"/>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)' }}>
            {[
              { n:'v0', label:'Current version', desc:'Early. Rolling intake. Nothing hidden.' },
              { n:'1', label:'Person on the team', desc:'Actively looking. If you resonate — apply or DM.' },
              { n:'∞', label:'Conviction', desc:'Hiring is broken. We\'re fixing it.' },
            ].map((s, i) => (
              <div key={i} style={{ padding:'28px 24px', borderRight: i < 2 ? `1px solid ${T.rule}` : 'none' }}>
                <div style={{ fontFamily:T.display, fontSize:'clamp(36px,5vw,56px)', fontWeight:500, letterSpacing:'-0.03em', lineHeight:1, color:T.blue, marginBottom:8 }}>{s.n}</div>
                <div style={{ fontSize:13, fontFamily:T.mono, fontWeight:500, marginBottom:5 }}>{s.label}</div>
                <div style={{ fontSize:11.5, color:T.ink2, fontFamily:T.mono, lineHeight:1.5 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── TEAM SECTION ── */}
        <section style={{ borderBottom:`1px solid ${T.rule}` }}>
          <SectionHead left="The Team" right="Currently Hiring"/>
          <div className="about-2col" style={{ display:'grid', gridTemplateColumns:'1fr 1fr' }}>

            {/* Founder card */}
            <div style={{ padding:'36px 28px', borderRight:`1px solid ${T.rule}` }}>
              <div style={{ fontSize:10, color:T.blue, letterSpacing:'0.12em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:20 }}>01 — Founder</div>
              <div style={{ display:'flex', gap:16, alignItems:'flex-start', marginBottom:20 }}>
                {/* Desk illustration placeholder */}
                <div style={{ width:80, height:80, background:'rgba(26,53,232,0.06)', border:`1px solid ${T.blue}`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, fontSize:9, color:T.blue, fontFamily:T.mono, textAlign:'center', letterSpacing:'0.06em', lineHeight:1.4 }}>
                  DESK<br/>PHOTO
                </div>
                <div>
                  <div style={{ fontFamily:T.display, fontSize:18, fontWeight:600, letterSpacing:'-0.01em', marginBottom:4 }}>Purav</div>
                  <div style={{ fontSize:11, color:T.ink2, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:10 }}>Founder · Builder · Still figuring it out</div>
                  <div style={{ fontSize:12, color:T.ink2, fontFamily:T.mono, lineHeight:1.6, maxWidth:340 }}>
                    Right now it's a big desk with just me standing at it. The search bar for the team is live — if you're someone who resonates, apply on HUNT or DM directly.
                  </div>
                </div>
              </div>
              <div style={{ display:'flex', gap:10 }}>
                <a href={FOUNDER_WA} target="_blank" rel="noopener noreferrer"
                  style={{ padding:'8px 16px', border:`1px solid ${T.ink}`, background:T.ink, color:T.paper, fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', textDecoration:'none', display:'inline-flex', alignItems:'center', gap:8 }}>
                  DM directly →
                </a>
              </div>
            </div>

            {/* Open roles / join */}
            <div style={{ padding:'36px 28px', background:'rgba(26,53,232,0.03)' }}>
              <div style={{ fontSize:10, color:T.blue, letterSpacing:'0.12em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:20 }}>02 — We're looking for</div>
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                {[
                  { role:'Full Stack Engineer', note:'You ship fast and care about quality.' },
                  { role:'Designer / Product', note:'You think in systems, not screens.' },
                  { role:'Growth / Community', note:'You understand what makes people stick.' },
                  { role:'Anything else', note:'If you resonate, reach out anyway.' },
                ].map((r, i) => (
                  <div key={i} style={{ display:'grid', gridTemplateColumns:'30px 1fr', gap:12, padding:'14px 0', borderTop: i===0 ? 'none' : `1px solid ${T.rule}` }}>
                    <div style={{ fontSize:10, color:T.blue, fontFamily:T.mono, paddingTop:3 }}>{String(i+1).padStart(2,'0')}</div>
                    <div>
                      <div style={{ fontFamily:T.display, fontSize:15, fontWeight:500, letterSpacing:'-0.01em', marginBottom:3 }}>{r.role}</div>
                      <div style={{ fontSize:12, color:T.ink2, fontFamily:T.mono, lineHeight:1.5 }}>{r.note}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop:24, paddingTop:20, borderTop:`1px solid ${T.rule}` }}>
                <a href={FOUNDER_WA} target="_blank" rel="noopener noreferrer"
                  style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'10px 18px', border:`1px solid ${T.blue}`, background:'transparent', color:T.blue, fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', textDecoration:'none' }}>
                  Apply or DM Purav →
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ── FINAL CTA ── */}
        <section style={{ background:T.ink, color:T.paper, padding:'64px 28px', position:'relative', overflow:'hidden' }}>
          {/* subtle grid overlay */}
          <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(255,255,255,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.04) 1px,transparent 1px)', backgroundSize:'48px 48px', pointerEvents:'none' }}/>
          <div style={{ position:'relative' }}>
            <div style={{ fontSize:10, color:'rgba(255,255,255,0.4)', textTransform:'uppercase', letterSpacing:'0.12em', fontFamily:T.mono, marginBottom:16 }}>We're v0 · Early · Rolling Intake</div>
            <h2 style={{ fontFamily:T.display, fontSize:'clamp(36px,6vw,72px)', fontWeight:500, letterSpacing:'-0.03em', lineHeight:0.92, margin:'0 0 28px' }}>
              Come<br/><span style={{ background:T.hl, color:T.ink, padding:'0 8px' }}>build HUNT</span><br/>with us.
            </h2>
            <div className="about-cta-row" style={{ display:'flex', gap:12, alignItems:'center', flexWrap:'wrap' }}>
              {/* Students */}
              <a href="/" style={{ padding:'13px 22px', background:T.blue, color:T.paper, border:`1px solid ${T.blue}`, fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', textDecoration:'none', display:'inline-flex', alignItems:'center', gap:8 }}>
                Start Your Hunt →
              </a>
              {/* Startups */}
              <a href="/?mode=startup" style={{ padding:'13px 22px', background:'transparent', color:T.paper, border:'1px solid rgba(255,255,255,0.3)', fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', textDecoration:'none', display:'inline-flex', alignItems:'center', gap:8 }}>
                Reserve Access
              </a>
              {/* Talk */}
              <a href={FOUNDER_WA} target="_blank" rel="noopener noreferrer"
                style={{ padding:'13px 22px', background:'transparent', color:'rgba(255,255,255,0.55)', border:'1px solid rgba(255,255,255,0.15)', fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', textDecoration:'none', display:'inline-flex', alignItems:'center', gap:8 }}>
                WhatsApp Purav
              </a>
              <a href={FOUNDER_MAIL}
                style={{ padding:'13px 22px', background:'transparent', color:'rgba(255,255,255,0.55)', border:'1px solid rgba(255,255,255,0.15)', fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', textDecoration:'none', display:'inline-flex', alignItems:'center', gap:8 }}>
                Email Purav
              </a>
            </div>
          </div>
        </section>

        {/* ── FOOTER STRIP ── */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'20px 28px', borderTop:`1px solid ${T.rule}`, fontSize:10, textTransform:'uppercase', letterSpacing:'0.1em', color:T.ink2, fontFamily:T.mono, flexWrap:'wrap', gap:12 }}>
          <div>© 2026 HUNT · All Rights Reserved</div>
          <button onClick={() => navigate('/')} style={{ background:'transparent', border:'none', color:T.ink2, fontSize:10, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.1em', cursor:'pointer' }}>← Back to Hunt</button>
        </div>

      </div>
    </>
  );
}
