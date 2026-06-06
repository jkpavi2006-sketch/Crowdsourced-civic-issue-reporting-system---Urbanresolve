import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  FaUser, 
  FaEnvelope, 
  FaLock, 
  FaEye, 
  FaEyeSlash, 
  FaArrowRight,
  FaGoogle,
  FaGithub,
  FaShieldAlt,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaSpinner,
  FaPhone,
  FaGlobe
} from 'react-icons/fa';
import { RiGovernmentLine } from 'react-icons/ri';
import toast from 'react-hot-toast';
 
const SignUpPage = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [locationStatus, setLocationStatus] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const navigate = useNavigate();
 
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
 
  const getLocation = () => {
    setIsLocating(true);
    setLocationStatus(null);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocationStatus({
            success: true,
            message: "Location captured successfully!",
            coords: { lat: position.coords.latitude, lng: position.coords.longitude }
          });
          toast.success('Location captured successfully!', { icon: '📍', duration: 3000 });
          setIsLocating(false);
        },
        (error) => {
          let errorMessage = "Unable to get your location";
          if (error.code === 1) errorMessage = "Location permission denied. Please enable location access.";
          else if (error.code === 2) errorMessage = "Location unavailable. Please try again.";
          else if (error.code === 3) errorMessage = "Location request timed out. Please try again.";
          setLocationStatus({ success: false, message: errorMessage });
          toast.error(errorMessage, { duration: 4000 });
          setIsLocating(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      setLocationStatus({ success: false, message: "Geolocation is not supported by your browser" });
      toast.error("Geolocation is not supported by your browser");
      setIsLocating(false);
    }
  };
 
  const handleSocialSignUp = (provider) => {
    toast.info(`${provider} sign up coming soon! Please use email sign up instead.`, { icon: '🔧', duration: 3000 });
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.password || !formData.confirmPassword) {
      toast.error('Please fill in all fields'); return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match'); return;
    }
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters'); return;
    }
    if (!agreeTerms) {
      toast.error('Please agree to the Terms & Conditions'); return;
    }
    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/register', {
        name: formData.fullName,
        email: formData.email,
        password: formData.password,
        phone: '',
        location: locationStatus?.coords ? JSON.stringify(locationStatus.coords) : ''
      });
      if (response.status === 201 || response.status === 200) {
        toast.success('Account created successfully! Redirecting to login...', { icon: '🎉', duration: 3000 });
        setTimeout(() => navigate('/login'), 2000);
      } else {
        toast.error(response.data?.message || 'Registration failed');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
 
  return (
    <div style={styles.page}>
      <style>{globalStyles}</style>
 
      {/* Utility Bar */}
      <div style={styles.utilityBar}>
        <div style={styles.utilityLeft}>
          <span style={styles.utilityItem}><FaMapMarkerAlt style={styles.utilityIcon} /> Municipal Services Portal</span>
          <span style={styles.utilityDivider}>|</span>
          <span style={styles.utilityItem}><FaPhone style={styles.utilityIcon} /> 1800-URBAN</span>
          <span style={styles.utilityDivider}>|</span>
          <span style={styles.utilityItem}><FaEnvelope style={styles.utilityIcon} /> support@urbanresolve.gov</span>
        </div>
        <div style={styles.utilityRight}>
          <span style={styles.utilityItem}><FaGlobe style={styles.utilityIcon} /> English</span>
        </div>
      </div>
 
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logoSection}>
            <div style={styles.logoIcon}><RiGovernmentLine style={styles.logoIconInner} /></div>
            <div style={styles.logoDivider}></div>
            <div>
              <div style={styles.logoText}>UrbanResolve</div>
              <div style={styles.logoSubtext}>Citizen Issue Reporting Portal</div>
            </div>
          </div>
          <div style={styles.headerRight}>
            <span style={styles.headerNote}>Already have an account?</span>
            <Link to="/login" style={styles.signInHeaderBtn}>Sign In <FaArrowRight style={{ fontSize: '11px' }} /></Link>
          </div>
        </div>
      </div>
 
      {/* Main */}
      <div style={styles.main}>
        {/* Left Panel */}
        <div style={styles.leftPanel}>
          <div style={styles.leftPanelContent}>
            <div style={styles.leftAccent}></div>
            <p style={styles.leftEyebrow}>Overview of Services</p>
            <h2 style={styles.leftTitle}>Join UrbanResolve</h2>
            <p style={styles.leftSubtitle}>
              Become part of a community of responsible citizens helping to improve municipal services and infrastructure.
            </p>
 
            <div style={styles.featureList}>
              {[
                { icon: <FaMapMarkerAlt />, title: 'Report Local Issues', desc: 'Flag potholes, broken lights, illegal dumping and more' },
                { icon: <FaCheckCircle />, title: 'Track Progress', desc: 'Follow your reports from submission to resolution' },
                { icon: <FaShieldAlt />, title: 'Secure & Private', desc: 'Your data is protected with government-grade encryption' },
              ].map((f, i) => (
                <div key={i} style={styles.featureItem}>
                  <div style={styles.featureIcon}>{f.icon}</div>
                  <div>
                    <div style={styles.featureTitle}>{f.title}</div>
                    <div style={styles.featureDesc}>{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
 
            <div style={styles.statsRow}>
              <div style={styles.statBox}>
                <div style={styles.statVal}>12K+</div>
                <div style={styles.statLbl}>Issues Resolved</div>
              </div>
              <div style={styles.statBox}>
                <div style={styles.statVal}>45K</div>
                <div style={styles.statLbl}>Citizens</div>
              </div>
              <div style={styles.statBox}>
                <div style={styles.statVal}>96%</div>
                <div style={styles.statLbl}>Satisfaction</div>
              </div>
            </div>
          </div>
        </div>
 
        {/* Right Panel — Form */}
        <div style={styles.rightPanel}>
          <div style={styles.formCard}>
            <div style={styles.formCardTop}></div>
            <div style={styles.formCardBody}>
              <div style={styles.formHeader}>
                <h3 style={styles.formTitle}>Create Account</h3>
                <p style={styles.formSubtitle}>Register as a citizen to start reporting issues</p>
              </div>
 
              <form onSubmit={handleSubmit} style={styles.form}>
                {/* Full Name */}
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Full Name <span style={styles.required}>*</span></label>
                  <div style={styles.inputWrapper}>
                    <FaUser style={styles.inputIcon} />
                    <input
                      type="text" name="fullName" value={formData.fullName}
                      onChange={handleChange} placeholder="Enter your full name"
                      style={styles.input} className="ur-input" required
                    />
                  </div>
                </div>
 
                {/* Email */}
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Email Address <span style={styles.required}>*</span></label>
                  <div style={styles.inputWrapper}>
                    <FaEnvelope style={styles.inputIcon} />
                    <input
                      type="email" name="email" value={formData.email}
                      onChange={handleChange} placeholder="Enter your email address"
                      style={styles.input} className="ur-input" required
                    />
                  </div>
                </div>
 
                {/* Password row */}
                <div style={styles.twoCol}>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Password <span style={styles.required}>*</span></label>
                    <div style={styles.inputWrapper}>
                      <FaLock style={styles.inputIcon} />
                      <input
                        type={showPassword ? "text" : "password"} name="password"
                        value={formData.password} onChange={handleChange}
                        placeholder="Create password" style={styles.input} className="ur-input" required
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Confirm Password <span style={styles.required}>*</span></label>
                    <div style={styles.inputWrapper}>
                      <FaLock style={styles.inputIcon} />
                      <input
                        type={showConfirmPassword ? "text" : "password"} name="confirmPassword"
                        value={formData.confirmPassword} onChange={handleChange}
                        placeholder="Confirm password" style={styles.input} className="ur-input" required
                      />
                      <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeButton}>
                        {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>
                </div>
 
                {/* Location */}
                <div style={styles.locationSection}>
                  <label style={styles.label}>Location Access <span style={styles.optional}>(Optional)</span></label>
                  <button type="button" onClick={getLocation} disabled={isLocating} style={styles.locationButton} className="location-btn">
                    <FaMapMarkerAlt style={{ color: locationStatus?.success ? '#2E8B57' : '#E8771A', fontSize: '14px' }} />
                    {isLocating ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FaSpinner style={styles.spinAnim} /> Detecting location...
                      </span>
                    ) : locationStatus?.success ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#2E8B57' }}>
                        <FaCheckCircle /> Location captured
                      </span>
                    ) : (
                      <span>Allow Location Access</span>
                    )}
                  </button>
                  {locationStatus && !locationStatus.success && (
                    <div style={styles.locationError}>⚠️ {locationStatus.message}</div>
                  )}
                </div>
 
                {/* Terms */}
                <label style={styles.checkboxLabel}>
                  <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} style={styles.checkbox} />
                  <span style={styles.checkboxText}>
                    I agree to the <span style={styles.linkText}>Terms & Conditions</span> and <span style={styles.linkText}>Privacy Policy</span>
                  </span>
                </label>
 
                {/* Submit */}
                <button type="submit" disabled={isLoading} style={styles.submitButton} className="submit-btn">
                  {isLoading ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={styles.spinner}></span> Creating Account...
                    </span>
                  ) : (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      Create Account <FaArrowRight style={{ fontSize: '13px' }} />
                    </span>
                  )}
                </button>
 
                {/* Divider */}
                <div style={styles.divider}>
                  <span style={styles.dividerLine}></span>
                  <span style={styles.dividerText}>Or sign up with</span>
                  <span style={styles.dividerLine}></span>
                </div>
 
                {/* Social */}
                <div style={styles.socialRow}>
                  <button type="button" style={styles.socialButton} className="social-btn" onClick={() => handleSocialSignUp('Google')}>
                    <FaGoogle style={{ fontSize: '15px', color: '#DB4437' }} /> Google
                  </button>
                  <button type="button" style={styles.socialButton} className="social-btn" onClick={() => handleSocialSignUp('GitHub')}>
                    <FaGithub style={{ fontSize: '15px', color: '#333' }} /> GitHub
                  </button>
                </div>
 
                {/* Login link */}
                <p style={styles.loginText}>
                  Already have an account?{' '}
                  <Link to="/login" style={styles.loginLink}>
                    Sign in <FaArrowRight style={{ fontSize: '10px' }} />
                  </Link>
                </p>
 
                {/* Trust */}
                <div style={styles.trustBadge}>
                  <FaShieldAlt style={{ color: '#2E8B57', fontSize: '13px' }} />
                  <span style={styles.trustText}>Your data is protected with 256-bit government-grade encryption</span>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
 
      {/* Footer */}
      <div style={styles.footer}>
        <div style={styles.footerInner}>
          <span style={styles.footerLogo}><RiGovernmentLine /> UrbanResolve</span>
          <span style={styles.footerText}>© 2024 Municipal Services Portal. All rights reserved.</span>
          <div style={styles.footerLinks}>
            <span style={styles.footerLink}>Privacy Policy</span>
            <span style={styles.footerDivider}>|</span>
            <span style={styles.footerLink}>Terms of Service</span>
            <span style={styles.footerDivider}>|</span>
            <span style={styles.footerLink}>Contact Us</span>
          </div>
        </div>
      </div>
    </div>
  );
};
 
