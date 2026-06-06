import React, { useState, useEffect } from 'react';
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaTimes,
  FaEdit,
  FaSave,
  FaBan,
  FaCheckCircle,
  FaShieldAlt,
} from 'react-icons/fa';
import { RiGovernmentLine } from 'react-icons/ri';
import axios from 'axios';
import toast from 'react-hot-toast';

const TEAL   = '#1a3a4a';
const ORANGE = '#c84b2f';
const BORDER = '#e5e7eb';

const ProfileModal = ({ isOpen, onClose, user, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', location: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name:     user.name     || '',
        email:    user.email    || '',
        phone:    user.phone    || '',
        location: user.location || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        'http://localhost:5000/api/user/profile',
        formData,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      if (response.status === 200) {
        toast.success('Profile updated successfully!', { icon: '✅' });
        setIsEditing(false);
        if (onUpdate) onUpdate(formData);
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        localStorage.setItem('user', JSON.stringify({ ...storedUser, ...formData }));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      name:     user.name     || '',
      email:    user.email    || '',
      phone:    user.phone    || '',
      location: user.location || '',
    });
  };

  if (!isOpen) return null;

  return (
    <div style={s.overlay} onClick={onClose}>
      <style>{css}</style>
      <div style={s.modal} className="pm-modal" onClick={e => e.stopPropagation()}>

        {/* ── Header ── */}
        <div style={s.header}>
          <div style={s.headerLeft}>
            <div style={s.headerIcon}>
              <RiGovernmentLine style={{ fontSize: 18, color: '#fff' }} />
            </div>
            <div>
              <h2 style={s.headerTitle}>Profile Information</h2>
              <p style={s.headerSub}>Manage your civic account details</p>
            </div>
          </div>
          <button style={s.closeBtn} className="pm-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        {/* ── Body ── */}
        <div style={s.body}>
          {/* Avatar strip */}
          <div style={s.avatarStrip}>
            <div style={s.avatar}>
              <FaUser style={{ fontSize: 28, color: '#fff' }} />
            </div>
            <div>
              <div style={s.avatarName}>{formData.name || 'Citizen'}</div>
              <div style={s.avatarEmail}>{formData.email || ''}</div>
            </div>
          </div>

          {!isEditing ? (
            /* ── View mode ── */
            <div>
              {[
                { icon: <FaUser />,         label: 'Full Name',      value: formData.name },
                { icon: <FaEnvelope />,     label: 'Email Address',  value: formData.email },
                { icon: <FaPhone />,        label: 'Phone Number',   value: formData.phone },
                { icon: <FaMapMarkerAlt />, label: 'Location',       value: formData.location },
              ].map(({ icon, label, value }) => (
                <div key={label} style={s.fieldRow}>
                  <div style={s.fieldIcon}>{icon}</div>
                  <div style={s.fieldInfo}>
                    <div style={s.fieldLabel}>{label}</div>
                    <div style={s.fieldValue}>{value || 'Not provided'}</div>
                  </div>
                </div>
              ))}

              <button style={s.editBtn} className="pm-edit" onClick={() => setIsEditing(true)}>
                <FaEdit style={{ marginRight: 8 }} /> Edit Profile
              </button>
            </div>
          ) : (
            /* ── Edit mode ── */
            <div>
              {[
                { icon: <FaUser />,         label: 'Full Name',     name: 'name',     type: 'text',  placeholder: 'Enter your full name' },
                { icon: <FaEnvelope />,     label: 'Email Address', name: 'email',    type: 'email', placeholder: 'Enter your email' },
                { icon: <FaPhone />,        label: 'Phone Number',  name: 'phone',    type: 'tel',   placeholder: 'Enter your phone number' },
                { icon: <FaMapMarkerAlt />, label: 'Location',      name: 'location', type: 'text',  placeholder: 'Enter your location' },
              ].map(({ icon, label, name, type, placeholder }) => (
                <div key={name} style={s.inputGroup}>
                  <label style={s.inputLabel}>{label}</label>
                  <div style={s.inputWrap} className="pm-input-wrap">
                    <span style={s.inputIcon}>{icon}</span>
                    <input
                      style={s.input}
                      className="pm-input"
                      type={type}
                      name={name}
                      value={formData[name]}
                      onChange={handleChange}
                      placeholder={placeholder}
                    />
                  </div>
                </div>
              ))}

              <div style={s.actionRow}>
                <button style={s.saveBtn} className="pm-save" onClick={handleSave} disabled={loading}>
                  {loading ? 'Saving…' : <><FaSave style={{ marginRight: 7 }} />Save Changes</>}
                </button>
                <button style={s.cancelBtn} className="pm-cancel" onClick={handleCancel}>
                  <FaBan style={{ marginRight: 7 }} />Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <div style={s.footer}>
          <FaShieldAlt style={{ color: ORANGE, marginRight: 7, fontSize: 12 }} />
          <span>Your information is secure and encrypted</span>
        </div>
      </div>
    </div>
  );
};

const s = {
  overlay: {
    position: 'fixed', inset: 0,
    background: 'rgba(15,28,38,0.6)',
    backdropFilter: 'blur(4px)',
    zIndex: 1000,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 20,
  },
  modal: {
    width: '100%', maxWidth: 480,
    maxHeight: '90vh',
    background: '#fff',
    borderRadius: 4,
    border: `1px solid ${BORDER}`,
    boxShadow: '0 20px 48px rgba(0,0,0,0.18)',
    display: 'flex', flexDirection: 'column',
    overflow: 'hidden',
    fontFamily: "'DM Sans','Segoe UI',sans-serif",
  },

  /* Header */
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '20px 24px',
    borderBottom: `3px solid ${ORANGE}`,
    background: TEAL,
  },
  headerLeft:  { display: 'flex', alignItems: 'center', gap: 14 },
  headerIcon:  { width: 38, height: 38, borderRadius: 8, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: 700, color: '#fff', margin: 0, fontFamily: "'Georgia',serif" },
  headerSub:   { fontSize: 12, color: 'rgba(255,255,255,0.6)', margin: 0, marginTop: 2 },
  closeBtn:    { background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', width: 32, height: 32, borderRadius: 6, cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' },

  /* Body */
  body: { flex: 1, overflowY: 'auto', padding: '22px 24px' },

  /* Avatar strip */
  avatarStrip: { display: 'flex', alignItems: 'center', gap: 16, padding: '14px 18px', background: '#f7f5f2', border: `1px solid ${BORDER}`, borderRadius: 4, marginBottom: 22 },
  avatar:      { width: 52, height: 52, borderRadius: '50%', background: TEAL, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: `3px solid ${ORANGE}` },
  avatarName:  { fontSize: 15, fontWeight: 700, color: TEAL, fontFamily: "'Georgia',serif" },
  avatarEmail: { fontSize: 12, color: '#6b7280', marginTop: 2 },

  /* View mode fields */
  fieldRow:   { display: 'flex', alignItems: 'center', gap: 14, padding: '13px 0', borderBottom: `1px solid #f3f4f6` },
  fieldIcon:  { width: 34, height: 34, borderRadius: 6, background: '#f7f5f2', border: `1px solid ${BORDER}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: ORANGE, fontSize: 13, flexShrink: 0 },
  fieldInfo:  { flex: 1 },
  fieldLabel: { fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 },
  fieldValue: { fontSize: 14, color: '#1f2937', fontWeight: 500 },

  editBtn: {
    width: '100%', marginTop: 22,
    padding: '12px 0',
    background: ORANGE, border: 'none', borderRadius: 4,
    color: '#fff', fontSize: 14, fontWeight: 700,
    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background 0.2s',
  },

  /* Edit mode inputs */
  inputGroup: { display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 },
  inputLabel: { fontSize: 11, fontWeight: 700, color: TEAL, textTransform: 'uppercase', letterSpacing: '0.08em' },
  inputWrap:  { position: 'relative', display: 'flex', alignItems: 'center', border: `1px solid ${BORDER}`, borderRadius: 4, background: '#f9fafb', transition: 'all 0.2s' },
  inputIcon:  { position: 'absolute', left: 12, color: '#9ca3af', fontSize: 13, pointerEvents: 'none', display: 'flex' },
  input:      { width: '100%', padding: '11px 14px 11px 36px', border: 'none', background: 'transparent', outline: 'none', fontSize: 14, color: '#1f2937', fontFamily: 'inherit' },

  actionRow:  { display: 'flex', gap: 10, marginTop: 20 },
  saveBtn: {
    flex: 1, padding: '12px 0',
    background: TEAL, border: 'none', borderRadius: 4,
    color: '#fff', fontSize: 14, fontWeight: 700,
    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background 0.2s',
  },
  cancelBtn: {
    flex: 1, padding: '12px 0',
    background: '#f9fafb', border: `1px solid ${BORDER}`, borderRadius: 4,
    color: '#374151', fontSize: 14, fontWeight: 600,
    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background 0.2s',
  },

  /* Footer */
  footer: {
    padding: '13px 24px',
    borderTop: `1px solid ${BORDER}`,
    background: '#f9fafb',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 12, color: '#9ca3af',
  },
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
  .pm-modal { animation: pm-rise 0.25s ease-out; }
  @keyframes pm-rise {
    from { opacity: 0; transform: translateY(18px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .pm-close:hover { background: rgba(255,255,255,0.22) !important; }
  .pm-edit:hover  { background: #a83b22 !important; }
  .pm-save:hover:not(:disabled)  { background: #122b38 !important; }
  .pm-save:disabled { opacity: 0.5; cursor: not-allowed; }
  .pm-cancel:hover { background: #f3f4f6 !important; }
  .pm-input-wrap:focus-within {
    border-color: ${ORANGE} !important;
    background: #fff !important;
    box-shadow: 0 0 0 3px rgba(200,75,47,0.10);
  }
  .pm-input::placeholder { color: #c4c9d4; }
`;

export default ProfileModal;