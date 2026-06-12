import React from 'react';

const s = {
  page: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: '#f0f4f6',
    padding: 20,
  },
  card: {
    background: '#fff',
    border: '1.5px solid #e5e7eb',
    borderRadius: 20,
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.04)',
    padding: '40px 36px',
    width: '100%',
    maxWidth: 400,
    display: 'flex',
    flexDirection: 'column',
    gap: 24,
  },
  logoContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    textAlign: 'center',
  },
  logo: {
    height: 64,
    objectFit: 'contain',
    display: 'block',
  },
  fallbackTitle: {
    fontSize: 24,
    fontWeight: 800,
    letterSpacing: 1,
  },
  subtitle: {
    color: '#6b7280',
    fontSize: 14,
    marginTop: 4,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  label: {
    color: '#374151',
    fontSize: 12,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '.03em',
  },
  input: {
    background: '#f9fafb',
    border: '1.5px solid #e5e7eb',
    borderRadius: 8,
    color: '#111827',
    height: 42,
    padding: '0 12px',
    width: '100%',
    fontSize: 14,
    outline: 'none',
    fontFamily: 'inherit',
    transition: 'border-color .15s, background .15s',
  },
  submitBtn: {
    background: 'linear-gradient(135deg,#1e9dbf,#27b5d8)',
    border: 0,
    borderRadius: 10,
    boxShadow: '0 4px 14px rgba(30,157,191,.25)',
    color: '#fff',
    fontSize: 14,
    fontWeight: 700,
    minHeight: 44,
    padding: '0 18px',
    width: '100%',
    cursor: 'pointer',
    transition: 'opacity .15s',
    marginTop: 8,
  },
  toggleContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },
  toggleBtn: {
    background: 'transparent',
    border: 0,
    color: '#1e9dbf',
    fontWeight: 600,
    cursor: 'pointer',
    padding: 0,
    fontSize: 13,
  },
  notice: {
    background: '#fffbeb',
    border: '1px solid #fde68a',
    borderRadius: 10,
    color: '#92400e',
    fontSize: 13,
    lineHeight: 1.6,
    padding: '14px 16px',
    textAlign: 'center',
  },
  noticeCode: {
    background: '#fef3c7',
    borderRadius: 4,
    fontSize: 12,
    padding: '1px 5px',
  },
  message: {
    background: '#e8f7fb',
    border: '1px solid #9ddaeb',
    borderRadius: 8,
    color: '#0f7a96',
    fontSize: 13,
    padding: '10px 14px',
    textAlign: 'center',
  },
};

export function LoginPage({ authForm, authMode, loading, message, onAuth, onAuthFormChange, onAuthModeChange, supabase }) {
  const isSignIn = authMode === 'sign-in';

  return (
    <main style={s.page}>
      <div style={s.card}>
        {/* Brand & Logo */}
        <div style={s.logoContainer}>
          <img
            src="/logo.png"
            alt="Nejtrip"
            style={s.logo}
            onError={e => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextSibling.style.display = 'block';
            }}
          />
          <span style={{ display: 'none', ...s.fallbackTitle }}>
            <span style={{ color: '#f5921e' }}>NEJ</span>
            <span style={{ color: '#1e9dbf' }}>TRIP</span>
          </span>
          <p style={s.subtitle}>
            {isSignIn ? 'Masuk ke konsol admin' : 'Buat akun admin baru'}
          </p>
        </div>

        {!supabase ? (
          <div style={s.notice}>
            Buat file <code style={s.noticeCode}>.env.local</code> dari <code style={s.noticeCode}>.env.example</code>,
            lalu isi Supabase URL dan anon key. Jalankan SQL di <code style={s.noticeCode}>supabase/schema.sql</code> pada Supabase SQL Editor.
          </div>
        ) : (
          <form onSubmit={onAuth} style={s.form}>
            <div style={s.formGroup}>
              <label htmlFor="username-input" style={s.label}>Username</label>
              <input
                id="username-input"
                type="text"
                autoComplete="username"
                value={authForm.username}
                onChange={e => onAuthFormChange(prev => ({ ...prev, username: e.target.value }))}
                placeholder="admin"
                required
                pattern="[A-Za-z0-9._\\-]{3,32}"
                title="Gunakan 3-32 karakter: huruf, angka, titik, underscore, atau strip."
                style={s.input}
              />
            </div>
            <div style={s.formGroup}>
              <label htmlFor="password-input" style={s.label}>Password</label>
              <input
                id="password-input"
                type="password"
                autoComplete="current-password"
                value={authForm.password}
                onChange={e => onAuthFormChange(prev => ({ ...prev, password: e.target.value }))}
                placeholder="Minimal 6 karakter"
                required
                minLength={6}
                style={s.input}
              />
            </div>

            <button style={{ ...s.submitBtn, opacity: loading ? 0.6 : 1 }} disabled={loading} type="submit">
              {loading ? 'Memproses…' : 'Masuk'}
            </button>
          </form>
        )}

        {message && <p style={s.message}>{message}</p>}
      </div>
    </main>
  );
}
