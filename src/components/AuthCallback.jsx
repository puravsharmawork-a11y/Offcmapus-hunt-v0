// src/components/AuthCallback.jsx
//
// OAuth callback handler. Supabase redirects here after Google sign-in.
// Reads intended_role from the URL (?intended_role=student or recruiter),
// looks up whether a profile already exists, then routes accordingly.
//
// Decision table:
//  existing role | intended role | result
//  ──────────────────────────────────────────────────────────────────
//  student       | student       | → /studentdashboard
//  student       | recruiter     | → ERROR: already a student
//  recruiter     | recruiter     | → /recruiter/dashboard
//  recruiter     | student       | → ERROR: already a recruiter
//  none          | student       | → /onboarding
//  none          | recruiter     | → /recruiter/onboarding
//  none          | none          | → /onboarding (default)
//  waitlist      | recruiter     | → /recruiter/onboarding

import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, getExistingRole } from '../services/supabase';

export default function AuthCallback() {
  const navigate = useNavigate();
  const [error, setError]   = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'returning' | 'new'

  // FIX 1: Prevent double-routing.
  // Supabase PKCE fires onAuthStateChange twice (INITIAL_SESSION + SIGNED_IN).
  // Without this ref, routing logic ran twice and sometimes sent users to the
  // wrong place because both firings raced against each other.
  const handled = useRef(false);

  useEffect(() => {
    // Read intended_role from query string: /auth/callback?intended_role=recruiter
    const params     = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace('#', '?'));
    const intendedRole =
      params.get('intended_role') ||
      hashParams.get('intended_role') ||
      null;

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!session?.user) return; // exchange not complete yet

        // FIX 1: only execute routing logic once per mount
        if (handled.current) return;
        handled.current = true;

        const user = session.user;
        const existingRole = await getExistingRole(user.id, user.email);

        // ── Already has a profile ───────────────────────────────────────────
        if (existingRole === 'student') {
          if (intendedRole === 'recruiter') {
            setError({
              message: 'This Google account is registered as a student.',
              hint: 'Sign in on the student side to access your dashboard, or use a different Google account to register as a recruiter.',
              cta: { label: 'Go to student sign-in', path: '/' },
            });
            return;
          }
          // Returning student — show "welcome back" briefly
          setStatus('returning');
          setTimeout(() => navigate('/studentdashboard', { replace: true }), 800);
          return;
        }

        if (existingRole === 'recruiter') {
          if (intendedRole === 'student') {
            setError({
              message: 'This Google account is registered as a recruiter.',
              hint: 'Switch to the "I\'m a Startup" view and sign in there, or use a different Google account to register as a student.',
              cta: { label: 'Go to recruiter sign-in', path: '/?mode=startup' },
            });
            return;
          }
          setStatus('returning');
          setTimeout(() => navigate('/recruiter/dashboard', { replace: true }), 800);
          return;
        }

        // ── Approved on waitlist but not yet onboarded ──────────────────────
        if (existingRole === 'recruiter_waitlist') {
          setStatus('new');
          setTimeout(() => navigate('/recruiter/onboarding', { replace: true }), 600);
          return;
        }

        // ── Brand new user ──────────────────────────────────────────────────
        setStatus('new');
        setTimeout(() => {
          if (intendedRole === 'recruiter') {
            navigate('/recruiter/onboarding', { replace: true });
          } else {
            navigate('/onboarding', { replace: true });
          }
        }, 600);
      }
    );

    return () => subscription?.unsubscribe();
  }, [navigate]);

  // ── Error screen (wrong-side sign-in) ──────────────────────────────────────
  if (error) {
    return (
      <div style={{
        minHeight: '100vh', background: '#0A0A0A',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '24px', fontFamily: "'DM Sans', system-ui, sans-serif",
      }}>
        <div style={{
          maxWidth: 440, width: '100%', background: '#131210',
          border: '1px solid rgba(255,255,255,0.10)', borderRadius: 16,
          padding: '40px 36px', textAlign: 'center',
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'rgba(216,90,48,0.12)', border: '1.5px solid rgba(216,90,48,0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px', fontSize: 24,
          }}>⚠️</div>

          <p style={{
            fontSize: 10, fontWeight: 500, letterSpacing: '0.12em',
            textTransform: 'uppercase', color: '#D85A30', marginBottom: 12,
          }}>Account conflict</p>

          <h2 style={{
            fontFamily: "'Editorial New', Georgia, serif", fontSize: 26,
            fontWeight: 400, color: '#FAFAF8', marginBottom: 14,
            lineHeight: 1.15, letterSpacing: '-0.02em',
          }}>{error.message}</h2>

          <p style={{
            fontSize: 13, fontWeight: 300, color: 'rgba(255,255,255,0.5)',
            lineHeight: 1.65, marginBottom: 32,
          }}>{error.hint}</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <a href={error.cta.path} style={{
              display: 'block', padding: '12px 24px', background: '#D85A30',
              color: '#fff', borderRadius: 8, fontSize: 13, fontWeight: 500,
              textDecoration: 'none', textAlign: 'center', transition: 'opacity 0.15s',
            }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >{error.cta.label}</a>

            <button onClick={async () => {
              await supabase.auth.signOut();
              window.location.href = '/';
            }} style={{
              display: 'block', width: '100%', padding: '11px 24px',
              background: 'transparent', color: 'rgba(255,255,255,0.35)',
              border: '1px solid rgba(255,255,255,0.10)', borderRadius: 8,
              fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
            }}
              onMouseEnter={e => {
                e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.color = 'rgba(255,255,255,0.35)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.10)';
              }}
            >Sign out and try a different account</button>
          </div>

          {/* Forgot password / wrong account help */}
          <div style={{
            marginTop: 28, padding: '14px 16px',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8,
            textAlign: 'left',
          }}>
            <p style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.4)', marginBottom: 6, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Can't access your Google account?
            </p>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', lineHeight: 1.6, margin: 0 }}>
              HUNT uses Google sign-in only — there's no separate password. If you can't access
              your Google account, recover it at{' '}
              <a href="https://accounts.google.com/signin/recovery" target="_blank" rel="noopener noreferrer"
                style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'underline' }}>
                accounts.google.com
              </a>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ── Loading / transitioning screen ─────────────────────────────────────────
  return (
    <div style={{
      minHeight: '100vh', background: '#0A0A0A',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'DM Sans', system-ui, sans-serif",
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          fontSize: 48, marginBottom: 20, display: 'inline-block',
          animation: 'pulse 1.4s ease-in-out infinite',
        }}>🎯</div>

        <p style={{
          fontSize: 14, fontWeight: 500,
          color: 'rgba(255,255,255,0.5)', letterSpacing: '0.06em',
        }}>
          {status === 'returning' ? 'Welcome back — taking you in…' :
           status === 'new'       ? 'Setting you up…' :
                                    'Signing you in…'}
        </p>

        {/* Subtle hint for users who are confused */}
        {status === 'loading' && (
          <p style={{
            marginTop: 32, fontSize: 12, color: 'rgba(255,255,255,0.2)',
            maxWidth: 280, margin: '32px auto 0', lineHeight: 1.6,
          }}>
            Make sure you're using the same Google account you registered with.
          </p>
        )}
      </div>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(0.92); }
        }
      `}</style>
    </div>
  );
}
