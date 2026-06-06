import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import {
  FaCamera, FaVideo, FaMapMarkerAlt, FaExclamationTriangle,
  FaTimes, FaCloudUploadAlt, FaImage, FaFilm, FaSpinner,
  FaArrowLeft, FaCheckCircle, FaShieldAlt, FaArrowRight,
  FaUser, FaCog, FaSignOutAlt
} from 'react-icons/fa';
import { MdReportProblem } from 'react-icons/md';
import { RiGovernmentLine } from 'react-icons/ri';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';

const ReportIssue = () => {
  const [formData, setFormData] = useState({ title: '', category: '', description: '', location_text: '' });
  const [media, setMedia] = useState([]);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(true);
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false);
  const [duplicateIssues, setDuplicateIssues] = useState([]);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { getUserLocation(); }, []);

  const getUserLocation = () => {
    setLocationLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
          fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.coords.latitude}&lon=${position.coords.longitude}`)
            .then(r => r.json())
            .then(data => {
              setFormData(prev => ({ ...prev, location_text: data.display_name }));
              setLocationLoading(false);
              toast.success('Location detected!', { icon: '📍', duration: 2000 });
            })
            .catch(() => setLocationLoading(false));
        },
        () => { setLocationLoading(false); toast.error('Unable to get your location'); }
      );
    } else { setLocationLoading(false); toast.error('Geolocation not supported'); }
  };

  const onDrop = (acceptedFiles) => {
    const validFiles = acceptedFiles.filter(f => f.size <= 50 * 1024 * 1024);
    setMedia([...media, ...validFiles]);
    if (validFiles.length > 0) toast.success(`${validFiles.length} file(s) added`, { icon: '📎' });
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.gif'], 'video/*': ['.mp4', '.mov', '.avi'] },
    maxSize: 50 * 1024 * 1024
  });

  const removeMedia = (index) => { setMedia(media.filter((_, i) => i !== index)); toast.success('File removed', { icon: '🗑️' }); };

  const checkForDuplicates = async () => {
    if (!formData.category || !location) return false;
    const token = localStorage.getItem('token');
    try {
      const response = await axios.post('http://localhost:5000/api/issues/check-duplicate',
        { category: formData.category, latitude: location.lat, longitude: location.lng },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      if (response.data.has_duplicates) { setDuplicateIssues(response.data.duplicates); setShowDuplicateWarning(true); return true; }
    } catch (error) { console.error('Error checking duplicates:', error); }
    return false;
  };

  const submitIssue = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    const formDataToSend = new FormData();
    formDataToSend.append('title', formData.title);
    formDataToSend.append('category', formData.category);
    formDataToSend.append('description', formData.description);
    formDataToSend.append('latitude', location.lat);
    formDataToSend.append('longitude', location.lng);
    formDataToSend.append('location_text', formData.location_text);
    media.forEach(file => formDataToSend.append('media', file));
    try {
      const response = await axios.post('http://localhost:5000/api/issues', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data', 'Authorization': `Bearer ${token}` }
      });
      if (response.status === 201) { toast.success('Issue reported successfully!', { icon: '🎉' }); navigate(`/issue/${response.data.issue_id}`); }
    } catch (error) { toast.error(error.response?.data?.message || 'Failed to report issue'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) { toast.error('Please enter an issue title'); return; }
    if (!formData.category) { toast.error('Please select a category'); return; }
    if (!formData.description.trim()) { toast.error('Please provide a description'); return; }
    if (!location) { toast.error('Location not available'); return; }
    const hasDuplicates = await checkForDuplicates();
    if (hasDuplicates) return;
    submitIssue();
  };

  const handleContinueSubmit = () => { setShowDuplicateWarning(false); submitIssue(); };
  const handleViewDuplicate = (issueId) => navigate(`/issue/${issueId}`);

  const categoryOptions = [
    { value: 'pothole', label: '🕳️ Pothole' },
    { value: 'garbage', label: '🗑️ Garbage' },
    { value: 'streetlight', label: '💡 Streetlight Not Working' },
    { value: 'drainage', label: '🌊 Drainage Overflow' },
    { value: 'water_leakage', label: '💧 Water Leakage' },
    { value: 'other', label: '🔧 Other' },
  ];

  return (
    <div style={styles.container}>

      {/* Top Info Bar */}
      <div style={styles.topBar}>
        <div style={styles.topBarInner}>
          <span style={styles.topBarItem}><FaMapMarkerAlt style={{ marginRight: 5 }} />Municipal Services Portal</span>
          <span style={styles.topBarItem}><FaShieldAlt style={{ marginRight: 5 }} />Secure & Verified</span>
        </div>
      </div>

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logoSection}>
            <div style={styles.logoIconWrap}><RiGovernmentLine style={styles.logoIconInner} /></div>
            <div>
              <h1 style={styles.logoText}>UrbanResolve</h1>
              <p style={styles.logoSubtext}>Citizen Services Dashboard</p>
            </div>
          </div>
          <nav style={styles.nav}>
            <span style={styles.navItem} onClick={() => navigate('/dashboard')}>My Reports</span>
            <span style={styles.navItem}>Nearby</span>
            <span style={styles.navItem}>Updates</span>
            <button style={styles.navButtonActive}><MdReportProblem style={{ marginRight: 6 }} />Report Issue</button>
          </nav>
          <div style={styles.headerActions}>
            <div style={styles.userChip}><FaUser style={{ fontSize: 12 }} /><span>{user?.name?.split(' ')[0] || 'User'}</span></div>
            <button style={styles.iconBtn} onClick={() => toast('Settings coming soon!', { icon: '⚙️' })} title="Settings"><FaCog /></button>
            <button style={styles.logoutBtn} onClick={logout} title="Logout"><FaSignOutAlt /></button>
          </div>
        </div>
      </header>

      {/* Page Title Banner */}
      <div style={styles.pageBanner}>
        <div style={styles.pageBannerInner}>
          <div style={styles.breadcrumb}>Overview of all Services <span style={styles.breadcrumbSep}>›</span> Report Issue</div>
          <h2 style={styles.pageTitle}>Report a Civic Issue</h2>
          <p style={styles.pageSubtitle}>Help make your city better by reporting problems in your area</p>
        </div>
      </div>

      {/* Main Layout */}
      <div style={styles.mainContent}>

        {/* Back Button */}
        <button onClick={() => navigate('/dashboard')} style={styles.backBtn}>
          <FaArrowLeft style={{ marginRight: 7 }} /> Back to Dashboard
        </button>

        <div style={styles.twoCol}>

          {/* LEFT: Form */}
          <div style={styles.formCol}>
            <div style={styles.formCard}>
              <div style={styles.formCardHeader}>
                <div style={styles.formCardIcon}><MdReportProblem /></div>
                <div>
                  <h3 style={styles.formCardTitle}>Issue Details</h3>
                  <p style={styles.formCardSubtitle}>Fill in the details about the issue you want to report</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} style={styles.form}>

                {/* Title */}
                <div style={styles.fieldGroup}>
                  <label style={styles.fieldLabel}>Issue Title <span style={styles.req}>*</span></label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    style={styles.input}
                    placeholder="e.g., Large pothole on Main Street"
                    className="gov-input"
                  />
                </div>

                {/* Category */}
                <div style={styles.fieldGroup}>
                  <label style={styles.fieldLabel}>Issue Category <span style={styles.req}>*</span></label>
                  <select
                    required
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    style={styles.select}
                    className="gov-input"
                  >
                    <option value="">Select a category</option>
                    {categoryOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                {/* Description */}
                <div style={styles.fieldGroup}>
                  <label style={styles.fieldLabel}>Description <span style={styles.req}>*</span></label>
                  <textarea
                    required
                    rows={4}
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    style={styles.textarea}
                    placeholder="Please provide a detailed description of the issue..."
                    className="gov-input"
                  />
                </div>

                {/* Media Upload */}
                <div style={styles.fieldGroup}>
                  <label style={styles.fieldLabel}>Upload Photos / Videos</label>
                  <div
                    {...getRootProps()}
                    style={{ ...styles.uploadArea, ...(isDragActive ? styles.uploadAreaActive : {}) }}
                    className="upload-zone"
                  >
                    <input {...getInputProps()} />
                    <FaCloudUploadAlt style={styles.uploadIcon} />
                    <p style={styles.uploadText}>{isDragActive ? 'Drop files here' : 'Drag & drop files here'}</p>
                    <p style={styles.uploadSub}>or click to browse</p>
                    <div style={styles.uploadBadges}>
                      <span style={styles.uploadBadge}><FaImage style={{ marginRight: 4 }} />Images</span>
                      <span style={styles.uploadBadge}><FaFilm style={{ marginRight: 4 }} />Videos</span>
                      <span style={styles.uploadBadge}>Max 50MB</span>
                    </div>
                  </div>

                  {media.length > 0 && (
                    <div style={styles.previewGrid}>
                      {media.map((file, index) => (
                        <div key={index} style={styles.previewItem}>
                          {file.type.startsWith('image/') ? (
                            <img src={URL.createObjectURL(file)} alt="preview" style={styles.previewImg} />
                          ) : (
                            <div style={styles.previewVideoBox}><FaFilm style={{ fontSize: 24, color: '#1a3a5c' }} /></div>
                          )}
                          <button type="button" onClick={() => removeMedia(index)} style={styles.removeBtn}><FaTimes /></button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div style={styles.actionRow}>
                  <button type="button" onClick={() => navigate('/dashboard')} style={styles.cancelBtn}>Cancel</button>
                  <button type="submit" disabled={loading || locationLoading || !location} style={{ ...styles.submitBtn, opacity: (loading || locationLoading || !location) ? 0.6 : 1 }}>
                    {loading ? <><FaSpinner style={{ marginRight: 8, animation: 'spin 1s linear infinite' }} />Submitting...</> : <>Submit Issue <FaArrowRight style={{ marginLeft: 8, fontSize: 13 }} /></>}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* RIGHT: Sidebar info */}
          <div style={styles.sideCol}>

            {/* Location Card */}
            <div style={styles.sideCard}>
              <div style={styles.sideCardHeader}>
                <FaMapMarkerAlt style={styles.sideCardIcon} />
                <h4 style={styles.sideCardTitle}>Detected Location</h4>
              </div>
              {locationLoading ? (
                <div style={styles.locationBox}>
                  <FaSpinner style={{ animation: 'spin 1s linear infinite', color: '#1a3a5c', fontSize: 18, marginBottom: 8 }} />
                  <p style={styles.locationBoxText}>Detecting your location...</p>
                </div>
              ) : location ? (
                <div style={styles.locationSuccess}>
                  <div style={styles.locationSuccessTop}>
                    <FaCheckCircle style={{ color: '#2d7a4a', fontSize: 18, flexShrink: 0 }} />
                    <span style={styles.locationSuccessLabel}>Location detected</span>
                  </div>
                  <p style={styles.locationCoords}>
                    {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                  </p>
                  {formData.location_text && (
                    <p style={styles.locationAddress}>{formData.location_text}</p>
                  )}
                  <button type="button" onClick={getUserLocation} style={styles.refreshLocBtn}>
                    Refresh Location
                  </button>
                </div>
              ) : (
                <div style={styles.locationError}>
                  <FaExclamationTriangle style={{ color: '#c0622a', fontSize: 16 }} />
                  <span style={styles.locationErrorText}>Unable to detect location</span>
                  <button type="button" onClick={getUserLocation} style={styles.retryBtn}>Retry</button>
                </div>
              )}
            </div>

            {/* Guidelines Card */}
            <div style={styles.sideCard}>
              <div style={styles.sideCardHeader}>
                <FaShieldAlt style={{ ...styles.sideCardIcon, color: '#c0622a' }} />
                <h4 style={styles.sideCardTitle}>Reporting Guidelines</h4>
              </div>
              <div style={styles.guidelinesList}>
                {[
                  'Be specific about the issue location',
                  'Include clear photos or videos if possible',
                  'Provide a detailed description',
                  'Check for similar existing reports first',
                  'One issue per report for faster resolution',
                ].map((tip, i) => (
                  <div key={i} style={styles.guidelineItem}>
                    <div style={styles.guidelineDot} />
                    <span style={styles.guidelineText}>{tip}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Categories Quick Ref */}
            <div style={styles.sideCard}>
              <div style={styles.sideCardHeader}>
                <MdReportProblem style={{ ...styles.sideCardIcon, color: '#1a3a5c' }} />
                <h4 style={styles.sideCardTitle}>Issue Categories</h4>
              </div>
              <div style={styles.catGrid}>
                {categoryOptions.map(opt => (
                  <div
                    key={opt.value}
                    style={{ ...styles.catChip, ...(formData.category === opt.value ? styles.catChipActive : {}) }}
                    onClick={() => setFormData({ ...formData, category: opt.value })}
                  >
                    {opt.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Trust Badge */}
            <div style={styles.trustCard}>
              <FaShieldAlt style={styles.trustIcon} />
              <span style={styles.trustText}>Your report is processed securely and tracked in real-time</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={styles.footer}>
        <span>© 2024 UrbanResolve — Municipal Services Portal</span>
        <span style={styles.footerRight}><FaShieldAlt style={{ marginRight: 5 }} />Powered by Civic Technology</span>
      </div>

      {/* Duplicate Warning Modal */}
      {showDuplicateWarning && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalBox}>
            <div style={styles.modalIconWrap}><FaExclamationTriangle style={{ fontSize: 28, color: '#c0622a' }} /></div>
            <h3 style={styles.modalTitle}>Similar Issue Detected</h3>
            <p style={styles.modalText}>A similar issue already exists nearby. What would you like to do?</p>
            {duplicateIssues.length > 0 && (
              <div style={styles.dupList}>
                <p style={styles.dupListTitle}>Nearby issues:</p>
                {duplicateIssues.map(issue => (
                  <div key={issue.id} style={styles.dupItem}>
                    <div style={styles.dupDot} />
                    <span style={styles.dupItemText}>{issue.title}</span>
                    <span style={styles.dupDist}>({issue.distance}m)</span>
                  </div>
                ))}
              </div>
            )}
            <div style={styles.modalBtns}>
              <button onClick={handleContinueSubmit} style={styles.modalBtnPrimary}>Report Anyway</button>
              <button onClick={() => handleViewDuplicate(duplicateIssues[0]?.id)} style={styles.modalBtnSecondary}>View Issue</button>
              <button onClick={() => setShowDuplicateWarning(false)} style={styles.modalBtnCancel}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', background: '#f0f2f5', fontFamily: "'Georgia', 'Times New Roman', serif", color: '#1a2a3a' },

  topBar: { background: '#1a3a5c', padding: '8px 0' },
  topBarInner: { maxWidth: 1280, margin: '0 auto', padding: '0 32px', display: 'flex', gap: 32, fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  topBarItem: { display: 'flex', alignItems: 'center' },

  header: { background: '#fff', borderBottom: '3px solid #1a3a5c', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  headerInner: { maxWidth: 1280, margin: '0 auto', padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 },
  logoSection: { display: 'flex', alignItems: 'center', gap: 14 },
  logoIconWrap: { width: 48, height: 48, background: '#1a3a5c', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  logoIconInner: { fontSize: 26, color: '#fff' },
  logoText: { fontSize: 22, fontWeight: 700, color: '#1a3a5c', margin: 0 },
  logoSubtext: { fontSize: 11, color: '#c0622a', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0, fontFamily: 'Arial, sans-serif' },
  nav: { display: 'flex', alignItems: 'center', gap: 28 },
  navItem: { fontSize: 14, color: '#1a3a5c', cursor: 'pointer', fontFamily: 'Arial, sans-serif', fontWeight: 500 },
  navButtonActive: { background: '#c0622a', color: '#fff', border: 'none', borderRadius: 3, padding: '9px 20px', fontSize: 13, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center' },
  headerActions: { display: 'flex', alignItems: 'center', gap: 10 },
  userChip: { display: 'flex', alignItems: 'center', gap: 7, padding: '6px 14px', background: '#f0f2f5', border: '1px solid #dde3ea', borderRadius: 20, fontSize: 13, color: '#1a3a5c', fontFamily: 'Arial, sans-serif', fontWeight: 600 },
  iconBtn: { width: 36, height: 36, background: '#f0f2f5', border: '1px solid #dde3ea', borderRadius: 3, color: '#1a3a5c', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 },
  logoutBtn: { width: 36, height: 36, background: '#c0622a', border: 'none', borderRadius: 3, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 },

  pageBanner: { background: '#1a3a5c', padding: '40px 0 36px' },
  pageBannerInner: { maxWidth: 1280, margin: '0 auto', padding: '0 32px' },
  breadcrumb: { fontSize: 12, color: 'rgba(255,255,255,0.5)', fontFamily: 'Arial, sans-serif', marginBottom: 10, letterSpacing: '0.04em' },
  breadcrumbSep: { margin: '0 6px', color: '#c0622a' },
  pageTitle: { fontSize: 38, fontWeight: 700, color: '#fff', margin: '0 0 10px', lineHeight: 1.15 },
  pageSubtitle: { fontSize: 15, color: 'rgba(255,255,255,0.6)', fontFamily: 'Arial, sans-serif', margin: 0 },

  mainContent: { maxWidth: 1280, margin: '0 auto', padding: '28px 32px 40px' },
  backBtn: { display: 'inline-flex', alignItems: 'center', padding: '9px 18px', background: '#fff', border: '1px solid #dde3ea', borderRadius: 3, color: '#1a3a5c', fontSize: 13, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer', marginBottom: 24 },

  twoCol: { display: 'grid', gridTemplateColumns: '1fr 320px', gap: 28, alignItems: 'start' },

  // Form col
  formCol: {},
  formCard: { background: '#fff', border: '1px solid #dde3ea', borderTop: '3px solid #1a3a5c', borderRadius: 3, padding: 32, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  formCardHeader: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28, paddingBottom: 18, borderBottom: '2px solid #f0f2f5' },
  formCardIcon: { width: 44, height: 44, background: '#1a3a5c', borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 20, flexShrink: 0 },
  formCardTitle: { fontSize: 20, fontWeight: 700, color: '#1a3a5c', margin: '0 0 4px' },
  formCardSubtitle: { fontSize: 13, color: '#6b7a8d', fontFamily: 'Arial, sans-serif', margin: 0 },
  form: { display: 'flex', flexDirection: 'column', gap: 22 },

  fieldGroup: { display: 'flex', flexDirection: 'column', gap: 7 },
  fieldLabel: { fontSize: 13, fontWeight: 700, color: '#1a3a5c', fontFamily: 'Arial, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em' },
  req: { color: '#c0622a' },
  input: { padding: '12px 14px', border: '1.5px solid #dde3ea', borderRadius: 3, fontSize: 14, color: '#1a2a3a', fontFamily: 'Arial, sans-serif', background: '#fff', outline: 'none', transition: 'border-color 0.2s' },
  select: { padding: '12px 14px', border: '1.5px solid #dde3ea', borderRadius: 3, fontSize: 14, color: '#1a2a3a', fontFamily: 'Arial, sans-serif', background: '#fff', outline: 'none', cursor: 'pointer' },
  textarea: { padding: '12px 14px', border: '1.5px solid #dde3ea', borderRadius: 3, fontSize: 14, color: '#1a2a3a', fontFamily: 'Arial, sans-serif', background: '#fff', outline: 'none', resize: 'vertical' },

  uploadArea: { border: '2px dashed #c0ccd8', borderRadius: 3, padding: '32px 20px', textAlign: 'center', cursor: 'pointer', background: '#fafbfc', transition: 'all 0.2s' },
  uploadAreaActive: { borderColor: '#1a3a5c', background: '#eef1f5' },
  uploadIcon: { fontSize: 40, color: '#b0bec8', marginBottom: 10 },
  uploadText: { fontSize: 15, color: '#1a3a5c', fontWeight: 600, fontFamily: 'Arial, sans-serif', margin: '0 0 4px' },
  uploadSub: { fontSize: 12, color: '#9aa5b4', fontFamily: 'Arial, sans-serif', margin: '0 0 14px' },
  uploadBadges: { display: 'flex', justifyContent: 'center', gap: 10 },
  uploadBadge: { display: 'inline-flex', alignItems: 'center', padding: '4px 12px', background: '#eef1f5', border: '1px solid #dde3ea', borderRadius: 20, fontSize: 11, color: '#6b7a8d', fontFamily: 'Arial, sans-serif' },

  previewGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginTop: 14 },
  previewItem: { position: 'relative', aspectRatio: '1', borderRadius: 3, overflow: 'hidden', border: '1px solid #dde3ea', background: '#f5f6f8' },
  previewImg: { width: '100%', height: '100%', objectFit: 'cover' },
  previewVideoBox: { width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#eef1f5' },
  removeBtn: { position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: '50%', background: '#c0622a', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 },

  actionRow: { display: 'flex', gap: 14, marginTop: 6 },
  cancelBtn: { flex: 1, padding: '13px', background: '#fff', border: '1.5px solid #dde3ea', borderRadius: 3, color: '#6b7a8d', fontSize: 14, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer' },
  submitBtn: { flex: 2, padding: '13px', background: '#c0622a', border: 'none', borderRadius: 3, color: '#fff', fontSize: 14, fontFamily: 'Arial, sans-serif', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: '0.03em' },

  // Side col
  sideCol: { display: 'flex', flexDirection: 'column', gap: 20 },
  sideCard: { background: '#fff', border: '1px solid #dde3ea', borderTop: '3px solid #c0622a', borderRadius: 3, padding: 22, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  sideCardHeader: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 },
  sideCardIcon: { fontSize: 18, color: '#2d7a4a', flexShrink: 0 },
  sideCardTitle: { fontSize: 14, fontWeight: 700, color: '#1a3a5c', fontFamily: 'Arial, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 },

  locationBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 0', color: '#6b7a8d', fontFamily: 'Arial, sans-serif', fontSize: 13 },
  locationBoxText: { margin: '8px 0 0', color: '#6b7a8d' },
  locationSuccess: { background: '#edf6f0', border: '1px solid #b8dfc4', borderRadius: 3, padding: 14 },
  locationSuccessTop: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 },
  locationSuccessLabel: { fontSize: 13, fontWeight: 700, color: '#2d7a4a', fontFamily: 'Arial, sans-serif' },
  locationCoords: { fontSize: 11, color: '#6b7a8d', fontFamily: 'monospace', margin: '0 0 6px' },
  locationAddress: { fontSize: 11, color: '#4a6a5a', fontFamily: 'Arial, sans-serif', lineHeight: 1.5, margin: '0 0 12px' },
  refreshLocBtn: { padding: '6px 14px', background: 'transparent', border: '1.5px solid #2d7a4a', borderRadius: 3, color: '#2d7a4a', fontSize: 12, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer' },
  locationError: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '14px 0', textAlign: 'center' },
  locationErrorText: { fontSize: 13, color: '#c0622a', fontFamily: 'Arial, sans-serif' },
  retryBtn: { padding: '7px 16px', background: '#c0622a', border: 'none', borderRadius: 3, color: '#fff', fontSize: 12, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer' },

  guidelinesList: { display: 'flex', flexDirection: 'column', gap: 10 },
  guidelineItem: { display: 'flex', alignItems: 'flex-start', gap: 10 },
  guidelineDot: { width: 6, height: 6, borderRadius: '50%', background: '#c0622a', marginTop: 6, flexShrink: 0 },
  guidelineText: { fontSize: 13, color: '#3a4a5a', fontFamily: 'Arial, sans-serif', lineHeight: 1.5 },

  catGrid: { display: 'flex', flexDirection: 'column', gap: 6 },
  catChip: { padding: '8px 12px', border: '1px solid #dde3ea', borderRadius: 3, fontSize: 13, color: '#3a4a5a', fontFamily: 'Arial, sans-serif', cursor: 'pointer', transition: 'all 0.15s', background: '#fafbfc' },
  catChipActive: { background: '#1a3a5c', color: '#fff', borderColor: '#1a3a5c' },

  trustCard: { background: '#edf6f0', border: '1px solid #c8e6d0', borderRadius: 3, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 10 },
  trustIcon: { color: '#2d7a4a', fontSize: 18, flexShrink: 0 },
  trustText: { fontSize: 12, color: '#2d5a3a', fontFamily: 'Arial, sans-serif', lineHeight: 1.5 },

  footer: { background: '#1a3a5c', padding: '18px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, fontSize: 12, color: 'rgba(255,255,255,0.5)', fontFamily: 'Arial, sans-serif' },
  footerRight: { display: 'flex', alignItems: 'center', color: 'rgba(255,255,255,0.6)' },

  // Modal
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(10,20,40,0.65)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modalBox: { background: '#fff', borderTop: '4px solid #c0622a', borderRadius: 3, padding: 36, maxWidth: 460, width: '100%', boxShadow: '0 24px 48px rgba(0,0,0,0.18)' },
  modalIconWrap: { width: 56, height: 56, background: '#fff3ed', border: '2px solid #f8d5c0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px' },
  modalTitle: { fontSize: 20, fontWeight: 700, color: '#1a3a5c', textAlign: 'center', margin: '0 0 8px' },
  modalText: { fontSize: 14, color: '#6b7a8d', textAlign: 'center', fontFamily: 'Arial, sans-serif', margin: '0 0 20px', lineHeight: 1.6 },
  dupList: { background: '#f8f9fb', border: '1px solid #eef0f3', borderRadius: 3, padding: '14px 16px', marginBottom: 22 },
  dupListTitle: { fontSize: 11, fontWeight: 700, color: '#6b7a8d', fontFamily: 'Arial, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 10px' },
  dupItem: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 },
  dupDot: { width: 6, height: 6, borderRadius: '50%', background: '#c0622a', flexShrink: 0 },
  dupItemText: { flex: 1, fontSize: 13, color: '#1a3a5c', fontFamily: 'Arial, sans-serif' },
  dupDist: { fontSize: 11, color: '#9aa5b4', fontFamily: 'Arial, sans-serif' },
  modalBtns: { display: 'flex', gap: 10 },
  modalBtnPrimary: { flex: 1, padding: '11px', background: '#c0622a', border: 'none', borderRadius: 3, color: '#fff', fontSize: 13, fontFamily: 'Arial, sans-serif', fontWeight: 700, cursor: 'pointer' },
  modalBtnSecondary: { flex: 1, padding: '11px', background: '#fff', border: '1.5px solid #1a3a5c', borderRadius: 3, color: '#1a3a5c', fontSize: 13, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer' },
  modalBtnCancel: { flex: 1, padding: '11px', background: '#f8f9fb', border: '1.5px solid #dde3ea', borderRadius: 3, color: '#6b7a8d', fontSize: 13, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer' },
};

const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes spin { to { transform: rotate(360deg); } }
  .gov-input:focus { border-color: #1a3a5c !important; box-shadow: 0 0 0 3px rgba(26,58,92,0.1); }
  .upload-zone:hover { border-color: #1a3a5c !important; background: #f0f3f8 !important; }
`;
document.head.appendChild(styleSheet);

export default ReportIssue;