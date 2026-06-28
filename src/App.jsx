// src/App.jsx
import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChange } from './services/supabase';
import { supabase } from './services/supabase';
import AuthCallback from './components/AuthCallback';
import { getExistingRole } from './services/supabase';
import LandingPage from './components/LandingPage';
import StudentOnboarding from './components/StudentOnboarding';
import StudentDashboard from './components/StudentDashboard';
import RecruiterOnboarding from './components/RecruiterOnboarding';
import RecruiterDashboard from './components/RecruiterDashboard';
import ApplyPage from './components/ApplyPage';
import AdminDashboard from './components/AdminDashboard';
import AboutPage from './components/AboutPage';
import { BriefsPage, PricingPage, ResearchPage, PostRolePage, CaseStudiesPage, EnterprisePage, GuidePage, ManifestoPage, PrivacyPage, TermsPage, CookiesPage } from './components/PlaceholderPages';

// ─── SmartRedirect ─────────────────────────────────────────────────────────────
// Runs when a logged-in user hits "/" directly (bookmark, back button, etc.)
// Looks up their role in Supabase and sends them to the right place.
function SmartRedirect({ user }) {
  const [destination, setDestination] = useState(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const role = await getExistingRole(user.id, user.email);
      if      (role === 'student')            setDestination('/studentdashboard');
      else if (role === 'recruiter')          setDestination('/recruiter/dashboard');
      else if (role === 'recruiter_waitlist') setDestination('/recruiter/onboarding');
      else                                    setDestination('/onboarding');
    })();
  }, [user]);

  if (!destination) return <LoadingScreen />;
  return <Navigate to={destination} replace />;
}

// ─── LoadingScreen ─────────────────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <div style={{
      minHeight: '100vh', background: '#0A0A0A', color: '#FAFAF8',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'DM Sans', system-ui, sans-serif",
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16, animation: 'pulse 1.4s ease-in-out infinite', display: 'inline-block' }}>🎯</div>
        <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.06em' }}>Loading HUNT…</p>
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.6;transform:scale(0.92)} }`}</style>
    </div>
  );
}

// ─── SessionExpiredBanner ──────────────────────────────────────────────────────
// Shows a small non-intrusive banner when the user's session silently expires.
function SessionExpiredBanner({ onDismiss }) {
  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999,
      background: '#1a0f00', borderBottom: '1px solid rgba(216,90,48,0.4)',
      padding: '10px 20px', display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', fontFamily: "'DM Sans', system-ui, sans-serif",
    }}>
      <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', margin: 0 }}>
        Your session expired. Please sign in again.
      </p>
      <button onClick={onDismiss} style={{
        background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)',
        fontSize: 18, cursor: 'pointer', padding: '0 4px', lineHeight: 1,
      }}>×</button>
    </div>
  );
}

// ─── App ───────────────────────────────────────────────────────────────────────
function App() {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = onAuthStateChange((event, session) => {
      const newUser = session?.user || null;

      // Detect session expiry — when a previously-logged-in user's token
      // expires, Supabase fires SIGNED_OUT with no session.
      if (event === 'SIGNED_OUT' && user !== null) {
        setSessionExpired(true);
      }

      setUser(newUser);
      setLoading(false);
    });

    return () => subscription?.unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <BrowserRouter>
      {sessionExpired && !user && (
        <SessionExpiredBanner onDismiss={() => setSessionExpired(false)} />
      )}
      <Routes>
        {/* Root: smart redirect for logged-in users, landing page for guests */}
        <Route
          path="/"
          element={user ? <SmartRedirect user={user} /> : <LandingPage />}
        />

        {/* OAuth callback — always accessible, no auth guard.
            Supabase hasn't set the session yet when this page loads. */}
        <Route path="/auth/callback" element={<AuthCallback />} />

        {/* ── Student routes ── */}
        <Route
          path="/onboarding"
          element={user ? <StudentOnboarding /> : <Navigate to="/" replace />}
        />
        <Route
          path="/studentdashboard"
          element={user ? <StudentDashboard /> : <Navigate to="/" replace />}
        />
        {/* FIX: /swipe was used by StudentOnboarding's handleStartSwiping()
            but didn't exist as a route — caused a blank 404 after onboarding.
            Now aliased to StudentDashboard so both paths work. */}
        <Route
          path="/swipe"
          element={user ? <StudentDashboard /> : <Navigate to="/" replace />}
        />

        {/* ── Recruiter routes ── */}
        <Route
          path="/recruiter/onboarding"
          element={user ? <RecruiterOnboarding /> : <Navigate to="/" replace />}
        />
        <Route
          path="/recruiter/dashboard"
          element={user ? <RecruiterDashboard /> : <Navigate to="/" replace />}
        />

        {/* ── Public routes ── */}
        <Route path="/apply/:slug" element={<ApplyPage />} />
        <Route path="/admin"       element={<AdminDashboard />} />

        {/* ── landing-page routes ── */}
        <Route path="/about" element={<AboutPage />} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />

        <Route path="/briefs"        element={<BriefsPage/>}/>
        <Route path="/pricing"       element={<PricingPage/>}/>
        <Route path="/research"      element={<ResearchPage/>}/>
        <Route path="/post-role"     element={<PostRolePage/>}/>
        <Route path="/case-studies"  element={<CaseStudiesPage/>}/>
        <Route path="/enterprise"    element={<EnterprisePage/>}/>
        <Route path="/guide"         element={<GuidePage/>}/>
        <Route path="/manifesto"     element={<ManifestoPage/>}/>
        <Route path="/privacy"       element={<PrivacyPage/>}/>
        <Route path="/terms"         element={<TermsPage/>}/>
        <Route path="/cookies"       element={<CookiesPage/>}/>
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;
