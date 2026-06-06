import React, { useState, useEffect } from 'react';
import { 
  FaBell, 
  FaUserSecret, 
  FaPalette, 
  FaHeadset,
  FaQuestionCircle,
  FaBug,
  FaEnvelope,
  FaTimes,
  FaMoon,
  FaSun,
  FaShieldAlt,
  FaCheckCircle,
  FaCog
} from 'react-icons/fa';
import toast from 'react-hot-toast';
 
const SettingsModal = ({ isOpen, onClose }) => {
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
 
  // Apply theme when changed
  useEffect(() => {
    if (appearance.darkMode) {
      document.documentElement.classList.add('dark-theme');
      document.body.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark-theme');
      document.body.classList.remove('dark-theme');
      localStorage.setItem('theme', 'light');
    }
    // Force re-render of the page to apply styles
    window.dispatchEvent(new Event('themechange'));
  }, [appearance.darkMode]);
 
  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);
 
  const handleNotificationToggle = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    toast.success(`${key.replace(/([A-Z])/g, ' $1').toLowerCase()} ${!notifications[key] ? 'enabled' : 'disabled'}`, { 
      icon: '🔔',
      duration: 2000 
    });
  };
 
  const handlePrivacyToggle = () => {
    setPrivacy(prev => ({ ...prev, anonymousReporting: !prev.anonymousReporting }));
    toast.success(`Anonymous reporting ${!privacy.anonymousReporting ? 'enabled' : 'disabled'}`, { 
      icon: '🕵️',
      duration: 2000 
    });
  };
 
  const handleAppearanceToggle = () => {
    const newDarkMode = !appearance.darkMode;
    setAppearance({ darkMode: newDarkMode });
  };
 
  const handleReportBug = () => {
    window.location.href = 'mailto:support@urbanresolve.com?subject=Bug Report';
    toast.success('Opening email client...', { icon: '📧' });
  };
 
  const handleContactSupport = () => {
    window.location.href = 'mailto:support@urbanresolve.com';
    toast.success('Opening email client...', { icon: '📧' });
  };
 
  const handleFAQ = () => {
    toast.success('FAQ section coming soon!', { icon: '📚' });
  };
 
  if (!isOpen) return null;
 
  return (
    <div className="settings-modal-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="settings-modal-header">
          <div className="settings-modal-title">
            <div className="settings-header-icon-wrap">
              <FaCog className="settings-header-icon" />
            </div>
            <div>
              <h2>Settings</h2>
              <p className="settings-header-sub">Manage your preferences</p>
            </div>
          </div>
          <button className="settings-close-btn" onClick={onClose}>
            <FaTimes />
          </button>
        </div>
 
        <div className="settings-modal-body">
          {/* Sidebar nav */}
          <div className="settings-sidebar">
            <nav className="settings-nav">
              <a href="#notifications" className="settings-nav-item active">
                <FaBell />
                <span>Notifications</span>
              </a>
              <a href="#privacy" className="settings-nav-item">
                <FaUserSecret />
                <span>Privacy</span>
              </a>
              <a href="#appearance" className="settings-nav-item">
                <FaPalette />
                <span>Appearance</span>
              </a>
              <a href="#support" className="settings-nav-item">
                <FaHeadset />
                <span>Support</span>
              </a>
            </nav>
          </div>
 
          <div className="settings-modal-content">
            {/* Notifications */}
            <div className="settings-section" id="notifications">
              <div className="settings-section-header">
                <div className="settings-section-icon"><FaBell /></div>
                <div>
                  <h3>Notifications</h3>
                  <p>Manage how you receive updates</p>
                </div>
              </div>
              <div className="settings-divider"></div>
              
              <div className="settings-item">
                <div className="settings-item-info">
                  <span className="settings-item-label">Issue Status Updates</span>
                  <span className="settings-item-desc">Get notified when your reported issues change status</span>
                </div>
                <label className="settings-toggle">
                  <input type="checkbox" checked={notifications.statusUpdates} onChange={() => handleNotificationToggle('statusUpdates')} />
                  <span className="settings-toggle-slider"></span>
                </label>
              </div>
 
              <div className="settings-item">
                <div className="settings-item-info">
                  <span className="settings-item-label">Comments on my reports</span>
                  <span className="settings-item-desc">Receive notifications when someone comments</span>
                </div>
                <label className="settings-toggle">
                  <input type="checkbox" checked={notifications.comments} onChange={() => handleNotificationToggle('comments')} />
                  <span className="settings-toggle-slider"></span>
                </label>
              </div>
 
              <div className="settings-item">
                <div className="settings-item-info">
                  <span className="settings-item-label">Likes on my reports</span>
                  <span className="settings-item-desc">Get notified when someone likes your issue</span>
                </div>
                <label className="settings-toggle">
                  <input type="checkbox" checked={notifications.likes} onChange={() => handleNotificationToggle('likes')} />
                  <span className="settings-toggle-slider"></span>
                </label>
              </div>
            </div>
 
            {/* Privacy */}
            <div className="settings-section" id="privacy">
              <div className="settings-section-header">
                <div className="settings-section-icon"><FaUserSecret /></div>
                <div>
                  <h3>Privacy</h3>
                  <p>Control your privacy preferences</p>
                </div>
              </div>
              <div className="settings-divider"></div>
              
              <div className="settings-item">
                <div className="settings-item-info">
                  <span className="settings-item-label">Report Anonymously</span>
                  <span className="settings-item-desc">Your name won't appear on public reports</span>
                </div>
                <label className="settings-toggle">
                  <input type="checkbox" checked={privacy.anonymousReporting} onChange={handlePrivacyToggle} />
                  <span className="settings-toggle-slider"></span>
                </label>
              </div>
              <div className="settings-privacy-note">
                <FaShieldAlt />
                <span>When enabled, your identity will be hidden from other users</span>
              </div>
            </div>
 
            {/* Appearance */}
            <div className="settings-section" id="appearance">
              <div className="settings-section-header">
                <div className="settings-section-icon"><FaPalette /></div>
                <div>
                  <h3>Appearance</h3>
                  <p>Customize the look and feel</p>
                </div>
              </div>
              <div className="settings-divider"></div>
              
              <div className="settings-item">
                <div className="settings-item-info">
                  <span className="settings-item-label">Dark Mode</span>
                  <span className="settings-item-desc">Switch between light and dark theme</span>
                </div>
                <label className="settings-toggle">
                  <input type="checkbox" checked={appearance.darkMode} onChange={handleAppearanceToggle} />
                  <span className="settings-toggle-slider"></span>
                </label>
              </div>
              
              <div className="settings-theme-preview">
                {appearance.darkMode ? (
                  <><FaMoon /> Dark Mode Active</>
                ) : (
                  <><FaSun /> Light Mode Active</>
                )}
              </div>
            </div>
 
            {/* Help & Support */}
            <div className="settings-section" id="support">
              <div className="settings-section-header">
                <div className="settings-section-icon"><FaHeadset /></div>
                <div>
                  <h3>Help & Support</h3>
                  <p>Get assistance when you need it</p>
                </div>
              </div>
              <div className="settings-divider"></div>
              
              <button className="settings-help-btn" onClick={handleFAQ}>
                <FaQuestionCircle />
                <div>
                  <span>Frequently Asked Questions</span>
                  <small>Find answers to common questions</small>
                </div>
                <span>→</span>
              </button>
 
              <button className="settings-help-btn" onClick={handleReportBug}>
                <FaBug />
                <div>
                  <span>Report a Bug</span>
                  <small>Let us know about technical issues</small>
                </div>
                <span>→</span>
              </button>
 
              <button className="settings-help-btn" onClick={handleContactSupport}>
                <FaEnvelope />
                <div>
                  <span>Contact Support</span>
                  <small>Get help from our support team</small>
                </div>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
 
        <div className="settings-modal-footer">
          <FaCheckCircle />
          <span>Your settings are saved automatically</span>
        </div>
      </div>
 
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Merriweather:wght@700&family=Source+Sans+3:wght@400;500;600&display=swap');
 
        .settings-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(10, 25, 47, 0.65);
          backdrop-filter: blur(4px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          animation: fadeIn 0.25s ease-out;
        }
 
        .settings-modal {
          max-width: 760px;
          width: 100%;
          max-height: 88vh;
          background: #ffffff;
          border-radius: 4px;
          border-top: 5px solid #c0472b;
          box-shadow: 0 20px 60px rgba(10, 25, 47, 0.22), 0 4px 16px rgba(10, 25, 47, 0.1);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          animation: slideUp 0.28s ease-out;
          font-family: 'Source Sans 3', sans-serif;
        }
 
        /* ── Header ── */
        .settings-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 18px 28px;
          background: #0d2d52;
          border-bottom: none;
        }
 
        .settings-modal-title {
          display: flex;
          align-items: center;
          gap: 14px;
        }
 
        .settings-header-icon-wrap {
          width: 40px;
          height: 40px;
          border-radius: 3px;
          background: rgba(255,255,255,0.12);
          border: 1px solid rgba(255,255,255,0.2);
          display: flex;
          align-items: center;
          justify-content: center;
        }
 
        .settings-header-icon {
          font-size: 18px;
          color: #e8a87c;
        }
 
        .settings-modal-title h2 {
          font-family: 'Merriweather', Georgia, serif;
          font-size: 20px;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 2px 0;
          letter-spacing: 0.01em;
        }
 
        .settings-header-sub {
          font-size: 12px;
          color: rgba(255,255,255,0.55);
          margin: 0;
          font-weight: 400;
          letter-spacing: 0.03em;
          text-transform: uppercase;
        }
 
        .settings-close-btn {
          width: 34px;
          height: 34px;
          border-radius: 3px;
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.15);
          color: rgba(255,255,255,0.7);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          font-size: 13px;
        }
 
        .settings-close-btn:hover {
          background: #c0472b;
          border-color: #c0472b;
          color: #fff;
        }
 
        /* ── Body (sidebar + content) ── */
        .settings-modal-body {
          display: flex;
          flex: 1;
          overflow: hidden;
        }
 
        /* ── Sidebar ── */
        .settings-sidebar {
          width: 190px;
          flex-shrink: 0;
          background: #f4f6f8;
          border-right: 1px solid #dde2e8;
          padding: 20px 0;
        }
 
        .settings-nav {
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 0 12px;
        }
 
        .settings-nav-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border-radius: 3px;
          font-size: 13.5px;
          font-weight: 500;
          color: #4a5568;
          text-decoration: none;
          transition: all 0.2s ease;
          cursor: pointer;
          border-left: 3px solid transparent;
        }
 
        .settings-nav-item svg {
          font-size: 15px;
          color: #8899aa;
          flex-shrink: 0;
        }
 
        .settings-nav-item:hover {
          background: #eaedf1;
          color: #0d2d52;
          border-left-color: #dde2e8;
        }
 
        .settings-nav-item:hover svg {
          color: #0d2d52;
        }
 
        .settings-nav-item.active {
          background: #fff;
          color: #c0472b;
          border-left-color: #c0472b;
          font-weight: 600;
          box-shadow: 0 1px 4px rgba(0,0,0,0.06);
        }
 
        .settings-nav-item.active svg {
          color: #c0472b;
        }
 
        /* ── Content area ── */
        .settings-modal-content {
          flex: 1;
          overflow-y: auto;
          padding: 24px 28px;
          background: #fff;
        }
 
        .settings-section {
          margin-bottom: 32px;
        }
 
        .settings-section-header {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 16px;
        }
 
        .settings-section-icon {
          width: 40px;
          height: 40px;
          border-radius: 3px;
          background: #0d2d52;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 17px;
          color: #e8a87c;
          flex-shrink: 0;
        }
 
        .settings-section-header h3 {
          font-family: 'Merriweather', Georgia, serif;
          font-size: 16px;
          font-weight: 700;
          color: #0d2d52;
          margin: 0 0 3px 0;
          letter-spacing: 0.01em;
        }
 
        .settings-section-header p {
          font-size: 12px;
          color: #7a8a9a;
          margin: 0;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          font-weight: 500;
        }
 
        .settings-divider {
          height: 1px;
          background: #dde2e8;
          margin-bottom: 16px;
        }
 
        .settings-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px 16px;
          border: 1px solid #eaecf0;
          border-radius: 3px;
          margin-bottom: 8px;
          background: #fafbfc;
          transition: border-color 0.2s, background 0.2s;
        }
 
        .settings-item:hover {
          border-color: #b0bcc8;
          background: #fff;
        }
 
        .settings-item-info {
          flex: 1;
          padding-right: 20px;
        }
 
        .settings-item-label {
          display: block;
          font-size: 14px;
          font-weight: 600;
          color: #1a2e44;
          margin-bottom: 3px;
        }
 
        .settings-item-desc {
          display: block;
          font-size: 12px;
          color: #7a8a9a;
          line-height: 1.4;
        }
 
        /* ── Toggle ── */
        .settings-toggle {
          position: relative;
          display: inline-block;
          width: 46px;
          height: 24px;
          flex-shrink: 0;
        }
 
        .settings-toggle input {
          opacity: 0;
          width: 0;
          height: 0;
        }
 
        .settings-toggle-slider {
          position: absolute;
          cursor: pointer;
          top: 0; left: 0; right: 0; bottom: 0;
          background-color: #c8d2db;
          border-radius: 34px;
          transition: 0.25s;
        }
 
        .settings-toggle-slider:before {
          position: absolute;
          content: "";
          height: 18px;
          width: 18px;
          left: 3px;
          bottom: 3px;
          background-color: white;
          border-radius: 50%;
          transition: 0.25s;
          box-shadow: 0 1px 3px rgba(0,0,0,0.2);
        }
 
        .settings-toggle input:checked + .settings-toggle-slider {
          background: #c0472b;
        }
 
        .settings-toggle input:checked + .settings-toggle-slider:before {
          transform: translateX(22px);
        }
 
        /* ── Privacy note ── */
        .settings-privacy-note {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 11px 14px;
          background: #eef6f0;
          border: 1px solid #c2ddc9;
          border-left: 3px solid #2e7d52;
          border-radius: 3px;
          margin-top: 12px;
          font-size: 12px;
          color: #2e5c3e;
          font-weight: 500;
        }
 
        .settings-privacy-note svg {
          color: #2e7d52;
          font-size: 14px;
          flex-shrink: 0;
        }
 
        /* ── Theme preview ── */
        .settings-theme-preview {
          margin-top: 12px;
          padding: 12px 16px;
          background: #f4f6f8;
          border: 1px solid #dde2e8;
          border-radius: 3px;
          text-align: center;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 13px;
          color: #0d2d52;
          font-weight: 600;
        }
 
        /* ── Help buttons ── */
        .settings-help-btn {
          display: flex;
          align-items: center;
          gap: 14px;
          width: 100%;
          padding: 14px 16px;
          background: #fafbfc;
          border: 1px solid #eaecf0;
          border-radius: 3px;
          margin-bottom: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          text-align: left;
        }
 
        .settings-help-btn:hover {
          background: #fff8f6;
          border-color: #c0472b;
          border-left: 3px solid #c0472b;
        }
 
        .settings-help-btn svg:first-child {
          font-size: 20px;
          color: #0d2d52;
          flex-shrink: 0;
        }
 
        .settings-help-btn:hover svg:first-child {
          color: #c0472b;
        }
 
        .settings-help-btn div {
          flex: 1;
        }
 
        .settings-help-btn div span {
          display: block;
          font-size: 14px;
          font-weight: 600;
          color: #1a2e44;
          margin-bottom: 2px;
        }
 
        .settings-help-btn div small {
          display: block;
          font-size: 11.5px;
          color: #7a8a9a;
        }
 
        .settings-help-btn span:last-child {
          font-size: 16px;
          color: #b0bcc8;
          transition: transform 0.2s ease, color 0.2s;
        }
 
        .settings-help-btn:hover span:last-child {
          transform: translateX(4px);
          color: #c0472b;
        }
 
        /* ── Footer ── */
        .settings-modal-footer {
          padding: 13px 28px;
          border-top: 1px solid #dde2e8;
          background: #f4f6f8;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 12px;
          color: #7a8a9a;
          font-weight: 500;
          letter-spacing: 0.02em;
        }
 
        .settings-modal-footer svg {
          color: #2e7d52;
          font-size: 14px;
        }
 
        /* ── Animations ── */
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
 
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(24px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
 
        /* ── Scrollbar ── */
        .settings-modal-content::-webkit-scrollbar {
          width: 5px;
        }
        .settings-modal-content::-webkit-scrollbar-track {
          background: #f4f6f8;
        }
        .settings-modal-content::-webkit-scrollbar-thumb {
          background: #c8d2db;
          border-radius: 10px;
        }
        .settings-modal-content::-webkit-scrollbar-thumb:hover {
          background: #0d2d52;
        }
      `}</style>
    </div>
  );
};
 
export default SettingsModal;