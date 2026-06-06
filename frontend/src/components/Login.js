import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FaUser,
  FaLock,
  FaEnvelope,
  FaArrowRight,
  FaCheckCircle,
  FaEye,
  FaEyeSlash,
  FaShieldAlt,
  FaTimes
} from 'react-icons/fa';
import { RiGovernmentLine } from 'react-icons/ri';
import toast from 'react-hot-toast';

const TEAL   = '#1a3a4a';
const ORANGE = '#c84b2f';
const BORDER = '#e5e7eb';

const LoginPage = () => {
  const [email, setEmail]               = useState('');
  const [password, setPassword]         = useState('');
  const [role, setRole]                 = useState('user');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe]     = useState(false);
  const [isLoading, setIsLoading]       = useState(false);
  const [forgotPassword, setForgotPassword] = useState(false);
  const [resetEmail, setResetEmail]     = useState('');
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please fill in all fields'); return; }
    setIsLoading(true);
    await login(email, password, role);
    setIsLoading(false);
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!resetEmail) return toast.error('Enter email');
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    toast.success('Reset link sent!');
    setForgotPassword(false);
    setResetEmail('');
    setIsLoading(false);
  };

  return (
    <div style={s.page}>
      <style>{css}</style>

      {/* ── Utility strip ── */}
      <div style={s.utilityStrip}>
        <span>📍 City Civic Portal</span>
        <span>📞 +1-800-CITY-GOV</span>
        <span>✉ support@cityportal.gov</span>
      </div>

      {/* ── Nav bar ── */}
      <header style={s.navBar}>
        <div style={s.navInner}>
          <div style={s.logoWrap}>
            <div style={s.logoBox}><RiGovernmentLine style={{ fontSize: 20, color: '#fff' }} /></div>
            <div>
              <div style={s.logoName}>UrbanResolve</div>
              <div style={s.logoTag}>Civic Issue Tracker</div>
            </div>
          </div>
        </div>
      </header>

      {/* ── Page body ── */}
      <div style={s.pageBody}>
        <div style={s.cardWrap}>
          <div style={s.card} className="lp-card">

            {/* Card header */}
            <div style={s.cardHeader}>
              <div style={s.cardAccentBar} />
              <div>
                <h2 style={s.cardTitle}>Sign In to Your Account</h2>
                <p style={s.cardSub}>Access civic services and issue tracking</p>
              </div>
            </div>

            <div style={s.cardBody}>
              {/* Role toggle */}
              <div style={s.roleRow}>
                <button
                  style={{ ...s.roleBtn, ...(role === 'user' ? s.roleBtnActive : {}) }}
                  className={role === 'user' ? '' : 'lp-role-idle'}
                  onClick={() => setRole('user')}
                >
                  <FaUser style={{ marginRight: 7, fontSize: 12 }} /> Citizen
                </button>
                <button
                  style={{ ...s.roleBtn, ...(role === 'admin' ? s.roleBtnActiveAdmin : {}) }}
                  className={role === 'admin' ? '' : 'lp-role-idle'}
                  onClick={() => setRole('admin')}
                >
                  <RiGovernmentLine style={{ marginRight: 7, fontSize: 14 }} /> Authority
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} style={s.form}>
                {/* Email */}
                <div style={s.fieldGroup}>
                  <label style={s.fieldLabel}>Email Address</label>
                  <div style={s.inputWrap} className="lp-input-wrap">
                    <FaEnvelope style={s.inputIcon} />
                    <input style={s.input} className="lp-input" placeholder="Enter your email address" value={email} onChange={e => setEmail(e.target.value)} />
                  </div>
                </div>

                {/* Password */}
                <div style={s.fieldGroup}>
                  <label style={s.fieldLabel}>Password</label>
                  <div style={s.inputWrap} className="lp-input-wrap">
                    <FaLock style={s.inputIcon} />
                    <input style={s.input} className="lp-input" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} />
                    <button type="button" style={s.eyeBtn} onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>

                {/* Remember + forgot */}
                <div style={s.optionRow}>
                  <label style={s.checkLabel}>
                    <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} style={{ marginRight: 6 }} />
                    Remember me
                  </label>
                  <button type="button" style={s.forgotBtn} onClick={() => setForgotPassword(true)}>Forgot password?</button>
                </div>

                {/* Submit */}
                <button type="submit" style={s.submitBtn} className="lp-submit" disabled={isLoading}>
                  {isLoading ? 'Signing in…' : <><span>Sign In</span><FaArrowRight style={{ marginLeft: 8 }} /></>}
                </button>

                {/* Sign up */}
                <p style={s.signupText}>
                  Don't have an account?{' '}
                  <Link to="/register" style={s.signupLink}>Create one →</Link>
                </p>
              </form>
            </div>

            {/* Card footer */}
            <div style={s.cardFooter}>
              <FaShieldAlt style={{ color: ORANGE, marginRight: 7, fontSize: 12 }} />
              <span>Secure login — your data is encrypted and protected</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <div style={s.footerStrip}>
        <FaCheckCircle style={{ color: '#065f46', marginRight: 7 }} />
        <span>Secure Government Portal — All data encrypted and compliant with civic data regulations</span>
      </div>

      {/* ── Forgot password modal ── */}
      {forgotPassword && (
        <div style={s.modalOverlay} onClick={() => setForgotPassword(false)}>
          <div style={s.modalBox} onClick={e => e.stopPropagation()} className="lp-card">
            <div style={s.modalHeader}>
              <div style={s.cardAccentBar} />
              <div style={{ flex: 1 }}>
                <div style={s.cardTitle}>Reset Password</div>
                <div style={s.cardSub}>Enter your email to receive a reset link</div>
              </div>
              <button style={s.modalClose} onClick={() => setForgotPassword(false)}><FaTimes /></button>
            </div>
            <div style={{ padding: '22px 24px' }}>
              <div style={s.fieldGroup}>
                <label style={s.fieldLabel}>Email Address</label>
                <div style={s.inputWrap} className="lp-input-wrap">
                  <FaEnvelope style={s.inputIcon} />
                  <input style={s.input} className="lp-input" placeholder="Enter your email" value={resetEmail} onChange={e => setResetEmail(e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
                <button style={s.submitBtn} className="lp-submit" onClick={handleForgotPassword} disabled={isLoading}>
                  {isLoading ? 'Sending…' : 'Send Reset Link'}
                </button>
                <button style={s.cancelBtn} className="lp-cancel" onClick={() => setForgotPassword(false)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const s = {
  page: { minHeight: '100vh', background: '#f7f5f2', fontFamily: "'DM Sans','Segoe UI',sans-serif", color: '#1f2937', display: 'flex', flexDirection: 'column' },

  utilityStrip: { background: TEAL, padding: '7px 40px', display: 'flex', gap: 32, fontSize: 12, color: 'rgba(255,255,255,0.72)' },

  navBar:   { background: '#fff', borderBottom: `3px solid ${ORANGE}`, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  navInner: { maxWidth: 1200, margin: '0 auto', padding: '0 40px', display: 'flex', alignItems: 'center', height: 66 },
  logoWrap: { display: 'flex', alignItems: 'center', gap: 12 },
  logoBox:  { width: 38, height: 38, borderRadius: 8, background: TEAL, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  logoName: { fontSize: 18, fontWeight: 700, color: TEAL, fontFamily: "'Georgia', serif" },
  logoTag:  { fontSize: 11, color: '#9ca3af', letterSpacing: '0.05em', textTransform: 'uppercase' },

  pageBody: { flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '48px 20px 52px' },
  cardWrap: { width: '100%', maxWidth: 520 },

  card:          { background: '#fff', border: `1px solid ${BORDER}`, borderRadius: 4, boxShadow: '0 8px 36px rgba(0,0,0,0.11)', overflow: 'hidden' },
  cardHeader:    { display: 'flex', alignItems: 'stretch', gap: 0, padding: '24px 28px 20px', borderBottom: `1px solid ${BORDER}` },
  cardAccentBar: { width: 5, borderRadius: 3, background: ORANGE, marginRight: 16, flexShrink: 0 },
  cardTitle:     { fontSize: 20, fontWeight: 700, color: TEAL, fontFamily: "'Georgia',serif", margin: '0 0 4px' },
  cardSub:       { fontSize: 13, color: '#6b7280', margin: 0 },
  cardBody:      { padding: '24px 28px' },
  cardFooter:    { padding: '13px 28px', borderTop: `1px solid ${BORDER}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#9ca3af', background: '#f9fafb' },

  roleRow: { display: 'flex', gap: 10, marginBottom: 22 },
  roleBtn: { flex: 1, padding: '11px 0', border: `1px solid ${BORDER}`, borderRadius: 4, background: '#f9fafb', color: '#374151', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.18s' },
  roleBtnActive:      { background: TEAL,   border: `1px solid ${TEAL}`,   color: '#fff' },
  roleBtnActiveAdmin: { background: ORANGE, border: `1px solid ${ORANGE}`, color: '#fff' },

  form:       { display: 'flex', flexDirection: 'column' },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 },
  fieldLabel: { fontSize: 11, fontWeight: 700, color: TEAL, textTransform: 'uppercase', letterSpacing: '0.08em' },
  inputWrap:  { position: 'relative', display: 'flex', alignItems: 'center', border: `1px solid ${BORDER}`, borderRadius: 4, background: '#f9fafb', transition: 'all 0.2s' },
  inputIcon:  { position: 'absolute', left: 13, color: '#9ca3af', fontSize: 13, pointerEvents: 'none' },
  input:      { width: '100%', padding: '12px 14px 12px 38px', border: 'none', background: 'transparent', outline: 'none', fontSize: 14, color: '#1f2937', fontFamily: 'inherit' },
  eyeBtn:     { position: 'absolute', right: 12, background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', padding: 4 },

  optionRow:  { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, fontSize: 13 },
  checkLabel: { display: 'flex', alignItems: 'center', color: '#374151', cursor: 'pointer', gap: 2 },
  forgotBtn:  { background: 'none', border: 'none', color: ORANGE, fontSize: 13, fontWeight: 700, cursor: 'pointer', padding: 0 },

  submitBtn: { width: '100%', padding: '13px 0', background: ORANGE, border: 'none', borderRadius: 4, color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s', marginBottom: 16 },

  signupText: { textAlign: 'center', fontSize: 13, color: '#6b7280', margin: 0 },
  signupLink: { color: ORANGE, fontWeight: 700, textDecoration: 'none' },

  footerStrip: { background: '#f9fafb', borderTop: `1px solid ${BORDER}`, padding: '14px 40px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#6b7280' },

  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(15,28,38,0.55)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modalBox:     { background: '#fff', borderRadius: 4, border: `1px solid ${BORDER}`, boxShadow: '0 20px 48px rgba(0,0,0,0.18)', width: '100%', maxWidth: 420, overflow: 'hidden' },
  modalHeader:  { display: 'flex', alignItems: 'stretch', padding: '22px 24px 18px', borderBottom: `1px solid ${BORDER}`, gap: 0 },
  modalClose:   { background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: 16, padding: 4, marginLeft: 8, alignSelf: 'flex-start' },
  cancelBtn:    { width: '100%', padding: '12px 0', background: '#f9fafb', border: `1px solid ${BORDER}`, borderRadius: 4, color: '#374151', fontSize: 14, fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s' },
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
  * { box-sizing: border-box; }
  .lp-card { animation: lp-rise 0.28s ease-out; }
  @keyframes lp-rise {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .lp-input-wrap:focus-within {
    border-color: ${ORANGE} !important;
    background: #fff !important;
    box-shadow: 0 0 0 3px rgba(200,75,47,0.1);
  }
  .lp-input::placeholder { color: #c4c9d4; }
  .lp-submit:hover:not(:disabled) { background: #a83b22 !important; }
  .lp-submit:disabled { opacity: 0.5; cursor: not-allowed; }
  .lp-cancel:hover { background: #f3f4f6 !important; }
  .lp-role-idle:hover { background: #f3f4f6 !important; }
`;

export default LoginPage;