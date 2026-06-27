import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const T = {
  paper:'#F2F0E8', paper2:'#EAE7DC', ink:'#0A0A0F', ink2:'#2A2A35',
  rule:'rgba(10,10,15,0.14)', blue:'#1A35E8', hl:'#E8F53C',
  mono:'"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  display:'"Space Grotesk", ui-sans-serif, system-ui, sans-serif',
};

const FOUNDER_WA   = 'https://wa.me/916367146875?text=Hi%20Purav%2C%20I%20found%20HUNT%20and%20want%20to%20connect';
const FOUNDER_MAIL = 'mailto:purav@hunt.so';

const HuntLogo = ({ height=26, bg='#F2F0E8' }) => (
  <svg height={height} viewBox="0 0 680 220" role="img" xmlns="http://www.w3.org/2000/svg" aria-label="HUNT" style={{ display:'block', width:'auto' }}>
    {[40,54,68,82,96,110,124,138].map(y=><rect key={`hl${y}`} x="60"  y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[74,88,102].map(x=><rect key={`hc${x}`} x={x} y="96" width="14" height="14" fill="#1A35E8"/>)}
    {[40,54,68,82,96,110,124,138].map(y=><rect key={`hr${y}`} x="116" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[40,54,68,82,96,110,124].map(y=><rect key={`ul${y}`} x="160" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[174,188,202].map(x=><rect key={`ub${x}`} x={x} y="138" width="14" height="14" fill="#1A35E8"/>)}
    {[40,54,68,82,96,110,124].map(y=><rect key={`ur${y}`} x="216" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[40,54,68,82,96,110,124,138].map(y=><rect key={`nl${y}`} x="260" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[[274,54],[288,68],[302,82],[316,96],[330,110]].map(([x,y])=><rect key={`nd${x}`} x={x} y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[40,54,68,82,96,110,124,138].map(y=><rect key={`nr${y}`} x="344" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[390,404,418,432,446,460,474].map(x=><rect key={`tt${x}`} x={x} y="40" width="14" height="14" fill="#1A35E8"/>)}
    {[54,68,82,96,110,124,138].map(y=><rect key={`ts${y}`} x="432" y={y} width="14" height="14" fill="#1A35E8"/>)}
    <rect x="60"  y="40"  width="7" height="7" fill={bg}/>
    <rect x="116" y="40"  width="7" height="7" fill={bg}/>
    <rect x="160" y="138" width="7" height="7" fill={bg}/>
    <rect x="216" y="124" width="7" height="7" fill={bg}/>
    <rect x="344" y="40"  width="7" height="7" fill={bg}/>
    <rect x="390" y="40"  width="7" height="7" fill={bg}/>
    <rect x="474" y="40"  width="7" height="7" fill={bg}/>
  </svg>
);

const sectionHead = {
  position:'sticky', top:57, zIndex:40, background:T.paper,
  display:'flex', justifyContent:'space-between',
  padding:'12px 28px', borderBottom:`1px solid ${T.rule}`,
  fontSize:10.5, textTransform:'uppercase', letterSpacing:'0.12em',
  color:T.ink2, fontFamily:T.mono,
};

export default function AboutPage() {
  const navigate = useNavigate();

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet"/>
      <style>{`
        *{box-sizing:border-box}
        html,body{margin:0;padding:0;background:${T.paper};-webkit-font-smoothing:antialiased}
        ::selection{background:${T.hl};color:${T.ink}}
        a{transition:color 0.15s}
        @media(max-width:760px){.about-2col{grid-template-columns:1fr!important}}
      `}</style>

      <div style={{ maxWidth:1240, margin:'0 auto', borderLeft:`1px solid ${T.rule}`, borderRight:`1px solid ${T.rule}`, background:T.paper, minHeight:'100vh' }}>

        {/* NAV — same as main site */}
        <nav style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 28px', borderBottom:`1px solid ${T.rule}`, background:T.paper, position:'sticky', top:0, zIndex:50 }}>
          <button onClick={() => navigate('/')} style={{ background:'transparent', border:'none', cursor:'pointer', padding:0 }}>
            <HuntLogo height={28} bg={T.paper}/>
          </button>
          <div style={{ display:'flex', gap:22 }}>
            {[['/#how','How it works'],['/#roles-sec','Roles'],['/#why','Why HUNT'],['/#faq','FAQ']].map(([href,label])=>(
              <a key={label} href={href} style={{ color:T.ink, textDecoration:'none', fontSize:11, textTransform:'uppercase', letterSpacing:'0.08em', fontFamily:T.mono }}
                onMouseEnter={e=>e.currentTarget.style.color=T.blue} onMouseLeave={e=>e.currentTarget.style.color=T.ink}>{label}</a>
            ))}
            <span style={{ color:T.blue, fontSize:11, textTransform:'uppercase', letterSpacing:'0.08em', fontFamily:T.mono }}>About</span>
          </div>
          <div style={{ display:'flex', gap:10 }}>
            <button onClick={() => navigate('/')} style={{ background:'transparent', color:T.ink, border:`1px solid ${T.ink}`, padding:'7px 14px', fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer' }}>Login</button>
            <button onClick={() => navigate('/')} style={{ background:T.blue, color:T.paper, border:`1px solid ${T.blue}`, padding:'7px 14px', width:160, fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer', textAlign:'center' }}>Create Profile →</button>
          </div>
        </nav>

        {/* FOUNDER NOTE */}
        <section style={{ borderBottom:`1px solid ${T.rule}` }}>
          <div style={sectionHead}><span>Founder's Note</span><span>Purav — v0</span></div>
          <div className="about-2col" style={{ display:'grid', gridTemplateColumns:'1fr 1fr' }}>
            {/* Left: photo */}
            <div style={{ padding:'48px 40px', borderRight:`1px solid ${T.rule}`, display:'flex', flexDirection:'column', gap:28 }}>
              <div style={{ width:'100%', aspectRatio:'4/5', maxWidth:320, background:'rgba(255,255,255,0.5)', border:`1px solid ${T.rule}`, display:'flex', alignItems:'center', justifyContent:'center', position:'relative' }}>
                <div style={{ textAlign:'center' }}>
                  <div style={{ fontSize:9, color:T.blue, letterSpacing:'0.2em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:10 }}>FIG_001 — PHOTO</div>
                  <div style={{ fontSize:12, color:T.ink2, fontFamily:T.mono }}>[ Founder image ]</div>
                </div>
              </div>
              <div>
                <div style={{ fontFamily:T.display, fontSize:20, fontWeight:500, letterSpacing:'-0.02em', color:T.ink, marginBottom:4 }}>Purav</div>
                <div style={{ fontSize:11, color:T.ink2, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em' }}>Founder, HUNT · v0</div>
              </div>
            </div>
            {/* Right: the note */}
            <div style={{ padding:'48px 40px' }}>
              <div style={{ fontSize:11, color:T.blue, letterSpacing:'0.12em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:28 }}>— A note from the founder</div>
              {[
                { text:`I'm Purav.`, big:true },
                { text:`I don't believe in spending life the way it was handed to you. Just working, just existing, just waiting for it to end.` },
                { text:`I believe you should find something worth giving your life to — something that makes this whole thing feel worth it. For me, it's experiencing life fully. And creating something meaningful. Leaving the world a little better than I found it.` },
                { text:`Right now, it's this step — making HUNT.` },
                { text:`HUNT exists because I ran Toodlers — a toy brand startup — and spent weeks trying to hire the right interns. No good signal. Wasted time. Wrong hires anyway. Couldn't find a platform that solved it. So I started building one.` },
                { text:`Maybe it's not a job you want to do. Maybe it's something else entirely. We want to stay honest with you: we're making HUNT because we love what we're doing and believe it can make an impact.` },
                { text:`I remember someone telling me while I was travelling: it's not the destination, it's the routes, the paths.` },
              ].map((p, i) => (
                <p key={i} style={{ fontFamily: p.big ? T.display : T.mono, fontSize: p.big ? 18 : 14, fontWeight: p.big ? 600 : 400, lineHeight:1.75, color: p.big ? T.ink : T.ink2, margin:'0 0 20px' }}>
                  {p.text}
                </p>
              ))}
              <div style={{ borderLeft:`3px solid ${T.blue}`, paddingLeft:20, margin:'32px 0' }}>
                <p style={{ fontFamily:T.display, fontSize:20, fontWeight:500, letterSpacing:'-0.01em', color:T.ink, margin:0, lineHeight:1.35, fontStyle:'italic' }}>
                  "So what's Your Hunt?"
                </p>
                <p style={{ fontFamily:T.mono, fontSize:11, color:T.ink2, margin:'8px 0 0', letterSpacing:'0.04em' }}>(Share option coming soon)</p>
              </div>
              <p style={{ fontFamily:T.mono, fontSize:13, color:T.ink2, lineHeight:1.65, margin:0 }}>
                <strong style={{ color:T.ink }}>P.S:</strong> I believe startups are cool as fuck.
              </p>
            </div>
          </div>
        </section>

        {/* TEAM */}
        <section style={{ borderBottom:`1px solid ${T.rule}` }}>
          <div style={sectionHead}><span>The Team</span><span>Currently Hiring</span></div>
          <div className="about-2col" style={{ display:'grid', gridTemplateColumns:'1fr 1fr' }}>
            <div style={{ padding:'40px', borderRight:`1px solid ${T.rule}` }}>
              <div style={{ fontSize:10, color:T.blue, letterSpacing:'0.12em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:20 }}>01 — Founder</div>
              <div style={{ display:'flex', gap:16, alignItems:'flex-start', marginBottom:20 }}>
                <div style={{ width:80, height:80, background:'rgba(26,53,232,0.06)', border:`1px solid ${T.blue}`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, fontSize:9, color:T.blue, fontFamily:T.mono, textAlign:'center', lineHeight:1.4 }}>DESK<br/>PHOTO</div>
                <div>
                  <div style={{ fontFamily:T.display, fontSize:18, fontWeight:600, letterSpacing:'-0.01em', marginBottom:4 }}>Purav</div>
                  <div style={{ fontSize:11, color:T.ink2, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:10 }}>Founder · Builder · Still figuring it out</div>
                  <div style={{ fontSize:12, color:T.ink2, fontFamily:T.mono, lineHeight:1.6, maxWidth:340 }}>Right now it's a big desk with just me standing at it. If you resonate, apply on HUNT or DM directly.</div>
                </div>
              </div>
              <div style={{ display:'flex', gap:10 }}>
                <a href={FOUNDER_WA} target="_blank" rel="noopener noreferrer"
                  style={{ padding:'9px 18px', background:T.ink, color:T.paper, fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', textDecoration:'none', display:'inline-flex', alignItems:'center', gap:8 }}>
                  WhatsApp →
                </a>
                <a href={FOUNDER_MAIL} style={{ padding:'9px 18px', border:`1px solid ${T.rule}`, color:T.ink, fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', textDecoration:'none' }}>
                  Email
                </a>
              </div>
            </div>
            <div style={{ padding:'40px', background:'rgba(26,53,232,0.03)' }}>
              <div style={{ fontSize:10, color:T.blue, letterSpacing:'0.12em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:20 }}>02 — We're looking for</div>
              {[
                { role:'Full Stack Engineer', note:'You ship fast and care about quality.' },
                { role:'Designer / Product', note:'You think in systems, not screens.' },
                { role:'Growth / Community', note:'You understand what makes people stick.' },
                { role:'Anything else', note:'If you resonate, reach out anyway.' },
              ].map((r, i) => (
                <div key={i} style={{ display:'grid', gridTemplateColumns:'30px 1fr', gap:12, padding:'14px 0', borderTop: i===0?'none':`1px solid ${T.rule}` }}>
                  <div style={{ fontSize:10, color:T.blue, fontFamily:T.mono, paddingTop:3 }}>{String(i+1).padStart(2,'0')}</div>
                  <div>
                    <div style={{ fontFamily:T.display, fontSize:15, fontWeight:500, letterSpacing:'-0.01em', marginBottom:3 }}>{r.role}</div>
                    <div style={{ fontSize:12, color:T.ink2, fontFamily:T.mono, lineHeight:1.5 }}>{r.note}</div>
                  </div>
                </div>
              ))}
              <div style={{ marginTop:24, paddingTop:20, borderTop:`1px solid ${T.rule}` }}>
                <a href={FOUNDER_WA} target="_blank" rel="noopener noreferrer"
                  style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'9px 18px', border:`1px solid ${T.blue}`, background:'transparent', color:T.blue, fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', textDecoration:'none' }}>
                  Apply or DM Purav →
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* FOOTER — same as main site (dark) */}
        <footer style={{ padding:'48px 28px 28px', background:T.ink }}>
          <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr 1fr', gap:32, marginBottom:32 }}>
            <div>
              <HuntLogo height={26} bg={T.ink}/>
              <div style={{ fontSize:12, color:'rgba(255,255,255,0.45)', maxWidth:280, lineHeight:1.6, marginTop:14, fontFamily:T.mono }}>Hiring, disassembled. A platform where output outranks the résumé.</div>
              <div style={{ fontSize:10, color:'rgba(255,255,255,0.3)', textTransform:'uppercase', letterSpacing:'0.1em', fontFamily:T.mono, marginTop:18 }}>Made in BLR · 2026</div>
            </div>
            {[
              { head:'Platform', links:[['Live Briefs','/briefs'],['How it works','/#how'],['Why HUNT','/#why'],['About','/about']] },
              { head:'For Companies', links:[['Post a brief','/post-role'],['Case studies','/case-studies'],['Enterprise','/enterprise']] },
              { head:'For Candidates', links:[['Start hunting','/'],['The field guide','/guide'],['Paid briefs','/briefs']] },
              { head:'Co.', links:[['Manifesto','/manifesto'],['Twitter / X','https://twitter.com'],['LinkedIn','https://linkedin.com'],['Instagram','https://instagram.com']] },
            ].map(col => (
              <div key={col.head}>
                <div style={{ fontSize:11, textTransform:'uppercase', letterSpacing:'0.1em', fontFamily:T.mono, marginBottom:14, color:'rgba(255,255,255,0.9)', fontWeight:700 }}>{col.head}</div>
                <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:9 }}>
                  {col.links.map(([label,href])=>(
                    <li key={label}>
                      {href.startsWith('http')
                        ? <a href={href} target="_blank" rel="noopener noreferrer" style={{ color:'rgba(255,255,255,0.55)', textDecoration:'none', fontSize:12, fontFamily:T.mono }} onMouseEnter={e=>e.currentTarget.style.color='#fff'} onMouseLeave={e=>e.currentTarget.style.color='rgba(255,255,255,0.55)'}>{label}</a>
                        : <a href={href} style={{ color:'rgba(255,255,255,0.55)', textDecoration:'none', fontSize:12, fontFamily:T.mono }} onMouseEnter={e=>e.currentTarget.style.color='#fff'} onMouseLeave={e=>e.currentTarget.style.color='rgba(255,255,255,0.55)'}>{label}</a>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingTop:20, borderTop:'1px solid rgba(255,255,255,0.1)', fontSize:10, textTransform:'uppercase', letterSpacing:'0.1em', color:'rgba(255,255,255,0.3)', fontFamily:T.mono, flexWrap:'wrap', gap:12 }}>
            <div>© 2026 HUNT · All Rights Reserved</div>
            <div style={{ display:'flex', gap:20 }}>
              {['Privacy Policy','Terms & Conditions','Cookie Policy'].map(l=>(
                <a key={l} href="#" style={{ color:'rgba(255,255,255,0.3)', textDecoration:'none', fontSize:10, fontFamily:T.mono }} onMouseEnter={e=>e.currentTarget.style.color='rgba(255,255,255,0.7)'} onMouseLeave={e=>e.currentTarget.style.color='rgba(255,255,255,0.3)'}>{l}</a>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
