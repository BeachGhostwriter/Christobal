'use client';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

const C = {
  bg: '#0c141e', panel: '#131e2c', panelBorder: '#1c2e44',
  text: '#b0c4d8', heading: '#e4eef8', accent: '#3b9eff',
  danger: '#e05545', textMuted: '#567390',
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed');
      } else {
        router.push('/dashboard');
      }
    } catch {
      setError('Network error — please try again');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: C.bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem',
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo / Brand */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 12, marginBottom: 8,
          }}>
            <svg width="36" height="36" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="17" fill="none" stroke={C.accent} strokeWidth="2" opacity="0.6"/>
              <circle cx="18" cy="18" r="10" fill="none" stroke={C.accent} strokeWidth="1.5" opacity="0.4"/>
              <circle cx="18" cy="18" r="4" fill={C.accent} opacity="0.9"/>
              <line x1="18" y1="1" x2="18" y2="35" stroke={C.accent} strokeWidth="0.8" opacity="0.3"/>
              <line x1="1" y1="18" x2="35" y2="18" stroke={C.accent} strokeWidth="0.8" opacity="0.3"/>
            </svg>
            <span style={{ fontSize: 26, fontWeight: 700, color: C.heading, letterSpacing: 1 }}>
              CHRISTOBAL
            </span>
          </div>
          <p style={{ color: C.textMuted, fontSize: 12, letterSpacing: 1.5, textTransform: 'uppercase' }}>
            Risk Intelligence Platform
          </p>
        </div>

        {/* Login card */}
        <div style={{
          background: C.panel, border: `1px solid ${C.panelBorder}`,
          borderRadius: 12, padding: 32,
        }}>
          <h2 style={{ color: C.heading, fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
            Sign in
          </h2>
          <p style={{ color: C.textMuted, fontSize: 12, marginBottom: 24 }}>
            Access your portfolio dashboard
          </p>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', color: C.textMuted, fontSize: 11, fontWeight: 600,
                letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="you@company.com"
                style={{
                  width: '100%', background: C.bg, border: `1px solid ${C.panelBorder}`,
                  borderRadius: 6, padding: '10px 12px', color: C.heading, fontSize: 14,
                  outline: 'none', transition: 'border-color 0.2s',
                }}
                onFocus={e => (e.target.style.borderColor = C.accent)}
                onBlur={e => (e.target.style.borderColor = C.panelBorder)}
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', color: C.textMuted, fontSize: 11, fontWeight: 600,
                letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                style={{
                  width: '100%', background: C.bg, border: `1px solid ${C.panelBorder}`,
                  borderRadius: 6, padding: '10px 12px', color: C.heading, fontSize: 14,
                  outline: 'none', transition: 'border-color 0.2s',
                }}
                onFocus={e => (e.target.style.borderColor = C.accent)}
                onBlur={e => (e.target.style.borderColor = C.panelBorder)}
              />
            </div>

            {error && (
              <div style={{
                background: 'rgba(224,85,69,0.12)', border: `1px solid rgba(224,85,69,0.3)`,
                borderRadius: 6, padding: '8px 12px', color: C.danger, fontSize: 12,
                marginBottom: 16,
              }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', background: C.accent, color: '#fff', border: 'none',
                borderRadius: 6, padding: '11px 0', fontSize: 14, fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1, transition: 'opacity 0.2s',
              }}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', color: C.textMuted, fontSize: 11, marginTop: 20 }}>
          © {new Date().getFullYear()} AT-IPIC Group · Christobal Platform
        </p>
      </div>
    </div>
  );
}
