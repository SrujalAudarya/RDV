import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { MOTION_EASE } from '../components/motion/MotionPrimitives';

export default function AuthPage({ onSuccess, onBackHome }) {
  const { login } = useAuth();
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      setSuccessMsg('Admin session verified. Opening Control Center...');
      setTimeout(() => {
        if (onSuccess) onSuccess();
      }, 260);
    } catch (err) {
      setError(err.message || 'Invalid admin credentials. Access is restricted to administrators.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page-shell">
      <motion.div
        className="auth-split-card"
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: MOTION_EASE }}
      >
        {/* Left Security & Brand Overview Column */}
        <aside className="auth-aside">
          <div>
            <span
              style={{
                display: 'inline-block',
                fontSize: '0.72rem',
                fontWeight: 800,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#FDE68A',
                marginBottom: 14,
              }}
            >
              Restricted Admin Console
            </span>
            <h1 className="auth-aside-title">
              RDV Website &amp; Catalog Control Center
            </h1>
            <p className="auth-aside-desc">
              Full administrative access to add, edit, or delete products, choose which SKUs appear on the homepage, customize hero copy &amp; contact details, toggle sections on or off, and manage B2B inquiries.
            </p>

            <div className="auth-security-list">
              <div className="auth-security-item">
                <span>🔒</span>
                <div>
                  <strong>Admin-Only Access</strong>
                  <div style={{ opacity: 0.75 }}>Public registration is disabled and sign-in is hidden from visitors.</div>
                </div>
              </div>
              <div className="auth-security-item">
                <span>🛡️</span>
                <div>
                  <strong>HttpOnly Signed Cookies</strong>
                  <div style={{ opacity: 0.75 }}>scrypt salted hashes, zero localStorage tokens, CSRF origin checks.</div>
                </div>
              </div>
              <div className="auth-security-item">
                <span>⚡</span>
                <div>
                  <strong>Live CMS Persistence</strong>
                  <div style={{ opacity: 0.75 }}>Every edit saves to the server and updates the live storefront immediately.</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 28, fontSize: '0.76rem', opacity: 0.72 }}>
            Renuka Designers Villa &bull; GSTIN: 27AVPPT8792E1ZN &bull; Nagpur
          </div>
        </aside>

        {/* Right Admin Sign-In Form */}
        <div className="auth-form-pane">
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '5px 12px',
              borderRadius: 999,
              background: 'rgba(27, 77, 46, 0.1)',
              color: '#1B4D2E',
              fontSize: '0.74rem',
              fontWeight: 800,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              marginBottom: 14,
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: '#16A34A',
              }}
            />
            Administrator Sign In
          </div>

          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.6rem', fontWeight: 900, color: 'var(--saas-ink)', marginBottom: 4 }}>
            Sign in to Admin
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--saas-muted)', marginBottom: 22 }}>
            Only authorized RDV administrators can access this control panel.
          </p>

          {error && <div className="auth-alert auth-alert-error" role="alert">{error}</div>}
          {successMsg && <div className="auth-alert auth-alert-success" role="status">{successMsg}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label htmlFor="admin-auth-email">Admin Email *</label>
              <input
                id="admin-auth-email"
                type="email"
                className="auth-input"
                placeholder="admin@yourdomain.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                required
                autoComplete="username"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="admin-auth-password">Admin Password *</label>
              <div className="auth-input-wrap">
                <input
                  id="admin-auth-password"
                  type={showPw ? 'text' : 'password'}
                  className="auth-input"
                  placeholder="Enter administrator password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  required
                  autoComplete="current-password"
                  style={{ paddingRight: 62 }}
                />
                <button
                  type="button"
                  className="auth-pw-toggle"
                  onClick={() => setShowPw((s) => !s)}
                >
                  {showPw ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="saas-btn saas-btn-primary"
              style={{ width: '100%', padding: '12px 18px', marginTop: 8 }}
              disabled={submitting}
            >
              {submitting ? 'Verifying admin credentials...' : 'Enter Admin Control Center →'}
            </button>
          </form>

          <p style={{ marginTop: 18, fontSize: '0.78rem', color: 'var(--saas-muted)', textAlign: 'center', lineHeight: 1.5 }}>
            Admin credentials are configured strictly via server environment variables (<code>ADMIN_EMAIL</code> / <code>ADMIN_PASSWORD</code>) in <code>server/.env</code>. Public account registration is disabled.
          </p>

          {onBackHome && (
            <div style={{ marginTop: 14, textAlign: 'center' }}>
              <button
                type="button"
                className="admin-btn admin-btn-ghost admin-btn-sm"
                onClick={onBackHome}
              >
                ← Back to Public Website
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
