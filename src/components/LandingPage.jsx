import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithGoogle, signInWithGoogleAsRecruiter } from '../services/supabase';
import { supabase } from '../services/supabase';

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const T = {
  paper:    '#F2F0E8',
  paper2:   '#EAE7DC',
  ink:      '#0A0A0F',
  ink2:     '#2A2A35',
  rule:     'rgba(10,10,15,0.14)',
  blue:     '#1A35E8',
  blueTint: 'rgba(26,53,232,0.04)',
  hl:       '#E8F53C',
  mono:     '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  display:  '"Space Grotesk", ui-sans-serif, system-ui, sans-serif',
};

const FOUNDER_CALL_URL =
  'https://wa.me/916367146875?text=Hi%20Purav%2C%20I%20found%20HUNT%20and%20want%20to%20hire%20an%20intern';

const SHARK_IMG = '/images/Shark.jpeg';

// ─── LOGO SVG ─────────────────────────────────────────────────────────────────
const HuntLogo = ({ height = 28, bg = '#F2F0E8' }) => (
  <svg height={height} viewBox="0 0 680 220" role="img" xmlns="http://www.w3.org/2000/svg" aria-label="HUNT" style={{ display: 'block', width: 'auto' }}>
    {/* H */}
    {[40,54,68,82,96,110,124,138].map(y=><rect key={`hl${y}`} x="60" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[96].map(y=>[74,88,102].map(x=><rect key={`hc${x}`} x={x} y={y} width="14" height="14" fill="#1A35E8"/>))}
    {[40,54,68,82,96,110,124,138].map(y=><rect key={`hr${y}`} x="116" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {/* U */}
    {[40,54,68,82,96,110,124].map(y=><rect key={`ul${y}`} x="160" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[174,188,202].map(x=><rect key={`ub${x}`} x={x} y="138" width="14" height="14" fill="#1A35E8"/>)}
    {[40,54,68,82,96,110,124].map(y=><rect key={`ur${y}`} x="216" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {/* N */}
    {[40,54,68,82,96,110,124,138].map(y=><rect key={`nl${y}`} x="260" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[[274,54],[288,68],[302,82],[316,96],[330,110]].map(([x,y])=><rect key={`nd${x}`} x={x} y={y} width="14" height="14" fill="#1A35E8"/>)}
    {[40,54,68,82,96,110,124,138].map(y=><rect key={`nr${y}`} x="344" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {/* T */}
    {[390,404,418,432,446,460,474].map(x=><rect key={`tt${x}`} x={x} y="40" width="14" height="14" fill="#1A35E8"/>)}
    {[54,68,82,96,110,124,138].map(y=><rect key={`ts${y}`} x="432" y={y} width="14" height="14" fill="#1A35E8"/>)}
    {/* pixel cutouts – match background colour */}
    <rect x="60"  y="40"  width="7" height="7" fill={bg}/>
    <rect x="116" y="40"  width="7" height="7" fill={bg}/>
    <rect x="160" y="138" width="7" height="7" fill={bg}/>
    <rect x="216" y="124" width="7" height="7" fill={bg}/>
    <rect x="344" y="40"  width="7" height="7" fill={bg}/>
    <rect x="390" y="40"  width="7" height="7" fill={bg}/>
    <rect x="474" y="40"  width="7" height="7" fill={bg}/>
  </svg>
);

const FOOTER_LINKS = {
  'Platform':       { 'Live Briefs':'/briefs', 'How it works':'/#how', 'Why HUNT':'/#why', 'Pricing':'/pricing', 'Research':'/research', 'About':'/about' },
  'For Companies':  { 'Post a brief':'/post-role', 'Case studies':'/case-studies', 'Enterprise':'/enterprise' },
  'For Candidates': { 'Start hunting':'/', 'The field guide':'/guide', 'Paid briefs':'/briefs' },
  'Co.':            { 'Manifesto':'/manifesto', 'Twitter / X':'https://twitter.com', 'LinkedIn':'https://linkedin.com', 'Instagram':'https://instagram.com' },
};

// ─── SHARED STYLES (inline-style helpers) ─────────────────────────────────────
const css = {
  shell: {
    maxWidth: 1440, margin: '0 auto',
    borderLeft: `1px solid ${T.rule}`, borderRight: `1px solid ${T.rule}`,
    position: 'relative', background: T.paper,
  },
  sectionHead: {
    position: 'sticky',
    top: 57,
    zIndex: 40,
    background: T.paper,
    display: 'flex', justifyContent: 'space-between',
    padding: '12px 28px', borderBottom: `1px solid ${T.rule}`,
    fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '0.12em',
    color: T.ink2, fontFamily: T.mono,
  },
  btn: (variant = 'solid') => ({
    fontFamily: T.mono, fontSize: 11.5, padding: '13px 22px',
    border: `1px solid ${variant === 'ghost' ? T.ink : T.blue}`,
    background: variant === 'ghost' ? 'transparent' : T.blue,
    color: variant === 'ghost' ? T.ink : T.paper,
    textDecoration: 'none', cursor: 'pointer',
    display: 'inline-flex', alignItems: 'center', gap: 10,
    textTransform: 'uppercase', letterSpacing: '0.08em',
    transition: 'transform 0.15s, box-shadow 0.15s',
  }),
};

// ─── PREBOOK MODAL ────────────────────────────────────────────────────────────
function PreBookModal({ onClose }) {
  const [form, setForm] = useState({ name:'', company:'', website:'', email:'', role:'', teamSize:'' });
  const [status, setStatus] = useState('idle');
  const [errMsg, setErrMsg] = useState('');
  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async () => {
    const { name, company, email, role } = form;
    if (!name.trim() || !company.trim() || !email.trim() || !role.trim()) {
      setErrMsg('Name, company, email and role are required.'); return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) { setErrMsg('Enter a valid email address.'); return; }
    setErrMsg(''); setStatus('loading');
    const { error } = await supabase.from('recruiter_waitlist').insert([{
      name: form.name.trim(), company: form.company.trim(),
      website: form.website.trim() || null, email: form.email.trim(),
      role_looking_for: form.role.trim(), team_size: form.teamSize || null,
      source: 'landing_prebook',
    }]);
    if (error) { setErrMsg('Something went wrong. Please try again.'); setStatus('error'); return; }
    setStatus('success');
  };

  const inp = {
    width: '100%', padding: '11px 14px', background: '#F5F5F2',
    border: `1px solid #EBEBEA`, color: T.ink, fontSize: 13,
    fontFamily: T.mono, outline: 'none', boxSizing: 'border-box',
  };

  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.55)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:20, backdropFilter:'blur(4px)' }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.paper, border:`1px solid ${T.rule}`, padding:'clamp(28px,5vw,44px)', width:'100%', maxWidth:480, position:'relative', boxShadow:'0 24px 64px rgba(0,0,0,0.12)' }}>
        <button onClick={onClose} style={{ position:'absolute', top:14, right:18, background:'transparent', border:'none', cursor:'pointer', color:T.ink2, fontSize:22, lineHeight:1, fontFamily:T.mono }}>×</button>
        {status === 'success' ? (
          <div style={{ textAlign:'center', padding:'8px 0' }}>
            <div style={{ fontSize:11, color:T.blue, letterSpacing:'0.12em', textTransform:'uppercase', marginBottom:16 }}>● ENROLLED</div>
            <div style={{ fontFamily:T.display, fontSize:26, fontWeight:500, color:T.ink, marginBottom:12, letterSpacing:'-0.02em' }}>You're on the list.</div>
            <p style={{ fontSize:13, color:T.ink2, lineHeight:1.7, marginBottom:24 }}>We'll reach out personally within 48h.</p>
            <button onClick={async () => { try { await signInWithGoogleAsRecruiter(); } catch(e) { alert('Sign in failed: ' + e.message); } }}
              style={{ ...css.btn(), margin:'0 auto', display:'flex' }}>Sign in with Google</button>
            <button onClick={onClose} style={{ background:'transparent', color:T.ink2, border:'none', fontSize:12, cursor:'pointer', fontFamily:T.mono, marginTop:12 }}>Close</button>
          </div>
        ) : (
          <>
            <div style={{ fontSize:11, color:T.blue, letterSpacing:'0.1em', textTransform:'uppercase', marginBottom:12 }}>Recruiter · Early Access</div>
            <div style={{ fontFamily:T.display, fontSize:24, fontWeight:500, color:T.ink, marginBottom:8, letterSpacing:'-0.02em', lineHeight:1.1 }}>Reserve your spot.<br/>We'll call you first.</div>
            <p style={{ fontSize:12, color:T.ink2, lineHeight:1.65, marginBottom:20 }}>The recruiter dashboard isn't live yet. Fill this in and you'll get personal onboarding + early access when it is.</p>
            <div style={{ display:'flex', flexDirection:'column', gap:11, marginBottom:18 }}>
              <div><label style={{ fontSize:10, color:T.ink2, display:'block', marginBottom:4, letterSpacing:'0.06em', textTransform:'uppercase' }}>Your name *</label><input type="text" placeholder="Full name" value={form.name} onChange={set('name')} style={inp}/></div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                <div><label style={{ fontSize:10, color:T.ink2, display:'block', marginBottom:4, letterSpacing:'0.06em', textTransform:'uppercase' }}>Company *</label><input type="text" placeholder="What you're building" value={form.company} onChange={set('company')} style={inp}/></div>
                <div><label style={{ fontSize:10, color:T.ink2, display:'block', marginBottom:4, letterSpacing:'0.06em', textTransform:'uppercase' }}>Website</label><input type="text" placeholder="yoursite.com" value={form.website} onChange={set('website')} style={inp}/></div>
              </div>
              <div><label style={{ fontSize:10, color:T.ink2, display:'block', marginBottom:4, letterSpacing:'0.06em', textTransform:'uppercase' }}>Work email *</label><input type="email" placeholder="you@company.com" value={form.email} onChange={set('email')} style={inp}/></div>
              <div><label style={{ fontSize:10, color:T.ink2, display:'block', marginBottom:4, letterSpacing:'0.06em', textTransform:'uppercase' }}>Role you want to hire for *</label><input type="text" placeholder="e.g. Backend Intern" value={form.role} onChange={set('role')} style={inp}/></div>
              <div>
                <label style={{ fontSize:10, color:T.ink2, display:'block', marginBottom:8, letterSpacing:'0.06em', textTransform:'uppercase' }}>Team size</label>
                <div style={{ display:'flex', gap:7 }}>
                  {['1–5','6–20','21–50','50+'].map(size => (
                    <button key={size} onClick={() => setForm(p => ({ ...p, teamSize: p.teamSize===size ? '' : size }))}
                      style={{ padding:'7px 14px', border:`1px solid ${form.teamSize===size ? T.blue : T.rule}`, background: form.teamSize===size ? 'rgba(26,53,232,0.07)' : 'transparent', color: form.teamSize===size ? T.blue : T.ink2, fontSize:12, fontFamily:T.mono, cursor:'pointer' }}>
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {errMsg && <p style={{ fontSize:11, color:'#c0392b', marginBottom:10 }}>{errMsg}</p>}
            <button onClick={handleSubmit} disabled={status==='loading'}
              style={{ width:'100%', padding:13, background: status==='loading' ? T.ink2 : T.blue, color:T.paper, border:'none', fontSize:13, fontWeight:500, cursor: status==='loading' ? 'default' : 'pointer', fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em' }}>
              {status==='loading' ? 'Saving…' : 'Get Early Access →'}
            </button>
            <p style={{ fontSize:10, color:T.ink2, marginTop:10, textAlign:'center', letterSpacing:'0.04em' }}>No spam. No pitch deck. Just a heads-up when we're ready.</p>
          </>
        )}
      </div>
    </div>
  );
}

// ─── MARQUEE ──────────────────────────────────────────────────────────────────
const MARQUEE_ITEMS = ['TechFlow AI','DataMinds','DesignStack','CloudScale','Ligma Labs','Mossy','Indri AI','Frame Zero','Kettle','Spool'];

function Marquee() {
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div style={{ display:'flex', overflow:'hidden', whiteSpace:'nowrap', borderBottom:`1px solid ${T.rule}`, background:'rgba(255,255,255,0.25)' }}>
      <style>{`@keyframes huntMarquee { to { transform: translateX(-50%); } }`}</style>
      <div style={{ display:'inline-flex', animation:'huntMarquee 40s linear infinite' }}>
        {items.map((item, i) => (
          <div key={i} style={{ padding:'18px 32px', fontFamily:T.display, fontSize:20, letterSpacing:'-0.01em', borderRight:`1px solid ${T.rule}`, color:T.ink, display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ width:6, height:6, background:T.blue, borderRadius:'50%', display:'inline-block', flexShrink:0 }}/>
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── NAV ──────────────────────────────────────────────────────────────────────
function Nav({ mode, onSignIn, onRecruiterSignIn, navigate }) {
  const isStudent = mode === 'candidate';
  const navLinkStyle = { color:T.ink, textDecoration:'none', fontSize:11, textTransform:'uppercase', letterSpacing:'0.08em', fontFamily:T.mono, transition:'color 0.15s', cursor:'pointer' };
  return (
    <nav style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 28px', borderBottom:`1px solid ${T.rule}`, background:'rgba(242,240,232,0.84)', backdropFilter:'blur(10px)', WebkitBackdropFilter:'blur(10px)', position:'sticky', top:0, zIndex:50, transition:'background 0.2s, box-shadow 0.2s, backdrop-filter 0.2s' }}>
      <div style={{ display:'flex', alignItems:'center', gap:12, flex:'0 0 auto' }}>
        <HuntLogo height={28} bg={T.paper}/>
      </div>
      {/* Absolutely centred links */}
      <div style={{ position:'absolute', left:'50%', transform:'translateX(-50%)', display:'flex', gap:22, whiteSpace:'nowrap' }}>
        <a href="#how" style={navLinkStyle} onMouseEnter={e=>e.currentTarget.style.color=T.blue} onMouseLeave={e=>e.currentTarget.style.color=T.ink}>How it works</a>
        <a href="#roles-sec" style={navLinkStyle} onMouseEnter={e=>e.currentTarget.style.color=T.blue} onMouseLeave={e=>e.currentTarget.style.color=T.ink}>Roles</a>
        <a href="#why" style={navLinkStyle} onMouseEnter={e=>e.currentTarget.style.color=T.blue} onMouseLeave={e=>e.currentTarget.style.color=T.ink}>Why HUNT</a>
        <a href="#faq" style={navLinkStyle} onMouseEnter={e=>e.currentTarget.style.color=T.blue} onMouseLeave={e=>e.currentTarget.style.color=T.ink}>FAQ</a>
        <button onClick={() => navigate('/about')} style={{ ...navLinkStyle, background:'transparent', border:'none', padding:0 }} onMouseEnter={e=>e.currentTarget.style.color=T.blue} onMouseLeave={e=>e.currentTarget.style.color=T.ink}>About</button>
      </div>
      <div style={{ display:'flex', gap:10, alignItems:'center', flex:'0 0 auto' }}>
        <button onClick={isStudent ? onSignIn : onRecruiterSignIn}
          style={{ background:'transparent', color:T.ink, border:`1px solid ${T.ink}`, padding:'7px 14px', fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer', transition:'background 0.15s, color 0.15s' }}
          onMouseEnter={e=>{ e.currentTarget.style.background=T.ink; e.currentTarget.style.color=T.paper; }}
          onMouseLeave={e=>{ e.currentTarget.style.background='transparent'; e.currentTarget.style.color=T.ink; }}>
          Login
        </button>
        <button onClick={isStudent ? onSignIn : () => {}}
          style={{ background:T.blue, color:T.paper, border:`1px solid ${T.blue}`, padding:'7px 0', width:160, fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer', transition:'transform 0.15s, box-shadow 0.15s', textAlign:'center' }}
          onMouseEnter={e=>{ e.currentTarget.style.transform='translate(-2px,-2px)'; e.currentTarget.style.boxShadow=`4px 4px 0 ${T.ink}`; }}
          onMouseLeave={e=>{ e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='none'; }}>
          {isStudent ? 'Create Profile →' : 'Post a Role →'}
        </button>
      </div>
    </nav>
  );
}

// ─── HERO (CENTRED) ───────────────────────────────────────────────────────────
function Hero({ mode, onSignIn, onPreBook, onFounder }) {
  const isStudent = mode === 'candidate';
  return (
    <section style={{ padding:'72px 28px 64px', textAlign:'center', position:'relative' }}>
      {/* top corners only — no bottom corners, no border between hero and demo */}
      {[['tl','top:16px;left:16px;border-right:0;border-bottom:0'],['tr','top:16px;right:16px;border-left:0;border-bottom:0']].map(([k,s])=>(
        <div key={k} style={{ position:'absolute', width:14, height:14, border:`1.5px solid ${T.blue}`, ...Object.fromEntries(s.split(';').map(r=>r.split(':').map(v=>v.trim())).filter(p=>p[0])) }}/>
      ))}
      <div style={{ fontSize:11, color:T.ink2, textTransform:'uppercase', letterSpacing:'0.14em', fontFamily:T.mono, marginBottom:28, display:'flex', alignItems:'center', justifyContent:'center', gap:10 }}>
        <span style={{ width:20, height:1, background:T.ink2, display:'inline-block' }}/>
        {isStudent ? 'Where skills speak louder than credentials' : 'Save time and reduce hiring uncertainty'}
        <span style={{ width:20, height:1, background:T.ink2, display:'inline-block' }}/>
      </div>
      <h1 style={{ fontFamily:T.display, fontSize:'clamp(48px,7.5vw,112px)', fontWeight:500, lineHeight:0.9, letterSpacing:'-0.04em', color:T.ink, margin:'0 0 28px', marginLeft:'auto', marginRight:'auto', display:'inline-block', whiteSpace:'nowrap' }}>
        Hiring, <em style={{ fontStyle:'italic', color:T.blue }}>disassembled.</em>
      </h1>
      <p style={{ fontSize:20, lineHeight:1.7, color:T.ink2, maxWidth:'min(820px,88vw)', margin:'0 auto 14px', fontFamily:T.mono }}>
        {isStudent ? (
          <><span style={{ background:T.hl, padding:'0 3px', color:T.ink }}>Get hired on what you can actually build</span>{' — not the resume, not the college, not the LinkedIn theatre. You ship proof. Companies read output. The '}<span style={{ background:T.hl, padding:'0 3px', color:T.ink }}>paperwork gets skipped.</span></>
        ) : (
          <><span style={{ background:T.hl, padding:'0 3px', color:T.ink }}>Stop reviewing 400 applications to hire one candidate.</span>{' HUNT lets startups '}<span style={{ background:T.hl, padding:'0 3px', color:T.ink }}>hire</span>{' skilled candidates '}<span style={{ background:T.hl, padding:'0 3px', color:T.ink }}>without touching a resume</span>{' — you get a shortlist of 6, ranked by skill, ready to review in 48 hours.'}</>
        )}
      </p>
      {isStudent && (
        <p style={{ fontSize:16, lineHeight:1.65, color:T.ink2, maxWidth:'min(700px,82vw)', margin:'0 auto 36px', fontFamily:T.mono }}>
          Build your Hunt Score through real projects, skills, and assessments. Let startups discover what you can actually do.
        </p>
      )}
      {!isStudent && <div style={{ marginBottom:36 }}/>}
      <div style={{ display:'flex', gap:12, flexWrap:'wrap', justifyContent:'center', marginBottom:28 }}>
        {isStudent ? (
          <>
            <button onClick={onSignIn}
              style={{ ...css.btn(), fontSize:13 }}
              onMouseEnter={e=>{ e.currentTarget.style.transform='translate(-2px,-2px)'; e.currentTarget.style.boxShadow=`4px 4px 0 ${T.ink}`; }}
              onMouseLeave={e=>{ e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='none'; }}>
              Create Your Profile →
            </button>
            <a href="#roles-sec"
              style={{ ...css.btn('ghost'), fontSize:13 }}
              onMouseEnter={e=>{ e.currentTarget.style.transform='translate(-2px,-2px)'; e.currentTarget.style.boxShadow=`4px 4px 0 ${T.blue}`; }}
              onMouseLeave={e=>{ e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='none'; }}>
              Find Startup Opportunities
            </a>
          </>
        ) : (
          <>
            <button onClick={onPreBook}
              style={{ ...css.btn(), fontSize:13 }}
              onMouseEnter={e=>{ e.currentTarget.style.transform='translate(-2px,-2px)'; e.currentTarget.style.boxShadow=`4px 4px 0 ${T.ink}`; }}
              onMouseLeave={e=>{ e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='none'; }}>
              Post a Role →
            </button>
            <button onClick={onFounder}
              style={{ ...css.btn('ghost'), fontSize:13 }}
              onMouseEnter={e=>{ e.currentTarget.style.transform='translate(-2px,-2px)'; e.currentTarget.style.boxShadow=`4px 4px 0 ${T.blue}`; }}
              onMouseLeave={e=>{ e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='none'; }}>
              Talk to the Founder
            </button>
          </>
        )}
      </div>
      <div style={{ fontSize:11, color:T.ink2, textTransform:'uppercase', letterSpacing:'0.1em', fontFamily:T.mono }}>
        {isStudent ? 'Skills-first internship matching · Always free for students' : '48hr shortlist · 6 candidates max · Skill-first, always'}
      </div>
    </section>
  );
}

// ─── STATS BAR ────────────────────────────────────────────────────────────────
function Stats({ mode }) {
  const isStudent = mode === 'candidate';
  const items = isStudent
    ? [{ n:'5',   unit:'/wk',  label:'Applications per week' },
       { n:'40',  unit:'%+',   label:'Interview rate' },
       { n:'50',  unit:' max', label:'Applicants per role' },
       { n:'₹0',  unit:'',     label:'Always free for students' }]
    : [{ n:'6',   unit:' max', label:'Candidates per role' },
       { n:'48',  unit:'h',    label:'Shortlist turnaround' },
       { n:'₹0',  unit:'',     label:'During early access' },
       { n:'0',   unit:'',     label:'Resumes you need to read' }];
  return (
    <div className="hunt-section-enter" style={{ paddingTop:40, paddingBottom:40, borderBottom:`1px solid ${T.rule}` }}>
      <div className="hunt-stagger" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)' }}>
        {items.map((s, i) => (
          <div key={i} className="hunt-reveal" style={{ textAlign:'center', padding:'0 20px', borderRight: i < 3 ? `1px solid ${T.rule}` : 'none' }}>
            <div style={{ fontFamily:T.display, fontSize:'clamp(48px,5.5vw,80px)', fontWeight:500, letterSpacing:'-0.04em', lineHeight:1, color:T.ink, marginBottom:10 }}>
              {s.n}<span style={{ fontSize:'0.45em', color:T.ink2, letterSpacing:'-0.02em' }}>{s.unit}</span>
            </div>
            <div style={{ fontSize:11, color:T.ink2, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.1em', lineHeight:1.4 }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── PROBLEM ──────────────────────────────────────────────────────────────────
// Minimal SVG icon components — no emoji, clean geometric
const ProblemIcons = {
  Resume: () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="1" width="14" height="16" rx="1" stroke="currentColor" strokeWidth="1.2"/><line x1="5" y1="5" x2="13" y2="5" stroke="currentColor" strokeWidth="1"/><line x1="5" y1="8" x2="13" y2="8" stroke="currentColor" strokeWidth="1"/><line x1="5" y1="11" x2="9" y2="11" stroke="currentColor" strokeWidth="1"/></svg>,
  Clock:  () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.2"/><polyline points="9,5 9,9 12,11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>,
  Lock:   () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="3" y="8" width="12" height="9" rx="1" stroke="currentColor" strokeWidth="1.2"/><path d="M6 8V6a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.2"/><circle cx="9" cy="12" r="1.2" fill="currentColor"/></svg>,
  Cross:  () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.2"/><line x1="6" y1="6" x2="12" y2="12" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/><line x1="12" y1="6" x2="6" y2="12" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>,
  Chart:  () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="10" width="3" height="6" stroke="currentColor" strokeWidth="1.2"/><rect x="7.5" y="6" width="3" height="10" stroke="currentColor" strokeWidth="1.2"/><rect x="13" y="3" width="3" height="13" stroke="currentColor" strokeWidth="1.2"/></svg>,
  Mail:   () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="4" width="14" height="10" rx="1" stroke="currentColor" strokeWidth="1.2"/><polyline points="2,4 9,10 16,4" stroke="currentColor" strokeWidth="1.2"/></svg>,
  Stack:  () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="3" width="14" height="3" rx="0.5" stroke="currentColor" strokeWidth="1.2"/><rect x="2" y="8" width="14" height="3" rx="0.5" stroke="currentColor" strokeWidth="1.2"/><rect x="2" y="13" width="14" height="3" rx="0.5" stroke="currentColor" strokeWidth="1.2"/></svg>,
  Search: () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="8" cy="8" r="5" stroke="currentColor" strokeWidth="1.2"/><line x1="12" y1="12" x2="16" y2="16" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>,
  Cal:    () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="3" width="14" height="13" rx="1" stroke="currentColor" strokeWidth="1.2"/><line x1="2" y1="7" x2="16" y2="7" stroke="currentColor" strokeWidth="1"/><line x1="6" y1="1" x2="6" y2="5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/><line x1="12" y1="1" x2="12" y2="5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>,
  Repeat: () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M3 9a6 6 0 0 1 6-6h4l-2-2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/><path d="M15 9a6 6 0 0 1-6 6H5l2 2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>,
  Cash:   () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="1" y="5" width="16" height="10" rx="1" stroke="currentColor" strokeWidth="1.2"/><circle cx="9" cy="10" r="2.5" stroke="currentColor" strokeWidth="1"/><line x1="4" y1="10" x2="4" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="14" y1="10" x2="14" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  Shrug:  () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.2"/><path d="M4 14c0-3 2-5 5-5s5 2 5 5" stroke="currentColor" strokeWidth="1.2"/><line x1="1" y1="9" x2="4" y2="11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/><line x1="17" y1="9" x2="14" y2="11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>,
};

// ─── PROBLEM PANEL 4 ANIMATIONS (top-level so hooks work) ───────────────────
const PROFILE_CARDS = [
  { name:'Aditi Rao',     role:'Frontend Engineer'  },
  { name:'Mohit Verma',   role:'Backend Developer'  },
  { name:'Sana Iqbal',    role:'Data Analyst'       },
  { name:'Kabir Anand',   role:'ML Engineer'        },
  { name:'Neha Joshi',    role:'Product Designer'   },
  { name:'Yusuf Sheikh',  role:'DevOps Intern'      },
];

function problemPanelMotion(motion) {
  if (!motion) return null;

  if (motion.type === 'pile') {
    const rows = [...motion.rows, ...motion.rows, ...motion.rows];
    return (
      <div className="problem-motion problem-motion-pile" aria-hidden="true">
        <div className="problem-pile-stream">
          {rows.map((row, idx) => (
            <div key={idx} className="problem-profile-pill">
              <span className="problem-pill-icon">{String(idx + 1).padStart(2, '0')}</span>
              <span className="problem-pill-copy"><strong>{row}</strong><small>{idx % 2 === 0 ? 'NO SIGNAL FOUND' : 'WAITING IN STACK'}</small></span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (motion.type === 'profile') {
    const cards = [...PROFILE_CARDS, ...PROFILE_CARDS, ...PROFILE_CARDS];
    return (
      <div className="problem-motion problem-motion-profile" aria-hidden="true">
        <div className="problem-profile-stream">
          {cards.map((c, idx) => (
            <div key={idx} className="problem-resume-card">
              <span className="problem-resume-avatar">{c.name.split(' ').map(n=>n[0]).join('')}</span>
              <span className="problem-resume-namewrap">
                <strong>{c.name}</strong>
                <small>{c.role}</small>
              </span>
              <span className="problem-resume-right">
                <span className="problem-resume-no">#{String(idx % PROFILE_CARDS.length + 1).padStart(3,'0')}</span>
                <span className="problem-resume-status">Pending</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (motion.type === 'timer') {
    return (
      <div className="problem-motion problem-motion-timer" aria-hidden="true">
        <svg viewBox="0 0 120 120" width="80" height="80" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ filter:'drop-shadow(0 3px 10px rgba(10,10,15,0.13)) drop-shadow(0 1px 2px rgba(10,10,15,0.08))' }}>
          <circle cx="60" cy="64" r="44" fill="white" stroke="rgba(10,10,15,0.10)" strokeWidth="1.5"/>
          <circle cx="60" cy="64" r="44" stroke="rgba(10,10,15,0.14)" strokeWidth="1.5" strokeDasharray="276.5" strokeDashoffset="276.5" strokeLinecap="round" transform="rotate(-90 60 64)" style={{ animation:'timerSweep 8s linear infinite' }}/>
          {Array.from({length:12},(_,k)=>{
            const a=(k/12)*Math.PI*2-Math.PI/2, r1=k%3===0?35:38, r2=42;
            return <line key={k} x1={60+r1*Math.cos(a)} y1={64+r1*Math.sin(a)} x2={60+r2*Math.cos(a)} y2={64+r2*Math.sin(a)} stroke="rgba(10,10,15,0.18)" strokeWidth={k%3===0?1.5:0.8}/>;
          })}
          <rect x="54" y="14" width="12" height="5" rx="2" fill="rgba(10,10,15,0.10)"/>
          <rect x="57" y="19" width="6" height="3" rx="1" fill="rgba(10,10,15,0.08)"/>
          <rect x="102" y="46" width="6" height="3" rx="1.5" fill="rgba(10,10,15,0.08)"/>
          <line x1="60" y1="64" x2="60" y2="36" stroke="rgba(10,10,15,0.35)" strokeWidth="1.5" strokeLinecap="round" style={{ transformOrigin:'60px 64px', animation:'timerMinute 8s linear infinite' }}/>
          <line x1="60" y1="64" x2="60" y2="26" stroke="rgba(10,10,15,0.65)" strokeWidth="1" strokeLinecap="round" style={{ transformOrigin:'60px 64px', animation:'timerSecond 1.6s linear infinite' }}/>
          <circle cx="60" cy="64" r="2.5" fill="rgba(10,10,15,0.45)"/>
        </svg>
        <div style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:8, color:'rgba(10,10,15,0.20)', letterSpacing:'0.14em', textTransform:'uppercase', marginTop:5 }}>
          screening…
        </div>
      </div>
    );
  }

  if (motion.type === 'typing') {
    return (
      <div className="problem-motion problem-motion-typing" aria-hidden="true">
        <svg width="92" height="72" viewBox="0 0 92 72" xmlns="http://www.w3.org/2000/svg"
          style={{ filter:'drop-shadow(0 3px 10px rgba(10,10,15,0.13)) drop-shadow(0 1px 2px rgba(10,10,15,0.08))' }}>
          <defs>
            <linearGradient id="bubbleGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF"/>
              <stop offset="100%" stopColor="#EDEBE3"/>
            </linearGradient>
            <radialGradient id="dotGrad" cx="35%" cy="28%" r="80%">
              <stop offset="0%" stopColor="#6B83FF"/>
              <stop offset="100%" stopColor="#1A35E8"/>
            </radialGradient>
          </defs>
          {/* chat bubble body, with tail */}
          <path
            d="M18 6 H74 a10 10 0 0 1 10 10 V38 a10 10 0 0 1 -10 10 H40 L24 60 V48 H18 a10 10 0 0 1 -10 -10 V16 a10 10 0 0 1 10 -10 Z"
            fill="url(#bubbleGrad)" stroke="rgba(10,10,15,0.09)" strokeWidth="1"
          />
          {/* subtle top highlight for glassy 3D pop */}
          <path
            d="M20 9 H72 a7 7 0 0 1 7 7 v3 H13 v-3 a7 7 0 0 1 7 -7 Z"
            fill="rgba(255,255,255,0.55)"
          />
          {/* three bouncing dots */}
          {[0, 1, 2].map(i => (
            <circle
              key={i}
              cx={34 + i * 14}
              cy="27"
              r="5"
              fill="url(#dotGrad)"
              style={{
                animation: 'typingDotBounce 1.3s ease-in-out infinite',
                animationDelay: `${i * 0.16}s`,
                transformOrigin: `${34 + i * 14}px 27px`,
              }}
            />
          ))}
        </svg>
        <div style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:8, color:'rgba(10,10,15,0.20)', letterSpacing:'0.14em', textTransform:'uppercase', marginTop:6 }}>
          awaiting reply…
        </div>
      </div>
    );
  }
  if (motion.type === 'grid') return <GitHubGrid/>;
  if (motion.type === 'progress') return <ProgressReset/>;
  return null;
}


function GitHubGrid() {
  const COLS = 15, ROWS = 7;
  const cells = React.useMemo(() =>
    Array.from({length: ROWS * COLS}, () =>
      Math.random() > 0.35 ? Math.floor(Math.random()*3)+1 : 0
    ), []);
  const total = ROWS * COLS;
  return (
    <div className="problem-motion problem-motion-grid" aria-hidden="true">
      <div style={{ display:'flex', flexDirection:'column', gap:3 }}>
        {Array.from({length:ROWS}, (_, r) => (
          <div key={r} style={{ display:'flex', gap:3 }}>
            {Array.from({length:COLS}, (_, c) => {
              const idx = r * COLS + c;
              const intensity = cells[idx];
              const delay = (idx / total) * 4;
              const bg = intensity === 3 ? '#1A7A4A'
                       : intensity === 2 ? '#2EAD6A'
                       : intensity === 1 ? 'rgba(46,173,106,0.45)'
                       : 'rgba(10,10,15,0.06)';
              return (
                <div key={c} className="grid-cell"
                  style={{
                    width:10, height:10, borderRadius:2, background:bg,
                    animationDelay:`${delay.toFixed(2)}s`,
                    boxShadow: intensity > 0
                      ? '0 1px 0 rgba(10,10,15,0.18), 0 2px 6px rgba(10,10,15,0.14), inset 0 1px 0 rgba(255,255,255,0.22)'
                      : 'inset 0 1px 2px rgba(10,10,15,0.08)',
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div style={{ fontFamily:'"JetBrains Mono", monospace', fontSize:9, color:'rgba(10,10,15,0.22)', letterSpacing:'0.12em', textTransform:'uppercase', marginTop:10 }}>
        147 contributions · unseen
      </div>
    </div>
  );
}

function ProgressReset() {
  const stages = ['Screening…','Shortlisting…','Interviewing…'];
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStage(s => (s+1) % stages.length), 1600);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="problem-motion problem-motion-progress" aria-hidden="true">
      <div style={{ width:'100%' }}>
        <div style={{ fontFamily:'"JetBrains Mono", monospace', fontSize:9, color:'rgba(10,10,15,0.32)', letterSpacing:'0.12em', textTransform:'uppercase', marginBottom:10, height:14, transition:'opacity 0.3s' }}>
          {stages[stage]}
        </div>
        {/* track */}
        <div style={{ height:6, background:'rgba(10,10,15,0.06)', borderRadius:4, overflow:'hidden', boxShadow:'inset 0 1px 3px rgba(10,10,15,0.10)' }}>
          {/* fill */}
         <div className="progress-bar-fill" style={{
      height:'100%', borderRadius:4,
      background:'linear-gradient(90deg, #9DB7FF 0%, #1A35E8 55%, #0052FF 100%)',
      boxShadow:'0 2px 8px rgba(26,53,232,0.35), 0 1px 3px rgba(26,53,232,0.22), inset 0 1px 0 rgba(255,255,255,0.35)',
    }}/>
        </div>
        <div className="progress-reset-label" style={{ fontFamily:'"JetBrains Mono", monospace', fontSize:8.5, color:'rgba(214,40,40,0.55)', letterSpacing:'0.12em', textTransform:'uppercase', marginTop:8 }}>
          starting over
        </div>
      </div>
    </div>
  );
}

function ProblemLeadIn({ mode }) {
  const isStudent = mode === 'candidate';
  return (
    <div style={{ padding:'26px 28px', textAlign:'center', background:T.paper2, borderBottom:`1px solid ${T.rule}` }}>
      <div style={{ display:'inline-flex', alignItems:'center', gap:14 }}>
        <span style={{ width:32, height:1, background:T.ink2, opacity:0.4, display:'inline-block' }}/>
        <span style={{ fontSize:11, color:T.ink2, textTransform:'uppercase', letterSpacing:'0.14em', fontFamily:T.mono }}>
          {isStudent ? "But first, here's what you're up against" : "But first, here's what's slowing you down"}
        </span>
        <span style={{ width:32, height:1, background:T.ink2, opacity:0.4, display:'inline-block' }}/>
      </div>
    </div>
  );
}

function Problem({ mode }) {
  const isStudent = mode === 'candidate';
  const panelMotions = [
    { type:'profile' },
    null,
    isStudent ? { type:'typing' } : { type:'timer' },
    isStudent ? { type:'grid' } : { type:'progress' },
  ];

  // ── Random candidate profile cards for panel index 1 (Credential filter) ──

  const renderProblemPanelMotion = (i) => problemPanelMotion(panelMotions[i]);
  const problemBoxes = isStudent
    ? [
        {
          kicker:'APPLICATION LOOP',
          title:'Resume pile',
          body:'Real projects sit behind resumes, forms, and filters that never read the work.',
          Icon: ProblemIcons.Resume,
          chips:['Resume #247','200 applications','2 replies'],
        },
        {
          kicker:'SIGNAL LOST',
          title:'Credential filter',
          body:'College names and shortcuts become the screen before your output gets a chance.',
          Icon: ProblemIcons.Lock,
          chips:['Tier-1 only','CGPA: 7.8','screened out'],
        },
        {
          kicker:'NO FEEDBACK',
          title:'Silent rejection',
          body:'Rejections arrive without reasons, so every application feels like starting from zero.',
          Icon: ProblemIcons.Mail,
          chips:['0 callbacks','no reason','try again'],
        },
        {
          kicker:'NO PORTFOLIO SIGNAL',
          title:'Work unseen',
          body:'The proof that should set you apart gets reduced to a line item nobody opens.',
          Icon: ProblemIcons.Chart,
          chips:['projects ignored','resume != ability','no feedback loop'],
        },
      ]
    : [
        {
          kicker:'INBOX FLOOD',
          title:'Resume flood',
          body:'A role goes live and the resume pile grows faster than your team can read it.',
          Icon: ProblemIcons.Stack,
          chips:['400 resumes','one afternoon','no shortlist'],
        },
        {
          kicker:'WEAK SIGNAL',
          title:'Guesswork screen',
          body:'Keywords and calls do not prove whether someone can actually build what you need.',
          Icon: ProblemIcons.Search,
          chips:['wrong fit','resume != skill','no proof'],
        },
        {
          kicker:'TIME COST',
          title:'Weeks lost',
          body:'Weeks disappear before you know who is real, who is ready, and who can ship.',
          Icon: ProblemIcons.Cal,
          chips:['2-3 weeks','wrong hire','start over'],
        },
        {
          kicker:'RESTART LOOP',
          title:'Back to zero',
          body:'When the shortlist fails, the team repeats the same process with the same weak signals.',
          Icon: ProblemIcons.Repeat,
          chips:['repeat screening','missed signal','team delay'],
        },
      ];

  return (
    <section style={{ borderBottom:`1px solid ${T.rule}` }}>
      <div style={css.sectionHead}><span>The Problem</span></div>
      <style>{`
        @keyframes chipFloat0 { 0%,100%{transform:translateY(0px)} 50%{transform:translateY(-10px)} }
        @keyframes chipFloat1 { 0%,100%{transform:translateY(-5px)} 50%{transform:translateY(7px)} }
        @keyframes chipFloat2 { 0%,100%{transform:translateY(-3px)} 50%{transform:translateY(9px)} }
        @keyframes chipFloat3 { 0%,100%{transform:translateY(5px)} 50%{transform:translateY(-7px)} }
        @keyframes problemPanelIn { from{opacity:0;transform:translateY(26px)} to{opacity:1;transform:translateY(0)} }
        @keyframes problemPanelScan { 0%{transform:translateX(-130%) skewX(-12deg);opacity:0} 35%{opacity:1} 100%{transform:translateX(170%) skewX(-12deg);opacity:0} }
        @keyframes problemChipIn { from{opacity:0;transform:translateX(-10px)} to{opacity:1;transform:translateX(0)} }
        .problem-box-card { animation:problemPanelIn 0.75s cubic-bezier(0.22,1,0.36,1) both; transition:transform 0.28s cubic-bezier(0.22,1,0.36,1), background 0.28s, box-shadow 0.28s; }
        .problem-box-card:nth-child(1){animation-delay:0s}.problem-box-card:nth-child(2){animation-delay:0.08s}.problem-box-card:nth-child(3){animation-delay:0.16s}.problem-box-card:nth-child(4){animation-delay:0.24s}
        .problem-box-card:hover { transform:translateY(-6px); background:rgba(255,255,255,0.26)!important; box-shadow:0 18px 40px rgba(10,10,15,0.08); }
        .problem-chip-row { animation:problemChipIn 0.5s cubic-bezier(0.22,1,0.36,1) both; }
        .problem-chip-row:nth-child(1){animation-delay:0.18s}.problem-chip-row:nth-child(2){animation-delay:0.28s}.problem-chip-row:nth-child(3){animation-delay:0.38s}
        @keyframes problemPileFlow { from{transform:translateY(-34%)} to{transform:translateY(0)} }
        @keyframes timerSecond { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes timerMinute { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes timerSweep  { from{stroke-dashoffset:276.5} to{stroke-dashoffset:0} }

        /* Panel 4 candidate — GitHub grid going dark */
        @keyframes cellDim {
          0%,40%   { opacity:1; filter:saturate(1); }
          60%,100% { opacity:0.12; filter:saturate(0); }
        }
        @keyframes cellRevive {
          0%,5%    { opacity:0.12; filter:saturate(0); }
          20%,100% { opacity:1; filter:saturate(1); }
        }
        .problem-motion-grid {
          position:absolute!important; left:0; right:0; bottom:52px;
          z-index:0; pointer-events:none;
          display:flex; flex-direction:column; align-items:center; gap:0;
        }
        .grid-cell {
          animation: cellDim 5s ease-in-out infinite alternate;
        }

        /* Panel 4 startup — progress bar reset */
        @keyframes progressFill {
          0%           { width:0%;   opacity:1; }
          72%          { width:90%;  opacity:1; }
          80%          { width:90%;  opacity:1; }
          88%,100%     { width:0%;   opacity:0.5; }
        }
        @keyframes progressReset {
          0%,74%   { opacity:0; transform:translateY(4px); }
          82%,92%  { opacity:1; transform:translateY(0); }
          100%     { opacity:0; transform:translateY(-2px); }
        }
        @keyframes stageLabel {
          0%,5%    { content:''; }
          6%,29%   { opacity:1; }
          30%,59%  { opacity:1; }
          60%,79%  { opacity:1; }
          80%,100% { opacity:0; }
        }
        .problem-motion-progress {
          position:absolute!important; left:20px; right:20px; bottom:52px;
          z-index:0; pointer-events:none;
          display:flex; flex-direction:column; align-items:flex-start;
        }
        .progress-bar-fill {
          animation: progressFill 5s cubic-bezier(0.4,0,0.2,1) infinite;
        }
        .progress-reset-label {
          animation: progressReset 5s ease-in-out infinite;
        }
        @keyframes problemProfileFlow { from{transform:translateY(0)} to{transform:translateY(-50%)} }
        .problem-motion { position:absolute!important; inset:70px 22px 86px; z-index:0!important; pointer-events:none; overflow:hidden; opacity:0.95; }
        .problem-motion-pile { inset:68px 26px 44%; -webkit-mask-image:linear-gradient(180deg, #000 0%, #000 48%, transparent 100%); mask-image:linear-gradient(180deg, #000 0%, #000 48%, transparent 100%); }
        .problem-pile-stream { display:flex; flex-direction:column; gap:12px; animation:problemPileFlow 8s linear infinite; }
        .problem-profile-pill { min-height:56px; display:flex; align-items:center; gap:14px; padding:0 18px; border:1px solid rgba(10,10,15,0.06); background:rgba(255,255,255,0.74); color:rgba(10,10,15,0.54); font-family:${T.mono}; box-shadow:0 16px 34px rgba(10,10,15,0.06); backdrop-filter:blur(4px); }
        .problem-pill-icon { width:34px; height:34px; display:flex; align-items:center; justify-content:center; border-radius:9px; background:rgba(10,10,15,0.05); color:rgba(10,10,15,0.42); font-size:10px; font-weight:700; flex:0 0 auto; }
        .problem-pill-copy { display:flex; flex-direction:column; gap:4px; text-align:left; min-width:0; }
        .problem-pill-copy strong { font-size:11px; letter-spacing:0.03em; color:rgba(10,10,15,0.56); white-space:nowrap; }
        .problem-pill-copy small { font-size:9px; color:rgba(42,42,53,0.28); letter-spacing:0.04em; white-space:nowrap; }

        /* Panel 1 — Resume pile: candidate cards scrolling bottom to top */
        .problem-motion-profile {
          inset:44% 32px 68px;
          -webkit-mask-image:linear-gradient(0deg, transparent 0%, rgba(0,0,0,0.5) 18%, #000 42%, #000 58%, rgba(0,0,0,0.5) 82%, transparent 100%);
          mask-image:linear-gradient(0deg, transparent 0%, rgba(0,0,0,0.5) 18%, #000 42%, #000 58%, rgba(0,0,0,0.5) 82%, transparent 100%);
        }
        .problem-profile-stream { display:flex; flex-direction:column; gap:8px; animation:problemProfileFlow 11s linear infinite; }
        .problem-resume-card {
          display:flex; align-items:center; gap:10px;
          padding:9px 12px;
          border:1px solid rgba(10,10,15,0.06);
          border-radius:10px;
          background:rgba(255,255,255,0.92);
          box-shadow:0 2px 0 rgba(10,10,15,0.06), 0 6px 16px rgba(10,10,15,0.10), 0 1px 3px rgba(10,10,15,0.08);
          font-family:${T.mono};
          width:100%;
        }
        .problem-resume-avatar {
          width:28px; height:28px; flex:0 0 auto;
          border-radius:50%;
          background:rgba(26,53,232,0.10);
          border:1px solid rgba(26,53,232,0.18);
          color:#1A35E8;
          font-size:9px; font-weight:700;
          display:flex; align-items:center; justify-content:center;
          letter-spacing:0.02em;
        }
        .problem-resume-namewrap { display:flex; flex-direction:column; gap:1px; min-width:0; flex:1; }
        .problem-resume-namewrap strong { font-size:10px; color:rgba(10,10,15,0.70); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; letter-spacing:0.01em; }
        .problem-resume-namewrap small { font-size:8px; color:rgba(42,42,53,0.40); white-space:nowrap; letter-spacing:0.03em; text-transform:uppercase; }
        .problem-resume-right { display:flex; flex-direction:column; align-items:flex-end; gap:3px; flex:0 0 auto; }
        .problem-resume-no { font-size:8px; color:rgba(42,42,53,0.35); letter-spacing:0.05em; font-family:${T.mono}; }
        .problem-resume-status {
          font-size:7.5px; padding:2px 7px;
          border-radius:20px;
          border:1px solid rgba(201,162,39,0.35);
          background:rgba(201,162,39,0.08);
          color:#A07800;
          text-transform:uppercase; letter-spacing:0.06em; white-space:nowrap;
        }

        /* Panel 3 student — typing indicator that fades in, bounces, then vanishes */
          @keyframes typingDotBounce {
            0%, 60%, 100% { transform: translateY(0); opacity: 0.55; }
            30%           { transform: translateY(-4px); opacity: 1; }
          }
          @keyframes typingCycle {
            0%   { opacity: 0; transform: translateY(4px); }
            10%  { opacity: 1; transform: translateY(0); }
            60%  { opacity: 1; transform: translateY(0); }
            75%  { opacity: 0; transform: translateY(-4px); }
            100% { opacity: 0; transform: translateY(-4px); }
          }
          .problem-motion-typing {
            position: absolute !important;
            top: 30px; right: 30px; left: auto; bottom: auto;
            z-index: 0; pointer-events: none;
            display: flex; flex-direction: column; align-items: center; gap: 4px;
            animation: typingCycle 4.5s ease-in-out infinite;
          }
          .problem-motion-timer {
            position: absolute !important;
            top: 20px;
            right: 20px;
            left: auto;
            bottom: auto;
            z-index: 0;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
          }
          @media(max-width:900px){ .problem-box-layout{grid-template-columns:1fr!important} .problem-box-card{grid-column:auto!important;grid-row:auto!important;min-height:260px!important;border-right:none!important;border-bottom:1px solid ${T.rule}!important} }
      `}</style>
      <div style={{ position:'relative', padding:'64px 28px 56px', minHeight:340, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', textAlign:'center', overflow:'hidden' }}>

        {/* Centre content */}
        <div className="hunt-reveal" style={{ position:'relative', zIndex:1, maxWidth:680, margin:'0 auto' }}>
          <div style={{ fontSize:10, color:T.blue, letterSpacing:'0.14em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:20 }}>
            {isStudent ? 'The candidate reality' : 'The recruiter reality'}
          </div>
          <h2 style={{ fontFamily:T.display, fontSize:'clamp(32px,4.5vw,60px)', fontWeight:500, letterSpacing:'-0.03em', margin:'0 0 22px', lineHeight:1.05, color:T.ink }}>
            {isStudent
              ? <>Your next opportunity<br/>shouldn't depend on<br/><em style={{ fontStyle:'italic', color:T.blue }}>a piece of paper.</em></>
              : <>Hiring is<br/><em style={{ fontStyle:'italic', color:T.blue }}>broken.</em></>}
          </h2>
          <p style={{ fontSize:14, color:T.ink2, lineHeight:1.7, fontFamily:T.mono, margin:'0 0 28px' }}>
            {isStudent
              ? <>You built real things. Yet you send <span style={{ color:T.blue, fontWeight:500 }}>200 applications</span>, get <span style={{ color:T.blue, fontWeight:500 }}>2 replies</span>, and no explanation — just a system that rewards your <span style={{ color:T.ink, fontWeight:500 }}>college name over your code.</span></>
              : <>You post a role. <span style={{ color:T.blue, fontWeight:500 }}>400 resumes arrive.</span> You spend <span style={{ color:T.blue, fontWeight:500 }}>2–3 weeks</span> screening — and still end up with the wrong hire. <span style={{ color:T.ink, fontWeight:500 }}>No proof of skill. No signal.</span></>}
          </p>
          <div style={{ display:'flex', gap:8, justifyContent:'center', flexWrap:'wrap' }}>
            {(isStudent
              ? ['No portfolio of outcomes','College name > your code','Resume ≠ ability','No feedback loop']
              : ['Resume ≠ skill proof','No signal','Time wasted','Wrong hires']).map(tag => (
              <span key={tag} style={{ fontSize:10, padding:'5px 12px', border:`1px solid ${T.rule}`, fontFamily:T.mono, color:T.ink2, letterSpacing:'0.06em', textTransform:'uppercase' }}>{tag}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="problem-box-layout" style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', borderTop:`1px solid ${T.rule}` }}>
        {problemBoxes.map(({ kicker, title, body, Icon, chips }, i) => (
          <div
            key={title}
            className="problem-box-card"
            style={{
              minHeight:(i === 1 || i === 2) ? 240 : 320,
              padding: i === 3 ? '0' : '20px 20px 18px',
              borderRight:i === 3 ? 'none' : `1px solid ${T.rule}`,
              borderBottom:i === 1 ? `1px solid ${T.rule}` : 'none',
              position:'relative',
              overflow:'hidden',
              background:i % 2 === 1 ? 'rgba(255,255,255,0.16)' : 'transparent',
              gridColumn:i === 0 ? 1 : i === 3 ? 3 : 2,
              gridRow:i === 0 || i === 3 ? '1 / span 2' : 'auto',
              display: i === 3 ? 'flex' : 'block',
              flexDirection: i === 3 ? 'column' : undefined,
              justifyContent: i === 3 ? 'flex-end' : undefined,
            }}
          >
            {renderProblemPanelMotion(i)}
            <div style={{ padding: i === 3 ? '20px 20px 18px' : '0' }}>
            <div style={{ fontSize:9, color:T.blue, textTransform:'uppercase', letterSpacing:'0.12em', fontFamily:T.mono, marginBottom:22 }}>
              {kicker}
            </div>
            {!(i === 1 || i === 2) && (
              <div style={{ position: i === 3 ? 'static' : 'absolute', top:18, right:18, width:24, height:24, display:'flex', alignItems:'center', justifyContent: i === 3 ? 'flex-start' : 'center', color:T.blue, marginBottom: i === 3 ? 10 : 0 }}>
                <Icon/>
              </div>
            )}
            <h3 style={{ fontFamily:T.display, fontSize:'clamp(16px,1.6vw,22px)', lineHeight:1.1, letterSpacing:'-0.02em', fontWeight:500, color:T.ink, margin:'0 0 8px' }}>
              {title}
            </h3>
            <p style={{ fontFamily:T.mono, fontSize:11, lineHeight:1.55, color:T.ink2, margin:0, maxWidth:260, paddingBottom:(i === 1) ? 60 : (i === 2 && isStudent) ? 60 : 0 }}>
              {body}
            </p>
            {/* Panel 0 inline chips */}
            {i === 0 && (
              <div style={{ marginTop:10, display:'flex', flexDirection:'column', gap:4 }}>
                {chips.map((chip, j) => (
                  <div key={chip} style={{ display:'flex', alignItems:'center', gap:6, fontFamily:T.mono, fontSize:8.5, textTransform:'uppercase', letterSpacing:'0.07em', color: j===0 ? T.ink : 'rgba(42,42,53,0.45)' }}>
                    <span style={{ width:3, height:3, borderRadius:'50%', background: j===0 ? T.ink : 'rgba(42,42,53,0.3)', flexShrink:0, display:'inline-block' }}/>
                    {chip}
                  </div>
                ))}
              </div>
            )}
            {/* Panel 3 inline chips */}
            {i === 3 && (
              <div style={{ marginTop:10, display:'flex', flexDirection:'column', gap:4 }}>
                {chips.map((chip, j) => (
                  <div key={chip} style={{ display:'flex', alignItems:'center', gap:6, fontFamily:T.mono, fontSize:8.5, textTransform:'uppercase', letterSpacing:'0.07em', color: j===0 ? T.ink : 'rgba(42,42,53,0.45)' }}>
                    <span style={{ width:3, height:3, borderRadius:'50%', background: j===0 ? T.ink : 'rgba(42,42,53,0.3)', flexShrink:0, display:'inline-block' }}/>
                    {chip}
                  </div>
                ))}
              </div>
            )}
            {/* Startup panel 2 (Weeks lost) — chips inline under body, above clock */}
            {i === 2 && !isStudent && (
              <div style={{ marginTop:10, display:'flex', flexDirection:'column', gap:4 }}>
                {chips.map((chip, j) => (
                  <div key={chip} style={{ display:'flex', alignItems:'center', gap:6, fontFamily:T.mono, fontSize:8.5, textTransform:'uppercase', letterSpacing:'0.07em', color: j===0 ? T.ink : 'rgba(42,42,53,0.45)' }}>
                    <span style={{ width:3, height:3, borderRadius:'50%', background: j===0 ? T.ink : 'rgba(42,42,53,0.3)', flexShrink:0, display:'inline-block' }}/>
                    {chip}
                  </div>
                ))}
              </div>
            )}
            <div style={{ position: i === 3 ? 'static' : 'absolute', left:20, right:20, bottom:18, display:'flex', flexDirection:'column', gap:7 }}>
              {(i !== 0 && i !== 3 && !(i === 2 && !isStudent)) && chips.map((chip, j) => (
                <div
                  key={chip}
                  className="problem-chip-row"
                  style={{
                    display:'flex', alignItems:'center', gap:7,
                    color:j === 0 ? T.ink : 'rgba(42,42,53,0.48)',
                    fontFamily:T.mono, fontSize:8.5,
                    textTransform:'uppercase', letterSpacing:'0.06em',
                  }}
                >
                  {!(i === 1 || i === 2) && (
                    <span style={{ color:T.blue, display:'flex', flexShrink:0 }}><Icon/></span>
                  )}
                  <span>{chip}</span>
                </div>
              ))}
            </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── HOW IT WORKS — tab auto-advance ─────────────────────────────────────────

const FIXED_PANEL_HEIGHT = 620;
 
function HowItWorks({ mode }) {
  const isStudent = mode === 'candidate';
 
  const steps = isStudent
    ? [{ n:'01', title:'Build', body:'Create your profile. Link your GitHub, showcase real projects, and complete skill assessments.', img:'/images/step-build.png' },
       { n:'02', title:'Get Scored', body:'Hunt evaluates your skills, projects, and growth — and builds your Hunt Score. Not on your college.', img:'/images/step-scored.png' },
       { n:'03', title:'Get Matched', body:'Startups see your Hunt Score and project evidence against their open roles. You show up where you\'re actually a fit.', img:'/images/step-matched.png' },
       { n:'04', title:'Get Hired', body:'Interview, get hired, skip the pile of 400 other applicants. Your placement updates your profile — so you keep getting better matches.', img:'/images/step-hired.png' }]
    : [{ n:'01', title:'Post', body:'Post a real brief — not a JD. We auto-spec it with the stack, scope, and deadline.', img:null },
       { n:'02', title:'Match', body:'Hunt scores every candidate against your role — based on projects, skills, and assessments. Not pretty resumes and hard filters.', img:null },
       { n:'03', title:'Review', body:'Get a ranked shortlist of top candidates. Each with a Hunt Score, skill score, project evidence, and match breakdown.', img:null },
       { n:'04', title:'Hire', body:'Interview, hire, done. Post-placement ratings update both profiles — so the system gets smarter every time.', img:null }];
 
  const kicker   = isStudent ? 'Show your work. Get found.' : 'Post a role. We match you.';
  const headline = isStudent
    ? <>Four moves.<br/><em style={{ fontStyle:'italic', color:T.blue }}>No theatre.</em></>
    : <>Post a role.<br/><em style={{ fontStyle:'italic', color:T.blue }}>Meet your shortlist.</em></>;
  const subtext  = isStudent
    ? 'Build your profile, get scored on real work, and get matched to roles you actually fit — no resumes, no gatekeeping.'
    : 'Tell us what you need, let Hunt do the screening, and walk away with a ranked shortlist — not a stack of resumes.';
 
  const DURATION = 4000;
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const timerRef = useRef(null);
  const progRef = useRef(null);
  const startRef = useRef(null);
 
  const goTo = (i) => {
    setActive(i);
    setProgress(0);
    setAnimKey(k => k+1);
    startRef.current = Date.now();
  };
 
  useEffect(() => {
    if (paused) { clearInterval(timerRef.current); clearInterval(progRef.current); return; }
    startRef.current = Date.now();
    setProgress(0);
    progRef.current = setInterval(() => {
      const elapsed = Date.now() - startRef.current;
      setProgress(Math.min(100, (elapsed / DURATION) * 100));
    }, 32);
    timerRef.current = setTimeout(() => {
      setActive(a => { const next = (a+1) % steps.length; setAnimKey(k=>k+1); setProgress(0); startRef.current=Date.now(); return next; });
    }, DURATION);
    return () => { clearTimeout(timerRef.current); clearInterval(progRef.current); };
  }, [active, paused, steps.length]);
 
  return (
    <section style={{ borderBottom:`1px solid ${T.rule}` }} id="how">
      <style>{`
        @keyframes howPanelIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes howGlowDrift1 {
          0%   { transform: translate(-6%, -4%) scale(1); }
          50%  { transform: translate(6%, 8%) scale(1.15); }
          100% { transform: translate(-6%, -4%) scale(1); }
        }
        @keyframes howGlowDrift2 {
          0%   { transform: translate(4%, 6%) scale(1); }
          50%  { transform: translate(-8%, -6%) scale(1.1); }
          100% { transform: translate(4%, 6%) scale(1); }
        }
        .how-panel-enter { animation: howPanelIn 0.45s cubic-bezier(0.22,1,0.36,1) forwards; }
      `}</style>
 
      <div style={css.sectionHead}><span>How It Works</span><span>Sheet 03 / 05</span></div>
 
      {/* ── INTRO BAND (separate section, sits ABOVE the steps/image area) ── */}
      <div style={{ padding:'56px 28px 44px', borderBottom:`1px solid ${T.rule}`, textAlign:'center' }}>
        <div style={{ fontSize:10, color:T.blue, letterSpacing:'0.14em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:18 }}>
          {kicker}
        </div>
        <h2 style={{ fontFamily:T.display, fontSize:'clamp(38px,5.5vw,64px)', fontWeight:500, letterSpacing:'-0.03em', margin:'0 auto 18px', lineHeight:1.04, maxWidth:720 }}>
          {headline}
        </h2>
        <p style={{ fontSize:16, color:T.ink2, lineHeight:1.7, fontFamily:T.mono, margin:'0 auto', maxWidth:520 }}>
          {subtext}
        </p>
      </div>
 
      {/* ── STEPS SECTION: left = 4 points only, right = fixed-size visual ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr' }}>
 
        {/* LEFT: numbered steps, click to jump — no heading here anymore */}
        <div style={{ borderRight:`1px solid ${T.rule}`, height:FIXED_PANEL_HEIGHT, display:'flex', flexDirection:'column', justifyContent:'space-evenly' }}>
          {steps.map((step, i) => (
            <div key={i}
              onClick={() => { goTo(i); setPaused(false); }}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              style={{ padding:'34px 44px', cursor:'pointer', borderTop: i===0 ? 'none' : `1px solid ${T.rule}`, opacity: active===i ? 1 : 0.4, transition:'opacity 0.4s cubic-bezier(0.22,1,0.36,1)' }}>
              <div style={{ fontSize:11, color:T.blue, fontFamily:T.mono, letterSpacing:'0.14em', textTransform:'uppercase', marginBottom:10 }}>STEP {step.n}</div>
              <div style={{ fontFamily:T.display, fontSize:28, fontWeight:500, letterSpacing:'-0.02em', color:T.ink, lineHeight:1.1, marginBottom: active===i ? 14 : 0 }}>{step.title}</div>
              {active===i && (
                <p style={{ margin:'0 0 20px 0', color:T.ink2, fontSize:16, lineHeight:1.7, fontFamily:T.mono, maxWidth:440 }}>{step.body}</p>
              )}
              {active===i && (
                <div style={{ height:3, background:`rgba(26,53,232,0.12)`, borderRadius:1, overflow:'hidden' }}>
                  <div style={{ height:'100%', width:`${progress}%`, background:T.blue, borderRadius:1, transition:'width 0.05s linear' }}/>
                </div>
              )}
            </div>
          ))}
        </div>
 
        {/* RIGHT: fixed-size visual panel — height never changes between steps */}
        {/* RIGHT: fixed-size visual panel — height never changes between steps */}
        <div
          style={{ height:FIXED_PANEL_HEIGHT, width:'100%', position:'relative', display:'flex', alignItems:'center', justifyContent:'center', padding:'40px', overflow:'hidden', background:'#F2F0E8', boxSizing:'border-box' }}
          onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div style={{ position:'absolute', inset:'-20%', background:'radial-gradient(60% 55% at 35% 30%, rgba(190,205,255,0.95) 0%, rgba(157,183,255,0.55) 35%, transparent 72%)', animation:'howGlowDrift1 14s ease-in-out infinite', willChange:'transform', pointerEvents:'none' }}/>
          <div style={{ position:'absolute', inset:'-20%', background:'radial-gradient(55% 50% at 75% 80%, rgba(26,53,232,0.28) 0%, rgba(157,183,255,0.15) 40%, transparent 75%)', animation:'howGlowDrift2 17s ease-in-out infinite', willChange:'transform', pointerEvents:'none' }}/>
          <div key={animKey} className="how-panel-enter" style={{ position:'relative', zIndex:1, width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center' }}>
            {steps[active].img ? (
              <img
                src={steps[active].img}
                alt={steps[active].title}
                style={{ maxWidth:'100%', maxHeight:'100%', width:'auto', height:'auto', objectFit:'contain', display:'block' }}
              />
            ) : (
              <div style={{ textAlign:'center', padding:56, border:`1px solid ${T.rule}`, width:'100%', height:'100%', boxSizing:'border-box', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
                <div style={{ marginBottom:32 }}>
                  {active===0 && (
                    <svg width="120" height="120" viewBox="0 0 80 80"><rect x="8" y="8" width="64" height="64" fill="none" stroke={T.blue} strokeWidth="1.5"/><rect x="18" y="18" width="44" height="44" fill="none" stroke={T.blue} strokeWidth="0.5" strokeOpacity="0.4"/><line x1="40" y1="8" x2="40" y2="18" stroke={T.blue} strokeWidth="1" strokeDasharray="3 3"/><line x1="40" y1="62" x2="40" y2="72" stroke={T.blue} strokeWidth="1" strokeDasharray="3 3"/><line x1="8" y1="40" x2="18" y2="40" stroke={T.blue} strokeWidth="1" strokeDasharray="3 3"/><line x1="62" y1="40" x2="72" y2="40" stroke={T.blue} strokeWidth="1" strokeDasharray="3 3"/><circle cx="40" cy="40" r="10" fill="rgba(26,53,232,0.1)" stroke={T.blue} strokeWidth="1.5"/><text x="40" y="44" textAnchor="middle" fontSize="10" fill={T.blue} fontFamily="monospace">91</text></svg>
                  )}
                  {active===1 && (
                    <svg width="120" height="120" viewBox="0 0 80 80"><rect x="10" y="20" width="60" height="8" rx="1" fill="none" stroke={T.blue} strokeWidth="1.5"/><rect x="10" y="36" width="45" height="8" rx="1" fill="none" stroke={T.blue} strokeWidth="1.5"/><rect x="10" y="36" width="45" height="8" rx="1" fill="rgba(26,53,232,0.15)" stroke="none"/><rect x="10" y="52" width="25" height="8" rx="1" fill="none" stroke={T.blue} strokeWidth="1.5"/><text x="10" y="14" fontSize="8" fill={T.blue} fontFamily="monospace" letterSpacing="1">HUNT SCORE</text><text x="72" y="28" fontSize="8" fill={T.ink2} fontFamily="monospace" textAnchor="end">40%</text><text x="57" y="44" fontSize="8" fill={T.ink2} fontFamily="monospace" textAnchor="end">28%</text></svg>
                  )}
                  {active===2 && (
                    <svg width="120" height="120" viewBox="0 0 80 80"><circle cx="40" cy="40" r="28" fill="none" stroke={T.blue} strokeWidth="1.5" strokeDasharray="4 4"/><circle cx="40" cy="40" r="18" fill="rgba(26,53,232,0.06)" stroke={T.blue} strokeWidth="1"/><circle cx="40" cy="40" r="6" fill={T.blue}/><line x1="40" y1="12" x2="40" y2="22" stroke={T.blue} strokeWidth="2"/><line x1="62" y1="28" x2="56" y2="34" stroke={T.blue} strokeWidth="1.5"/><line x1="65" y1="50" x2="57" y2="46" stroke={T.blue} strokeWidth="1.5"/></svg>
                  )}
                  {active===3 && (
                    <svg width="120" height="120" viewBox="0 0 80 80"><rect x="20" y="25" width="40" height="30" rx="2" fill="none" stroke={T.blue} strokeWidth="1.5"/><line x1="20" y1="35" x2="60" y2="35" stroke={T.blue} strokeWidth="0.5"/><circle cx="52" cy="55" r="12" fill="rgba(46,173,106,0.15)" stroke="#2EAD6A" strokeWidth="1.5"/><path d="M46 55 l4 4 l8-8" stroke="#2EAD6A" strokeWidth="2" fill="none" strokeLinecap="round"/><text x="40" y="32" textAnchor="middle" fontSize="7" fill={T.blue} fontFamily="monospace">OFFER</text></svg>
                  )}
                </div>
                <div style={{ fontSize:11, color:T.blue, letterSpacing:'0.18em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:10 }}>FIG_{steps[active].n} — {steps[active].title.toUpperCase()}</div>
                <div style={{ fontSize:13, color:T.ink2, fontFamily:T.mono }}>Add image to /public/images/</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── INTERACTIVE STUDENT DEMO ────────────────────────────────────────────────
const DEMO_JOBS = [
  { id:'j1', company:'TechFlow AI', logo:'TF', role:'Backend Engineering Intern', stipend:'₹25,000', location:'Remote', duration:'1-3 months', skills:['NODE.JS','POSTGRESQL','REST APIs'], applicants:'23/50', match:88, comp:'Low', breakdown:{ 'Required Skill Match':38, 'Experience Fit':15, 'Consistency Score':9, 'Project Relevance':22 } },
  { id:'j2', company:'DesignStack', logo:'DS', role:'Full Stack Developer Intern', stipend:'₹20,000', location:'Mumbai', duration:'3 months', skills:['REACT','NODE.JS','MONGODB'], applicants:'12/50', match:84, comp:'Low', breakdown:{ 'Required Skill Match':35, 'Experience Fit':15, 'Consistency Score':8, 'Project Relevance':20 } },
  { id:'j3', company:'DataMinds', logo:'DM', role:'ML Engineering Intern', stipend:'₹30,000', location:'Bangalore', duration:'6 months', skills:['PYTHON','ML','SQL'], applicants:'45/50', match:61, comp:'High', breakdown:{ 'Required Skill Match':26, 'Experience Fit':15, 'Consistency Score':4, 'Project Relevance':14 } },
];

function StudentInteractiveDemo() {
  const [tab, setTab] = useState('explore');
  const [offersTab, setOffersTab] = useState('APPLICATIONS');
  const [selectedJob, setSelectedJob] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [toast, setToast] = useState(null);
  const [hasOffer, setHasOffer] = useState(false);
  const [offerPulse, setOfferPulse] = useState(false);
  const huntScore = 64;

  const showToast = (msg, color = '#1A7A4A') => {
    setToast({ msg, color });
    setTimeout(() => setToast(null), 2800);
  };

  const handleApply = (job) => {
    if (appliedJobs.find(j => j.id === job.id)) return;
    setAppliedJobs(prev => [...prev, { ...job, status:'SENT', appliedAt:'Just now' }]);
    setSelectedJob(null);
    showToast(`Applied to ${job.role} ✓`);
    // After 3s switch to home, after 5s show offer
    setTimeout(() => { setTab('home'); setOffersTab('APPLICATIONS'); }, 500);
    setTimeout(() => {
      setHasOffer(true);
      setOfferPulse(true);
      setTimeout(() => setOfferPulse(false), 2000);
    }, 4000);
  };

  const D = { // dark theme tokens
    bg:     '#0C0B09',
    surface:'#131210',
    border: 'rgba(255,255,255,0.08)',
    text:   'rgba(255,255,255,0.85)',
    muted:  'rgba(255,255,255,0.38)',
    blue:   '#1A35E8',
    green:  '#2EAD6A',
    amber:  '#C9A227',
  };

  const tabBtn = (id, label, badge) => (
    <button key={id} onClick={() => { setTab('home'); setOffersTab(id); }}
      style={{ padding:'10px 0', fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', background:'transparent', border:'none', cursor:'pointer', color: offersTab===id ? D.text : D.muted, borderBottom: offersTab===id ? `2px solid ${D.blue}` : '2px solid transparent', transition:'all 0.2s', display:'flex', alignItems:'center', gap:6 }}>
      {label}
      {badge && <span style={{ background: offerPulse ? D.green : D.blue, color:'#fff', fontSize:9, fontWeight:700, padding:'1px 6px', borderRadius:10, transition:'background 0.5s' }}>{badge}</span>}
    </button>
  );

  return (
    <div style={{ background:D.bg, fontFamily:T.mono, position:'relative', borderRadius:0, minHeight:580 }}>
      <style>{`
        @keyframes demoToast { from{opacity:0;transform:translateY(-10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes demoSlideIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
        @keyframes demoFadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes offerPop { 0%{transform:scale(1)} 50%{transform:scale(1.04)} 100%{transform:scale(1)} }
      `}</style>

      {/* Toast */}
      {toast && (
        <div style={{ position:'absolute', top:16, left:'50%', transform:'translateX(-50%)', zIndex:99, padding:'10px 20px', background:toast.color, color:'#fff', fontSize:12, fontFamily:T.mono, borderRadius:4, whiteSpace:'nowrap', animation:'demoToast 0.3s ease', pointerEvents:'none', boxShadow:'0 4px 20px rgba(0,0,0,0.4)' }}>
          {toast.msg}
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'200px 1fr', height:'100%', minHeight:580 }}>

        {/* Sidebar */}
        <div style={{ background:'#0f0e0c', borderRight:`1px solid ${D.border}`, display:'flex', flexDirection:'column', padding:'20px 0' }}>
          {/* Logo + score */}
          <div style={{ padding:'0 16px 20px', borderBottom:`1px solid ${D.border}` }}>
            <div style={{ fontSize:13, fontWeight:700, letterSpacing:'0.14em', color:D.text, marginBottom:2 }}>▲ HUNT</div>
            <div style={{ fontSize:9, color:D.muted, letterSpacing:'0.1em' }}>v0.4-BETA</div>
          </div>
          {/* User */}
          <div style={{ padding:'14px 16px', borderBottom:`1px solid ${D.border}` }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
              <div style={{ width:28, height:28, background:D.blue, display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:700, color:'#fff', borderRadius:2 }}>PS</div>
              <div>
                <div style={{ fontSize:11, color:D.text, fontWeight:500 }}>Purav Sharma</div>
                <div style={{ fontSize:9, color:D.muted, textTransform:'uppercase', letterSpacing:'0.08em' }}>Student</div>
              </div>
            </div>
            <div style={{ background:'#1a1916', border:`1px solid ${D.border}`, padding:'8px 10px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div>
                <div style={{ fontSize:9, color:D.muted, letterSpacing:'0.1em', textTransform:'uppercase' }}>▲ Hunt Score</div>
                <div style={{ fontSize:9, color:D.muted }}>STRONG</div>
              </div>
              <div style={{ fontFamily:T.display, fontSize:26, fontWeight:700, color:D.blue, letterSpacing:'-0.03em' }}>{huntScore}</div>
            </div>
          </div>
          {/* Nav */}
          <div style={{ padding:'12px 0', flex:1 }}>
            {[['explore','EXPLORE'],['home','HOME']].map(([id, label]) => (
              <button key={id} onClick={() => setTab(id)}
                style={{ width:'100%', padding:'10px 16px', textAlign:'left', background: tab===id ? 'rgba(26,53,232,0.12)' : 'transparent', border:'none', borderLeft: tab===id ? `2px solid ${D.blue}` : '2px solid transparent', color: tab===id ? D.text : D.muted, fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.1em', cursor:'pointer', display:'flex', alignItems:'center', gap:10, transition:'all 0.15s' }}>
                <span style={{ fontSize:13 }}>{id==='explore'?'⊕':'⌂'}</span> {label}
              </button>
            ))}
          </div>
          <div style={{ padding:'14px 16px', borderTop:`1px solid ${D.border}` }}>
            <div style={{ fontSize:9, color:D.muted, textTransform:'uppercase', letterSpacing:'0.08em' }}>PS · Purav Sharma</div>
            <div style={{ fontSize:9, color:D.muted, marginTop:2 }}>STUDENT</div>
          </div>
        </div>

        {/* Main content */}
        <div style={{ position:'relative', overflow:'hidden' }}>

          {/* ── EXPLORE TAB ── */}
          {tab === 'explore' && (
            <div style={{ padding:'24px', animation:'demoFadeIn 0.3s ease' }}>
              <div style={{ fontFamily:T.display, fontSize:22, fontWeight:500, color:D.text, marginBottom:4, letterSpacing:'-0.01em' }}>
                Opportunities <em style={{ fontStyle:'italic', color:D.muted }}>for you.</em>
              </div>
              {/* Search bar */}
              <div style={{ display:'flex', alignItems:'center', gap:10, background:'#1a1916', border:`1px solid ${D.border}`, padding:'8px 14px', marginBottom:16, marginTop:12 }}>
                <span style={{ color:D.muted, fontSize:13 }}>⌕</span>
                <span style={{ fontSize:11, color:D.muted, fontFamily:T.mono }}>search roles, companies, skills…</span>
              </div>
              <div style={{ fontSize:9, color:D.muted, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:12 }}>{DEMO_JOBS.length} Opportunities</div>
              {/* Job cards grid */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                {DEMO_JOBS.map(job => {
                  const applied = appliedJobs.find(j => j.id === job.id);
                  return (
                    <div key={job.id} onClick={() => setSelectedJob(job)}
                      style={{ background:'#1a1916', border:`1px solid ${selectedJob?.id===job.id ? D.blue : D.border}`, padding:'14px', cursor:'pointer', transition:'border-color 0.2s', position:'relative' }}>
                      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:8 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <div style={{ width:24, height:24, background:D.blue, display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, fontWeight:700, color:'#fff', flexShrink:0 }}>{job.logo}</div>
                          <div>
                            <div style={{ fontSize:9, color:D.muted, textTransform:'uppercase', letterSpacing:'0.08em' }}>{job.company}</div>
                            <div style={{ fontSize:12, color:D.text, fontWeight:500, lineHeight:1.2 }}>{job.role}</div>
                          </div>
                        </div>
                        <div style={{ fontFamily:T.display, fontSize:18, fontWeight:700, color: job.match>=75?D.green:D.amber, letterSpacing:'-0.02em', flexShrink:0 }}>{job.match}<span style={{ fontSize:10 }}>%</span></div>
                      </div>
                      {/* Match bar */}
                      <div style={{ height:2, background:'rgba(255,255,255,0.08)', marginBottom:10, borderRadius:1, overflow:'hidden' }}>
                        <div style={{ height:'100%', width:`${job.match}%`, background: job.match>=75 ? D.green : D.amber, borderRadius:1 }}/>
                      </div>
                      <div style={{ display:'flex', gap:12, fontSize:9, color:D.muted, marginBottom:8 }}>
                        <span>⚑ {job.stipend}</span><span>⊙ {job.location}</span>
                      </div>
                      <div style={{ display:'flex', gap:5, flexWrap:'wrap', marginBottom:8 }}>
                        {job.skills.map(s => <span key={s} style={{ fontSize:8, padding:'2px 7px', border:`1px solid ${D.border}`, color:D.muted, fontFamily:T.mono, letterSpacing:'0.06em' }}>• {s}</span>)}
                      </div>
                      <div style={{ fontSize:9, color:D.muted }}>{job.applicants} applicants · <span style={{ color: job.comp==='Low' ? D.green : D.amber }}>{job.comp} comp</span></div>
                      {applied && <div style={{ position:'absolute', top:8, right:8, fontSize:8, padding:'2px 7px', background:'rgba(46,173,106,0.15)', border:`1px solid ${D.green}`, color:D.green, letterSpacing:'0.06em' }}>APPLIED</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── HOME TAB ── */}
          {tab === 'home' && (
            <div style={{ padding:'24px', animation:'demoFadeIn 0.3s ease' }}>
              <div style={{ fontSize:10, color:D.muted, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:4 }}>▲ HOME</div>
              <div style={{ fontFamily:T.display, fontSize:22, fontWeight:500, color:D.text, marginBottom:20, letterSpacing:'-0.01em' }}>
                Welcome back, <em style={{ fontStyle:'italic' }}>Purav.</em>
              </div>

              {/* Profile completion card */}
              {appliedJobs.length === 0 && (
                <div style={{ background:'#1a1916', border:`1px solid ${D.border}`, padding:'16px', marginBottom:20 }}>
                  <div style={{ fontSize:10, color:D.muted, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:8 }}>▲ IMPORTANT TASKS · 1</div>
                  <div style={{ fontSize:12, color:D.text, fontWeight:500, marginBottom:4 }}>Complete your profile</div>
                  <div style={{ fontSize:11, color:D.muted, marginBottom:10 }}>You're 80% done — finish to improve match scores.</div>
                  <div style={{ fontSize:9, color:D.muted, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:6 }}>PROGRESS · <span style={{ color:D.blue }}>80%</span></div>
                  <div style={{ height:3, background:'rgba(255,255,255,0.08)', borderRadius:1, overflow:'hidden' }}>
                    <div style={{ height:'100%', width:'80%', background:D.blue, borderRadius:1 }}/>
                  </div>
                </div>
              )}

              {/* Applications tabs */}
              <div style={{ display:'flex', gap:24, borderBottom:`1px solid ${D.border}`, marginBottom:16 }}>
                {[['APPLICATIONS','APPLICATIONS'],['OFFERS','OFFERS', hasOffer ? '1' : null],['ASSESSMENTS','ASSESSMENTS'],['SAVED','SAVED']].map(([id,label,badge]) => tabBtn(id,label,badge))}
              </div>

              {/* Applications list */}
              {offersTab === 'APPLICATIONS' && (
                <div>
                  {appliedJobs.length === 0 ? (
                    <div style={{ textAlign:'center', padding:'40px 20px', color:D.muted, fontSize:12 }}>
                      No applications yet —{' '}
                      <button onClick={() => setTab('explore')} style={{ background:'transparent', border:'none', color:D.blue, cursor:'pointer', fontSize:12, fontFamily:T.mono, textDecoration:'underline' }}>explore roles</button>
                    </div>
                  ) : (
                    <div>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr auto auto auto', gap:16, padding:'8px 0', fontSize:9, color:D.muted, textTransform:'uppercase', letterSpacing:'0.1em', borderBottom:`1px solid ${D.border}`, marginBottom:6 }}>
                        <span>Role</span><span>Applied</span><span>Status</span><span>Match</span>
                      </div>
                      {appliedJobs.map((job, i) => (
                        <div key={i} style={{ display:'grid', gridTemplateColumns:'1fr auto auto auto', gap:16, padding:'12px 0', borderBottom:`1px solid ${D.border}`, alignItems:'center', animation:'demoFadeIn 0.4s ease' }}>
                          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                            <div style={{ width:22, height:22, background:D.blue, display:'flex', alignItems:'center', justifyContent:'center', fontSize:8, fontWeight:700, color:'#fff' }}>{job.logo}</div>
                            <div>
                              <div style={{ fontSize:9, color:D.muted, textTransform:'uppercase', letterSpacing:'0.06em' }}>{job.company}</div>
                              <div style={{ fontSize:11, color:D.text }}>{job.role}</div>
                            </div>
                          </div>
                          <span style={{ fontSize:10, color:D.muted }}>{job.appliedAt}</span>
                          <span style={{ fontSize:9, padding:'2px 8px', background:'rgba(201,162,39,0.12)', border:`1px solid rgba(201,162,39,0.3)`, color:D.amber, letterSpacing:'0.06em' }}>⊙ {job.status}</span>
                          <span style={{ fontFamily:T.display, fontSize:15, color:D.green, fontWeight:600 }}>{job.match}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Offers tab */}
              {offersTab === 'OFFERS' && (
                <div style={{ animation:'demoFadeIn 0.35s ease' }}>
                  {!hasOffer ? (
                    <div style={{ textAlign:'center', padding:'40px 20px', color:D.muted, fontSize:12 }}>No offers yet.</div>
                  ) : (
                    <div style={{ background:'rgba(46,173,106,0.06)', border:`1px solid rgba(46,173,106,0.25)`, padding:'16px', animation: offerPulse ? 'offerPop 0.5s ease' : 'demoFadeIn 0.4s ease' }}>
                      <div style={{ fontSize:9, color:D.green, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:12, display:'flex', alignItems:'center', gap:6 }}>
                        <span>⚑</span> OFFER RECEIVED
                      </div>
                      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
                        <div style={{ width:28, height:28, background:'#333', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:'#fff' }}>T</div>
                        <div>
                          <div style={{ fontSize:9, color:D.muted, textTransform:'uppercase', letterSpacing:'0.08em' }}>TOODLERS</div>
                          <div style={{ fontSize:13, color:D.text, fontWeight:500 }}>Python Developer</div>
                          <div style={{ fontSize:9, color:D.muted, marginTop:2 }}>⚑ 25000/month · ⊙ Jaipur · ○ 3</div>
                        </div>
                      </div>
                      <div style={{ display:'flex', gap:8 }}>
                        <button onClick={() => showToast('Interview confirmed! 🎉', '#1A7A4A')} style={{ padding:'8px 16px', background:D.green, color:'#fff', border:'none', fontSize:10, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer' }}>⊙ ACCEPT OFFER</button>
                        <button style={{ padding:'8px 16px', background:'transparent', color:D.muted, border:`1px solid ${D.border}`, fontSize:10, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer' }}>REQUEST MORE TIME</button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {(offersTab === 'ASSESSMENTS' || offersTab === 'SAVED') && (
                <div style={{ textAlign:'center', padding:'40px 20px', color:D.muted, fontSize:12 }}>Nothing here yet.</div>
              )}
            </div>
          )}

          {/* ── JOB SIDEBAR ── */}
          {selectedJob && (
            <div style={{ position:'absolute', top:0, right:0, bottom:0, width:'55%', background:'#0f0e0c', borderLeft:`1px solid ${D.border}`, overflowY:'auto', animation:'demoSlideIn 0.3s cubic-bezier(0.22,1,0.36,1)', zIndex:10 }}>
              <div style={{ padding:'14px 16px', borderBottom:`1px solid ${D.border}`, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <div style={{ fontSize:9, color:D.muted, textTransform:'uppercase', letterSpacing:'0.1em' }}>▲ LISTING / #{selectedJob.id.toUpperCase()}</div>
                <div style={{ display:'flex', gap:10 }}>
                  <button onClick={() => setSelectedJob(null)} style={{ background:'transparent', border:'none', color:D.muted, cursor:'pointer', fontSize:16, lineHeight:1 }}>×</button>
                </div>
              </div>
              <div style={{ padding:'16px' }}>
                {/* Company + role */}
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
                  <div style={{ width:32, height:32, background:D.blue, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:'#fff' }}>{selectedJob.logo}</div>
                  <div>
                    <div style={{ fontSize:9, color:D.muted, textTransform:'uppercase', letterSpacing:'0.08em' }}>{selectedJob.company}</div>
                    <div style={{ fontFamily:T.display, fontSize:16, color:D.text, fontWeight:600, letterSpacing:'-0.01em' }}>{selectedJob.role}</div>
                  </div>
                </div>
                <div style={{ display:'flex', gap:8, marginBottom:14 }}>
                  <span style={{ fontSize:9, padding:'3px 8px', border:`1px solid ${D.border}`, color:D.muted, textTransform:'uppercase', letterSpacing:'0.06em' }}>PAID INTERNSHIP</span>
                  {appliedJobs.find(j=>j.id===selectedJob.id) && <span style={{ fontSize:9, padding:'3px 8px', border:`1px solid ${D.green}`, color:D.green, textTransform:'uppercase', letterSpacing:'0.06em' }}>✓ APPLIED</span>}
                </div>
                {/* Match score bar */}
                <div style={{ background:'#1a1916', border:`1px solid ${D.border}`, padding:'14px', marginBottom:14 }}>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:8 }}>
                    <div style={{ fontFamily:T.display, fontSize:32, fontWeight:700, color: selectedJob.match>=75?D.green:D.amber, letterSpacing:'-0.03em' }}>{selectedJob.match}<span style={{ fontSize:16 }}>%</span></div>
                    <div style={{ textAlign:'right' }}>
                      <div style={{ fontSize:10, color:D.green, fontWeight:500, textTransform:'uppercase', letterSpacing:'0.06em' }}>{selectedJob.comp} COMPETITION</div>
                      <div style={{ fontSize:9, color:D.muted }}>0/50 slots</div>
                    </div>
                  </div>
                  <div style={{ position:'relative', height:4, background:'rgba(255,255,255,0.08)', borderRadius:2, overflow:'hidden' }}>
                    <div style={{ position:'absolute', left:0, top:0, height:'100%', width:`${selectedJob.match}%`, background: selectedJob.match>=75?D.green:D.amber, borderRadius:2 }}/>
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize:8, color:D.muted, marginTop:4 }}>
                    <span>0</span><span>MATCH SCORE</span><span>100</span>
                  </div>
                </div>
                {/* Details grid */}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:1, marginBottom:14 }}>
                  {[['STIPEND',selectedJob.stipend],['DURATION',selectedJob.duration],['LOCATION',selectedJob.location],['OPEN SLOTS','1/50 slots']].map(([k,v])=>(
                    <div key={k} style={{ background:'#1a1916', border:`1px solid ${D.border}`, padding:'10px 12px' }}>
                      <div style={{ fontSize:8, color:D.muted, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:4 }}>{k}</div>
                      <div style={{ fontSize:12, color:D.text }}>{v}</div>
                    </div>
                  ))}
                </div>
                {/* Match breakdown */}
                <div style={{ marginBottom:16 }}>
                  <div style={{ fontSize:9, color:D.muted, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:10 }}>▲ MATCH BREAKDOWN</div>
                  {Object.entries(selectedJob.breakdown).map(([k,v]) => (
                    <div key={k} style={{ marginBottom:8 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', fontSize:10, color:D.muted, marginBottom:3 }}>
                        <span>{k}</span><span style={{ color:D.blue }}>{v}%</span>
                      </div>
                      <div style={{ height:2, background:'rgba(255,255,255,0.06)', borderRadius:1, overflow:'hidden' }}>
                        <div style={{ height:'100%', width:`${v}%`, background:D.blue, borderRadius:1 }}/>
                      </div>
                    </div>
                  ))}
                </div>
                {/* Apply button */}
                {!appliedJobs.find(j=>j.id===selectedJob.id) ? (
                  <button onClick={() => handleApply(selectedJob)}
                    style={{ width:'100%', padding:'12px', background:D.blue, color:'#fff', border:'none', fontSize:12, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.1em', cursor:'pointer', fontWeight:500 }}>
                    APPLY NOW →
                  </button>
                ) : (
                  <div style={{ width:'100%', padding:'12px', background:'rgba(46,173,106,0.1)', border:`1px solid ${D.green}`, color:D.green, fontSize:12, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.1em', textAlign:'center' }}>
                    ✓ APPLICATION SENT
                  </div>
                )}
                <div style={{ fontSize:10, color:D.muted, textAlign:'center', marginTop:10, lineHeight:1.6 }}>
                  Eligible to apply — you'll use 1 of your 5 weekly slots
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── RECRUITER INTERACTIVE DEMO ──────────────────────────────────────────────
const REC_ROLES = [
  { id:'r1', title:'Backend Engineering Intern', stipend:'₹25,000/mo', location:'Remote', duration:'3 months', skills:['Node.js','PostgreSQL','REST APIs','Git'], applicants:3, slots:50, live:true },
  { id:'r2', title:'Full Stack Developer Intern', stipend:'₹20,000/mo', location:'Mumbai', duration:'6 months', skills:['React','Node.js','MongoDB'], applicants:1, slots:50, live:true },
];
const REC_CANDIDATES = {
  r1:[
    { id:'c1', name:'Priya Sharma',  college:'VJTI Mumbai',    year:'3rd Year', score:88, status:null, skills:['Node.js','PostgreSQL','REST APIs','Git'], project:'E-commerce Dashboard · React + Node · Live on GitHub', github:'92 repos · 847 contributions', breakdown:{'Required Skill Match':38,'Experience Fit':15,'Consistency Score':9,'Project Relevance':22,'Tool Match':4} },
    { id:'c2', name:'Rahul Kumar',   college:'LNMIIT Jaipur',  year:'3rd Year', score:81, status:null, skills:['Node.js','Python','PostgreSQL'],           project:'API Gateway Service · FastAPI · Production deployed', github:'67 repos · 623 contributions', breakdown:{'Required Skill Match':33,'Experience Fit':15,'Consistency Score':9,'Project Relevance':20,'Tool Match':4} },
    { id:'c3', name:'Arjun Mehta',   college:'PES University', year:'4th Year', score:74, status:null, skills:['Node.js','REST APIs','Git'],               project:'Open-source CLI Tool · Node.js · 340 GitHub stars',  github:'48 repos · 401 contributions', breakdown:{'Required Skill Match':28,'Experience Fit':15,'Consistency Score':8,'Project Relevance':16,'Tool Match':7} },
  ],
  r2:[
    { id:'c4', name:'Sara Khan',   college:'IIT Bombay',   year:'3rd Year', score:92, status:null, skills:['React','Node.js','MongoDB','TypeScript'], project:'Design System Library · 500+ GitHub stars', github:'104 repos · 1200 contributions', breakdown:{'Required Skill Match':40,'Experience Fit':15,'Consistency Score':10,'Project Relevance':22,'Tool Match':5} },
    { id:'c5', name:'Dev Sharma',  college:'NIT Trichy',   year:'4th Year', score:79, status:null, skills:['React','MongoDB','CSS'],                  project:'SaaS Dashboard · React + Mongo',            github:'55 repos · 512 contributions', breakdown:{'Required Skill Match':32,'Experience Fit':15,'Consistency Score':7,'Project Relevance':20,'Tool Match':5} },
  ],
};

function RecruiterInteractiveDemo() {
  const W = { bg:'#F5F4F0', surface:'#FFFFFF', border:'rgba(10,10,15,0.1)', ink:'#0A0A0F', ink2:'#5A5A56', blue:'#1A35E8', green:'#1A7A4A', greenBg:'rgba(26,122,74,0.08)', amber:'#C9A227' };
  const [tab, setTab]             = useState('home');
  const [selectedRole, setRole]   = useState(null);
  const [selectedCand, setCand]   = useState(null);
  const [candStatus, setCandStatus] = useState({});
  const [huntSorting, setHuntSorting] = useState(false);
  const [huntSorted, setHuntSorted]   = useState(false);
  const [showPost, setShowPost]   = useState(false);
  const [toast, setToast]         = useState(null);
  const [newRole, setNewRole]     = useState({ title:'', stipend:'', location:'', skills:'' });
  const [roles, setRoles]         = useState(REC_ROLES);

  const showToast = (msg, color=W.green) => { setToast({msg,color}); setTimeout(()=>setToast(null),2500); };

  const openRole = (role) => {
    setRole(role); setTab('roles-detail');
    setCand(null); setHuntSorted(false); setHuntSorting(false);
  };

  const doHuntSort = () => {
    setHuntSorting(true); setHuntSorted(false);
    setTimeout(() => { setHuntSorting(false); setHuntSorted(true); showToast('HUNT Sort complete — top candidates ranked'); }, 2200);
  };

  const handleCandStatus = (cid, status) => {
    setCandStatus(p => ({ ...p, [cid]: status }));
    const msgs = { shortlist:'Shortlisted ✓', interview:'Interview request sent', hire:'Offer sent! 🎉', pass:'Passed on candidate' };
    showToast(msgs[status] || 'Done', status==='pass' ? W.amber : W.green);
  };

  const handlePostRole = () => {
    if (!newRole.title.trim()) return;
    const r = { id:`r${Date.now()}`, title:newRole.title, stipend:newRole.stipend||'TBD', location:newRole.location||'Remote', duration:'3 months', skills: newRole.skills.split(',').map(s=>s.trim()).filter(Boolean), applicants:0, slots:50, live:true };
    setRoles(prev => [...prev, r]);
    setShowPost(false); setNewRole({ title:'', stipend:'', location:'', skills:'' });
    showToast('Role posted! Matching candidates…');
    setTab('home');
  };

  const candidates = selectedRole ? (REC_CANDIDATES[selectedRole.id] || []) : [];
  const sorted = huntSorted ? [...candidates].sort((a,b)=>b.score-a.score) : candidates;
  const totalApplicants = roles.reduce((s,r)=>s+r.applicants,0);

  const navBtn = (id, label) => (
    <button key={id} onClick={() => { setTab(id); setRole(null); setCand(null); }}
      style={{ width:'100%', padding:'9px 16px', textAlign:'left', background: tab.startsWith(id) && id!=='home' || tab===id ? 'rgba(26,53,232,0.08)' : 'transparent', border:'none', borderLeft: (tab===id||tab.startsWith(id+'-')) ? `2px solid ${W.blue}` : '2px solid transparent', color: (tab===id||tab.startsWith(id+'-')) ? W.ink : W.ink2, fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.1em', cursor:'pointer', transition:'all 0.15s' }}>
      {label}
    </button>
  );

  const scoreColor = (s) => s>=85 ? W.green : s>=70 ? W.amber : '#888';

  return (
    <div style={{ background:W.bg, fontFamily:T.mono, position:'relative', minHeight:580 }}>
      <style>{`
        @keyframes recFadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        @keyframes recSlide{from{opacity:0;transform:translateX(16px)}to{opacity:1;transform:translateX(0)}}
        @keyframes huntSortLine{0%{width:0}100%{width:100%}}
        @keyframes huntSortPulse{0%,100%{opacity:0.4}50%{opacity:1}}
      `}</style>

      {/* Toast */}
      {toast && <div style={{ position:'absolute', top:14, left:'50%', transform:'translateX(-50%)', zIndex:99, padding:'9px 18px', background:toast.color, color:'#fff', fontSize:11, fontFamily:T.mono, whiteSpace:'nowrap', animation:'recFadeIn 0.3s ease', pointerEvents:'none', boxShadow:'0 4px 20px rgba(0,0,0,0.15)' }}>{toast.msg}</div>}

      {/* Post role modal */}
      {showPost && (
        <div style={{ position:'absolute', inset:0, background:'rgba(10,10,15,0.5)', zIndex:50, display:'flex', alignItems:'flex-start', justifyContent:'flex-end' }}>
          <div style={{ background:W.surface, width:'52%', height:'100%', padding:'24px', overflowY:'auto', animation:'recSlide 0.3s ease', boxShadow:'-4px 0 24px rgba(0,0,0,0.12)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
              <div>
                <div style={{ fontSize:9, color:W.ink2, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:4 }}>POST A ROLE</div>
                <div style={{ fontFamily:T.display, fontSize:18, fontWeight:500, color:W.ink, letterSpacing:'-0.01em', fontStyle:'italic' }}>Hire your next <em style={{ color:W.blue }}>intern.</em></div>
              </div>
              <button onClick={() => setShowPost(false)} style={{ background:'transparent', border:'none', fontSize:18, cursor:'pointer', color:W.ink2 }}>×</button>
            </div>
            {[['Role title *','title','Backend Engineering Intern'],['Stipend','stipend','₹25,000/month'],['Location','location','Remote / Mumbai'],['Required skills (comma-sep)','skills','Node.js, PostgreSQL, Git']].map(([label,key,ph])=>(
              <div key={key} style={{ marginBottom:14 }}>
                <div style={{ fontSize:9, color:W.ink2, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:5 }}>{label}</div>
                <input value={newRole[key]} onChange={e=>setNewRole(p=>({...p,[key]:e.target.value}))} placeholder={ph}
                  style={{ width:'100%', padding:'10px 12px', border:`1px solid ${W.border}`, background:W.bg, fontSize:12, fontFamily:T.mono, color:W.ink, outline:'none', boxSizing:'border-box' }}/>
              </div>
            ))}
            <button onClick={handlePostRole} style={{ width:'100%', padding:'12px', background:W.ink, color:'#fff', border:'none', fontSize:12, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.1em', cursor:'pointer', marginTop:8 }}>Post role →</button>
            <p style={{ fontSize:10, color:W.ink2, textAlign:'center', marginTop:10 }}>Demo only — no real data posted</p>
          </div>
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'190px 1fr', minHeight:580 }}>
        {/* Sidebar */}
        <div style={{ background:W.surface, borderRight:`1px solid ${W.border}`, display:'flex', flexDirection:'column', padding:'16px 0' }}>
          <div style={{ padding:'0 16px 16px', borderBottom:`1px solid ${W.border}`, marginBottom:8 }}>
            <div style={{ fontSize:13, fontWeight:700, letterSpacing:'0.1em', color:W.ink, marginBottom:2 }}>HUNT</div>
            <button onClick={() => setShowPost(true)} style={{ marginTop:10, width:'100%', padding:'8px 12px', background:W.ink, color:'#fff', border:'none', fontSize:10, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.1em', cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
              + Post a role
            </button>
          </div>
          <div style={{ padding:'8px 0', flex:1 }}>
            {navBtn('home','Home')}
            {navBtn('roles','Roles')}
            {navBtn('pipeline','Pipeline')}
          </div>
          <div style={{ padding:'14px 16px', borderTop:`1px solid ${W.border}` }}>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <div style={{ width:24, height:24, background:W.blue, display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, fontWeight:700, color:'#fff', borderRadius:'50%' }}>P</div>
              <div>
                <div style={{ fontSize:11, color:W.ink, fontWeight:500 }}>purav</div>
                <div style={{ fontSize:9, color:W.ink2, textTransform:'uppercase', letterSpacing:'0.06em' }}>toodlers · Founder</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main */}
        <div style={{ overflowY:'auto', position:'relative' }}>

          {/* HOME TAB */}
          {tab === 'home' && (
            <div style={{ padding:'24px', animation:'recFadeIn 0.3s ease' }}>
              <div style={{ fontSize:9, color:W.ink2, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:6 }}>HOME</div>
              <div style={{ fontFamily:T.display, fontSize:22, fontWeight:500, color:W.ink, letterSpacing:'-0.01em', marginBottom:4 }}>
                Welcome back, <em style={{ fontStyle:'italic' }}>purav.</em>
              </div>
              <div style={{ fontSize:12, color:W.ink2, marginBottom:20 }}>Here's what's happening at toodlers.</div>
              {/* Stats */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:24 }}>
                {[['LIVE ROLES', roles.length],['APPLICANTS', totalApplicants],['SHORTLISTED', Object.values(candStatus).filter(s=>s==='shortlist').length],['HIRED', Object.values(candStatus).filter(s=>s==='hire').length]].map(([label,val])=>(
                  <div key={label} style={{ background:W.surface, border:`1px solid ${W.border}`, padding:'14px' }}>
                    <div style={{ fontSize:9, color:W.ink2, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:6 }}>{label}</div>
                    <div style={{ fontFamily:T.display, fontSize:28, fontWeight:500, color:W.ink, letterSpacing:'-0.03em' }}>{val}</div>
                  </div>
                ))}
              </div>
              {/* Recent roles */}
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
                <div style={{ fontFamily:T.display, fontSize:16, fontWeight:500, color:W.ink }}>Recent roles</div>
                <button onClick={() => setShowPost(true)} style={{ padding:'7px 14px', background:W.ink, color:'#fff', border:'none', fontSize:10, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer' }}>+ Post a role</button>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                {roles.map(role => (
                  <div key={role.id} onClick={() => openRole(role)} style={{ background:W.surface, border:`1px solid ${W.border}`, padding:'16px', cursor:'pointer', transition:'border-color 0.15s' }}
                    onMouseEnter={e=>e.currentTarget.style.borderColor=W.blue} onMouseLeave={e=>e.currentTarget.style.borderColor=W.border}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <div style={{ width:28, height:28, background:W.ink, display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, fontWeight:700, color:'#fff' }}>TO</div>
                        <div>
                          <div style={{ fontSize:12, fontWeight:500, color:W.ink, lineHeight:1.2 }}>{role.title}</div>
                          <div style={{ fontSize:9, color:W.ink2 }}>{role.stipend} · {role.location}</div>
                        </div>
                      </div>
                      <span style={{ fontSize:8, padding:'2px 7px', background:W.greenBg, border:`1px solid rgba(26,122,74,0.2)`, color:W.green, letterSpacing:'0.06em' }}>● LIVE</span>
                    </div>
                    <div style={{ height:2, background:'rgba(10,10,15,0.06)', borderRadius:1, marginBottom:8, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${Math.min(100,(role.applicants/role.slots)*100)}%`, background:W.blue, borderRadius:1 }}/>
                    </div>
                    <div style={{ fontSize:10, color:W.ink2 }}>{role.applicants}/{role.slots} slots · <span style={{ color:W.blue, cursor:'pointer' }} onClick={e=>{e.stopPropagation();openRole(role);}}>View candidates →</span></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ROLES LIST TAB */}
          {tab === 'roles' && (
            <div style={{ padding:'24px', animation:'recFadeIn 0.3s ease' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
                <div>
                  <div style={{ fontSize:9, color:W.ink2, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:4 }}>ROLES</div>
                  <div style={{ fontFamily:T.display, fontSize:20, fontWeight:500, color:W.ink, letterSpacing:'-0.01em', fontStyle:'italic' }}>Manage your <em style={{ color:W.blue }}>roles.</em></div>
                </div>
                <button onClick={() => setShowPost(true)} style={{ padding:'9px 16px', background:W.ink, color:'#fff', border:'none', fontSize:10, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer' }}>+ Post a role</button>
              </div>
              <div style={{ display:'flex', gap:16, borderBottom:`1px solid ${W.border}`, marginBottom:16 }}>
                <div style={{ fontSize:11, fontFamily:T.mono, padding:'8px 0', borderBottom:`2px solid ${W.ink}`, color:W.ink }}>Live ({roles.length})</div>
                <div style={{ fontSize:11, fontFamily:T.mono, padding:'8px 0', color:W.ink2 }}>Paused (0)</div>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                {roles.map(role => (
                  <div key={role.id} style={{ background:W.surface, border:`1px solid ${W.border}`, padding:'16px' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <div style={{ width:26, height:26, background:W.ink, display:'flex', alignItems:'center', justifyContent:'center', fontSize:8, fontWeight:700, color:'#fff' }}>TO</div>
                        <div>
                          <div style={{ fontSize:11, fontWeight:500, color:W.ink }}>{role.title}</div>
                          <div style={{ fontSize:9, color:W.ink2 }}>{role.stipend} · {role.location}</div>
                        </div>
                      </div>
                      <span style={{ fontSize:8, padding:'2px 7px', background:W.greenBg, color:W.green, letterSpacing:'0.06em' }}>● LIVE</span>
                    </div>
                    <div style={{ height:2, background:'rgba(10,10,15,0.06)', marginBottom:8, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${(role.applicants/role.slots)*100}%`, background:W.blue }}/>
                    </div>
                    <div style={{ display:'flex', gap:8 }}>
                      <button onClick={() => openRole(role)} style={{ padding:'6px 12px', background:W.blue, color:'#fff', border:'none', fontSize:9, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer' }}>View candidates</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ROLE DETAIL + CANDIDATES */}
          {tab === 'roles-detail' && selectedRole && (
            <div style={{ display:'grid', gridTemplateColumns:'240px 1fr', height:'100%', animation:'recFadeIn 0.3s ease' }}>
              {/* Candidate list */}
              <div style={{ borderRight:`1px solid ${W.border}`, overflowY:'auto' }}>
                <div style={{ padding:'14px 16px', borderBottom:`1px solid ${W.border}`, background:W.bg }}>
                  <div style={{ fontSize:11, fontWeight:500, color:W.ink }}>{selectedRole.title}</div>
                  <div style={{ fontSize:9, color:W.ink2 }}>toodlers · {selectedRole.location}</div>
                  <div style={{ fontSize:9, color:W.green, marginTop:4 }}>{candidates.length}/{selectedRole.slots} matched</div>
                </div>

                {/* HUNT Sort button */}
                <div style={{ padding:'12px 16px', borderBottom:`1px solid ${W.border}` }}>
                  {!huntSorted && !huntSorting && (
                    <button onClick={doHuntSort} style={{ width:'100%', padding:'8px', background:W.blue, color:'#fff', border:'none', fontSize:9, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.1em', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:6 }}>
                      ▲ HUNT Sort
                    </button>
                  )}
                  {huntSorting && (
                    <div style={{ padding:'8px', border:`1px solid ${W.blue}`, textAlign:'center' }}>
                      <div style={{ fontSize:9, color:W.blue, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:6, animation:'huntSortPulse 1s ease infinite' }}>▲ Analysing candidates…</div>
                      {['Scoring skill match','Checking GitHub activity','Ranking by evidence'].map((step,i)=>(
                        <div key={i} style={{ marginBottom:5 }}>
                          <div style={{ fontSize:8, color:W.ink2, fontFamily:T.mono, textAlign:'left', marginBottom:2 }}>{step}</div>
                          <div style={{ height:2, background:'rgba(26,53,232,0.1)', overflow:'hidden' }}>
                            <div style={{ height:'100%', background:W.blue, animation:`huntSortLine 0.6s ease ${i*0.4}s forwards`, width:0 }}/>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {huntSorted && (
                    <div style={{ fontSize:9, color:W.green, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', textAlign:'center', padding:'6px' }}>▲ HUNT Sort · Top candidates ranked</div>
                  )}
                </div>

                {/* Candidates */}
                <div>
                  {(huntSorting ? candidates : sorted).map((c, i) => {
                    const st = candStatus[c.id];
                    return (
                      <div key={c.id} onClick={() => setCand(c)}
                        style={{ padding:'12px 16px', cursor:'pointer', background: selectedCand?.id===c.id ? W.bg : W.surface, borderBottom:`1px solid ${W.border}`, borderLeft: selectedCand?.id===c.id ? `3px solid ${W.blue}` : '3px solid transparent', transition:'all 0.15s', opacity: huntSorting ? 0.4 : 1 }}>
                        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:4 }}>
                          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                            {huntSorted && <div style={{ fontSize:9, color:W.blue, fontFamily:T.mono, width:14 }}>{i+1}</div>}
                            <div style={{ width:24, height:24, borderRadius:'50%', background:`rgba(26,53,232,0.1)`, border:`1px solid rgba(26,53,232,0.2)`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:8, fontWeight:700, color:W.blue, flexShrink:0 }}>
                              {c.name.split(' ').map(n=>n[0]).join('')}
                            </div>
                            <div>
                              <div style={{ fontSize:11, fontWeight:500, color:W.ink, lineHeight:1.2 }}>{c.name}</div>
                              <div style={{ fontSize:9, color:W.ink2 }}>{c.college}</div>
                            </div>
                          </div>
                          <div style={{ fontFamily:T.display, fontSize:16, fontWeight:600, color:scoreColor(c.score), letterSpacing:'-0.02em' }}>{c.score}%</div>
                        </div>
                        {st && <div style={{ fontSize:8, padding:'2px 7px', display:'inline-block', background: st==='hire'?W.greenBg:st==='pass'?'rgba(0,0,0,0.04)':'rgba(26,53,232,0.08)', color: st==='hire'?W.green:st==='pass'?W.ink2:W.blue, border:`1px solid ${st==='hire'?'rgba(26,122,74,0.2)':st==='pass'?W.border:'rgba(26,53,232,0.2)'}`, textTransform:'uppercase', letterSpacing:'0.06em', fontFamily:T.mono }}>{st}</div>}
                        {i===0 && huntSorted && !st && <div style={{ fontSize:8, color:W.green, fontFamily:T.mono, letterSpacing:'0.04em' }}>Top match</div>}
                      </div>
                    );
                  })}
                  {candidates.length === 0 && <div style={{ padding:'24px 16px', textAlign:'center', fontSize:11, color:W.ink2 }}>No applicants yet</div>}
                </div>
              </div>

              {/* Candidate detail */}
              <div style={{ overflowY:'auto', padding: selectedCand ? '0' : '40px', display:'flex', alignItems: selectedCand ? 'flex-start' : 'center', justifyContent: selectedCand ? 'flex-start' : 'center' }}>
                {!selectedCand ? (
                  <div style={{ textAlign:'center', color:W.ink2 }}>
                    <div style={{ fontSize:24, marginBottom:12 }}>←</div>
                    <div style={{ fontSize:12, fontFamily:T.mono }}>Select a candidate to review</div>
                    {!huntSorted && candidates.length > 0 && <div style={{ fontSize:11, color:W.blue, marginTop:8, fontFamily:T.mono, cursor:'pointer' }} onClick={doHuntSort}>Run HUNT Sort to rank them →</div>}
                  </div>
                ) : (
                  <div style={{ width:'100%', animation:'recFadeIn 0.3s ease' }}>
                    {/* Header */}
                    <div style={{ padding:'16px 20px', borderBottom:`1px solid ${W.border}`, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                      <div style={{ fontSize:9, color:W.ink2, textTransform:'uppercase', letterSpacing:'0.1em' }}>CANDIDATE</div>
                      <div style={{ display:'flex', gap:8 }}>
                        <button style={{ fontSize:10, padding:'4px 10px', border:`1px solid ${W.border}`, background:'transparent', color:W.ink2, cursor:'pointer', fontFamily:T.mono }}>Full profile ↗</button>
                        <button onClick={() => setCand(null)} style={{ background:'transparent', border:'none', fontSize:16, cursor:'pointer', color:W.ink2 }}>×</button>
                      </div>
                    </div>
                    <div style={{ padding:'16px 20px' }}>
                      {/* Name + score */}
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                          <div style={{ width:40, height:40, borderRadius:'50%', background:'rgba(26,53,232,0.1)', border:'1.5px solid rgba(26,53,232,0.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:700, color:W.blue }}>
                            {selectedCand.name.split(' ').map(n=>n[0]).join('')}
                          </div>
                          <div>
                            <div style={{ fontFamily:T.display, fontSize:16, fontWeight:500, color:W.ink }}>{selectedCand.name}</div>
                            <div style={{ fontSize:10, color:W.ink2, fontFamily:T.mono }}>{selectedCand.college} · {selectedCand.year}</div>
                          </div>
                        </div>
                        <div style={{ textAlign:'right' }}>
                          <div style={{ fontFamily:T.display, fontSize:28, fontWeight:600, color:scoreColor(selectedCand.score), letterSpacing:'-0.03em', lineHeight:1 }}>{selectedCand.score}%</div>
                          <div style={{ fontSize:9, color:W.ink2, fontFamily:T.mono }}>MATCH</div>
                        </div>
                      </div>
                      {/* Score breakdown */}
                      <div style={{ background:W.bg, border:`1px solid ${W.border}`, padding:'12px 14px', marginBottom:12 }}>
                        <div style={{ fontSize:9, color:W.ink2, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:10 }}>SCORE BREAKDOWN</div>
                        {Object.entries(selectedCand.breakdown).map(([k,v])=>(
                          <div key={k} style={{ marginBottom:7 }}>
                            <div style={{ display:'flex', justifyContent:'space-between', fontSize:10, color:W.ink2, fontFamily:T.mono, marginBottom:3 }}>
                              <span>{k}</span><span style={{ color:W.blue }}>{v}%</span>
                            </div>
                            <div style={{ height:3, background:'rgba(10,10,15,0.06)', overflow:'hidden' }}>
                              <div style={{ height:'100%', width:`${(v/40)*100}%`, background:W.blue }}/>
                            </div>
                          </div>
                        ))}
                      </div>
                      {/* Skills */}
                      <div style={{ marginBottom:12 }}>
                        <div style={{ fontSize:9, color:W.ink2, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:8 }}>SKILLS</div>
                        <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                          {selectedCand.skills.map(s=><span key={s} style={{ fontSize:10, padding:'3px 9px', border:`1px solid rgba(26,122,74,0.25)`, background:'rgba(26,122,74,0.06)', color:W.green, fontFamily:T.mono }}>{s}</span>)}
                        </div>
                      </div>
                      {/* Project + GitHub */}
                      <div style={{ background:W.bg, border:`1px solid ${W.border}`, padding:'10px 12px', marginBottom:12 }}>
                        <div style={{ fontSize:9, color:W.ink2, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:6 }}>TOP PROJECT</div>
                        <div style={{ fontSize:12, color:W.ink, fontFamily:T.mono }}>{selectedCand.project}</div>
                      </div>
                      <div style={{ background:W.bg, border:`1px solid ${W.border}`, padding:'10px 12px', marginBottom:14 }}>
                        <div style={{ fontSize:9, color:W.ink2, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:4 }}>GITHUB</div>
                        <div style={{ fontSize:11, color:W.ink2, fontFamily:T.mono }}>{selectedCand.github}</div>
                      </div>
                      {/* Actions */}
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:8 }}>
                        <button onClick={() => handleCandStatus(selectedCand.id,'shortlist')} style={{ padding:'9px', background: candStatus[selectedCand.id]==='shortlist'?W.blue:'rgba(26,53,232,0.06)', color: candStatus[selectedCand.id]==='shortlist'?'#fff':W.blue, border:`1px solid rgba(26,53,232,0.2)`, fontSize:10, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer' }}>✓ Shortlist</button>
                        <button onClick={() => handleCandStatus(selectedCand.id,'interview')} style={{ padding:'9px', background: candStatus[selectedCand.id]==='interview'?'#4A6FD8':'rgba(74,111,216,0.06)', color: candStatus[selectedCand.id]==='interview'?'#fff':'#4A6FD8', border:'1px solid rgba(74,111,216,0.2)', fontSize:10, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer' }}>📅 Interview</button>
                      </div>
                      <button onClick={() => handleCandStatus(selectedCand.id,'hire')} style={{ width:'100%', padding:'11px', background: candStatus[selectedCand.id]==='hire'?W.green:'rgba(26,122,74,0.08)', color: candStatus[selectedCand.id]==='hire'?'#fff':W.green, border:`1px solid rgba(26,122,74,0.2)`, fontSize:11, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.1em', cursor:'pointer', marginBottom:6, fontWeight:500 }}>⚑ Hire</button>
                      <button onClick={() => handleCandStatus(selectedCand.id,'pass')} style={{ width:'100%', padding:'8px', background:'transparent', color:W.ink2, border:`1px solid ${W.border}`, fontSize:10, fontFamily:T.mono, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer' }}>✕ Pass</button>
                      {candStatus[selectedCand.id] && <div style={{ marginTop:8, fontSize:10, color:W.ink2, fontFamily:T.mono, textAlign:'center' }}>Current status: <span style={{ color: candStatus[selectedCand.id]==='hire'?W.green:W.blue, fontWeight:500, textTransform:'uppercase' }}>{candStatus[selectedCand.id]}</span></div>}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PIPELINE */}
          {tab === 'pipeline' && (
            <div style={{ padding:'24px', animation:'recFadeIn 0.3s ease' }}>
              <div style={{ fontSize:9, color:W.ink2, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:16 }}>PIPELINE</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10 }}>
                {[['Shortlisted',W.blue],['Interviewing','#4A6FD8'],['Hired',W.green],['Passed',W.ink2]].map(([stage,color])=>{
                  const count = Object.values(candStatus).filter(s=>s===(stage==='Passed'?'pass':stage==='Hired'?'hire':stage==='Interviewing'?'interview':'shortlist')).length;
                  return (
                    <div key={stage} style={{ background:W.surface, border:`1px solid ${W.border}`, padding:'14px' }}>
                      <div style={{ fontSize:9, color:W.ink2, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:8 }}>{stage}</div>
                      <div style={{ fontFamily:T.display, fontSize:32, fontWeight:500, color, letterSpacing:'-0.03em' }}>{count}</div>
                    </div>
                  );
                })}
              </div>
              {Object.keys(candStatus).length === 0 && <div style={{ textAlign:'center', padding:'32px', color:W.ink2, fontSize:12, fontFamily:T.mono, marginTop:16 }}>Review candidates on roles to populate your pipeline</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── DEMO SECTION ─────────────────────────────────────────────────────────────
function DemoSection({ mode }) {
  const isStudent = mode === 'candidate';
  return (
    <section style={{ borderBottom:`1px solid ${T.rule}` }} id="roles-sec">
      <div style={{ padding:'0 28px' }}>
        <div style={{ background:'#1a1916', borderBottom:`1px solid rgba(255,255,255,0.08)`, borderLeft:`1px solid rgba(255,255,255,0.08)`, borderRight:`1px solid rgba(255,255,255,0.08)`, borderTop:`1px solid rgba(255,255,255,0.08)`, padding:'10px 16px', display:'flex', alignItems:'center', gap:8 }}>
          <div style={{ display:'flex', gap:5 }}>
            {['#FF5F57','#FEBC2E','#28C840'].map((c,i)=><div key={i} style={{ width:10, height:10, borderRadius:'50%', background:c }}/>)}
          </div>
          <div style={{ flex:1, background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.08)', padding:'4px 10px', fontSize:10, color:'rgba(255,255,255,0.35)', marginLeft:8, fontFamily:T.mono }}>
            {isStudent ? 'hunt-v0.vercel.app/studentdashboard' : 'hunt-v0.vercel.app/recruiterdashboard'}
          </div>
        </div>
        <div style={{ border:'1px solid rgba(255,255,255,0.08)', borderTop:'none' }}>
          {isStudent ? <StudentInteractiveDemo/> : <RecruiterInteractiveDemo/>}
        </div>
      </div>
      <div style={{ height:40 }}/>
    </section>
  );
}

// ─── HUNT SCORE ───────────────────────────────────────────────────────────────
const SCORE_PANELS = [
  {
    kicker: 'One score. Built from proof.',
    title: 'Hunt Score isn\'t a guess.',
    titleBlue: 'It\'s evidence.',
    body: 'A single number built from real work, not self-reported keywords. Candidates earn it through output. Startups read it to shortlist.',
    tags: ['Verified signal', 'No resumes', 'Cross-referenced', 'Live reputation'],
  },
  {
    kicker: 'For candidates — build it',
    title: 'Ship work.',
    titleBlue: 'The score builds itself.',
    body: 'Link your GitHub, showcase projects, complete skill assessments. Every thing you prove adds to your score — and it grows with every good review you earn after hire.',
    tags: ['GitHub activity', 'Shipped projects', 'Skill assessments', 'Post-hire ratings'],
  },
  {
    kicker: 'For startups — trust it',
    title: 'Open a profile.',
    titleBlue: 'See the score.',
    body: 'No resume parsing, no guesswork. A verified signal you can shortlist from in seconds. Cross-referenced, not self-reported. The work does the talking.',
    tags: ['Shortlist in seconds', 'No keyword filtering', 'Skill evidence', 'Verified output'],
  },
  {
    kicker: 'Beyond the number',
    title: 'Why they build.',
    titleBlue: 'Not just what.',
    body: 'Every Hunt profile has a Why section — what drives them, what they\'re building toward. Hiring isn\'t just about skill. Hunt isn\'t just metrics.',
    tags: ['Mindset visible', 'Two-way ratings', 'Live reputation', 'Never static'],
  },
];

function HuntScore() {
  const sectionRef = useRef(null);
  const panelRefs = useRef([]);
  const [activePanel, setActivePanel] = useState(0);
  const [scale, setScale] = useState(0.9);
  const [boxIn, setBoxIn] = useState(false);

  // ── DARK THEME TOKENS (scoped to this section only) ──
  const D = {
    ink:      '#F2F0E8',
    ink2:     'rgba(242,240,232,0.58)',
    ink3:     'rgba(242,240,232,0.36)',
    rule:     'rgba(242,240,232,0.12)',
    blue:     '#6B83FF',
    blueTint: 'rgba(107,131,255,0.08)',
    hl:       T.hl,
  };

  useEffect(() => {
    const onScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh * 0.6)));
      setScale(0.9 + progress * 0.1);
      if (progress > 0.2) setBoxIn(true);
    };
    window.addEventListener('scroll', onScroll, { passive:true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observers = panelRefs.current.map((el, i) => {
      if (!el) return null;
      const obs = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) setActivePanel(i);
      }, { threshold: 0.5, rootMargin:'-5% 0px -45% 0px' });
      obs.observe(el);
      return obs;
    });
    return () => observers.forEach(o => o && o.disconnect());
  }, []);

  const panel = SCORE_PANELS[activePanel];

  return (
    <section
      ref={sectionRef}
      style={{
        borderBottom:`1px solid ${D.rule}`,
        background:'#0A0A0F',
        position:'relative',
        color:D.ink,
      }}
      id="hunt-score"
    >
      <div style={{ position:'relative', zIndex:1 }}>
      <div style={{ ...css.sectionHead, background:'#0A0A0F', borderBottom:`1px solid ${D.rule}`, color:D.ink2 }}>
        <span>Hunt Score</span><span>Sheet 04 / 05</span>
      </div>
      <style>{`
        @keyframes chipDash    { to { stroke-dashoffset: -60; } }
        @keyframes chipPulse   { 0%,100%{opacity:0.12} 50%{opacity:0.5} }
        @keyframes chipGlow    { 0%,100%{opacity:0.15} 50%{opacity:0.65} }
        @keyframes scoreIn     { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes panelSlideIn{ from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
        .hs-panel-enter { animation: panelSlideIn 0.45s cubic-bezier(0.22,1,0.36,1) forwards; }
        .hs-link {
          display:flex; align-items:center; gap:10px; padding:14px 0;
          border-bottom:1px solid ${D.rule}; font-family:${T.mono};
          font-size:11px; text-transform:uppercase; letter-spacing:0.08em;
          color:${D.ink}; text-decoration:none; transition:gap 0.25s, color 0.2s;
        }
        .hs-link:hover { gap:18px; color:#FFFFFF; }
        .hs-tag-blue { font-size:10px; padding:4px 10px; border:1px solid ${D.rule}; color:${D.ink}; font-family:${T.mono}; letter-spacing:0.06em; text-transform:uppercase; background:transparent; display:inline-block; }
        .hs-tag-rule { font-size:10px; padding:4px 10px; border:1px solid ${D.rule}; color:${D.ink2}; font-family:${T.mono}; letter-spacing:0.06em; text-transform:uppercase; display:inline-block; }
      `}</style>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr' }}>

        {/* LEFT: sticky */}
        <div style={{ position:'sticky', top:58, height:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'40px', borderRight:`1px solid ${D.rule}`, boxSizing:'border-box', overflow:'hidden' }}>

          {/* Chip + score — zoom on scroll */}
          <div className="hunt-reveal-scale" style={{ transform:`scale(${scale})`, transition:'transform 0.12s linear', marginBottom:36, flexShrink:0 }}>
            <div style={{ position:'relative', width:200, height:200, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', overflow:'visible' }} viewBox="0 0 200 200">
                <rect x="1" y="1" width="198" height="198" fill="rgba(255,255,255,0.03)" stroke={D.blue} strokeWidth="1.5"/>
                <rect x="14" y="14" width="172" height="172" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.5" strokeOpacity="0.5"/>
                {[
                  'M 100 1 L 100 34',   'M 100 166 L 100 199',
                  'M 1 100 L 34 100',   'M 166 100 L 199 100',
                  'M 14 14 L 46 46',    'M 186 14 L 154 46',
                  'M 14 186 L 46 154',  'M 186 186 L 154 154',
                  'M 100 34 L 100 60',  'M 100 140 L 100 166',
                  'M 34 100 L 60 100',  'M 140 100 L 166 100',
                ].map((d, i) => (
                  <path key={i} d={d} fill="none" stroke={i % 2 === 0 ? D.blue : '#F2F0E8'} strokeWidth="1"
                    strokeDasharray="6 4"
                    style={{ animation:`chipDash ${2 + i*0.25}s linear infinite`, animationDelay:`${i*0.15}s` }}/>
                ))}
                {[[14,14],[186,14],[14,186],[186,186]].map(([cx,cy],i) => (
                  <g key={i}>
                    <rect x={cx-6} y={cy-6} width="12" height="12" fill={i % 2 === 0 ? 'rgba(107,131,255,0.12)' : 'rgba(255,255,255,0.10)'} stroke={i % 2 === 0 ? D.blue : '#F2F0E8'} strokeWidth="1"
                      style={{ animation:`chipGlow 2.2s ease-in-out infinite`, animationDelay:`${i*0.45}s` }}/>
                  </g>
                ))}
                {[[100,34],[100,166],[34,100],[166,100]].map(([cx,cy],i) => (
                  <circle key={i} cx={cx} cy={cy} r="4" fill={i % 2 === 0 ? D.blue : '#F2F0E8'}
                    style={{ animation:`chipGlow 1.8s ease-in-out infinite`, animationDelay:`${i*0.3}s` }}/>
                ))}
                <circle cx="100" cy="100" r="50" fill="none" stroke="#F2F0E8" strokeWidth="0.5" strokeOpacity="0.18" style={{ animation:'chipPulse 3s ease-in-out infinite' }}/>
                <circle cx="100" cy="100" r="36" fill="none" stroke={D.blue} strokeWidth="0.5" strokeOpacity="0.25" style={{ animation:'chipPulse 3s ease-in-out infinite 0.8s' }}/>
              </svg>
              <div style={{ position:'relative', zIndex:2, textAlign:'center', animation: boxIn ? 'scoreIn 0.6s cubic-bezier(0.22,1,0.36,1) forwards' : 'none', opacity: boxIn ? 1 : 0 }}>
                <div style={{ fontFamily:T.display, fontSize:64, fontWeight:600, color:D.ink, letterSpacing:'-0.05em', lineHeight:1 }}>91</div>
                <div style={{ fontSize:9, color:D.ink, letterSpacing:'0.18em', textTransform:'uppercase', fontFamily:T.mono, marginTop:4 }}>Hunt Score</div>
              </div>
            </div>
          </div>

          {/* Active panel text — animates on change */}
          <div key={activePanel} className="hs-panel-enter" style={{ width:'100%', maxWidth:380 }}>
            <div style={{ fontSize:10, color:D.blue, letterSpacing:'0.12em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:14 }}>{panel.kicker}</div>
            <h2 style={{ fontFamily:T.display, fontSize:'clamp(24px,2.8vw,38px)', fontWeight:500, letterSpacing:'-0.025em', margin:'0 0 14px', lineHeight:1.05, color:D.ink }}>
              {panel.title}<br/><em style={{ fontStyle:'italic', color:D.ink }}>{panel.titleBlue}</em>
            </h2>
            <p style={{ fontSize:14, color:D.ink2, lineHeight:1.7, fontFamily:T.mono, margin:'0 0 20px' }}>{panel.body}</p>
            <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
              {panel.tags.map((tag, i) => (
                <span key={tag} className={i < 2 ? 'hs-tag-blue' : 'hs-tag-rule'}>{tag}</span>
              ))}
            </div>
          </div>

          {/* Progress indicator */}
          <div style={{ display:'flex', gap:8, alignItems:'center', marginTop:32 }}>
            {SCORE_PANELS.map((_, i) => (
              <div key={i} style={{ width: i === activePanel ? 24 : 6, height:6, background: i === activePanel ? D.blue : D.rule, transition:'all 0.4s cubic-bezier(0.4,0,0.2,1)', borderRadius:1 }}/>
            ))}
            <span style={{ fontSize:10, color:D.ink2, fontFamily:T.mono, letterSpacing:'0.1em', marginLeft:4 }}>{String(activePanel+1).padStart(2,'0')} / 0{SCORE_PANELS.length}</span>
          </div>
        </div>

        {/* RIGHT: scrollable panels */}
        <div>
          {/* Panel 1 — what it is */}
          <div ref={el => panelRefs.current[0] = el} style={{ minHeight:'100vh', display:'flex', flexDirection:'column', justifyContent:'center', padding:'60px 44px', borderBottom:`1px solid ${D.rule}` }}>
            <div style={{ fontSize:10, color:D.blue, letterSpacing:'0.12em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:24 }}>What Hunt Score is</div>
            <p style={{ fontSize:15, color:D.ink2, lineHeight:1.8, fontFamily:T.mono, margin:'0 0 28px', maxWidth:420 }}>
              Hunt reads through GitHub activity, shipped projects, coding profiles, and real experience — not just what's listed, but whether the skills have actually been <span style={{ color:D.ink, fontWeight:500 }}>used and proven</span>.
            </p>
            <div style={{ padding:'22px 24px', borderLeft:`3px solid ${D.blue}`, background:D.blueTint, marginBottom:28 }}>
              <div style={{ fontSize:10, color:D.ink, letterSpacing:'0.1em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:8 }}>It's never static</div>
              <p style={{ fontSize:13, color:D.ink2, lineHeight:1.65, fontFamily:T.mono, margin:0 }}>Every shipped project, every verified skill, every post-hire rating feeds back in. It's a live reputation, not a one-time snapshot.</p>
            </div>
            <div style={{ display:'flex', flexDirection:'column' }}>
              {['How Hunt Score is calculated','What signals we use and why','Can the score be gamed? (And why not)'].map((label, i) => (
                <a key={i} href="#" className="hs-link">
                  <span style={{ width:5, height:5, background:D.blue, borderRadius:'50%', flexShrink:0 }}/>
                  {label}
                  <span style={{ marginLeft:'auto' }}>→</span>
                </a>
              ))}
            </div>
          </div>

          {/* Panel 2 — candidates */}
          <div ref={el => panelRefs.current[1] = el} style={{ minHeight:'100vh', display:'flex', flexDirection:'column', justifyContent:'center', padding:'60px 44px', borderBottom:`1px solid ${D.rule}` }}>
            <div style={{ fontSize:10, color:D.blue, letterSpacing:'0.12em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:24 }}>For candidates</div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:1, border:`1px solid ${D.rule}`, marginBottom:28 }}>
              {['GitHub activity','Shipped projects','Skill assessments','Post-hire ratings'].map((item, i) => (
                <div key={i} style={{ padding:'20px', borderRight: i%2===0 ? `1px solid ${D.rule}` : 'none', borderBottom: i<2 ? `1px solid ${D.rule}` : 'none', background: i===0 ? D.blueTint : 'transparent' }}>
                  <div style={{ width:24, height:24, border:`1px solid ${D.blue}`, display:'flex', alignItems:'center', justifyContent:'center', marginBottom:10 }}>
                    <div style={{ width:8, height:8, background:D.blue, borderRadius:'50%' }}/>
                  </div>
                  <div style={{ fontSize:12, fontFamily:T.mono, fontWeight:500, color:D.ink }}>{item}</div>
                </div>
              ))}
            </div>
            <p style={{ fontSize:14, color:D.ink2, lineHeight:1.7, fontFamily:T.mono, margin:0, maxWidth:400 }}>
              The score builds itself — and grows with every project you add, every skill you prove, every good review you earn after hire.
            </p>
          </div>

          {/* Panel 3 — startups */}
          <div ref={el => panelRefs.current[2] = el} style={{ minHeight:'100vh', display:'flex', flexDirection:'column', justifyContent:'center', padding:'60px 44px', borderBottom:`1px solid ${D.rule}` }}>
            <div style={{ fontSize:10, color:D.blue, letterSpacing:'0.12em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:24 }}>For startups</div>
            <div style={{ border:`1px solid ${D.rule}`, padding:'24px', marginBottom:28 }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16, paddingBottom:16, borderBottom:`1px solid ${D.rule}` }}>
                <div style={{ fontFamily:T.mono, fontSize:12, color:D.ink2 }}>Priya Sharma · VJTI Mumbai</div>
                <div style={{ fontFamily:T.display, fontSize:22, fontWeight:600, color:D.blue, letterSpacing:'-0.03em' }}>91%</div>
              </div>
              {['Node.js','PostgreSQL','REST APIs','Git'].map(s => (
                <div key={s} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 0', borderBottom:`1px solid ${D.rule}` }}>
                  <span style={{ fontSize:12, fontFamily:T.mono, color:D.ink2 }}>{s}</span>
                  <div style={{ display:'flex', gap:3 }}>{[1,2,3,4].map(d => <div key={d} style={{ width:10, height:10, background: d<=3 ? D.blue : D.rule }}/>)}</div>
                </div>
              ))}
              <div style={{ marginTop:14, fontSize:11, color:D.blue, fontFamily:T.mono, letterSpacing:'0.08em', textTransform:'uppercase' }}>Verified output · No resume</div>
            </div>
            <p style={{ fontSize:14, color:D.ink2, lineHeight:1.7, fontFamily:T.mono, margin:0, maxWidth:400 }}>
              No resume parsing, no guesswork — a verified signal you can shortlist from in seconds, not days.
            </p>
          </div>

          {/* Panel 4 — beyond number */}
          <div ref={el => panelRefs.current[3] = el} style={{ minHeight:'100vh', display:'flex', flexDirection:'column', justifyContent:'center', padding:'60px 44px' }}>
            <div style={{ fontSize:10, color:D.blue, letterSpacing:'0.12em', textTransform:'uppercase', fontFamily:T.mono, marginBottom:24 }}>Beyond the number</div>
            <blockquote style={{ fontFamily:T.display, fontSize:'clamp(18px,2.5vw,26px)', fontWeight:500, letterSpacing:'-0.015em', color:D.ink, lineHeight:1.35, margin:'0 0 24px', borderLeft:`3px solid ${D.blue}`, paddingLeft:22, fontStyle:'italic' }}>
              "Hiring isn't just about what someone can do — it's about why they're doing it."
            </blockquote>
            <p style={{ fontSize:14, color:D.ink2, lineHeight:1.75, fontFamily:T.mono, margin:'0 0 28px', maxWidth:420 }}>
              Every Hunt profile has a section for the person's <span style={{ color:D.ink, fontWeight:500 }}>why</span> — what drives them, what they're building toward. That context is part of what startups see, and part of what makes candidates readable as people.
            </p>
            <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
              {['Mindset visible','Two-way ratings','Live reputation','Never static'].map(tag => (
                <span key={tag} className="hs-tag-blue">{tag}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}

// ─── WHY HUNT ─────────────────────────────────────────────────────────────────
const WHY_OLD = [
  { t:'The resume', d:'A one-page fiction, graded in six seconds.' },
  { t:'The tier list', d:'Your college decides the shortlist before anyone sees the work.' },
  { t:'The interview loop', d:'4 rounds, 3 weeks, 0 artefacts.' },
  { t:'The gatekeepers', d:'Referrals, DMs, LinkedIn theatre. Who you know > what you built.' },
  { t:'No proof', d:'Resume says skills — no evidence, no verification.' },
  { t:'No insight', d:'Zero visibility into mindset or attitude — just credentials.' },
  { t:'One-way', d:'No accountability. Ghosting is the norm.' },
  { t:'Game it once', d:'Cheat once, no consequence. The system never remembers.' },
];
const WHY_NEW = [
  { t:'The brief', d:'A real task, scoped. If you can build it, you\'re in the running.' },
  { t:'The shipped thing', d:'Repo, demo, artefacts speak first. Proof of work is the filter.' },
  { t:'The conversation', d:'One meeting, with someone who\'s already read your work.' },
  { t:'The offer', d:'Signed in hours/days, not months. Hiring on merit.' },
  { t:'Hunt Score', d:'Verifies skill + proof of use. Not just what you claim.' },
  { t:'The "Why" section', d:'See what drives them — not just what they coded.' },
  { t:'Two-way ratings', d:'Startups rate candidates, candidates rate startups. Accountability both ways.' },
  { t:'Score reflects reality', d:'Game it once, it shows. Score reflects real performance over time.' },
];

function WhyHunt({ mode }) {
  const isStudent = mode === 'candidate';
  const closing = isStudent
    ? 'Your score grows with you. Every project you ship and rating you earn updates your Hunt Score — so your effort actually compounds, instead of disappearing into a pile.'
    : 'Scores aren\'t just earned. They\'re maintained. Post-placement ratings feed back into Hunt Score — so it reflects real performance, not just a good test day.';

  const rowCount = WHY_OLD.length;
  const leftRefs = useRef([]);
  const rightRefs = useRef([]);
  const rafRef = useRef(null);

  useEffect(() => {
    const updateFocus = () => {
      const vh = window.innerHeight;
      const centerY = vh / 2;
      for (let i = 0; i < rowCount; i++) {
        const leftEl = leftRefs.current[i];
        const rightEl = rightRefs.current[i];
        if (!leftEl || !rightEl) continue;

        const rect = leftEl.getBoundingClientRect();
        const elCenter = rect.top + rect.height / 2;
        const dist = Math.abs(elCenter - centerY);

        const norm = Math.min(1, dist / (vh * 0.38));
        const focus = 1 - norm;                 // 1 = dead center, 0 = far away
        const scale = 0.94 + focus * 0.12;       // 0.94 → 1.06
        const opacity = 0.36 + focus * 0.64;     // 0.36 → 1.0
        const blur = (1 - focus) * 0.8;          // 2.2px → 0px //now you can cehck between 1.6 or 1.4 or 1.2 accordingly

        [leftEl, rightEl].forEach(el => {
          el.style.transform = `scale(${scale})`;
          el.style.opacity = opacity;
          el.style.filter = blur > 0.05 ? `blur(${blur}px)` : 'none';
        });
      }
      rafRef.current = null;
    };

    const onScroll = () => {
      if (rafRef.current == null) rafRef.current = requestAnimationFrame(updateFocus);
    };

    updateFocus();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [rowCount]);

  const Row = ({ n, t, d, bad }) => (
    <div style={{ position:'relative', display:'grid', gridTemplateColumns:'30px 1fr', gap:14, padding:'14px 0' }}>
      <div style={{ fontSize:10, color: bad ? T.ink2 : T.blue, fontFamily:T.mono, paddingTop:3 }}>{String(n).padStart(2,'0')}</div>
      <div>
        <div style={{ fontFamily:T.display, fontSize:16, fontWeight:500, letterSpacing:'-0.01em', textDecoration: bad ? 'line-through' : 'none', textDecorationColor: T.blue, textDecorationThickness:2 }}>{t}</div>
        <div style={{ fontSize:12, color:T.ink2, marginTop:4, lineHeight:1.5, fontFamily:T.mono }}>{d}</div>
      </div>
    </div>
  );

  return (
    <section style={{ borderBottom:`1px solid ${T.rule}` }} id="why">
      <style>{`
        @keyframes whyHuntGlow1 {
          0%   { transform: translate(-6%, -4%) scale(1); }
          50%  { transform: translate(6%, 8%) scale(1.15); }
          100% { transform: translate(-6%, -4%) scale(1); }
        }
        @keyframes whyHuntGlow2 {
          0%   { transform: translate(4%, 6%) scale(1); }
          50%  { transform: translate(-8%, -6%) scale(1.1); }
          100% { transform: translate(4%, 6%) scale(1); }
        }
        .why-focus-row {
          transform-origin: center center;
          transition: transform 0.2s cubic-bezier(0.22,1,0.36,1), opacity 0.2s ease-out, filter 0.2s ease-out;
          will-change: transform, opacity, filter;
        }
      `}</style>
      <div style={css.sectionHead}><span>Why HUNT</span><span>Two Ways to Hire. Pick One.</span></div>

      <div style={{ position:'relative' }}>
        {/* Animated gradient wash behind the right ("On HUNT") column only */}
        <div style={{ position:'absolute', top:0, bottom:0, left:'50%', right:0, overflow:'hidden', zIndex:0, pointerEvents:'none' }}>
          <div style={{ position:'absolute', inset:0, background:T.blueTint }}/>
          <div style={{ position:'absolute', inset:'-20%', background:'radial-gradient(60% 55% at 35% 30%, rgba(190,205,255,0.95) 0%, rgba(157,183,255,0.55) 35%, transparent 72%)', animation:'whyHuntGlow1 14s ease-in-out infinite', willChange:'transform' }}/>
          <div style={{ position:'absolute', inset:'-20%', background:'radial-gradient(55% 50% at 75% 80%, rgba(26,53,232,0.28) 0%, rgba(157,183,255,0.15) 40%, transparent 75%)', animation:'whyHuntGlow2 17s ease-in-out infinite', willChange:'transform' }}/>
        </div>

        {/* Static full-height column divider — never moves, never scales */}
        <div style={{ position:'absolute', top:0, bottom:0, left:'50%', width:1, background:T.rule, zIndex:2, pointerEvents:'none' }}/>

        <div style={{ position:'relative', zIndex:1, display:'grid', gridTemplateColumns:'1fr 1fr', borderTop:`1px solid ${T.rule}` }}>

          {/* Headers */}
          <div className="hunt-reveal-left" style={{ padding:'36px 28px 0' }}>
            <div style={{ fontSize:10, color:T.ink2, textTransform:'uppercase', letterSpacing:'0.1em', fontFamily:T.mono, marginBottom:24 }}>Everywhere else / The old system</div>
            <h2 style={{ fontFamily:T.display, fontSize:'clamp(22px,3vw,36px)', fontWeight:500, letterSpacing:'-0.02em', margin:'0 0 6px' }}>How hiring works everywhere else.</h2>
            <div style={{ fontSize:10, color:T.ink2, textTransform:'uppercase', letterSpacing:'0.1em', fontFamily:T.mono, marginBottom:28 }}>Every friction point, numbered.</div>
          </div>
          <div className="hunt-reveal-right" style={{ padding:'36px 28px 0' }}>
            <div style={{ fontSize:10, color:T.blue, textTransform:'uppercase', letterSpacing:'0.1em', fontFamily:T.mono, marginBottom:24 }}>On HUNT</div>
            <h2 style={{ fontFamily:T.display, fontSize:'clamp(22px,3vw,36px)', fontWeight:500, letterSpacing:'-0.02em', margin:'0 0 6px' }}>How hiring works <em style={{ fontStyle:'italic', color:T.blue }}>on hunt.</em></h2>
            <div style={{ fontSize:10, color:T.blue, textTransform:'uppercase', letterSpacing:'0.1em', fontFamily:T.mono, marginBottom:28 }}>Output over credentials.</div>
          </div>

          {/* Rows — static shell (border) + scaling inner content, paired per point */}
          {WHY_OLD.map((r, i) => (
            <React.Fragment key={i}>
              <div style={{ borderTop:`1px solid ${T.rule}`, padding:'0 28px' }}>
                <div className="why-focus-row" ref={el => { leftRefs.current[i] = el; }}>
                  <Row n={i+1} t={r.t} d={r.d} bad/>
                </div>
              </div>
              <div style={{ borderTop:`1px solid ${T.rule}`, padding:'0 28px' }}>
                <div className="why-focus-row" ref={el => { rightRefs.current[i] = el; }}>
                  <Row n={i+1} t={WHY_NEW[i].t} d={WHY_NEW[i].d} bad={false}/>
                </div>
              </div>
            </React.Fragment>
          ))}

          {/* Footer */}
          <div style={{ padding:'0 28px 36px' }}/>
          <div style={{ padding:'0 28px 36px' }}>
            <div style={{ marginTop:24, paddingTop:20, borderTop:`1px solid ${T.rule}`, fontSize:13, color:T.ink2, lineHeight:1.65, fontStyle:'italic', fontFamily:T.mono }}>{closing}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
// ─── TESTIMONIALS (horizontal scroll) ────────────────────────────────────────
const TESTIMONIALS = [
  { id:'TM.001', quote: 'I shipped the brief in 36 hours, got an offer the next week.', hl:'brief in 36 hours', name:'Aanya Raghavan', role:'Hired — Ligma Labs', initials:'AR' },
  { id:'TM.002', quote: 'We stopped doing coding rounds. The HUNT output is the round. Hiring speed 3×.', hl:'HUNT output is the round', name:'Dev Mehrotra', role:'Founder — Mossy', initials:'DM' },
  { id:'TM.003', quote: 'First time I felt hiring was about my work, not my school. Got hired from a Tier-3 college.', hl:'about my work', name:'Karan Bhatt', role:'Hired — Indri AI', initials:'KB' },
  { id:'TM.004', quote: 'Within 48 hours of posting, we had 6 candidates — all qualified, all with evidence.', hl:'all with evidence', name:'Riya Desai', role:'CTO — Frame Zero', initials:'RD' },
  { id:'TM.005', quote: 'HUNT is the first platform where a recruiter actually cared what I built over where I studied.', hl:'what I built', name:'Sameer Bhat', role:'Hired — Kettle', initials:'SB' },
];

function Testimonials() {
  const doubled = [...TESTIMONIALS, ...TESTIMONIALS];
  return (
    <section className="hunt-section-enter" style={{ borderBottom:`1px solid ${T.rule}` }}>
      <div style={css.sectionHead}><span>Field Reports</span><span>Unfiltered. Unedited. Real.</span></div>
      <div style={{ padding:'14px 28px', borderBottom:`1px solid ${T.rule}`, fontSize:12, color:T.ink2, fontFamily:T.mono }}>
        What happens when hiring stops being theatre — straight from the people who've used it.
      </div>
      <style>{`
        @keyframes huntTestiScroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .hunt-testi-track { display: inline-flex; animation: huntTestiScroll 28s linear infinite; }
        .hunt-testi-track:hover { animation-play-state: paused; }
        .hunt-tscroll::-webkit-scrollbar { display: none; }
      `}</style>
      <div style={{ overflow:'hidden', whiteSpace:'nowrap' }}>
        <div className="hunt-testi-track">
          {doubled.map((tm, idx) => {
            const before = tm.quote.split(tm.hl)[0];
            const after  = tm.quote.split(tm.hl)[1];
            return (
              <div key={idx} style={{ width:340, minWidth:340, padding:'32px 28px', borderRight:`1px solid ${T.rule}`, display:'inline-flex', flexDirection:'column', justifyContent:'space-between', height:280, flexShrink:0, position:'relative', background:T.paper, verticalAlign:'top', whiteSpace:'normal' }}>
                <div style={{ fontSize:9.5, color:T.ink2, letterSpacing:'0.15em', fontFamily:T.mono, position:'absolute', top:14, right:18 }}>{tm.id}</div>
                <div style={{ fontFamily:T.display, fontSize:18, letterSpacing:'-0.015em', fontWeight:500, lineHeight:1.3 }}>
                  "{before}<span style={{ background:T.hl, padding:'0 3px' }}>{tm.hl}</span>{after}"
                </div>
                <div style={{ display:'flex', gap:12, alignItems:'center', marginTop:20, paddingTop:18, borderTop:`1px solid ${T.rule}` }}>
                  <div style={{ width:36, height:36, background:T.blue, color:T.paper, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:T.mono, fontSize:11, flexShrink:0 }}>{tm.initials}</div>
                  <div>
                    <div style={{ fontSize:13, fontFamily:T.mono }}>{tm.name}</div>
                    <div style={{ fontSize:11, color:T.ink2, marginTop:2, fontFamily:T.mono }}>{tm.role}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── FAQ ─────────────────────────────────────────────────────────────────────
const FAQS = [
  { q:'Who is HUNT for?', a:'Two sides: (1) Startups who want to hire on actual output instead of resumes. (2) Students who can build something, regardless of college, tier, or prior experience.' },
  { q:'Is this only for engineers?', a:'No. We run briefs across engineering, design, product, and ML. If the work is ship-able, it fits on HUNT.' },
  { q:'How does payment work for students?', a:'Students always get paid per shipped brief, even if they don\'t get hired. Hiring is an outcome, not a gate to getting paid for your work.' },
  { q:'What does a company pay?', a:'Flat fee per brief + success fee on hire. No ATS clutter, no subscription. We only win when you hire someone great.' },
  { q:'How does the Hunt Score work?', a:'Hunt Score is built from your skill assessments, project evidence, and post-placement ratings. It compounds over time — every shipped project and earned rating updates it. Game it once, it shows. It\'s not a test-day score; it reflects real performance.' },
  { q:'Is this India-only?', a:'We\'re starting in India. Remote briefs are open globally. Companies from anywhere can post.' },
];

function FAQ() {
  const [open, setOpen] = useState(null);
  return (
    <section className="hunt-section-enter" style={{ borderBottom:`1px solid ${T.rule}` }} id="faq">
      <div style={css.sectionHead}><span>FAQ Index</span><span>6 Entries</span></div>
      <style>{`
        .hunt-faq-answer {
          max-height: 0;
          overflow: hidden;
          opacity: 0;
          margin-top: 0;
          transition: max-height 0.4s cubic-bezier(0.4,0,0.2,1), opacity 0.3s ease, margin-top 0.3s ease;
          font-size: 13px;
          line-height: 1.65;
          font-family: ${T.mono};
          color: ${T.ink2};
        }
        .hunt-faq-answer.open {
          max-height: 300px;
          opacity: 1;
          margin-top: 12px;
        }
        .hunt-faq-plus {
          transition: transform 0.3s cubic-bezier(0.4,0,0.2,1), color 0.2s;
        }
      `}</style>
      {FAQS.map((f, i) => (
        <div key={i} onClick={() => setOpen(open===i ? null : i)}
          style={{ borderBottom:`1px solid ${T.rule}`, padding:'20px 28px', cursor:'pointer', display:'grid', gridTemplateColumns:'50px 1fr 40px', gap:20, alignItems:'start', background: open===i ? 'rgba(26,53,232,0.03)' : 'transparent', transition:'background 0.2s' }}>
          <div style={{ fontSize:10, color:T.blue, letterSpacing:'0.15em', fontFamily:T.mono, paddingTop:4 }}>Q.{String(i+1).padStart(2,'0')}</div>
          <div>
            <div style={{ fontFamily:T.display, fontSize:18, fontWeight:500, letterSpacing:'-0.015em', lineHeight:1.25 }}>{f.q}</div>
            <div className={`hunt-faq-answer${open===i ? ' open' : ''}`}>{f.a}</div>
          </div>
          <div className="hunt-faq-plus" style={{ fontFamily:T.mono, fontSize:20, justifySelf:'end', paddingTop:2, transform: open===i ? 'rotate(45deg)' : 'none', color: open===i ? T.blue : T.ink }}>+</div>
        </div>
      ))}
    </section>
  );
}

function CTAForm({ mode, onSignIn, onPreBook }) {
  const [role, setRole] = useState(mode === 'startup' ? 'company' : 'student');
  useEffect(() => { setRole(mode === 'startup' ? 'company' : 'student'); }, [mode]);
 
  return (
    <div>
      <div style={{ display:'flex', border:'1px solid rgba(255,255,255,0.25)', marginBottom:18 }}>
        {[['company',"I'M HIRING"],['student',"I'M BUILDING"]].map(([val,label]) => (
          <button key={val} onClick={() => setRole(val)}
            style={{ flex:1, padding:13, border:0, cursor:'pointer', background: role===val ? T.hl : 'transparent', color: role===val ? T.ink : T.paper, fontFamily:T.mono, fontSize:11, textTransform:'uppercase', letterSpacing:'0.1em', transition:'background 0.15s, color 0.15s' }}>
            {label}
          </button>
        ))}
      </div>
      {role === 'student' ? (
        <div>
          <button onClick={onSignIn} style={{ width:'100%', padding:15, background:T.blue, color:T.paper, border:`1px solid ${T.blue}`, fontFamily:T.mono, fontSize:13, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer', marginBottom:10 }}>
            Create Your Profile →
          </button>
          <p style={{ fontSize:11, color:'rgba(255,255,255,0.4)', fontFamily:T.mono, textAlign:'center', letterSpacing:'0.04em', margin:0 }}>No resume needed. Free forever.</p>
        </div>
      ) : (
        <div>
          <button onClick={onPreBook} style={{ width:'100%', padding:15, background:T.hl, color:T.ink, border:'none', fontFamily:T.mono, fontSize:13, textTransform:'uppercase', letterSpacing:'0.08em', cursor:'pointer', marginBottom:10 }}>
            Post a Role →
          </button>
          <p style={{ fontSize:11, color:'rgba(255,255,255,0.4)', fontFamily:T.mono, textAlign:'center', letterSpacing:'0.04em', margin:0 }}>₹0 during early access. We'll reach out personally.</p>
        </div>
      )}
    </div>
  );
}
 
function CTAAndFooter({ mode, onSignIn, onPreBook, navigate }) {
  const isStudent = mode === 'candidate';
  const linkStyle = { color:'rgba(255,255,255,0.55)', textDecoration:'none', fontSize:12, fontFamily:T.mono, transition:'color 0.15s', cursor:'pointer', background:'transparent', border:'none', padding:0, display:'inline' };
 
  const handleLink = (href) => {
    if (href.startsWith('http')) { window.open(href, '_blank', 'noopener,noreferrer'); }
    else if (href.startsWith('/#')) { navigate('/'); setTimeout(() => { const el = document.getElementById(href.slice(2)); if (el) el.scrollIntoView({ behavior:'smooth' }); }, 100); }
    else { navigate(href); }
  };
 
  return (
    <section style={{ background:T.ink, color:T.paper, position:'relative', overflow:'hidden' }} id="waitlist">
 
      {/* Subtle full-width background image — sits behind everything, low opacity */}
      <div
        style={{
          position:'absolute', inset:0,
          backgroundImage:`url(${SHARK_IMG})`,
          backgroundSize:'cover',
          backgroundPosition:'center',
          backgroundRepeat:'no-repeat',
          pointerEvents:'none',
          zIndex:0,
        }}
      />
      {/* uniform dark overlay so CTA and footer read as the exact same shade */}
      <div style={{ position:'absolute', inset:0, background:'rgba(10,10,15,0.92)', pointerEvents:'none', zIndex:1 }}/>
 
      {/* ── CTA BLOCK ── */}
      <div style={{ position:'relative', zIndex:2, padding:'72px 28px 64px' }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:56, alignItems:'end' }}>
          <div>
            <div style={{ fontSize:10, color:'rgba(255,255,255,0.45)', textTransform:'uppercase', letterSpacing:'0.12em', fontFamily:T.mono, marginBottom:16 }}>Enrolment</div>
            {isStudent ? (
              <h2 style={{ fontFamily:T.display, fontSize:'clamp(40px,6vw,76px)', fontWeight:500, letterSpacing:'-0.03em', lineHeight:0.92, margin:'0 0 16px' }}>
                Apply smart.<br/><span style={{ background:T.hl, color:T.ink, padding:'0 6px' }}>Get seen.</span>
              </h2>
            ) : (
              <h2 style={{ fontFamily:T.display, fontSize:'clamp(40px,6vw,76px)', fontWeight:500, letterSpacing:'-0.03em', lineHeight:0.92, margin:'0 0 16px' }}>
                Stop reading<br/><span style={{ textDecoration:'line-through', textDecorationColor:'#6B83FF', textDecorationThickness:2, color:'rgba(255,255,255,0.4)' }}>resumes</span>.<br/>Start reading <span style={{ background:T.hl, color:T.ink, padding:'0 6px' }}>output.</span>
              </h2>
            )}
            <div style={{ display:'flex', gap:10, flexWrap:'wrap', fontSize:10, color:'rgba(255,255,255,0.65)', letterSpacing:'0.1em', textTransform:'uppercase', fontFamily:T.mono }}>
              {['Skill Verified','Rolling Intake','No Resumes'].map(tag => (
                <span key={tag}><span style={{ color:'#6B83FF' }}>[ </span>{tag}<span style={{ color:'#6B83FF' }}> ]</span></span>
              ))}
            </div>
          </div>
          <div>
            <CTAForm mode={mode} onSignIn={onSignIn} onPreBook={onPreBook}/>
          </div>
        </div>
      </div>
 
      {/* ── FOOTER BLOCK — same section, no border/seam from the CTA above ── */}
      
      <div style={{ position:'relative', zIndex:2, padding:'0 28px 28px' }}>
        <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr 1fr', gap:32, marginBottom:32, paddingTop:48 }}>
          <div>
            <HuntLogo height={26} bg={T.ink}/>
            <div style={{ fontSize:12, color:'rgba(255,255,255,0.45)', maxWidth:280, lineHeight:1.6, marginTop:14, fontFamily:T.mono }}>Hiring, disassembled. A platform where output outranks the résumé.</div>
            <div style={{ fontSize:10, color:'rgba(255,255,255,0.3)', textTransform:'uppercase', letterSpacing:'0.1em', fontFamily:T.mono, marginTop:18 }}>Made in BLR · 2026</div>
          </div>
          {Object.entries(FOOTER_LINKS).map(([head, links]) => (
            <div key={head}>
              <div style={{ fontSize:11, textTransform:'uppercase', letterSpacing:'0.1em', fontFamily:T.mono, marginBottom:14, color:T.paper, fontWeight:700 }}>{head}</div>
              <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:9 }}>
                {Object.entries(links).map(([label, href]) => (
                  <li key={label}>
                    <button onClick={() => handleLink(href)} style={linkStyle}
                      onMouseEnter={e=>e.currentTarget.style.color='#fff'} onMouseLeave={e=>e.currentTarget.style.color='rgba(255,255,255,0.55)'}>
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingTop:20, borderTop:'1px solid rgba(255,255,255,0.1)', fontSize:10, textTransform:'uppercase', letterSpacing:'0.1em', color:'rgba(255,255,255,0.3)', fontFamily:T.mono, flexWrap:'wrap', gap:12 }}>
          <div>© 2026 HUNT · All Rights Reserved</div>
          <div style={{ display:'flex', gap:20 }}>
            {[['Privacy Policy','/privacy'],['Terms & Conditions','/terms'],['Cookie Policy','/cookies']].map(([l,h]) => (
              <button key={l} onClick={() => navigate(h)} style={{ ...linkStyle, fontSize:10 }}
                onMouseEnter={e=>e.currentTarget.style.color='rgba(255,255,255,0.7)'} onMouseLeave={e=>e.currentTarget.style.color='rgba(255,255,255,0.3)'}>{l}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
// ─── SCROLL REVEAL INIT ───────────────────────────────────────────────────────
// Attaches IntersectionObserver to all .hunt-reveal* elements globally
// and adds nav shadow on scroll. Renders nothing.
function ScrollRevealInit() {
  useEffect(() => {
    // Reveal observer
    const classes = ['hunt-reveal','hunt-reveal-left','hunt-reveal-right','hunt-reveal-scale','hunt-section-enter'];
    const allEls = [];
    classes.forEach(cls => {
      document.querySelectorAll(`.${cls}`).forEach(el => allEls.push(el));
    });

    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    allEls.forEach(el => io.observe(el));

    // Nav shadow on scroll
    const nav = document.querySelector('nav');
    const onScroll = () => {
      if (!nav) return;
      if (window.scrollY > 10) nav.classList.add('hunt-nav-scrolled');
      else nav.classList.remove('hunt-nav-scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
  return null;
}

// ─── AUDIENCE TOGGLE PILL (design-system styled) ─────────────────────────────
function AudiencePill({ mode, onChange }) {
  return (
    <div style={{ position:'fixed', bottom:28, left:'50%', transform:'translateX(-50%)', zIndex:999, display:'flex', alignItems:'center', background:T.paper, border:`1px solid ${T.rule}`, padding:3, gap:3, boxShadow:'0 4px 24px rgba(10,10,15,0.14)', whiteSpace:'nowrap' }}>
      <button onClick={() => onChange('candidate')}
        style={{ fontFamily:T.mono, fontSize:11, padding:'8px 20px', border: mode==='candidate' ? `1px solid ${T.blue}` : '1px solid transparent', background: mode==='candidate' ? T.blue : 'transparent', color: mode==='candidate' ? T.paper : T.ink2, cursor:'pointer', textTransform:'uppercase', letterSpacing:'0.08em', transition:'all 0.2s' }}>
        I'm a Student
      </button>
      <button onClick={() => onChange('startup')}
        style={{ fontFamily:T.mono, fontSize:11, padding:'8px 20px', border: mode==='startup' ? `1px solid ${T.ink}` : '1px solid transparent', background: mode==='startup' ? T.ink : 'transparent', color: mode==='startup' ? T.paper : T.ink2, cursor:'pointer', textTransform:'uppercase', letterSpacing:'0.08em', transition:'all 0.2s' }}>
        I'm a Startup
      </button>
    </div>
  );
}

// ─── ROOT EXPORT ──────────────────────────────────────────────────────────────
export default function LandingPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState(() => {
    const p = new URLSearchParams(window.location.search);
    return p.get('mode') === 'startup' ? 'startup' : 'candidate';
  });
  const [showPreBook, setPreBook] = useState(false);

  const handleSignIn = async () => {
    try { await signInWithGoogle(); }
    catch (e) { console.error(e); alert('Failed to sign in. Please try again.'); }
  };

  const handleRecruiterSignIn = async () => {
    try { await signInWithGoogleAsRecruiter(); }
    catch (e) { console.error(e); alert('Failed to sign in. Please try again.'); }
  };

  const handleTalkToFounder = () => {
    window.open(FOUNDER_CALL_URL, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet"/>
      <style>{`
        *{box-sizing:border-box}
        html{scroll-behavior:smooth;overflow-x:clip;scrollbar-color:#9DB7FF transparent;scrollbar-width:thin}
        html,body{margin:0;padding:0;background:${T.paper};-webkit-font-smoothing:antialiased;width:100%;overflow-x:clip}
        ::selection{background:${T.hl};color:${T.ink}}
        html::-webkit-scrollbar, body::-webkit-scrollbar{width:12px;height:0}
        html::-webkit-scrollbar:horizontal, body::-webkit-scrollbar:horizontal{height:0}
        html::-webkit-scrollbar-track, body::-webkit-scrollbar-track{background:transparent}
        html::-webkit-scrollbar-thumb, body::-webkit-scrollbar-thumb{
          border:3px solid ${T.paper};
          border-radius:999px;
          background-color:rgba(0,82,255,0.06);
          background-image:radial-gradient(circle, rgba(26,53,232,0.38) 1.1px, transparent 1.4px);
          background-size:6px 6px;
          background-position:center;
        }
        html::-webkit-scrollbar-thumb:hover, body::-webkit-scrollbar-thumb:hover{background-color:rgba(0,82,255,0.12)}

        /* ── STICKY SECTION HEADS ── */
        .hunt-section-head-sticky {
          position: sticky;
          top: 57px;
          z-index: 40;
          background: ${T.paper};
          border-bottom: 1px solid ${T.rule};
          display: flex;
          justify-content: space-between;
          padding: 12px 28px;
          font-size: 10.5px;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: ${T.ink2};
          font-family: ${T.mono};
        }

        /* ── FOOTER HEADING BOLD ── */
        .hunt-footer-head {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          font-family: ${T.mono};
          margin-bottom: 14px;
          color: ${T.ink};
          font-weight: 700;
        }
        .hunt-reveal {
          opacity: 0;
          transform: translateY(28px);
          transition: opacity 0.75s cubic-bezier(0.22,1,0.36,1), transform 0.75s cubic-bezier(0.22,1,0.36,1);
          will-change: opacity, transform;
        }
        .hunt-reveal.in {
          opacity: 1;
          transform: translateY(0);
        }
        .hunt-reveal-left {
          opacity: 0;
          transform: translateX(-24px);
          transition: opacity 0.7s cubic-bezier(0.22,1,0.36,1), transform 0.7s cubic-bezier(0.22,1,0.36,1);
        }
        .hunt-reveal-left.in {
          opacity: 1;
          transform: translateX(0);
        }
        .hunt-reveal-right {
          opacity: 0;
          transform: translateX(24px);
          transition: opacity 0.7s cubic-bezier(0.22,1,0.36,1), transform 0.7s cubic-bezier(0.22,1,0.36,1);
        }
        .hunt-reveal-right.in {
          opacity: 1;
          transform: translateX(0);
        }
        .hunt-reveal-scale {
          opacity: 0;
          transform: scale(0.96);
          transition: opacity 0.65s cubic-bezier(0.22,1,0.36,1), transform 0.65s cubic-bezier(0.22,1,0.36,1);
        }
        .hunt-reveal-scale.in {
          opacity: 1;
          transform: scale(1);
        }

        /* stagger children */
        .hunt-stagger > *:nth-child(1) { transition-delay: 0s; }
        .hunt-stagger > *:nth-child(2) { transition-delay: 0.08s; }
        .hunt-stagger > *:nth-child(3) { transition-delay: 0.16s; }
        .hunt-stagger > *:nth-child(4) { transition-delay: 0.24s; }

        /* section border entrance */
        .hunt-section-enter {
          opacity: 0;
          transform: translateY(16px);
          transition: opacity 0.6s ease, transform 0.6s cubic-bezier(0.22,1,0.36,1);
        }
        .hunt-section-enter.in {
          opacity: 1;
          transform: translateY(0);
        }

        /* smooth link + button interactions */
        a, button { transition: opacity 0.15s, color 0.15s, background 0.15s, transform 0.15s, box-shadow 0.15s; }

        /* page-level fade in */
        @keyframes huntPageIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        .hunt-page-in { animation: huntPageIn 0.6s cubic-bezier(0.22,1,0.36,1) forwards; }

        /* nav scroll shadow */
        .hunt-nav-scrolled { background:rgba(242,240,232,0.76)!important; box-shadow: 0 1px 0 ${T.rule}, 0 4px 24px rgba(10,10,15,0.05); }

        @media(max-width:900px){
          .hunt-grid-4{grid-template-columns:repeat(2,1fr)!important}
          .hunt-2col{grid-template-columns:1fr!important}
          .hunt-nav-links{display:none!important}
        }
        @media(max-width:600px){
          .hunt-grid-4{grid-template-columns:1fr 1fr!important}
          .hunt-stat-3{grid-template-columns:1fr!important}
          .hunt-footer-grid{grid-template-columns:1fr!important}
        }
      `}</style>

      <ScrollRevealInit/>

      <div className="hunt-page-in" style={{ maxWidth:1240, margin:'0 auto', borderLeft:`1px solid ${T.rule}`, borderRight:`1px solid ${T.rule}`, background:T.paper, position:'relative', minHeight:'100vh' }}>
        <Nav mode={mode} onSignIn={handleSignIn} onRecruiterSignIn={handleRecruiterSignIn} navigate={navigate}/>
        <div style={{ position:'relative' }}>
          <div
            style={{
              position:'absolute',
              left:'min(calc((1240px - 100vw) / 2), 0px)',
              right:'min(calc((1240px - 100vw) / 2), 0px)',
              top:'68%',
              bottom:0,
              backgroundImage:'radial-gradient(circle, rgba(0,82,255,0.66) 1.05px, transparent 1.45px)',
              backgroundSize:'10px 10px',
              backgroundPosition:'0 0',
              WebkitMaskImage:'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.28) 20%, rgba(0,0,0,0.68) 58%, #000 100%)',
              maskImage:'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.28) 20%, rgba(0,0,0,0.68) 58%, #000 100%)',
              pointerEvents:'none',
              zIndex:0,
            }}
          />
          <div style={{ position:'relative', zIndex:1 }}>
            <Hero mode={mode} onSignIn={handleSignIn} onPreBook={() => setPreBook(true)} onFounder={handleTalkToFounder}/>
            <DemoSection mode={mode}/>
          </div>
        </div>
        <Marquee/>
        <Stats mode={mode}/>
        <ProblemLeadIn mode={mode}/>
        <Problem mode={mode}/>
        <HowItWorks mode={mode}/>
        <HuntScore/>
        <WhyHunt mode={mode}/>
        <Testimonials/>
        <FAQ/>
        <CTAAndFooter mode={mode} onSignIn={handleSignIn} onPreBook={() => setPreBook(true)} navigate={navigate}/>
      </div>

      <AudiencePill mode={mode} onChange={setMode}/>
      {showPreBook && <PreBookModal onClose={() => setPreBook(false)}/>}
    </>
  );
}
