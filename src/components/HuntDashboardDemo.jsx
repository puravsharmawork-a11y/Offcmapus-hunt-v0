import React, { useState, useEffect, useRef, useCallback } from 'react';

// ─── DESIGN TOKENS (matches LandingPage.jsx) ──────────────────────────────────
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
  green:    '#1A8A4A',
  purple:   '#7C3AED',
};

// ─── JOB DATA ─────────────────────────────────────────────────────────────────
const JOBS = [
  { id: 'AFC51391', company: 'TOODLERS', logo: 'T', logoColor: T.blue, title: 'React Developer Intern', match: 72, stipend: '₹20,000', duration: '2-3 mo', location: 'Remote', slots: 50, applicants: '0/50', competition: 'LOW', skills: ['REACT', 'NODE.JS', 'TAILWIND'], breakdown: { 'Skill Match': 68, 'Project Relevance': 15, 'GitHub Activity': 8, Recency: 10, 'Tool Match': 3 } },
  { id: 'B3F12AB', company: 'INDRI AI', logo: 'I', logoColor: '#0F6E56', title: 'ML Intern', match: 61, stipend: '₹15,000', duration: '3 mo', location: 'Bengaluru', slots: 30, applicants: '4/30', competition: 'LOW', skills: ['PYTHON', 'ML', 'PANDAS'], breakdown: { 'Skill Match': 45, 'Project Relevance': 0, 'GitHub Activity': 6, Recency: 8, 'Tool Match': 2 } },
  { id: 'C9E34CD', company: 'FRAME ZERO', logo: 'F', logoColor: '#854F0B', title: 'Product Design Intern', match: 58, stipend: '₹18,000', duration: '2 mo', location: 'Mumbai', slots: 20, applicants: '2/20', competition: 'MED', skills: ['FIGMA', 'UI/UX', 'REACT'], breakdown: { 'Skill Match': 40, 'Project Relevance': 8, 'GitHub Activity': 2, Recency: 5, 'Tool Match': 3 } },
  { id: 'D7A90EF', company: 'MOSSY', logo: 'M', logoColor: '#533AB7', title: 'Backend Intern', match: 55, stipend: '₹12,000', duration: '1-3 mo', location: 'Remote', slots: 40, applicants: '6/40', competition: 'LOW', skills: ['NODE.JS', 'POSTGRESQL', 'REST'], breakdown: { 'Skill Match': 38, 'Project Relevance': 5, 'GitHub Activity': 8, Recency: 4, 'Tool Match': 0 } },
  { id: 'E2C45FG', company: 'BIZMET SERVICES', logo: 'B', logoColor: '#222', title: 'Python Developer Intern', match: 30, stipend: '₹5,000', duration: '1-3 mo', location: 'Jaipur', slots: 100, applicants: '9/100', competition: 'LOW', skills: ['PYTHON', 'PANDAS', 'SQL'], breakdown: { 'Skill Match': 12, 'Project Relevance': 0, 'GitHub Activity': 8, Recency: 10, 'Tool Match': 0 } },
  { id: 'F5D78HI', company: 'KETTLE', logo: 'K', logoColor: '#185FA5', title: 'Full Stack Intern', match: 66, stipend: '₹25,000', duration: '3 mo', location: 'Delhi', slots: 15, applicants: '1/15', competition: 'LOW', skills: ['REACT', 'EXPRESS', 'MONGODB'], breakdown: { 'Skill Match': 50, 'Project Relevance': 10, 'GitHub Activity': 6, Recency: 8, 'Tool Match': 3 } },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function matchColor(pct) {
  if (pct >= 60) return T.blue;
  if (pct >= 45) return '#e5a000';
  return '#c0392b';
}

function useInterval(fn, delay) {
  const ref = useRef(fn);
  useEffect(() => { ref.current = fn; }, [fn]);
  useEffect(() => {
    if (delay == null) return;
    const id = setInterval(() => ref.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
function Toast({ msg, visible }) {
  return (
    <div style={{
      position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
      background: T.ink, color: T.paper, fontFamily: T.mono, fontSize: 10,
      padding: '7px 14px', borderRadius: 3, whiteSpace: 'nowrap',
      opacity: visible ? 1 : 0, transition: 'opacity 0.3s', pointerEvents: 'none',
      zIndex: 30, letterSpacing: '0.04em',
    }}>{msg}</div>
  );
}

// ─── SIDEBAR NAV ──────────────────────────────────────────────────────────────
function SidebarNav({ page, onNavigate, score, tier, appliesLeft }) {
  const navItem = (id, label, icon, target) => (
    <div
      key={id}
      onClick={() => onNavigate(target)}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '9px 14px', fontSize: 10, textTransform: 'uppercase',
        letterSpacing: '0.08em', fontFamily: T.mono,
        color: page === target ? T.blue : T.ink2,
        borderLeft: `2px solid ${page === target ? T.blue : 'transparent'}`,
        background: page === target ? T.blueTint : 'transparent',
        cursor: 'pointer', transition: 'all 0.15s',
      }}
    >{icon} {label}</div>
  );

  return (
    <div style={{ width: 178, background: T.paper, borderRight: `1px solid ${T.rule}`, display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
      {/* Logo */}
      <div style={{ padding: '12px 14px 10px', borderBottom: `1px solid ${T.rule}` }}>
        <div style={{ fontFamily: T.mono, fontSize: 14, fontWeight: 600, color: T.blue, letterSpacing: '0.1em' }}>HUNT</div>
        <div style={{ fontSize: 8, color: T.ink2 }}>v0.4 · BETA</div>
      </div>
      {/* Profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderBottom: `1px solid ${T.rule}` }}>
        <div style={{ width: 28, height: 28, borderRadius: 4, background: T.blue, color: T.paper, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 600, flexShrink: 0 }}>PS</div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 500 }}>Purav Sharma</div>
          <div style={{ fontSize: 9, color: T.ink2, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Student</div>
        </div>
      </div>
      {/* Hunt Score */}
      <div style={{ margin: '10px 12px', border: `1px solid ${T.rule}`, padding: '8px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.1em', color: T.ink2 }}>▲ Hunt Score</div>
          <div style={{ fontSize: 8, color: T.ink2, textTransform: 'uppercase', marginTop: 2 }}>{tier}</div>
        </div>
        <div style={{ fontFamily: T.display, fontSize: 22, fontWeight: 600, color: T.blue, letterSpacing: '-0.03em', transition: 'all 0.4s' }}>{score}</div>
      </div>
      {/* Nav */}
      <nav style={{ flex: 1, paddingTop: 4 }}>
        {navItem('explore', 'Explore', '◎', 'explore')}
        {navItem('home', 'Home', '⌂', 'home')}
        {navItem('network', 'Network', '◉', 'home')}
        {navItem('profile', 'Profile', '○', 'home')}
      </nav>
      {/* Applies left */}
      <div style={{ padding: '10px 12px', borderTop: `1px solid ${T.rule}`, fontFamily: T.mono, fontSize: 9, color: T.ink2 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Applies left</span>
          <span>{appliesLeft}/5</span>
        </div>
        <div style={{ display: 'flex', gap: 3, marginTop: 5 }}>
          {[...Array(5)].map((_, i) => (
            <div key={i} style={{ width: 14, height: 6, background: i < appliesLeft ? T.blue : T.rule, borderRadius: 1, transition: 'background 0.3s' }} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
function HomePage({ applications, offers, onSwitchToExplore }) {
  const [tab, setTab] = useState('applications');

  // Auto-switch to offers tab when new offer arrives
  useEffect(() => {
    if (offers.length > 0 && tab !== 'offers') {
      const t = setTimeout(() => setTab('offers'), 500);
      return () => clearTimeout(t);
    }
  }, [offers.length]);

  const tabs = ['applications', 'offers', 'assessments', 'saved'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div style={{ padding: '18px 20px 12px', borderBottom: `1px solid ${T.rule}`, flexShrink: 0 }}>
        <div style={{ fontSize: 9, color: T.ink2, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>▲ HOME</div>
        <div style={{ fontFamily: T.display, fontSize: 22, fontWeight: 500, letterSpacing: '-0.02em', lineHeight: 1 }}>
          Welcome back, <em style={{ fontStyle: 'italic', color: T.blue }}>Purav.</em>
        </div>
      </div>

      {/* Task banner */}
      <div style={{ margin: '12px 16px 8px', border: `1px solid ${T.rule}`, padding: '12px 14px', background: 'rgba(255,255,255,0.5)', borderRadius: 4, flexShrink: 0 }}>
        <div style={{ fontSize: 9, color: T.ink2, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>▲ IMPORTANT TASKS · 1</div>
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 3 }}>Complete your profile</div>
        <div style={{ fontSize: 10, color: T.ink2, marginBottom: 10 }}>You're 80% done — finish to improve match scores.</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.08em', color: T.ink2 }}>Progress</span>
          <span style={{ fontSize: 10, color: T.blue }}>80%</span>
        </div>
        <div style={{ height: 3, background: T.rule, borderRadius: 2 }}>
          <div style={{ height: '100%', width: '80%', background: T.blue, borderRadius: 2 }} />
        </div>
        <button style={{ marginTop: 10, padding: '7px 14px', background: T.ink, color: T.paper, fontSize: 9, fontFamily: T.mono, textTransform: 'uppercase', letterSpacing: '0.1em', border: 'none', cursor: 'pointer', borderRadius: 2 }}>
          COMPLETE NOW
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: `1px solid ${T.rule}`, padding: '0 16px', flexShrink: 0 }}>
        {tabs.map(t => (
          <div
            key={t}
            onClick={() => setTab(t)}
            style={{
              fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em',
              padding: '10px 12px 8px', cursor: 'pointer', fontFamily: T.mono,
              color: tab === t ? T.ink : T.ink2,
              borderBottom: `2px solid ${tab === t ? T.blue : 'transparent'}`,
              position: 'relative', transition: 'color 0.15s',
            }}
          >
            {t}
            {t === 'offers' && offers.length > 0 && (
              <span style={{ position: 'absolute', top: 7, right: 1, background: T.blue, color: T.paper, fontSize: 8, borderRadius: '50%', width: 14, height: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>
                {offers.length}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {tab === 'applications' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px 80px 60px', padding: '8px 16px', background: T.paper2, borderBottom: `1px solid ${T.rule}`, fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.1em', color: T.ink2, fontFamily: T.mono }}>
              <span>Role</span><span>Applied</span><span>Status</span><span>Match</span>
            </div>
            {applications.length === 0 ? (
              <EmptyState icon="○" title="No applications yet." sub={<>Head to <span onClick={onSwitchToExplore} style={{ color: T.blue, cursor: 'pointer', textDecoration: 'underline' }}>Explore</span> to find your first role.</>} />
            ) : (
              applications.map((app, i) => (
                <div key={app.id + i} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 80px 60px', padding: '12px 16px', borderBottom: `1px solid ${T.rule}`, alignItems: 'center', animation: 'huntSlideIn 0.4s cubic-bezier(0.22,1,0.36,1) forwards' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ width: 22, height: 22, borderRadius: 3, background: app.logoColor, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, marginRight: 8, flexShrink: 0 }}>{app.logo}</div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 500 }}>{app.title}</div>
                      <div style={{ fontSize: 9, color: T.ink2 }}>{app.company}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 10, color: T.ink2, fontFamily: T.mono }}>{app.date}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 9, color: T.blue, fontFamily: T.mono }}>⏱ SENT</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: matchColor(app.match), fontFamily: T.display }}>{app.match}%</div>
                </div>
              ))
            )}
          </>
        )}

        {tab === 'offers' && (
          <>
            {offers.length === 0 ? (
              <EmptyState icon="☆" title="No offers yet." sub="Offers appear here once recruiters reach out with an interview or hire decision." />
            ) : (
              offers.map((offer, i) => <OfferCard key={i} offer={offer} />)
            )}
          </>
        )}

        {tab === 'assessments' && (
          <EmptyState icon="☐" title="No assessments yet." sub="Skill assessments will appear here when assigned by a startup." />
        )}

        {tab === 'saved' && (
          <EmptyState icon="☆" title="Nothing saved yet." sub="Bookmark roles from Explore to see them here." />
        )}
      </div>
    </div>
  );
}

function EmptyState({ icon, title, sub }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', textAlign: 'center' }}>
      <div style={{ fontSize: 28, marginBottom: 10, opacity: 0.4 }}>{icon}</div>
      <div style={{ fontFamily: T.display, fontSize: 16, fontWeight: 500, color: T.ink, marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 10, color: T.ink2, lineHeight: 1.6, maxWidth: 220, fontFamily: T.mono }}>{sub}</div>
    </div>
  );
}

function OfferCard({ offer }) {
  const [state, setState] = useState(offer.state || 'pending');
  const isInterview = offer.type === 'interview';

  const headerColor = state === 'confirmed' ? T.green : state === 'accepted' ? T.green : isInterview ? T.purple : T.green;
  const headerBg = state === 'confirmed' || state === 'accepted' ? 'rgba(26,138,74,0.06)' : isInterview ? 'rgba(124,58,237,0.06)' : 'rgba(26,138,74,0.06)';
  const headerLabel = state === 'accepted' ? '✓ OFFER ACCEPTED — HIRED!' : state === 'confirmed' ? '✓ INTERVIEW CONFIRMED' : isInterview ? '📞 INTERVIEW INVITE' : '🏆 OFFER RECEIVED';

  return (
    <div style={{ margin: '14px 16px', border: `1px solid ${T.rule}`, borderRadius: 4, overflow: 'hidden', animation: 'huntSlideIn 0.4s cubic-bezier(0.22,1,0.36,1) forwards' }}>
      <div style={{ padding: '8px 12px', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: 6, borderBottom: `1px solid ${state === 'confirmed' || state === 'accepted' ? 'rgba(26,138,74,0.15)' : isInterview && state === 'pending' ? 'rgba(124,58,237,0.15)' : 'rgba(26,138,74,0.15)'}`, fontWeight: 500, background: headerBg, color: headerColor, fontFamily: T.mono }}>
        {headerLabel}
      </div>
      <div style={{ padding: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <div style={{ width: 30, height: 30, borderRadius: 4, background: offer.logoColor, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>{offer.logo}</div>
          <div>
            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>{offer.company}</div>
            <div style={{ fontFamily: T.display, fontSize: 14, fontWeight: 500 }}>{offer.title}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, fontSize: 9, color: T.ink2, marginBottom: 12, fontFamily: T.mono }}>
          <span>💰 {offer.stipend}/month</span>
          <span>📍 {offer.location}</span>
          <span>⏱ {offer.duration}</span>
        </div>
        {state === 'pending' && (
          <div style={{ display: 'flex', gap: 8 }}>
            {isInterview ? (
              <>
                <button onClick={() => setState('confirmed')} style={{ padding: '8px 14px', background: T.purple, color: '#fff', fontSize: 9, fontFamily: T.mono, textTransform: 'uppercase', letterSpacing: '0.1em', border: 'none', cursor: 'pointer', borderRadius: 2 }}>📅 CONFIRM INTERVIEW</button>
                <button style={{ padding: '8px 14px', background: 'transparent', color: T.ink2, fontSize: 9, fontFamily: T.mono, textTransform: 'uppercase', letterSpacing: '0.1em', border: `1px solid ${T.rule}`, cursor: 'pointer', borderRadius: 2 }}>ASK A QUESTION</button>
              </>
            ) : (
              <>
                <button onClick={() => setState('accepted')} style={{ padding: '8px 14px', background: T.green, color: '#fff', fontSize: 9, fontFamily: T.mono, textTransform: 'uppercase', letterSpacing: '0.1em', border: 'none', cursor: 'pointer', borderRadius: 2 }}>✓ ACCEPT OFFER</button>
                <button style={{ padding: '8px 14px', background: 'transparent', color: T.ink2, fontSize: 9, fontFamily: T.mono, textTransform: 'uppercase', letterSpacing: '0.1em', border: `1px solid ${T.rule}`, cursor: 'pointer', borderRadius: 2 }}>REQUEST MORE TIME</button>
              </>
            )}
          </div>
        )}
        {(state === 'confirmed' || state === 'accepted') && (
          <button style={{ padding: '8px 14px', background: 'transparent', color: T.ink2, fontSize: 9, fontFamily: T.mono, textTransform: 'uppercase', letterSpacing: '0.1em', border: `1px solid ${T.rule}`, cursor: 'default', borderRadius: 2, opacity: 0.6 }}>
            {state === 'accepted' ? 'Congratulations! 🎉' : 'Interview scheduled ✓'}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── JOB PANEL (side drawer) ─────────────────────────────────────────────────
function JobPanel({ job, open, onClose, applied, onApply }) {
  const [barWidth, setBarWidth] = useState(0);
  const [breakWidths, setBreakWidths] = useState({});

  useEffect(() => {
    if (open && job) {
      const t1 = setTimeout(() => setBarWidth(job.match), 120);
      const t2 = setTimeout(() => setBreakWidths(job.breakdown), 250);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    } else {
      setBarWidth(0);
      setBreakWidths({});
    }
  }, [open, job]);

  const mc = job ? matchColor(job.match) : T.blue;

  return (
    <div style={{
      position: 'absolute', right: 0, top: 0, bottom: 0, width: 260,
      background: T.paper, borderLeft: `1px solid ${T.rule}`,
      display: 'flex', flexDirection: 'column',
      transform: open ? 'translateX(0)' : 'translateX(100%)',
      transition: 'transform 0.3s cubic-bezier(0.22,1,0.36,1)',
      zIndex: 10, overflowY: 'auto',
    }}>
      {job && (
        <>
          {/* Header */}
          <div style={{ padding: '10px 12px', borderBottom: `1px solid ${T.rule}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <span style={{ fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.1em', color: T.ink2, fontFamily: T.mono }}>LISTING / #{job.id}</span>
            <button onClick={onClose} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: T.ink2, fontSize: 18, fontFamily: T.mono, lineHeight: 1 }}>×</button>
          </div>

          {/* Company */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px', borderBottom: `1px solid ${T.rule}`, flexShrink: 0 }}>
            <div style={{ width: 32, height: 32, borderRadius: 4, background: job.logoColor, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>{job.logo}</div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, fontFamily: T.mono }}>{job.company}</div>
              <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 8, padding: '2px 6px', border: `1px solid ${T.rule}`, fontFamily: T.mono, color: T.ink2, borderRadius: 2 }}>PAID INTERNSHIP</span>
                <span style={{ fontSize: 8, padding: '2px 6px', border: `1px solid ${T.blue}`, fontFamily: T.mono, color: T.blue, borderRadius: 2 }}>VIEW PROFILE</span>
              </div>
            </div>
          </div>

          {/* Match score */}
          <div style={{ padding: 12, borderBottom: `1px solid ${T.rule}`, flexShrink: 0 }}>
            <div style={{ fontFamily: T.display, fontSize: 36, fontWeight: 600, color: mc, letterSpacing: '-0.04em', lineHeight: 1 }}>{job.match}<span style={{ fontSize: 14 }}>%</span></div>
            <div style={{ fontSize: 9, color: T.ink2, marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: T.mono }}>Competition: {job.competition} — {job.applicants} slots</div>
            <div style={{ height: 14, background: T.paper2, border: `1px solid ${T.rule}`, borderRadius: 2, margin: '8px 0', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: barWidth + '%', background: `linear-gradient(90deg, #e55a00 0%, ${mc} 100%)`, transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8, color: T.ink2, fontFamily: T.mono }}><span>0</span><span>50</span><span>100</span></div>
          </div>

          {/* Meta grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, background: T.rule, flexShrink: 0 }}>
            {[['STIPEND', job.stipend], ['DURATION', job.duration], ['LOCATION', job.location], ['OPEN SLOTS', job.slots + ' slots']].map(([label, val]) => (
              <div key={label} style={{ background: T.paper, padding: '8px 10px' }}>
                <div style={{ fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.08em', color: T.ink2, fontFamily: T.mono, marginBottom: 2 }}>{label}</div>
                <div style={{ fontSize: 11, fontWeight: 500 }}>{val}</div>
              </div>
            ))}
          </div>

          {/* Match breakdown */}
          <div style={{ padding: '10px 12px', borderTop: `1px solid ${T.rule}` }}>
            <div style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, fontFamily: T.mono, marginBottom: 10 }}>▲ MATCH BREAKDOWN</div>
            {Object.entries(job.breakdown).map(([k, v]) => (
              <div key={k} style={{ marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, marginBottom: 3, color: T.ink2, fontFamily: T.mono }}>
                  <span>{k}</span><span>{v}%</span>
                </div>
                <div style={{ height: 3, background: T.rule, borderRadius: 1 }}>
                  <div style={{ height: '100%', width: (breakWidths[k] || 0) + '%', background: v === 0 ? T.rule : T.blue, borderRadius: 1, transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)' }} />
                </div>
              </div>
            ))}
          </div>

          {/* Eligible + apply */}
          <div style={{ padding: '10px 12px', borderTop: `1px solid ${T.rule}` }}>
            <div style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.08em', color: T.ink2, fontFamily: T.mono, marginBottom: 6 }}>ELIGIBLE TO APPLY</div>
            <div style={{ fontSize: 10, color: T.ink }}>you'll use 1 of your 5 weekly slots</div>
          </div>
          <div style={{ padding: '0 12px 16px' }}>
            <button
              onClick={onApply}
              disabled={applied}
              style={{ width: '100%', padding: 11, background: applied ? T.ink2 : T.blue, color: T.paper, fontSize: 10, fontFamily: T.mono, textTransform: 'uppercase', letterSpacing: '0.1em', border: 'none', cursor: applied ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'background 0.15s' }}
            >
              {applied ? '✓ APPLIED' : '→ APPLY NOW'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ─── EXPLORE PAGE ─────────────────────────────────────────────────────────────
function ExplorePage({ appliedJobs, onApply }) {
  const [selectedId, setSelectedId] = useState(null);
  const selectedJob = JOBS.find(j => j.id === selectedId) || null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      {/* Header */}
      <div style={{ padding: '14px 16px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${T.rule}`, flexShrink: 0 }}>
        <div style={{ fontFamily: T.display, fontSize: 18, fontWeight: 500, letterSpacing: '-0.02em' }}>
          Opportunities <em style={{ fontStyle: 'italic' }}>for you.</em>
        </div>
        <div style={{ display: 'flex', gap: 5 }}>
          <span style={{ fontSize: 9, color: T.blue, fontFamily: T.mono, border: `1px solid ${T.blue}`, padding: '4px 8px', cursor: 'pointer' }}>⚡ HUNT-FAST</span>
          <span style={{ fontSize: 9, color: T.ink2, fontFamily: T.mono, border: `1px solid ${T.rule}`, padding: '4px 8px', cursor: 'pointer' }}>FILTERS</span>
        </div>
      </div>

      {/* Search */}
      <input
        style={{ margin: '10px 16px 0', padding: '6px 12px', border: `1px solid ${T.rule}`, background: 'rgba(255,255,255,0.6)', fontSize: 10, fontFamily: T.mono, color: T.ink, outline: 'none', borderRadius: 2 }}
        placeholder="search roles, companies, skills…"
      />
      <div style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.1em', color: T.ink2, padding: '8px 16px', fontFamily: T.mono, flexShrink: 0 }}>{JOBS.length} OPPORTUNITIES</div>

      {/* Grid */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, background: T.rule }}>
          {JOBS.map(job => {
            const mc = matchColor(job.match);
            const applied = appliedJobs.has(job.id);
            const selected = selectedId === job.id;
            return (
              <div
                key={job.id}
                onClick={() => setSelectedId(selected ? null : job.id)}
                style={{ background: selected ? 'rgba(26,53,232,0.05)' : T.paper, padding: 12, cursor: 'pointer', outline: selected ? `2px solid ${T.blue}` : 'none', outlineOffset: -2, transition: 'background 0.15s' }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 20, height: 20, borderRadius: 3, background: job.logoColor, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 8, fontWeight: 700 }}>{job.logo}</div>
                    <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', fontFamily: T.mono }}>{job.company}</div>
                  </div>
                  <span style={{ fontSize: 11, color: T.ink2 }}>☆</span>
                </div>
                <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 4 }}>{job.title}</div>
                <div style={{ textAlign: 'right', marginTop: -18 }}>
                  <div style={{ fontFamily: T.display, fontSize: 13, fontWeight: 600, color: mc }}>{job.match}%</div>
                  <div style={{ fontSize: 7, color: T.ink2, textTransform: 'uppercase', letterSpacing: '0.06em' }}>MATCH</div>
                </div>
                <div style={{ height: 3, background: T.rule, borderRadius: 1, margin: '4px 0' }}>
                  <div style={{ height: '100%', width: job.match + '%', background: mc, borderRadius: 1 }} />
                </div>
                <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap', margin: '6px 0' }}>
                  {job.skills.slice(0, 3).map((s, i) => (
                    <span key={s} style={{ fontSize: 7, padding: '2px 5px', border: `1px solid ${i === 0 ? T.blue : T.rule}`, fontFamily: T.mono, textTransform: 'uppercase', color: i === 0 ? T.blue : T.ink2 }}>{s}</span>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 9, color: T.ink2, fontFamily: T.mono }}>{job.stipend} · {job.location}</div>
                  <div style={{ fontSize: 9, fontFamily: T.mono, color: applied ? T.blue : T.ink2 }}>{applied ? '✓ Applied' : job.applicants + ' applicants'}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Side panel */}
      <JobPanel
        job={selectedJob}
        open={!!selectedJob}
        onClose={() => setSelectedId(null)}
        applied={selectedJob ? appliedJobs.has(selectedJob.id) : false}
        onApply={() => selectedJob && onApply(selectedJob)}
      />
    </div>
  );
}

// ─── BROWSER CHROME ───────────────────────────────────────────────────────────
function BrowserChrome({ children }) {
  return (
    <div style={{ background: T.paper, border: `1px solid ${T.rule}`, borderRadius: 10, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ background: T.paper, borderBottom: `1px solid ${T.rule}`, padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c, i) => (
          <div key={i} style={{ width: 9, height: 9, borderRadius: '50%', background: c }} />
        ))}
        <div style={{ flex: 1, background: 'rgba(255,255,255,0.5)', border: `1px solid ${T.rule}`, borderRadius: 4, padding: '3px 10px', fontSize: 10, color: T.ink2, fontFamily: T.mono, maxWidth: 280, margin: '0 auto' }}>
          hunt-v0.vercel.app/studentdashboard
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {children}
      </div>
    </div>
  );
}

// ─── MAIN DEMO COMPONENT ──────────────────────────────────────────────────────
export default function HuntDashboardDemo() {
  const [page, setPage] = useState('home');
  const [score, setScore] = useState(59);
  const [tier, setTier] = useState('BUILDING');
  const [appliesLeft, setAppliesLeft] = useState(5);
  const [applications, setApplications] = useState([
    { id: 'E2C45FG', title: 'Python Developer Intern', company: 'Bizmet Services Pvt. Ltd.', logo: 'B', logoColor: '#222', date: '9 May', match: 30 }
  ]);
  const [appliedJobs, setAppliedJobs] = useState(new Set(['E2C45FG']));
  const [offers, setOffers] = useState([]);
  const [toast, setToast] = useState({ msg: '', visible: false });
  const toastTimer = useRef(null);

  const showToast = useCallback((msg) => {
    clearTimeout(toastTimer.current);
    setToast({ msg, visible: true });
    toastTimer.current = setTimeout(() => setToast(t => ({ ...t, visible: false })), 2800);
  }, []);

  const handleApply = useCallback((job) => {
    if (appliedJobs.has(job.id)) return;

    // Update applied set
    setAppliedJobs(prev => new Set([...prev, job.id]));
    setAppliesLeft(prev => Math.max(0, prev - 1));

    // Add to applications list
    const now = new Date();
    const dateStr = now.getDate() + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][now.getMonth()];
    setApplications(prev => [...prev, { id: job.id, title: job.title, company: job.company, logo: job.logo, logoColor: job.logoColor, date: dateStr, match: job.match }]);

    // Bump score
    setScore(prev => Math.min(99, prev + 3));
    setTier('STRONG');

    showToast('✓ Application sent to ' + job.company);

    // After 3.5s → interview invite
    setTimeout(() => {
      setOffers([{ type: 'interview', company: job.company, logo: job.logo, logoColor: job.logoColor, title: job.title.toLowerCase(), stipend: job.stipend, location: job.location, duration: job.duration }]);
      showToast('🎉 Interview invite from ' + job.company + '!');
      // Switch home tab will happen via effect in HomePage
    }, 3500);

    // After 7s → offer card
    setTimeout(() => {
      setOffers(prev => [...prev, { type: 'offer', company: 'TOODLERS', logo: 'T', logoColor: T.blue, title: 'react developer intern', stipend: '₹20,000', location: 'Remote', duration: '2-3 mo' }]);
      setScore(prev => Math.min(99, prev + 5));
      showToast('🏆 Offer received from TOODLERS!');
    }, 7000);
  }, [appliedJobs, showToast]);

  return (
    <>
      <style>{`
        @keyframes huntSlideIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      <div style={{ position: 'relative', height: 580, fontFamily: T.mono, color: T.ink }}>
        <BrowserChrome>
          <SidebarNav
            page={page}
            onNavigate={setPage}
            score={score}
            tier={tier}
            appliesLeft={appliesLeft}
          />
          <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
            <Toast msg={toast.msg} visible={toast.visible} />
            {page === 'home' && (
              <div style={{ height: '100%', overflowY: 'auto' }}>
                <HomePage
                  applications={applications}
                  offers={offers}
                  onSwitchToExplore={() => setPage('explore')}
                />
              </div>
            )}
            {page === 'explore' && (
              <ExplorePage
                appliedJobs={appliedJobs}
                onApply={handleApply}
              />
            )}
          </div>
        </BrowserChrome>
      </div>
    </>
  );
}
