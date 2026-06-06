import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { 
  FaHeart, 
  FaRegHeart, 
  FaComment, 
  FaMapMarkerAlt, 
  FaClock,
  FaUser,
  FaArrowLeft,
  FaCheckCircle,
  FaExclamationTriangle,
  FaEdit,
  FaShare,
  FaFlag,
  FaShieldAlt,
  FaCamera,
  FaImage,
  FaReply,
  FaSignOutAlt,
  FaTimes,
} from 'react-icons/fa';
import { MdReportProblem } from 'react-icons/md';
import { RiGovernmentLine } from 'react-icons/ri';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

const TEAL   = '#1a3a4a';
const ORANGE = '#c84b2f';
const CREAM  = '#f7f5f2';
const BORDER = '#e5e7eb';

const IssueDetails = () => {
  const { id } = useParams();
  const [issue, setIssue] = useState(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [imageErrors, setImageErrors] = useState({});
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchIssueDetails();
  }, [id]);

  const fetchIssueDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/issues/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setIssue(response.data);
    } catch (error) {
      toast.error('Failed to fetch issue details');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`http://localhost:5000/api/issues/${id}/like`, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setIssue({ ...issue, likes_count: response.data.count, user_liked: response.data.liked });
      if (response.data.liked) toast.success('Issue liked!', { icon: '❤️' });
    } catch (error) {
      toast.error('Failed to like issue');
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `http://localhost:5000/api/issues/${id}/comments`,
        { comment, reply_to: replyTo },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      setIssue({ ...issue, comments: [response.data, ...issue.comments] });
      setComment('');
      setReplyTo(null);
      toast.success('Comment added successfully!', { icon: '💬' });
    } catch (error) {
      toast.error('Failed to add comment');
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!', { icon: '🔗' });
  };

  const handleReport = () => {
    toast.success('Issue reported to moderators', { icon: '🚩' });
  };

  const handleImageError = (index) => {
    setImageErrors(prev => ({ ...prev, [index]: true }));
  };

  const getPriorityInfo = (priority) => {
    switch (priority) {
      case 'high':   return { color: '#b91c1c', bg: '#fef2f2', border: '#fecaca', label: 'HIGH PRIORITY',   icon: <FaExclamationTriangle /> };
      case 'medium': return { color: '#92400e', bg: '#fffbeb', border: '#fde68a', label: 'MEDIUM PRIORITY', icon: <FaClock /> };
      case 'low':    return { color: '#065f46', bg: '#ecfdf5', border: '#6ee7b7', label: 'LOW PRIORITY',    icon: <FaCheckCircle /> };
      default:       return { color: '#374151', bg: '#f9fafb', border: '#d1d5db', label: 'PRIORITY',        icon: <FaExclamationTriangle /> };
    }
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case 'pending':     return { color: '#92400e', bg: '#fffbeb', border: '#fde68a', label: 'PENDING',     icon: <FaClock /> };
      case 'in_progress': return { color: '#1e40af', bg: '#eff6ff', border: '#bfdbfe', label: 'IN PROGRESS', icon: <FaEdit /> };
      case 'resolved':    return { color: '#065f46', bg: '#ecfdf5', border: '#6ee7b7', label: 'RESOLVED',    icon: <FaCheckCircle /> };
      default:            return { color: '#374151', bg: '#f9fafb', border: '#d1d5db', label: status,        icon: <FaExclamationTriangle /> };
    }
  };

  if (loading) {
    return (
      <div style={styles.pageWrapper}>
        <GlobalStyles />
        <TopBar user={user} logout={logout} handleShare={handleShare} handleReport={handleReport} />
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p style={styles.loadingText}>Loading issue details…</p>
        </div>
      </div>
    );
  }

  if (!issue) {
    return (
      <div style={styles.pageWrapper}>
        <GlobalStyles />
        <TopBar user={user} logout={logout} handleShare={handleShare} handleReport={handleReport} />
        <div style={styles.errorContainer}>
          <MdReportProblem style={styles.errorIcon} />
          <h2 style={styles.errorTitle}>Issue Not Found</h2>
          <p style={styles.errorText}>The issue you're looking for doesn't exist or has been removed.</p>
          <button onClick={() => navigate('/dashboard')} style={styles.primaryBtn}>Go to Dashboard</button>
        </div>
      </div>
    );
  }

  const priorityInfo = getPriorityInfo(issue.priority);
  const statusInfo   = getStatusInfo(issue.status);

  return (
    <div style={styles.pageWrapper}>
      <GlobalStyles />

      <TopBar user={user} logout={logout} handleShare={handleShare} handleReport={handleReport} />

      {/* ── Breadcrumb bar ── */}
      <div style={styles.breadcrumbBar}>
        <div style={styles.breadcrumbInner}>
          <button onClick={() => navigate(-1)} style={styles.backLink}>
            <FaArrowLeft style={{ marginRight: 6 }} /> Back to Issues
          </button>
          <span style={styles.breadcrumbSep}>›</span>
          <span style={styles.breadcrumbCurrent}>Issue #{id}</span>
        </div>
      </div>

      {/* ── Main layout ── */}
      <div style={styles.mainContainer}>

        {/* LEFT / primary column */}
        <div style={styles.primaryCol}>
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.accentBar}></div>
              <div style={{ flex: 1 }}>
                <h1 style={styles.issueTitle}>{issue.title}</h1>
                <div style={styles.badgeRow}>
                  <span style={{ ...styles.badge, background: priorityInfo.bg, color: priorityInfo.color, borderColor: priorityInfo.border }}>
                    {priorityInfo.icon}&nbsp;{priorityInfo.label}
                  </span>
                  <span style={{ ...styles.badge, background: statusInfo.bg, color: statusInfo.color, borderColor: statusInfo.border }}>
                    {statusInfo.icon}&nbsp;{statusInfo.label}
                  </span>
                </div>
                <div style={styles.metaRow}>
                  <span style={styles.metaChip}><FaUser style={styles.metaChipIcon} />{issue.user_name}</span>
                  <span style={styles.metaChip}><FaClock style={styles.metaChipIcon} />{formatDistanceToNow(new Date(issue.created_at), { addSuffix: true })}</span>
                </div>
              </div>
            </div>

            <Divider />

            <Section title="Description">
              <p style={styles.bodyText}>{issue.description}</p>
            </Section>

            <Divider />

            <Section title={`Attachments${issue.media_paths?.length ? ` (${issue.media_paths.length})` : ''}`} icon={<FaImage />}>
              {issue.media_paths && issue.media_paths.length > 0 ? (
                <div style={styles.galleryGrid}>
                  {issue.media_paths.map((path, index) => {
                    const isVideo  = path?.includes('/videos/') || path?.includes('video');
                    const fullPath = `http://localhost:5000/uploads/${path}`;
                    return (
                      <div key={index} style={styles.galleryItem} className="gallery-item"
                        onClick={() => !isVideo && !imageErrors[index] && setSelectedImage(fullPath)}>
                        {isVideo ? (
                          <video src={fullPath} controls style={styles.galleryMedia} />
                        ) : !imageErrors[index] ? (
                          <>
                            <img src={fullPath} alt={`Issue ${index + 1}`} style={styles.galleryMedia} onError={() => handleImageError(index)} />
                            <div className="gallery-overlay" style={styles.galleryOverlay}>
                              <FaCamera style={{ fontSize: 22, color: '#fff' }} />
                            </div>
                          </>
                        ) : (
                          <div style={styles.imgErr}><FaImage style={{ fontSize: 28, marginBottom: 6 }} /><span>Failed to load</span></div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={styles.emptyAttach}>
                  <FaImage style={{ fontSize: 32, color: '#9ca3af', marginBottom: 8 }} />
                  <p style={{ color: '#6b7280', fontSize: 14 }}>No images attached to this issue</p>
                </div>
              )}
            </Section>

            <Divider />

            <Section title="Location" icon={<FaMapMarkerAlt style={{ color: '#c84b2f' }} />}>
              <div style={styles.locationCard}>
                <p style={styles.locationAddr}>{issue.location_text || 'Location not specified'}</p>
                {issue.latitude && issue.longitude && (
                  <p style={styles.locationCoords}>
                    {parseFloat(issue.latitude).toFixed(6)}, {parseFloat(issue.longitude).toFixed(6)}
                  </p>
                )}
              </div>
            </Section>

            <Divider />

            <div style={styles.actionRow}>
              <button onClick={handleLike} style={styles.likeBtn} className="action-btn">
                {issue.user_liked
                  ? <FaHeart style={{ color: '#c84b2f', marginRight: 6 }} />
                  : <FaRegHeart style={{ marginRight: 6 }} />}
                {issue.likes_count || 0} {issue.likes_count === 1 ? 'Like' : 'Likes'}
              </button>
              <div style={styles.commentChip}>
                <FaComment style={{ marginRight: 6, color: TEAL }} />
                {issue.comments?.length || 0} Comments
              </div>
              {issue.updated_at !== issue.created_at && (
                <div style={{ ...styles.commentChip, marginLeft: 'auto', fontSize: 12, color: '#9ca3af' }}>
                  <FaClock style={{ marginRight: 5 }} />
                  Updated {formatDistanceToNow(new Date(issue.updated_at), { addSuffix: true })}
                </div>
              )}
            </div>
          </div>

          {/* ── Comments card ── */}
          <div style={{ ...styles.card, marginTop: 24 }}>
            <Section title={`Comments (${issue.comments?.length || 0})`} icon={<FaComment />}>
              <form onSubmit={handleComment} style={styles.commentForm}>
                {replyTo && (
                  <div style={styles.replyBanner}>
                    <FaReply style={{ marginRight: 6 }} />
                    Replying to comment
                    <button type="button" onClick={() => setReplyTo(null)} style={styles.cancelReplyBtn}>Cancel</button>
                  </div>
                )}
                <textarea
                  rows={3}
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder={replyTo ? 'Write your reply…' : 'Add a comment…'}
                  style={styles.textarea}
                />
                <button type="submit" disabled={!comment.trim()} style={styles.primaryBtn} className="submit-btn">
                  <FaComment style={{ marginRight: 6 }} /> Post Comment
                </button>
              </form>

              <Divider />

              {issue.comments && issue.comments.length > 0 ? (
                <div style={styles.commentList}>
                  {issue.comments.map(c => (
                    <div key={c.id} style={styles.commentCard}>
                      <div style={styles.commentHead}>
                        <div style={styles.avatarWrap}><FaUser style={{ fontSize: 12, color: '#fff' }} /></div>
                        <div style={{ flex: 1 }}>
                          <span style={styles.commentName}>{c.user_name}</span>
                          <span style={styles.commentTime}>{formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}</span>
                        </div>
                        <button onClick={() => { setReplyTo(c.id); setComment(`@${c.user_name} `); }} style={styles.replyIconBtn}>
                          <FaReply />
                        </button>
                      </div>
                      <p style={styles.commentBody}>{c.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={styles.noComments}>
                  <FaComment style={{ fontSize: 36, color: '#d1d5db', marginBottom: 10 }} />
                  <p style={{ color: '#9ca3af', fontSize: 14 }}>No comments yet. Be the first to comment!</p>
                </div>
              )}
            </Section>
          </div>
        </div>

        {/* RIGHT / sidebar */}
        <div style={styles.sidebar}>
          <div style={styles.card}>
            <h3 style={styles.sidebarHeading}>Issue Summary</h3>
            <SidebarRow label="Status"      value={<span style={{ color: statusInfo.color,   fontWeight: 600 }}>{statusInfo.label}</span>} />
            <SidebarRow label="Priority"    value={<span style={{ color: priorityInfo.color, fontWeight: 600 }}>{priorityInfo.label}</span>} />
            <SidebarRow label="Reported by" value={issue.user_name} />
            <SidebarRow label="Submitted"   value={formatDistanceToNow(new Date(issue.created_at), { addSuffix: true })} />
            {issue.updated_at !== issue.created_at && (
              <SidebarRow label="Last updated" value={formatDistanceToNow(new Date(issue.updated_at), { addSuffix: true })} />
            )}
            <SidebarRow label="Attachments" value={`${issue.media_paths?.length || 0} file(s)`} />
            <SidebarRow label="Likes"       value={issue.likes_count || 0} last />
          </div>

          <div style={styles.trustCard}>
            <FaShieldAlt style={{ color: ORANGE, fontSize: 18, marginRight: 10 }} />
            <span style={{ fontSize: 13, color: '#374151' }}>Tracked in real-time by city authorities</span>
          </div>

          <div style={{ ...styles.card, marginTop: 16 }}>
            <h3 style={{ ...styles.sidebarHeading, marginBottom: 12 }}>Quick Actions</h3>
            <button onClick={handleShare} style={styles.outlineBtn} className="outline-btn">
              <FaShare style={{ marginRight: 8 }} /> Share Issue
            </button>
            <button onClick={handleReport} style={{ ...styles.outlineBtn, marginTop: 10 }} className="outline-btn">
              <FaFlag style={{ marginRight: 8, color: '#b91c1c' }} /> Report Issue
            </button>
          </div>
        </div>
      </div>

      {selectedImage && (
        <div style={styles.modalOverlay} onClick={() => setSelectedImage(null)}>
          <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
            <img src={selectedImage} alt="Full size" style={styles.modalImg} />
            <button onClick={() => setSelectedImage(null)} style={styles.modalClose}><FaTimes /></button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── Sub-components ─── */

const TopBar = ({ user, logout, handleShare, handleReport }) => (
  <>
    <div style={styles.utilityStrip}>
      <span style={styles.utilityItem}><span style={styles.utilityDot}>📍</span> City Civic Portal</span>
      <span style={styles.utilityItem}>📞 +1-800-CITY-GOV</span>
      <span style={styles.utilityItem}>✉ support@cityportal.gov</span>
    </div>
    <header style={styles.navBar}>
      <div style={styles.navInner}>
        <div style={styles.logoWrap}>
          <div style={styles.logoBox}>
            <RiGovernmentLine style={{ fontSize: 22, color: '#fff' }} />
          </div>
          <div>
            <div style={styles.logoName}>UrbanResolve</div>
            <div style={styles.logoTagline}>Civic Issue Tracker</div>
          </div>
        </div>
        <div style={styles.navRight}>
          <button onClick={handleShare} style={styles.navIconBtn} title="Share"><FaShare /></button>
          <button onClick={handleReport} style={styles.navIconBtn} title="Report"><FaFlag /></button>
          <div style={styles.userChip}>
            <div style={styles.userChipAvatar}><FaUser style={{ fontSize: 11 }} /></div>
            <span>{user?.name?.split(' ')[0] || 'User'}</span>
          </div>
          <button onClick={logout} style={styles.logoutBtn}><FaSignOutAlt /></button>
        </div>
      </div>
    </header>
  </>
);

const Section = ({ title, icon, children }) => (
  <div style={styles.section}>
    <h3 style={styles.sectionTitle}>
      {icon && <span style={styles.sectionIcon}>{icon}</span>}
      {title}
    </h3>
    {children}
  </div>
);

const Divider = () => <div style={styles.divider} />;

const SidebarRow = ({ label, value, last }) => (
  <div style={{ ...styles.sidebarRow, borderBottom: last ? 'none' : '1px solid #f3f4f6' }}>
    <span style={styles.sidebarLabel}>{label}</span>
    <span style={styles.sidebarValue}>{value}</span>
  </div>
);

const GlobalStyles = () => {
  useEffect(() => {
    const el = document.createElement('style');
    el.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@400;600;700&family=DM+Sans:wght@400;500;600&display=swap');
      * { box-sizing: border-box; margin: 0; padding: 0; }
      html, body, #root { background: #f7f5f2 !important; min-height: 100vh; }
      body { margin: 0; padding: 0; }
      @keyframes spin { to { transform: rotate(360deg); } }
      .gallery-item:hover .gallery-overlay { opacity: 1 !important; }
      .gallery-item:hover img { transform: scale(1.04); }
      .gallery-item img { transition: transform 0.3s ease; }
      .action-btn:hover { background: #f3f4f6 !important; }
      .outline-btn:hover { background: #fdf3f0 !important; border-color: #c84b2f !important; color: #c84b2f !important; }
      .submit-btn:hover:not(:disabled) { background: #a83b22 !important; }
      .submit-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    `;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);
  return null;
};

const styles = {
  pageWrapper: { minHeight: '100vh', background: CREAM, fontFamily: "'DM Sans', sans-serif", color: '#1f2937' },

  utilityStrip: { background: TEAL, padding: '7px 32px', display: 'flex', gap: 28, fontSize: 12, color: 'rgba(255,255,255,0.75)' },
  utilityItem:  { display: 'flex', alignItems: 'center', gap: 5 },
  utilityDot:   { fontSize: 11 },

  navBar:      { background: '#fff', borderBottom: `3px solid ${ORANGE}`, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  navInner:    { maxWidth: 1200, margin: '0 auto', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 68 },
  logoWrap:    { display: 'flex', alignItems: 'center', gap: 12 },
  logoBox:     { width: 40, height: 40, borderRadius: 8, background: TEAL, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  logoName:    { fontSize: 18, fontWeight: 700, color: TEAL, fontFamily: "'Source Serif 4', serif" },
  logoTagline: { fontSize: 11, color: '#9ca3af', letterSpacing: '0.04em', textTransform: 'uppercase' },
  navRight:    { display: 'flex', alignItems: 'center', gap: 10 },
  navIconBtn:  { padding: '7px 10px', background: '#f3f4f6', border: 'none', borderRadius: 8, color: '#374151', cursor: 'pointer', fontSize: 13 },
  userChip:       { display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px', border: `1px solid ${BORDER}`, borderRadius: 40, fontSize: 13, color: '#374151', background: '#f9fafb' },
  userChipAvatar: { width: 24, height: 24, borderRadius: '50%', background: TEAL, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' },
  logoutBtn:   { padding: '7px 10px', background: '#fef2f2', border: 'none', borderRadius: 8, color: '#b91c1c', cursor: 'pointer', fontSize: 13 },

  breadcrumbBar:     { background: '#f9fafb', borderBottom: `1px solid ${BORDER}` },
  breadcrumbInner:   { maxWidth: 1200, margin: '0 auto', padding: '10px 32px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#6b7280' },
  backLink:          { background: 'none', border: 'none', color: ORANGE, cursor: 'pointer', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', padding: 0 },
  breadcrumbSep:     { color: '#d1d5db' },
  breadcrumbCurrent: { color: '#374151', fontWeight: 500 },

  mainContainer: { maxWidth: 1200, margin: '32px auto', padding: '0 32px 48px', display: 'grid', gridTemplateColumns: '1fr 320px', gap: 28, alignItems: 'start' },
  primaryCol:    { display: 'flex', flexDirection: 'column' },
  sidebar:       { display: 'flex', flexDirection: 'column', gap: 0 },

  card:       { background: '#fff', borderRadius: 4, border: `1px solid ${BORDER}`, boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden' },
  cardHeader: { display: 'flex', gap: 0, padding: '28px 28px 20px' },
  accentBar:  { width: 5, minHeight: 60, borderRadius: 4, background: ORANGE, marginRight: 18, flexShrink: 0 },
  issueTitle: { fontSize: 26, fontWeight: 700, color: TEAL, fontFamily: "'Source Serif 4', serif", margin: '0 0 12px', lineHeight: 1.25 },
  badgeRow:   { display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 },
  badge:      { display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 12px', borderRadius: 4, fontSize: 11, fontWeight: 700, border: '1px solid', letterSpacing: '0.04em' },
  metaRow:    { display: 'flex', gap: 18, flexWrap: 'wrap' },
  metaChip:   { display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#6b7280' },
  metaChipIcon: { fontSize: 12, color: '#9ca3af' },

  divider:      { height: 1, background: '#f3f4f6', margin: '0 28px' },
  section:      { padding: '20px 28px' },
  sectionTitle: { fontSize: 14, fontWeight: 700, color: TEAL, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 },
  sectionIcon:  { display: 'flex', alignItems: 'center', color: ORANGE },
  bodyText:     { fontSize: 15, color: '#374151', lineHeight: 1.7, margin: 0 },

  galleryGrid:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 },
  galleryItem:    { position: 'relative', aspectRatio: '1', borderRadius: 6, overflow: 'hidden', cursor: 'pointer', background: '#f3f4f6', border: `1px solid ${BORDER}` },
  galleryMedia:   { width: '100%', height: '100%', objectFit: 'cover' },
  galleryOverlay: { position: 'absolute', inset: 0, background: 'rgba(26,58,74,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.25s' },
  imgErr:         { width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: 12 },
  emptyAttach:    { textAlign: 'center', padding: '32px 0' },

  locationCard:   { background: '#f9fafb', border: `1px solid ${BORDER}`, borderRadius: 6, padding: 16 },
  locationAddr:   { fontSize: 14, color: '#374151', marginBottom: 4 },
  locationCoords: { fontSize: 12, color: '#9ca3af' },

  actionRow:   { display: 'flex', alignItems: 'center', gap: 20, padding: '16px 28px' },
  likeBtn:     { display: 'flex', alignItems: 'center', padding: '8px 16px', background: '#f9fafb', border: `1px solid ${BORDER}`, borderRadius: 6, cursor: 'pointer', fontSize: 14, color: '#374151', fontWeight: 500, transition: 'background 0.2s' },
  commentChip: { display: 'flex', alignItems: 'center', fontSize: 14, color: '#374151' },

  commentForm:    { marginBottom: 20 },
  replyBanner:    { display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', background: '#fdf3f0', border: '1px solid #fdd0c0', borderRadius: 6, fontSize: 13, color: ORANGE, marginBottom: 10 },
  cancelReplyBtn: { marginLeft: 'auto', background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: 12, fontWeight: 600 },
  textarea:       { width: '100%', padding: '12px 14px', border: `1px solid ${BORDER}`, borderRadius: 6, fontSize: 14, color: '#1f2937', resize: 'vertical', fontFamily: "'DM Sans', sans-serif", marginBottom: 10, outline: 'none', lineHeight: 1.6 },
  primaryBtn:     { display: 'inline-flex', alignItems: 'center', padding: '10px 22px', background: ORANGE, border: 'none', borderRadius: 4, color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s' },
  commentList:    { display: 'flex', flexDirection: 'column', gap: 14, marginTop: 16 },
  commentCard:    { background: '#f9fafb', border: `1px solid ${BORDER}`, borderRadius: 6, padding: '14px 16px' },
  commentHead:    { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 },
  avatarWrap:     { width: 30, height: 30, borderRadius: '50%', background: TEAL, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  commentName:    { display: 'block', fontSize: 13, fontWeight: 600, color: TEAL },
  commentTime:    { fontSize: 11, color: '#9ca3af' },
  replyIconBtn:   { background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: 13, padding: 4 },
  commentBody:    { fontSize: 14, color: '#374151', lineHeight: 1.6, margin: 0, paddingLeft: 40 },
  noComments:     { textAlign: 'center', padding: '32px 0' },

  sidebarHeading: { fontSize: 13, fontWeight: 700, color: TEAL, textTransform: 'uppercase', letterSpacing: '0.08em', padding: '18px 20px 12px', borderBottom: `1px solid ${BORDER}`, margin: 0 },
  sidebarRow:     { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px', gap: 12 },
  sidebarLabel:   { fontSize: 12, color: '#6b7280', fontWeight: 500 },
  sidebarValue:   { fontSize: 13, color: '#1f2937', fontWeight: 500, textAlign: 'right' },
  trustCard:      { display: 'flex', alignItems: 'center', padding: '14px 20px', background: '#fdf3f0', border: '1px solid #fdd0c0', borderRadius: 4, marginTop: 16 },
  outlineBtn:     { display: 'flex', alignItems: 'center', width: '100%', padding: '10px 16px', background: '#f9fafb', border: `1px solid ${BORDER}`, borderRadius: 4, color: '#374151', fontSize: 14, fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s' },

  loadingContainer: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' },
  spinner:          { width: 40, height: 40, border: `3px solid ${BORDER}`, borderTopColor: ORANGE, borderRadius: '50%', animation: 'spin 0.8s linear infinite', marginBottom: 14 },
  loadingText:      { color: '#6b7280', fontSize: 15 },
  errorContainer:   { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center', padding: 32 },
  errorIcon:        { fontSize: 64, color: '#d1d5db', marginBottom: 20 },
  errorTitle:       { fontSize: 24, fontWeight: 700, color: TEAL, fontFamily: "'Source Serif 4', serif", marginBottom: 10 },
  errorText:        { fontSize: 15, color: '#6b7280', marginBottom: 24 },

  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  modalContent: { position: 'relative', maxWidth: '90vw', maxHeight: '90vh' },
  modalImg:     { maxWidth: '100%', maxHeight: '90vh', objectFit: 'contain', borderRadius: 6 },
  modalClose:   { position: 'absolute', top: -40, right: 0, background: 'none', border: 'none', color: '#fff', fontSize: 22, cursor: 'pointer' },
};

export default IssueDetails;