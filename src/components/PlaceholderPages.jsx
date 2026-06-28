import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const T = {
  paper:'#F2F0E8', ink:'#0A0A0F', ink2:'#2A2A35',
  rule:'rgba(10,10,15,0.14)', blue:'#1A35E8', hl:'#E8F53C',
  mono:'"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  display:'"Space Grotesk", ui-sans-serif, system-ui, sans-serif',
};

const FOUNDER_WA = 'https://wa.me/916367146875';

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

// Shared nav + footer shell
function PageShell({ children, activeLabel }) {
  const navigate = useNavigate();
  const navLinks = [['How it works','/#how'],['Roles','/#roles-sec'],['Why HUNT','/#why'],['FAQ','/#faq'],['About','/about']];
  const footerCols = [
    { head:'Platform', links:[['Live Briefs','/briefs'],['How it works','/#how'],['Why HUNT','/#why'],['Pricing','/pricing'],['Research','/research'],['About','/about']] },
    { head:'For Companies', links:[['Post a brief','/post-role'],['Case studies','/case-studies'],['Enterprise','/enterprise']] },
    { head:'For Candidates', links:[['Start hunting','/'],['The field guide','/guide'],['Paid briefs','/briefs']] },
    { head:'Co.', links:[['Manifesto','/manifesto'],['Twitter / X','https://x.com'],['LinkedIn','https://linkedin.com'],['Instagram','https://instagram.com']] },
  ];
  return (
    <>
      <style>{`*{box-sizing:border-box}html,body{margin:0;padding:0;background:${T.paper};-webkit-font-smoothing:antialiased}::selection{background:${T.hl};color:${T.ink}}a{transition:color 0.15s}`}</style>
      <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet"/>
      <div style={{ maxWidth:1240, margin:'0 auto', borderLeft:`1px solid ${T.rule}`, borderRight:`1px solid ${T.rule}`, background:T.paper, minHeight:'100vh' }}>
        {/* NAV */}
        <nav style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 28px', borderBottom:`1px solid ${T.rule}`, background:T.paper, position:'sticky', top:0, zIndex:50 }}>
          <button onClick={() => navigate('/')} style={{ background:'transparent', border:'none', cursor:'pointer', padding:0 }}>
            <HuntLogo height={28} bg={T.paper}/>
          </button>
          <div style={{ display:'flex', gap:22 }}>
            {navLinks.map(([label, href]) => (
              <a key={label} href={href} style={{ color: label===activeLabel ? T.blue : T.ink, textDecoration:'none', fontSize:11, textTransform:'uppercase', letterSpacing:'0.08em', fontFamily:T.mono }}
                onMouseEnter={e=>e.currentTarget.style.color=T.blue} onMouseLeave={e=>e.currentTarget.style.color=label===activeLabel?T.blue:T.ink}>{label}</a>
            ))}
          </div>
          <div style={{ display:'flex', gap:10 }}>
            <button onClick={() => navigate('/')} style={{ background:'transparent', color:T.ink, border:`1px solid ${T.ink}`, padding:'7px 14px', fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer' }}>Login</button>
            <button onClick={() => navigate('/')} style={{ background:T.blue, color:T.paper, border:`1px solid ${T.blue}`, padding:'7px 0', width:160, fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer', textAlign:'center' }}>Create Profile →</button>
          </div>
        </nav>

        {/* PAGE CONTENT */}
        {children}

        {/* FOOTER */}
        <footer style={{ padding:'48px 28px 28px', background:T.ink }}>
          <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr 1fr', gap:32, marginBottom:32 }}>
            <div>
              <HuntLogo height={26} bg={T.ink}/>
              <div style={{ fontSize:12, color:'rgba(255,255,255,0.45)', maxWidth:280, lineHeight:1.6, marginTop:14, fontFamily:T.mono }}>Hiring, disassembled. A platform where output outranks the résumé.</div>
              <div style={{ fontSize:10, color:'rgba(255,255,255,0.3)', textTransform:'uppercase', letterSpacing:'0.1em', fontFamily:T.mono, marginTop:18 }}>Made in BLR · 2026</div>
            </div>
            {footerCols.map(col => (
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
              {[['Privacy Policy','/privacy'],['Terms & Conditions','/terms'],['Cookie Policy','/cookies']].map(([l,h])=>(
                <a key={l} href={h} style={{ color:'rgba(255,255,255,0.3)', textDecoration:'none', fontSize:10, fontFamily:T.mono }} onMouseEnter={e=>e.currentTarget.style.color='rgba(255,255,255,0.7)'} onMouseLeave={e=>e.currentTarget.style.color='rgba(255,255,255,0.3)'}>{l}</a>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}

// Generic coming-soon page body
function ComingSoon({ title, kicker, desc }) {
  return (
    <div style={{ padding:'80px 40px', borderBottom:`1px solid ${T.rule}`, minHeight:'60vh', display:'flex', flexDirection:'column', justifyContent:'center' }}>
      <div style={{ fontSize:10, color:T.blue, letterSpacing:'0.14em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:20 }}>{kicker}</div>
      <h1 style={{ fontFamily:T.display, fontSize:'clamp(40px,6vw,80px)', fontWeight:500, letterSpacing:'-0.035em', color:T.ink, margin:'0 0 24px', lineHeight:0.95 }}>
        {title}
      </h1>
      <p style={{ fontSize:14, color:T.ink2, lineHeight:1.7, fontFamily:T.mono, maxWidth:480, margin:'0 0 40px' }}>{desc}</p>
      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
        <div style={{ width:6, height:6, background:T.blue, borderRadius:'50%', animation:'pulse 2s ease-in-out infinite' }}/>
        <span style={{ fontSize:11, color:T.ink2, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.1em' }}>Coming soon · We'll let you know</span>
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.3}}`}</style>
    </div>
  );
}

// ── INDIVIDUAL PAGES ──────────────────────────────────────────────────────────

export function BriefsPage() {
  return <PageShell><ComingSoon kicker="Platform · Live Briefs" title={"Live\nBriefs."} desc="Real tasks from real startups. Ship work, earn from it — whether you get hired or not. Rolling intake, always open."/></PageShell>;
}

export function PricingPage() {
  return (
    <PageShell activeLabel="Pricing">
      <div style={{ padding:'80px 40px', borderBottom:`1px solid ${T.rule}` }}>
        <div style={{ fontSize:10, color:T.blue, letterSpacing:'0.14em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:20 }}>Pricing</div>
        <h1 style={{ fontFamily:T.display, fontSize:'clamp(40px,6vw,72px)', fontWeight:500, letterSpacing:'-0.035em', color:T.ink, margin:'0 0 16px', lineHeight:0.95 }}>Simple.<br/><em style={{ fontStyle:'italic', color:T.blue }}>Fair.</em></h1>
        <p style={{ fontSize:14, color:T.ink2, lineHeight:1.7, fontFamily:T.mono, maxWidth:460, margin:'0 0 48px' }}>Students are always free. Startups pay only when they hire — no subscriptions, no ATS fees.</p>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:0, border:`1px solid ${T.rule}`, maxWidth:700 }}>
          {[
            { label:'For Students', price:'₹0', desc:'Always free. No resume. No subscription.', tags:['Create profile','Swipe on roles','Apply to 5/week','Get matched'] },
            { label:'For Startups', price:'Ask us', desc:'Flat brief fee + success fee on hire. Nothing until you hire.', tags:['Post a brief','Get 6 candidates','Shortlist in 48h','Pay on hire'] },
          ].map((p,i)=>(
            <div key={i} style={{ padding:'36px 32px', borderRight:i===0?`1px solid ${T.rule}`:'none' }}>
              <div style={{ fontSize:10, color:T.blue, textTransform:'uppercase', letterSpacing:'0.1em', fontFamily:T.mono, marginBottom:16 }}>{p.label}</div>
              <div style={{ fontFamily:T.display, fontSize:48, fontWeight:500, letterSpacing:'-0.04em', color:T.ink, marginBottom:12 }}>{p.price}</div>
              <p style={{ fontSize:13, color:T.ink2, fontFamily:T.mono, lineHeight:1.6, marginBottom:20 }}>{p.desc}</p>
              {p.tags.map(t=><div key={t} style={{ fontSize:11, color:T.ink2, fontFamily:T.mono, padding:'8px 0', borderBottom:`1px solid ${T.rule}`, display:'flex', alignItems:'center', gap:8 }}><span style={{ color:T.blue }}>→</span> {t}</div>)}
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}

export function ResearchPage() {
  return <PageShell><ComingSoon kicker="Platform · Research" title={"Research."} desc="Data on hiring trends, skill gaps, and what actually works. Built from what we see on HUNT every day."/></PageShell>;
}

export function PostRolePage() {
  const navigate = useNavigate();
  return (
    <PageShell>
      <div style={{ padding:'80px 40px', borderBottom:`1px solid ${T.rule}`, minHeight:'60vh', display:'flex', flexDirection:'column', justifyContent:'center' }}>
        <div style={{ fontSize:10, color:T.blue, letterSpacing:'0.14em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:20 }}>For Companies · Post a Role</div>
        <h1 style={{ fontFamily:T.display, fontSize:'clamp(40px,6vw,72px)', fontWeight:500, letterSpacing:'-0.035em', color:T.ink, margin:'0 0 24px', lineHeight:0.95 }}>Tell us what<br/>you need.</h1>
        <p style={{ fontSize:14, color:T.ink2, lineHeight:1.7, fontFamily:T.mono, maxWidth:460, margin:'0 0 36px' }}>No lengthy JD. Just the skill spec. We match candidates, send you a shortlist of 6 in 48h. Currently invite-only.</p>
        <a href={FOUNDER_WA} target="_blank" rel="noopener noreferrer"
          style={{ display:'inline-flex', alignItems:'center', gap:10, padding:'13px 24px', background:T.blue, color:T.paper, fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', textDecoration:'none', width:'fit-content' }}>
          Talk to us on WhatsApp →
        </a>
      </div>
    </PageShell>
  );
}

export function CaseStudiesPage() {
  return <PageShell><ComingSoon kicker="For Companies · Case Studies" title={"Case\nStudies."} desc="Real companies, real hires. How startups used HUNT to find candidates they actually wanted to keep."/></PageShell>;
}

export function EnterprisePage() {
  return (
    <PageShell>
      <div style={{ padding:'80px 40px', borderBottom:`1px solid ${T.rule}`, minHeight:'60vh', display:'flex', flexDirection:'column', justifyContent:'center' }}>
        <div style={{ fontSize:10, color:T.blue, letterSpacing:'0.14em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:20 }}>For Companies · Enterprise</div>
        <h1 style={{ fontFamily:T.display, fontSize:'clamp(40px,6vw,72px)', fontWeight:500, letterSpacing:'-0.035em', color:T.ink, margin:'0 0 24px', lineHeight:0.95 }}>Hiring at<br/><em style={{ fontStyle:'italic', color:T.blue }}>scale.</em></h1>
        <p style={{ fontSize:14, color:T.ink2, lineHeight:1.7, fontFamily:T.mono, maxWidth:460, margin:'0 0 36px' }}>Custom briefs, bulk shortlists, dedicated support. If you're hiring more than 5 roles, let's talk.</p>
        <a href={FOUNDER_WA} target="_blank" rel="noopener noreferrer"
          style={{ display:'inline-flex', alignItems:'center', gap:10, padding:'13px 24px', background:T.ink, color:T.paper, fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', textDecoration:'none', width:'fit-content' }}>
          Contact us →
        </a>
      </div>
    </PageShell>
  );
}

export function GuidePage() {
  return <PageShell><ComingSoon kicker="For Candidates · Field Guide" title={"The Field\nGuide."} desc="How to build your Hunt profile, what a good brief submission looks like, and how to actually get hired here."/></PageShell>;
}

export function ManifestoPage() {
  return (
    <PageShell activeLabel="Manifesto">
      <div style={{ padding:'80px 40px', borderBottom:`1px solid ${T.rule}` }}>
        <div style={{ fontSize:10, color:T.blue, letterSpacing:'0.14em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:20 }}>Co. · Manifesto</div>
        <h1 style={{ fontFamily:T.display, fontSize:'clamp(40px,6vw,72px)', fontWeight:500, letterSpacing:'-0.035em', color:T.ink, margin:'0 0 40px', lineHeight:0.95 }}>Hiring,<br/><em style={{ fontStyle:'italic', color:T.blue }}>disassembled.</em></h1>
        <div style={{ maxWidth:600 }}>
          {[
            'The resume is fiction. A single page, crafted to pass a six-second scan. Graded on college name. Filtered by keyword. It has nothing to do with whether someone can actually do the work.',
            'We built HUNT because hiring is broken — for both sides. Students who can build real things get ignored. Startups spend weeks screening the wrong people. Nobody wins.',
            'HUNT is a different bet. Ship proof, not paper. Your GitHub, your projects, your output — thats your application. A Hunt Score built from evidence, not keywords.',
            'For startups, it means getting 6 ranked candidates instead of 400 resumes. Each with a verified score, project evidence, and a match breakdown. Hire in days, not months.',
            'We believe the best signal of what someone can do is what they have already done. We are building the infrastructure to make that the default.',
          ].map((para, i) => (
            <p key={i} style={{ fontSize:15, color: i===0 ? T.ink : T.ink2, lineHeight:1.75, fontFamily:T.mono, margin:'0 0 24px', fontWeight: i===0 ? 500 : 400 }}>{para}</p>
          ))}
          <div style={{ marginTop:40, paddingTop:32, borderTop:`1px solid ${T.rule}`, fontFamily:T.display, fontSize:22, fontWeight:500, letterSpacing:'-0.02em', color:T.ink }}>
            Skills speak louder than credentials.<br/><em style={{ fontStyle:'italic', color:T.blue }}>That's the whole thing.</em>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

export function PrivacyPage() {
  return <PageShell><ComingSoon kicker="Legal · Privacy Policy" title={"Privacy\nPolicy."} desc="How we handle your data. What we collect, what we don't, and how you can delete everything. Coming soon in plain English."/></PageShell>;
}

export function TermsPage() {
  return <PageShell><ComingSoon kicker="Legal · Terms & Conditions" title={"Terms &\nConditions."} desc="The rules of the road for using HUNT. We'll keep it readable."/></PageShell>;
}

export function CookiesPage() {
  return <PageShell><ComingSoon kicker="Legal · Cookie Policy" title={"Cookie\nPolicy."} desc="We use minimal cookies. Just what's needed to keep you logged in and make the product work."/></PageShell>;
}