const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700&family=Source+Sans+3:wght@300;400;500;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
 
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
 
  .ur-input:focus { border-color: #1B3F6E !important; outline: none; box-shadow: 0 0 0 3px rgba(27,63,110,0.1); }
  .ur-input::placeholder { color: #9AA5B1; }
 
  .submit-btn:hover { background: #0D2A4F !important; }
  .submit-btn:disabled { opacity: 0.7; cursor: not-allowed; }
 
  .location-btn:hover { border-color: #1B3F6E !important; background: #F0F4F8 !important; }
  .location-btn:disabled { opacity: 0.7; cursor: not-allowed; }
 
  .social-btn:hover { border-color: #1B3F6E !important; background: #F0F4F8 !important; }
`;
 
const styles = {
  page: {
    minHeight: '100vh',
    background: '#F4F6F8',
    fontFamily: "'Source Sans 3', sans-serif",
    display: 'flex',
    flexDirection: 'column',
  },
 
  // Utility bar
  utilityBar: {
    background: '#1B3F6E',
    padding: '8px 40px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  utilityLeft: { display: 'flex', alignItems: 'center', gap: '8px' },
  utilityRight: { display: 'flex', alignItems: 'center' },
  utilityItem: { fontSize: '12px', color: 'rgba(255,255,255,0.75)', display: 'flex', alignItems: 'center', gap: '5px' },
  utilityIcon: { fontSize: '10px', opacity: 0.7 },
  utilityDivider: { color: 'rgba(255,255,255,0.3)', fontSize: '12px' },
 
  // Header
  header: {
    background: 'white',
    borderBottom: '3px solid #E8771A',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  headerInner: {
    maxWidth: '1280px', margin: '0 auto', padding: '0 40px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    height: '72px',
  },
  logoSection: { display: 'flex', alignItems: 'center', gap: '16px' },
  logoIcon: {
    width: '44px', height: '44px', background: '#1B3F6E',
    borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  logoIconInner: { fontSize: '24px', color: 'white' },
  logoDivider: { width: '1px', height: '32px', background: '#E0E4E8' },
  logoText: { fontSize: '20px', fontWeight: '700', color: '#1B3F6E', fontFamily: "'Merriweather', serif" },
  logoSubtext: { fontSize: '11px', color: '#6B7A8D', letterSpacing: '0.5px', marginTop: '2px' },
  headerRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  headerNote: { fontSize: '13px', color: '#6B7A8D' },
  signInHeaderBtn: {
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    padding: '8px 18px', background: '#1B3F6E',
    border: 'none', borderRadius: '5px',
    color: 'white', fontSize: '13px', fontWeight: '600',
    textDecoration: 'none', cursor: 'pointer',
  },
 
  // Main layout
  main: {
    flex: 1,
    display: 'flex',
    maxWidth: '1280px',
    margin: '0 auto',
    width: '100%',
    padding: '48px 40px',
    gap: '40px',
    alignItems: 'flex-start',
  },
 
  // Left panel
  leftPanel: {
    width: '400px',
    flexShrink: 0,
    position: 'sticky',
    top: '32px',
    animation: 'fadeUp 0.4s ease',
  },
  leftPanelContent: { position: 'relative' },
  leftAccent: { width: '4px', height: '22px', background: '#E8771A', borderRadius: '2px', marginBottom: '16px' },
  leftEyebrow: { fontSize: '12px', fontWeight: '700', color: '#E8771A', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '10px' },
  leftTitle: { fontSize: '34px', fontWeight: '700', color: '#1B3F6E', fontFamily: "'Merriweather', serif", lineHeight: 1.25, marginBottom: '14px' },
  leftSubtitle: { fontSize: '15px', color: '#6B7A8D', lineHeight: 1.65, marginBottom: '32px' },
 
  featureList: { display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '32px' },
  featureItem: {
    display: 'flex', alignItems: 'flex-start', gap: '14px',
    padding: '16px', background: 'white',
    border: '1px solid #E0E4E8', borderLeft: '3px solid #1B3F6E',
    borderRadius: '5px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  },
  featureIcon: {
    width: '34px', height: '34px', background: '#1B3F6E',
    borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'white', fontSize: '14px', flexShrink: 0,
  },
  featureTitle: { fontSize: '14px', fontWeight: '700', color: '#1B3F6E', marginBottom: '3px' },
  featureDesc: { fontSize: '12px', color: '#6B7A8D', lineHeight: 1.5 },
 
  statsRow: {
    display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '12px',
    padding: '20px', background: '#1B3F6E', borderRadius: '6px',
  },
  statBox: { textAlign: 'center' },
  statVal: { fontSize: '22px', fontWeight: '700', color: 'white', fontFamily: "'Merriweather', serif" },
  statLbl: { fontSize: '11px', color: 'rgba(255,255,255,0.6)', marginTop: '2px' },
 
  // Right panel
  rightPanel: { flex: 1, animation: 'fadeUp 0.5s ease' },
  formCard: {
    background: 'white',
    border: '1px solid #E0E4E8',
    borderRadius: '6px',
    boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
    overflow: 'hidden',
  },
  formCardTop: { height: '4px', background: 'linear-gradient(90deg, #1B3F6E, #E8771A)' },
  formCardBody: { padding: '32px' },
  formHeader: { marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid #F0F2F5' },
  formTitle: { fontSize: '22px', fontWeight: '700', color: '#1B3F6E', fontFamily: "'Merriweather', serif", marginBottom: '4px' },
  formSubtitle: { fontSize: '14px', color: '#6B7A8D' },
 
  form: { display: 'flex', flexDirection: 'column', gap: '18px' },
 
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
 
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#3A4A5C' },
  required: { color: '#C0392B', marginLeft: '2px' },
  optional: { color: '#9AA5B1', fontWeight: '400', fontSize: '12px', marginLeft: '4px' },
 
  inputWrapper: { position: 'relative' },
  inputIcon: {
    position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)',
    color: '#9AA5B1', fontSize: '14px', pointerEvents: 'none',
  },
  input: {
    width: '100%', padding: '11px 40px 11px 38px',
    background: '#FAFBFC', border: '1px solid #DDE3EA',
    borderRadius: '5px', fontSize: '14px', color: '#2A3545',
    outline: 'none', fontFamily: "'Source Sans 3', sans-serif",
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  },
  eyeButton: {
    position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
    background: 'none', border: 'none', cursor: 'pointer',
    color: '#9AA5B1', fontSize: '14px', padding: '4px',
  },
 
  // Location
  locationSection: { display: 'flex', flexDirection: 'column', gap: '6px' },
  locationButton: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '11px 16px',
    background: '#FAFBFC', border: '1px dashed #DDE3EA',
    borderRadius: '5px', color: '#3A4A5C', fontSize: '14px',
    cursor: 'pointer', fontFamily: "'Source Sans 3', sans-serif",
    transition: 'all 0.2s ease', width: '100%',
  },
  spinAnim: { animation: 'spin 1s linear infinite', fontSize: '14px' },
  locationError: {
    padding: '8px 12px', background: '#FEF2F2',
    border: '1px solid #FCA5A5', borderRadius: '4px',
    fontSize: '12px', color: '#991B1B',
  },
 
  // Checkbox
  checkboxLabel: { display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' },
  checkbox: { width: '16px', height: '16px', cursor: 'pointer', accentColor: '#1B3F6E', flexShrink: 0 },
  checkboxText: { fontSize: '13px', color: '#3A4A5C', lineHeight: 1.4 },
  linkText: { color: '#1B3F6E', fontWeight: '600', cursor: 'pointer', textDecoration: 'underline' },
 
  // Submit
  submitButton: {
    width: '100%', padding: '13px',
    background: '#1B3F6E', border: 'none', borderRadius: '5px',
    color: 'white', fontSize: '15px', fontWeight: '700',
    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'Source Sans 3', sans-serif",
    transition: 'background 0.2s ease',
    letterSpacing: '0.2px',
  },
  spinner: {
    width: '18px', height: '18px',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: 'white',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
    display: 'inline-block',
  },
 
  // Divider
  divider: { display: 'flex', alignItems: 'center', gap: '12px' },
  dividerLine: { flex: 1, height: '1px', background: '#E8EDF2' },
  dividerText: { fontSize: '12px', color: '#9AA5B1', whiteSpace: 'nowrap' },
 
  // Social
  socialRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  socialButton: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    padding: '11px 16px', background: '#FAFBFC',
    border: '1px solid #DDE3EA', borderRadius: '5px',
    color: '#3A4A5C', fontSize: '14px', fontWeight: '500',
    cursor: 'pointer', fontFamily: "'Source Sans 3', sans-serif",
    transition: 'all 0.2s ease',
  },
 
  // Login link
  loginText: { textAlign: 'center', fontSize: '13px', color: '#6B7A8D' },
  loginLink: {
    color: '#1B3F6E', fontWeight: '700',
    display: 'inline-flex', alignItems: 'center', gap: '5px',
    textDecoration: 'none',
  },
 
  // Trust
  trustBadge: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    padding: '12px 16px', background: '#F0F7F0',
    border: '1px solid #B8DACC', borderRadius: '4px',
  },
  trustText: { fontSize: '12px', color: '#3A5A3A' },
 
  // Footer
  footer: { background: '#1B3F6E', padding: '20px 40px', marginTop: 'auto' },
  footerInner: {
    maxWidth: '1280px', margin: '0 auto',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    flexWrap: 'wrap', gap: '12px',
  },
  footerLogo: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '700', color: 'white' },
  footerText: { fontSize: '12px', color: 'rgba(255,255,255,0.5)' },
  footerLinks: { display: 'flex', alignItems: 'center', gap: '8px' },
  footerLink: { fontSize: '12px', color: 'rgba(255,255,255,0.6)', cursor: 'pointer' },
  footerDivider: { color: 'rgba(255,255,255,0.3)', fontSize: '12px' },
};
 
export default SignUpPage;