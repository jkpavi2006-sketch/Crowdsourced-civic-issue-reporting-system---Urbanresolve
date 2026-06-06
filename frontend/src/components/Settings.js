import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FaBell, 
  FaUserSecret, 
  FaPalette, 
  FaHeadset,
  FaQuestionCircle,
  FaBug,
  FaEnvelope,
  FaArrowLeft,
  FaSignOutAlt,
  FaUser,
  FaCog,
  FaMoon,
  FaSun,
  FaShieldAlt,
  FaCheckCircle,
  FaArrowRight,
  FaPhone,
  FaGlobe,
  FaMapMarkerAlt
} from 'react-icons/fa';
import { RiGovernmentLine } from 'react-icons/ri';
import toast from 'react-hot-toast';
 
const Settings = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
 
  const [notifications, setNotifications] = useState({
    statusUpdates: true,
    comments: true,
    likes: false
  });
 
  const [privacy, setPrivacy] = useState({
    anonymousReporting: false
  });
 
  const [appearance, setAppearance] = useState({
    darkMode: localStorage.getItem('theme') === 'dark'
  });
 
  useEffect(() => {
    if (appearance.darkMode) {
      document.body.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('theme', 'light');
    }
  }, [appearance.darkMode]);
 
  const handleNotificationToggle = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    toast.success(`${key} notifications ${!notifications[key] ? 'enabled' : 'disabled'}`, { icon: '🔔', duration: 2000 });
  };
 
  const handlePrivacyToggle = (key) => {
    setPrivacy(prev => ({ ...prev, [key]: !prev[key] }));
    toast.success(`Anonymous reporting ${!privacy[key] ? 'enabled' : 'disabled'}`, { icon: '🕵️', duration: 2000 });
  };
 
  const handleAppearanceToggle = () => {
    setAppearance(prev => ({ ...prev, darkMode: !prev.darkMode }));
    toast.success(`${!appearance.darkMode ? 'Dark' : 'Light'} mode activated`, { icon: !appearance.darkMode ? '🌙' : '☀️', duration: 2000 });
  };
 
  const handleReportBug = () => {
    window.location.href = 'mailto:support@urbanresolve.com?subject=Bug Report';
    toast.info('Opening email client...', { icon: '📧' });
  };
 
  const handleContactSupport = () => {
    window.location.href = 'mailto:support@urbanresolve.com';
    toast.info('Opening email client...', { icon: '📧' });
  };
 
  const handleFAQ = () => {
    toast.info('FAQ section coming soon!', { icon: '📚' });
  };
 
  const Toggle = ({ checked, onChange }) => (
    <div onClick={onChange} style={{ ...styles.toggleTrack, ...(checked ? styles.toggleTrackOn : {}) }}>
      <div style={{ ...styles.toggleThumb, ...(checked ? styles.toggleThumbOn : {}) }}></div>
    </div>
  );
 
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
          <div style={styles.headerActions}>
            <div style={styles.userBadge}>
              <FaUser style={{ fontSize: '12px' }} />
              <span>{user?.name?.split(' ')[0] || 'User'}</span>
            </div>
            <button onClick={logout} style={styles.logoutButton}>
              <FaSignOutAlt style={{ fontSize: '13px' }} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
 
      {/* Page Header Strip */}
      <div style={styles.pageStrip}>
        <div style={styles.pageStripInner}>
          <button onClick={() => navigate(-1)} style={styles.backButton} className="back-btn">
            <FaArrowLeft style={{ fontSize: '12px' }} /> Back to Dashboard
          </button>
          <div style={styles.breadcrumb}>
            <span style={styles.breadcrumbItem}>Home</span>
            <span style={styles.breadcrumbSep}>/</span>
            <span style={styles.breadcrumbActive}>Settings</span>
          </div>
        </div>
      </div>
 
      {/* Main */}
      <div style={styles.main}>
        {/* Page title */}
        <div style={styles.pageHeader}>
          <div style={styles.pageHeaderLeft}>
            <div style={styles.pageAccent}></div>
            <div>
              <p style={styles.pageEyebrow}>Manage Preferences</p>
              <h2 style={styles.pageTitle}>Account Settings</h2>
            </div>
          </div>
          <div style={styles.saveBadge}>
            <FaCheckCircle style={{ color: '#2E8B57', fontSize: '13px' }} />
            <span style={styles.saveBadgeText}>Settings saved automatically</span>
          </div>
        </div>
 
        {/* Settings Grid */}
        <div style={styles.settingsGrid}>
 
          {/* Notifications */}
          <div style={styles.settingsCard}>
            <div style={styles.cardTop}></div>
            <div style={styles.cardBody}>
              <div style={styles.cardHeader}>
                <div style={{ ...styles.cardIconBox, background: '#1B3F6E' }}><FaBell style={{ fontSize: '16px', color: 'white' }} /></div>
                <div>
                  <h3 style={styles.cardTitle}>Notifications</h3>
                  <p style={styles.cardSubtitle}>Manage how you receive updates</p>
                </div>
              </div>
              <div style={styles.cardDivider}></div>
 
              {[
                { key: 'statusUpdates', label: 'Issue Status Updates', desc: 'Get notified when your reported issues change status' },
                { key: 'comments', label: 'Comments on my reports', desc: 'Receive notifications when someone comments' },
                { key: 'likes', label: 'Likes on my reports', desc: 'Get notified when someone likes your issue' },
              ].map((item, i, arr) => (
                <div key={item.key} style={{ ...styles.settingRow, ...(i === arr.length - 1 ? { borderBottom: 'none' } : {}) }}>
                  <div style={styles.settingInfo}>
                    <span style={styles.settingLabel}>{item.label}</span>
                    <span style={styles.settingDesc}>{item.desc}</span>
                  </div>
                  <Toggle checked={notifications[item.key]} onChange={() => handleNotificationToggle(item.key)} />
                </div>
              ))}
            </div>
          </div>
 
          {/* Privacy */}
          <div style={styles.settingsCard}>
            <div style={{ ...styles.cardTop, background: '#E8771A' }}></div>
            <div style={styles.cardBody}>
              <div style={styles.cardHeader}>
                <div style={{ ...styles.cardIconBox, background: '#E8771A' }}><FaUserSecret style={{ fontSize: '16px', color: 'white' }} /></div>
                <div>
                  <h3 style={styles.cardTitle}>Privacy</h3>
                  <p style={styles.cardSubtitle}>Control your privacy preferences</p>
                </div>
              </div>
              <div style={styles.cardDivider}></div>
 
              <div style={{ ...styles.settingRow, borderBottom: 'none' }}>
                <div style={styles.settingInfo}>
                  <span style={styles.settingLabel}>Report Anonymously</span>
                  <span style={styles.settingDesc}>Your name won't appear on public reports</span>
                </div>
                <Toggle checked={privacy.anonymousReporting} onChange={() => handlePrivacyToggle('anonymousReporting')} />
              </div>
 
              <div style={styles.noticeBox}>
                <FaShieldAlt style={{ color: '#2E8B57', fontSize: '13px', flexShrink: 0 }} />
                <span style={styles.noticeText}>When enabled, your identity will be hidden from other users and public reports.</span>
              </div>
            </div>
          </div>
 
          {/* Appearance */}
          <div style={styles.settingsCard}>
            <div style={{ ...styles.cardTop, background: '#6B5B95' }}></div>
            <div style={styles.cardBody}>
              <div style={styles.cardHeader}>
                <div style={{ ...styles.cardIconBox, background: '#6B5B95' }}><FaPalette style={{ fontSize: '16px', color: 'white' }} /></div>
                <div>
                  <h3 style={styles.cardTitle}>Appearance</h3>
                  <p style={styles.cardSubtitle}>Customize the look and feel</p>
                </div>
              </div>
              <div style={styles.cardDivider}></div>
 
              <div style={{ ...styles.settingRow, borderBottom: 'none' }}>
                <div style={styles.settingInfo}>
                  <span style={styles.settingLabel}>Dark Mode</span>
                  <span style={styles.settingDesc}>Switch between light and dark theme</span>
                </div>
                <Toggle checked={appearance.darkMode} onChange={handleAppearanceToggle} />
              </div>
 
              <div style={styles.themePreview}>
                {appearance.darkMode ? (
                  <><FaMoon style={{ color: '#6B5B95', fontSize: '16px' }} /><span style={styles.themeLabel}>Dark Mode Active</span></>
                ) : (
                  <><FaSun style={{ color: '#E8771A', fontSize: '16px' }} /><span style={styles.themeLabel}>Light Mode Active</span></>
                )}
              </div>
            </div>
          </div>
 
          {/* Help & Support */}
          <div style={styles.settingsCard}>
            <div style={{ ...styles.cardTop, background: '#2E8B57' }}></div>
            <div style={styles.cardBody}>
              <div style={styles.cardHeader}>
                <div style={{ ...styles.cardIconBox, background: '#2E8B57' }}><FaHeadset style={{ fontSize: '16px', color: 'white' }} /></div>
                <div>
                  <h3 style={styles.cardTitle}>Help & Support</h3>
                  <p style={styles.cardSubtitle}>Get assistance when you need it</p>
                </div>
              </div>
              <div style={styles.cardDivider}></div>
 
              {[
                { icon: <FaQuestionCircle style={{ fontSize: '16px', color: '#1B3F6E' }} />, label: 'Frequently Asked Questions', desc: 'Find answers to common questions', action: handleFAQ },
                { icon: <FaBug style={{ fontSize: '16px', color: '#C0392B' }} />, label: 'Report a Bug', desc: 'Let us know about technical issues', action: handleReportBug },
                { icon: <FaEnvelope style={{ fontSize: '16px', color: '#2E8B57' }} />, label: 'Contact Support', desc: 'Get help from our support team', action: handleContactSupport },
              ].map((item, i, arr) => (
                <button key={i} onClick={item.action} style={{ ...styles.helpBtn, ...(i === arr.length - 1 ? { marginBottom: 0 } : {}) }} className="help-btn">
                  <div style={styles.helpIconWrap}>{item.icon}</div>
                  <div style={styles.helpText}>
                    <span style={styles.helpLabel}>{item.label}</span>
                    <span style={styles.helpDesc}>{item.desc}</span>
                  </div>
                  <FaArrowRight style={styles.helpArrow} className="help-arrow" />
                </button>
              ))}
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
  @keyframes fadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
 
  .back-btn:hover { background: #E8EDF2 !important; border-color: #1B3F6E !important; color: #1B3F6E !important; }
  .help-btn:hover { background: #F0F4F8 !important; border-color: #1B3F6E !important; }
  .help-btn:hover .help-arrow { transform: translateX(4px); color: #1B3F6E !important; }
  .dark-theme { background: #1a1a2e; }
  body { transition: background-color 0.3s ease; font-family: 'Source Sans 3', sans-serif; }
`;
 
const styles = {
  page: { minHeight: '100vh', background: '#F4F6F8', fontFamily: "'Source Sans 3', sans-serif", display: 'flex', flexDirection: 'column' },
 
  // Utility bar
  utilityBar: { background: '#1B3F6E', padding: '8px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  utilityLeft: { display: 'flex', alignItems: 'center', gap: '8px' },
  utilityRight: { display: 'flex', alignItems: 'center' },
  utilityItem: { fontSize: '12px', color: 'rgba(255,255,255,0.75)', display: 'flex', alignItems: 'center', gap: '5px' },
  utilityIcon: { fontSize: '10px', opacity: 0.7 },
  utilityDivider: { color: 'rgba(255,255,255,0.3)', fontSize: '12px' },
 
  // Header
  header: { background: 'white', borderBottom: '3px solid #E8771A', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  headerInner: { maxWidth: '1280px', margin: '0 auto', padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '72px' },
  logoSection: { display: 'flex', alignItems: 'center', gap: '16px' },
  logoIcon: { width: '44px', height: '44px', background: '#1B3F6E', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  logoIconInner: { fontSize: '24px', color: 'white' },
  logoDivider: { width: '1px', height: '32px', background: '#E0E4E8' },
  logoText: { fontSize: '20px', fontWeight: '700', color: '#1B3F6E', fontFamily: "'Merriweather', serif" },
  logoSubtext: { fontSize: '11px', color: '#6B7A8D', letterSpacing: '0.5px', marginTop: '2px' },
  headerActions: { display: 'flex', alignItems: 'center', gap: '10px' },
  userBadge: { display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 14px', background: '#F0F4F8', border: '1px solid #E0E4E8', borderRadius: '5px', fontSize: '13px', color: '#3A4A5C', fontWeight: '500' },
  logoutButton: { display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', background: '#1B3F6E', border: 'none', borderRadius: '5px', color: 'white', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
 
  // Page strip
  pageStrip: { background: 'white', borderBottom: '1px solid #E0E4E8', padding: '10px 0' },
  pageStripInner: { maxWidth: '1280px', margin: '0 auto', padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  backButton: { display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '7px 16px', background: '#F8FAFB', border: '1px solid #DDE3EA', borderRadius: '5px', color: '#6B7A8D', fontSize: '13px', fontWeight: '500', cursor: 'pointer', fontFamily: "'Source Sans 3', sans-serif", transition: 'all 0.2s ease' },
  breadcrumb: { display: 'flex', alignItems: 'center', gap: '8px' },
  breadcrumbItem: { fontSize: '13px', color: '#9AA5B1', cursor: 'pointer' },
  breadcrumbSep: { color: '#C8D0DA', fontSize: '12px' },
  breadcrumbActive: { fontSize: '13px', color: '#1B3F6E', fontWeight: '600' },
 
  // Main
  main: { flex: 1, maxWidth: '1280px', margin: '0 auto', width: '100%', padding: '36px 40px', animation: 'fadeUp 0.4s ease' },
 
  // Page header
  pageHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' },
  pageHeaderLeft: { display: 'flex', alignItems: 'center', gap: '14px' },
  pageAccent: { width: '4px', height: '44px', background: '#E8771A', borderRadius: '2px' },
  pageEyebrow: { fontSize: '12px', fontWeight: '700', color: '#E8771A', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '4px' },
  pageTitle: { fontSize: '26px', fontWeight: '700', color: '#1B3F6E', fontFamily: "'Merriweather', serif" },
  saveBadge: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#F0F7F0', border: '1px solid #B8DACC', borderRadius: '5px' },
  saveBadgeText: { fontSize: '13px', color: '#3A5A3A' },
 
  // Settings grid
  settingsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))', gap: '24px' },
 
  // Card
  settingsCard: { background: 'white', border: '1px solid #E0E4E8', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' },
  cardTop: { height: '4px', background: '#1B3F6E' },
  cardBody: { padding: '24px' },
  cardHeader: { display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' },
  cardIconBox: { width: '40px', height: '40px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardTitle: { fontSize: '17px', fontWeight: '700', color: '#1B3F6E', fontFamily: "'Merriweather', serif", marginBottom: '2px' },
  cardSubtitle: { fontSize: '12px', color: '#9AA5B1' },
  cardDivider: { height: '1px', background: '#F0F2F5', marginBottom: '16px' },
 
  // Setting row
  settingRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid #F8FAFB' },
  settingInfo: { flex: 1, paddingRight: '16px' },
  settingLabel: { display: 'block', fontSize: '14px', fontWeight: '600', color: '#2A3545', marginBottom: '3px' },
  settingDesc: { display: 'block', fontSize: '12px', color: '#9AA5B1', lineHeight: 1.4 },
 
  // Toggle
  toggleTrack: { width: '44px', height: '24px', borderRadius: '12px', background: '#DDE3EA', cursor: 'pointer', position: 'relative', transition: 'background 0.25s ease', flexShrink: 0 },
  toggleTrackOn: { background: '#1B3F6E' },
  toggleThumb: { position: 'absolute', top: '3px', left: '3px', width: '18px', height: '18px', borderRadius: '50%', background: 'white', boxShadow: '0 1px 4px rgba(0,0,0,0.2)', transition: 'left 0.25s ease' },
  toggleThumbOn: { left: '23px' },
 
  // Notice box
  noticeBox: { display: 'flex', alignItems: 'flex-start', gap: '10px', marginTop: '16px', padding: '12px 14px', background: '#F0F7F0', border: '1px solid #B8DACC', borderLeft: '3px solid #2E8B57', borderRadius: '4px' },
  noticeText: { fontSize: '12px', color: '#3A5A3A', lineHeight: 1.5 },
 
  // Theme preview
  themePreview: { marginTop: '16px', padding: '14px', background: '#F8FAFB', border: '1px solid #E8EDF2', borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' },
  themeLabel: { fontSize: '13px', fontWeight: '600', color: '#3A4A5C' },
 
  // Help buttons
  helpBtn: { display: 'flex', alignItems: 'center', gap: '14px', width: '100%', padding: '14px', background: '#FAFBFC', border: '1px solid #E8EDF2', borderRadius: '5px', marginBottom: '10px', cursor: 'pointer', textAlign: 'left', fontFamily: "'Source Sans 3', sans-serif", transition: 'all 0.2s ease' },
  helpIconWrap: { width: '36px', height: '36px', background: '#F0F4F8', borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  helpText: { flex: 1 },
  helpLabel: { display: 'block', fontSize: '14px', fontWeight: '600', color: '#2A3545', marginBottom: '2px' },
  helpDesc: { display: 'block', fontSize: '12px', color: '#9AA5B1' },
  helpArrow: { fontSize: '12px', color: '#C8D0DA', transition: 'transform 0.2s ease, color 0.2s ease' },
 
  // Footer
  footer: { background: '#1B3F6E', padding: '20px 40px', marginTop: 'auto' },
  footerInner: { maxWidth: '1280px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' },
  footerLogo: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '700', color: 'white' },
  footerText: { fontSize: '12px', color: 'rgba(255,255,255,0.5)' },
  footerLinks: { display: 'flex', alignItems: 'center', gap: '8px' },
  footerLink: { fontSize: '12px', color: 'rgba(255,255,255,0.6)', cursor: 'pointer' },
  footerDivider: { color: 'rgba(255,255,255,0.3)', fontSize: '12px' },
};
 
export default Settings;