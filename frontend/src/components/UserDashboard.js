import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import {
  FaPlus, FaMapMarkedAlt, FaList, FaBell,
  FaSignOutAlt, FaUser, FaCheckCircle, FaClock,
  FaExclamationTriangle, FaEdit, FaEye, FaMapMarkerAlt,
  FaShieldAlt, FaArrowRight, FaChartBar, FaRuler,
  FaThumbsUp, FaComment, FaCog, FaSpinner
} from 'react-icons/fa';
import { MdReportProblem } from 'react-icons/md';
import { RiGovernmentLine } from 'react-icons/ri';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import SettingsModal from './SettingsModal';
import ProfileModal from './ProfileModal';

// Fix for default markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const UserDashboard = () => {
  const [activeTab, setActiveTab] = useState('reported');
  const [issues, setIssues] = useState([]);
  const [nearbyIssues, setNearbyIssues] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locationLoading, setLocationLoading] = useState(false);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0 });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [userProfile, setUserProfile] = useState({ name: '', email: '', phone: '', location: '' });
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const profileData = {
    name: user?.name || 'Citizen',
    email: user?.email || 'citizen@urbanresolve.com',
    memberSince: 'January 2024',
    totalReports: 0,
    resolvedReports: 0
  };

  useEffect(() => { fetchUserIssues(); getUserLocation(); fetchUserProfile(); }, []);

  useEffect(() => {
    setStats({
      total: issues.length,
      pending: issues.filter(i => i.status === 'pending').length,
      inProgress: issues.filter(i => i.status === 'in_progress').length,
      resolved: issues.filter(i => i.status === 'resolved').length,
    });
    profileData.totalReports = issues.length;
    profileData.resolvedReports = issues.filter(i => i.status === 'resolved').length;
  }, [issues]);

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/user/profile', { headers: { 'Authorization': `Bearer ${token}` } });
      if (response.data) {
        setUserProfile({ name: response.data.name || user?.name || '', email: response.data.email || user?.email || '', phone: response.data.phone || '', location: response.data.location || '' });
      }
    } catch (error) {
      setUserProfile({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', location: user?.location || '' });
    }
  };

  const handleProfileUpdate = (updatedData) => setUserProfile(updatedData);

  const getUserLocation = () => {
    setLocationLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = { lat: position.coords.latitude, lng: position.coords.longitude };
          setUserLocation(location);
          fetchNearbyIssues(location.lat, location.lng);
          toast.success('Location detected!', { icon: '📍' });
          setLocationLoading(false);
        },
        (error) => { toast.error('Unable to get your location.'); setLocationLoading(false); }
      );
    } else { toast.error('Geolocation not supported'); setLocationLoading(false); }
  };

  const fetchUserIssues = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/issues', { headers: { 'Authorization': `Bearer ${token}` } });
      setIssues(response.data);
    } catch (error) { toast.error('Failed to fetch issues'); }
    finally { setLoading(false); }
  };

  const fetchNearbyIssues = async (lat, lng) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/nearby-issues?lat=${lat}&lng=${lng}&radius=5000`, { headers: { 'Authorization': `Bearer ${token}` } });
      setNearbyIssues(response.data);
    } catch (error) { toast.error('Failed to fetch nearby issues'); }
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'high': return 'priority-high';
      case 'medium': return 'priority-medium';
      case 'low': return 'priority-low';
      default: return '';
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'pending': return 'status-pending';
      case 'in_progress': return 'status-progress';
      case 'resolved': return 'status-resolved';
      default: return '';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <FaClock />;
      case 'in_progress': return <FaEdit />;
      case 'resolved': return <FaCheckCircle />;
      default: return <FaExclamationTriangle />;
    }
  };

  const handleViewIssue = (issueId) => navigate(`/issue/${issueId}`);

  return (
    <div style={styles.container}>
      {/* Top Info Bar */}
      <div style={styles.topBar}>
        <div style={styles.topBarInner}>
          <span style={styles.topBarItem}><FaMapMarkerAlt style={{ marginRight: 5 }} />Municipal Services Portal</span>
          <span style={styles.topBarItem}><FaShieldAlt style={{ marginRight: 5 }} />Secure & Verified</span>
          <span style={styles.topBarItem} onClick={() => setIsSettingsOpen(true)} className="topbar-link">🌐 Settings</span>
        </div>
      </div>

      {/* Main Header */}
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
            <span style={styles.navItem} onClick={() => setActiveTab('reported')}>My Reports</span>
            <span style={styles.navItem} onClick={() => setActiveTab('nearby')}>Nearby</span>
            <span style={styles.navItem} onClick={() => setActiveTab('updates')}>Updates</span>
            <button style={styles.navButton} onClick={() => navigate('/report-issue')}><FaPlus style={{ marginRight: 6 }} />New Report</button>
          </nav>
          <div style={styles.headerActions}>
            <button style={styles.iconBtn} onClick={() => setIsProfileOpen(true)} title="Profile"><FaUser /></button>
            <button style={styles.iconBtn} onClick={() => setIsSettingsOpen(true)} title="Settings"><FaCog /></button>
            <button style={styles.logoutBtn} onClick={logout} title="Logout"><FaSignOutAlt /></button>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <div style={styles.heroBanner}>
        <div style={styles.heroInner}>
          <div style={styles.heroBreadcrumb}>Overview of all Services</div>
          <h2 style={styles.heroTitle}>Welcome back, {user?.name?.split(' ')[0] || 'Citizen'}.</h2>
          <p style={styles.heroSubtitle}>Track your reported issues and help make your city better</p>
          <button style={styles.heroBtn} onClick={() => navigate('/report-issue')}>
            Report New Issue <FaArrowRight style={{ marginLeft: 8 }} />
          </button>
        </div>
        <div style={styles.heroImagePane}></div>
      </div>

      {/* Stats Cards Row */}
      <div style={styles.statsRow}>
        <div style={styles.statsRowInner}>
          {[
            { label: 'Total Issues', value: stats.total, icon: <FaChartBar />, accent: '#1a3a5c' },
            { label: 'Pending', value: stats.pending, icon: <FaClock />, accent: '#c0622a' },
            { label: 'In Progress', value: stats.inProgress, icon: <FaEdit />, accent: '#1a3a5c' },
            { label: 'Resolved', value: stats.resolved, icon: <FaCheckCircle />, accent: '#2d7a4a' },
          ].map((s, i) => (
            <div key={i} style={styles.statCard}>
              <div style={{ ...styles.statIconBox, background: s.accent }}>{s.icon}</div>
              <div>
                <div style={styles.statValue}>{s.value}</div>
                <div style={styles.statLabel}>{s.label}</div>
              </div>
              <FaArrowRight style={styles.statArrow} />
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        {/* Left: Profile Card */}
        <aside style={styles.sidebar}>
          <div style={styles.profileCard}>
            <div style={styles.profileCardHeader}>
              <div style={styles.profileAvatar}><FaUser /></div>
              <div>
                <div style={styles.profileName}>{profileData.name}</div>
                <div style={styles.profileEmail}>{profileData.email}</div>
                <div style={styles.profileMeta}>Member since {profileData.memberSince}</div>
              </div>
            </div>
            <div style={styles.profileDivider} />
            <div style={styles.profileStatsGrid}>
              <div style={styles.profileStat}>
                <span style={styles.profileStatValue}>{profileData.totalReports}</span>
                <span style={styles.profileStatLabel}>Total Reports</span>
              </div>
              <div style={styles.profileStat}>
                <span style={styles.profileStatValue}>{profileData.resolvedReports}</span>
                <span style={styles.profileStatLabel}>Resolved</span>
              </div>
              <div style={styles.profileStat}>
                <span style={styles.profileStatValue}>{Math.round((profileData.resolvedReports / (profileData.totalReports || 1)) * 100)}%</span>
                <span style={styles.profileStatLabel}>Rate</span>
              </div>
            </div>
            <button style={styles.profileEditBtn} onClick={() => setIsProfileOpen(true)}>
              Edit Profile <FaArrowRight style={{ marginLeft: 6, fontSize: 11 }} />
            </button>
          </div>

          {/* Quick Links Card */}
          <div style={styles.quickLinksCard}>
            <div style={styles.quickLinksTitle}>Quick Actions</div>
            {[
              { label: 'Report New Issue', icon: <FaPlus />, action: () => navigate('/report-issue') },
              { label: 'View Nearby Issues', icon: <FaMapMarkerAlt />, action: () => setActiveTab('nearby') },
              { label: 'Status Updates', icon: <FaBell />, action: () => setActiveTab('updates') },
              { label: 'Account Settings', icon: <FaCog />, action: () => setIsSettingsOpen(true) },
            ].map((link, i) => (
              <div key={i} style={styles.quickLinkItem} onClick={link.action} className="quick-link">
                <span style={styles.quickLinkIcon}>{link.icon}</span>
                <span style={styles.quickLinkLabel}>{link.label}</span>
                <FaArrowRight style={styles.quickLinkArrow} />
              </div>
            ))}
          </div>

          {/* Trust Badge */}
          <div style={styles.trustCard}>
            <FaShieldAlt style={styles.trustIcon} />
            <span style={styles.trustText}>Your reports are secure and tracked in real-time</span>
          </div>
        </aside>

        {/* Right: Tab Content */}
        <div style={styles.contentArea}>
          {/* Tabs */}
          <div style={styles.tabBar}>
            {[
              { key: 'reported', label: 'My Reports', icon: <FaList /> },
              { key: 'nearby', label: 'Nearby Issues', icon: <FaMapMarkedAlt /> },
              { key: 'updates', label: 'Status Updates', icon: <FaBell /> },
            ].map(tab => (
              <button
                key={tab.key}
                style={{ ...styles.tabBtn, ...(activeTab === tab.key ? styles.tabBtnActive : {}) }}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.icon} <span style={{ marginLeft: 7 }}>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab Panels */}
          <div style={styles.panel}>

            {/* MY REPORTS */}
            {activeTab === 'reported' && (
              <>
                <div style={styles.panelHeader}>
                  <h3 style={styles.panelTitle}><FaList style={styles.panelTitleIcon} /> My Reported Issues</h3>
                  <button style={styles.panelAction} onClick={() => navigate('/report-issue')}><FaPlus /> New Report</button>
                </div>
                {loading ? (
                  <div style={styles.loadingBox}><div style={styles.spinner}></div><p style={styles.loadingText}>Loading issues...</p></div>
                ) : issues.length === 0 ? (
                  <div style={styles.emptyBox}>
                    <MdReportProblem style={styles.emptyIcon} />
                    <p style={styles.emptyText}>No issues reported yet.</p>
                    <button onClick={() => navigate('/report-issue')} style={styles.emptyBtn}><FaPlus /> Report Your First Issue</button>
                  </div>
                ) : (
                  <div style={styles.issueList}>
                    {issues.map(issue => (
                      <div key={issue.id} onClick={() => handleViewIssue(issue.id)} style={styles.issueCard} className="issue-card">
                        <div style={styles.issueCardLeft}>
                          <div style={styles.issueTitleRow}>
                            <h4 style={styles.issueTitle}>{issue.title}</h4>
                            <span className={getPriorityClass(issue.priority)}>{issue.priority}</span>
                          </div>
                          <p style={styles.issueDesc}>{issue.description}</p>
                          <div style={styles.issueFooter}>
                            <span className={getStatusClass(issue.status)}>{getStatusIcon(issue.status)} {issue.status.replace('_', ' ')}</span>
                            <span style={styles.issueTime}><FaClock style={{ marginRight: 4 }} />{formatDistanceToNow(new Date(issue.created_at), { addSuffix: true })}</span>
                          </div>
                        </div>
                        <FaArrowRight style={styles.issueArrow} />
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* NEARBY */}
            {activeTab === 'nearby' && (
              <>
                <div style={styles.panelHeader}>
                  <h3 style={styles.panelTitle}><FaMapMarkedAlt style={styles.panelTitleIcon} /> Nearby Issues</h3>
                  <button style={styles.panelAction} onClick={getUserLocation}><FaMapMarkerAlt /> Refresh</button>
                </div>
                {locationLoading ? (
                  <div style={styles.loadingBox}><FaSpinner style={styles.spinnerIcon} /><p style={styles.loadingText}>Detecting your location...</p></div>
                ) : !userLocation ? (
                  <div style={styles.emptyBox}>
                    <FaMapMarkerAlt style={styles.emptyIcon} />
                    <p style={styles.emptyText}>Unable to get your location. Please enable location services.</p>
                    <button onClick={getUserLocation} style={styles.emptyBtn}>Retry Location</button>
                  </div>
                ) : nearbyIssues.length === 0 ? (
                  <div style={styles.emptyBox}>
                    <FaMapMarkerAlt style={styles.emptyIcon} />
                    <p style={styles.emptyText}>No nearby issues found within 5km of your location.</p>
                    <button onClick={() => navigate('/report-issue')} style={styles.emptyBtn}>Report an Issue</button>
                  </div>
                ) : (
                  <>
                    <div style={styles.mapContainer}>
                      <MapContainer center={[userLocation.lat, userLocation.lng]} zoom={14} style={{ height: '100%', width: '100%' }}>
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <Marker position={[userLocation.lat, userLocation.lng]}>
                          <Popup>Your location</Popup>
                        </Marker>
                        {nearbyIssues.map(issue => (
                          <Marker key={issue.id} position={[parseFloat(issue.latitude), parseFloat(issue.longitude)]}>
                            <Popup>
                              <div>
                                <h4 style={{ margin: '0 0 4px', color: '#1a3a5c' }}>{issue.title}</h4>
                                <p style={{ margin: '0 0 4px', fontSize: 12 }}><strong>Status:</strong> {issue.status}</p>
                                <p style={{ margin: '0 0 8px', fontSize: 12 }}><strong>Distance:</strong> {issue.distance}m away</p>
                                <button onClick={() => handleViewIssue(issue.id)} style={styles.popupBtn}>View Details</button>
                              </div>
                            </Popup>
                          </Marker>
                        ))}
                      </MapContainer>
                    </div>
                    <div style={styles.nearbyListWrap}>
                      <h4 style={styles.nearbyListTitle}>Issues Near You ({nearbyIssues.length})</h4>
                      {nearbyIssues.map(issue => (
                        <div key={issue.id} onClick={() => handleViewIssue(issue.id)} style={styles.issueCard} className="issue-card">
                          <div style={styles.issueCardLeft}>
                            <div style={styles.issueTitleRow}>
                              <h4 style={styles.issueTitle}>{issue.title}</h4>
                              <span className={getPriorityClass(issue.priority)}>{issue.priority}</span>
                            </div>
                            <p style={styles.issueDesc}>{issue.description?.substring(0, 100)}...</p>
                            <div style={styles.issueFooter}>
                              <span style={styles.distanceBadge}><FaRuler style={{ marginRight: 4 }} />{issue.distance}m away</span>
                              <span className={getStatusClass(issue.status)}>{getStatusIcon(issue.status)} {issue.status.replace('_', ' ')}</span>
                            </div>
                          </div>
                          <FaArrowRight style={styles.issueArrow} />
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}

            {/* STATUS UPDATES */}
            {activeTab === 'updates' && (
              <>
                <div style={styles.panelHeader}>
                  <h3 style={styles.panelTitle}><FaBell style={styles.panelTitleIcon} /> Status Updates</h3>
                </div>
                {issues.filter(i => i.status !== 'pending').length === 0 ? (
                  <div style={styles.emptyBox}>
                    <FaBell style={styles.emptyIcon} />
                    <p style={styles.emptyText}>No status updates yet</p>
                  </div>
                ) : (
                  <div style={styles.issueList}>
                    {issues.filter(i => i.status !== 'pending').map(issue => (
                      <div key={issue.id} style={styles.issueCard} className="issue-card">
                        <div style={styles.issueCardLeft}>
                          <div style={styles.issueTitleRow}>
                            <h4 style={styles.issueTitle}>{issue.title}</h4>
                            <span className={getStatusClass(issue.status)}>{getStatusIcon(issue.status)} {issue.status.replace('_', ' ')}</span>
                          </div>
                          <p style={styles.issueDesc}>{issue.description}</p>
                          <div style={styles.issueFooter}>
                            <span style={styles.issueTime}><FaClock style={{ marginRight: 4 }} />Updated {formatDistanceToNow(new Date(issue.updated_at), { addSuffix: true })}</span>
                            <button style={styles.viewBtn} onClick={() => handleViewIssue(issue.id)}>View <FaArrowRight style={{ marginLeft: 4 }} /></button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Footer Strip */}
      <div style={styles.footer}>
        <span>© 2024 UrbanResolve — Municipal Services Portal</span>
        <span style={styles.footerRight}><FaShieldAlt style={{ marginRight: 5 }} />Powered by Civic Technology</span>
      </div>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} user={userProfile} onUpdate={handleProfileUpdate} />
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', background: '#f0f2f5', fontFamily: "'Georgia', 'Times New Roman', serif", color: '#1a2a3a' },

  // Top bar
  topBar: { background: '#1a3a5c', padding: '8px 0' },
  topBarInner: { maxWidth: 1280, margin: '0 auto', padding: '0 32px', display: 'flex', gap: 32, alignItems: 'center', fontSize: 12, color: 'rgba(255,255,255,0.75)' },
  topBarItem: { display: 'flex', alignItems: 'center', cursor: 'pointer' },

  // Header
  header: { background: '#fff', borderBottom: '3px solid #1a3a5c', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  headerInner: { maxWidth: 1280, margin: '0 auto', padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 },
  logoSection: { display: 'flex', alignItems: 'center', gap: 14 },
  logoIconWrap: { width: 48, height: 48, background: '#1a3a5c', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  logoIconInner: { fontSize: 26, color: '#fff' },
  logoText: { fontSize: 22, fontWeight: 700, color: '#1a3a5c', letterSpacing: '-0.5px', margin: 0 },
  logoSubtext: { fontSize: 11, color: '#c0622a', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0, fontFamily: 'Arial, sans-serif' },
  nav: { display: 'flex', alignItems: 'center', gap: 28 },
  navItem: { fontSize: 14, color: '#1a3a5c', cursor: 'pointer', fontFamily: 'Arial, sans-serif', fontWeight: 500, letterSpacing: '0.02em', padding: '4px 0', borderBottom: '2px solid transparent', transition: 'border-color 0.2s' },
  navButton: { background: '#c0622a', color: '#fff', border: 'none', borderRadius: 3, padding: '9px 20px', fontSize: 13, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', letterSpacing: '0.02em' },
  headerActions: { display: 'flex', alignItems: 'center', gap: 8 },
  iconBtn: { width: 36, height: 36, background: '#f0f2f5', border: '1px solid #d0d8e0', borderRadius: 3, color: '#1a3a5c', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 },
  logoutBtn: { width: 36, height: 36, background: '#c0622a', border: 'none', borderRadius: 3, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 },

  // Hero
  heroBanner: { background: '#1a3a5c', display: 'flex', minHeight: 220, position: 'relative', overflow: 'hidden' },
  heroInner: { maxWidth: 1280, margin: '0 auto', padding: '48px 32px', flex: 1, zIndex: 2 },
  heroBreadcrumb: { fontSize: 11, color: '#c0622a', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'Arial, sans-serif', marginBottom: 10 },
  heroTitle: { fontSize: 42, fontWeight: 700, color: '#fff', margin: '0 0 10px', lineHeight: 1.15 },
  heroSubtitle: { fontSize: 16, color: 'rgba(255,255,255,0.65)', margin: '0 0 28px', fontFamily: 'Arial, sans-serif', fontWeight: 400 },
  heroBtn: { display: 'inline-flex', alignItems: 'center', background: '#c0622a', color: '#fff', border: 'none', borderRadius: 3, padding: '12px 28px', fontSize: 14, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer', letterSpacing: '0.02em' },
  heroImagePane: { width: 320, background: 'linear-gradient(135deg, rgba(192,98,42,0.3) 0%, rgba(26,58,92,0.1) 100%)', flexShrink: 0 },

  // Stats
  statsRow: { background: '#fff', borderBottom: '1px solid #dde3ea', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' },
  statsRowInner: { maxWidth: 1280, margin: '0 auto', padding: '0 32px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)' },
  statCard: { display: 'flex', alignItems: 'center', gap: 16, padding: '20px 16px', borderRight: '1px solid #eef0f3', cursor: 'pointer', transition: 'background 0.2s' },
  statIconBox: { width: 44, height: 44, borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18, flexShrink: 0 },
  statValue: { fontSize: 28, fontWeight: 700, color: '#1a3a5c', lineHeight: 1 },
  statLabel: { fontSize: 12, color: '#6b7a8d', fontFamily: 'Arial, sans-serif', marginTop: 3 },
  statArrow: { marginLeft: 'auto', color: '#c0622a', fontSize: 12 },

  // Main layout
  mainContent: { maxWidth: 1280, margin: '0 auto', padding: '32px', display: 'grid', gridTemplateColumns: '300px 1fr', gap: 28, alignItems: 'start' },

  // Sidebar
  sidebar: { display: 'flex', flexDirection: 'column', gap: 20 },
  profileCard: { background: '#fff', border: '1px solid #dde3ea', borderTop: '3px solid #1a3a5c', borderRadius: 3, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  profileCardHeader: { display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 20 },
  profileAvatar: { width: 52, height: 52, background: '#1a3a5c', borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 20, flexShrink: 0 },
  profileName: { fontSize: 16, fontWeight: 700, color: '#1a3a5c', margin: '0 0 3px' },
  profileEmail: { fontSize: 12, color: '#6b7a8d', fontFamily: 'Arial, sans-serif', margin: '0 0 3px' },
  profileMeta: { fontSize: 11, color: '#9aa5b4', fontFamily: 'Arial, sans-serif', margin: 0 },
  profileDivider: { height: 1, background: '#eef0f3', marginBottom: 16 },
  profileStatsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20, textAlign: 'center' },
  profileStat: { display: 'flex', flexDirection: 'column', gap: 4 },
  profileStatValue: { fontSize: 22, fontWeight: 700, color: '#1a3a5c' },
  profileStatLabel: { fontSize: 11, color: '#6b7a8d', fontFamily: 'Arial, sans-serif' },
  profileEditBtn: { width: '100%', background: 'transparent', border: '1.5px solid #c0622a', color: '#c0622a', borderRadius: 3, padding: '9px 0', fontSize: 13, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },

  quickLinksCard: { background: '#fff', border: '1px solid #dde3ea', borderTop: '3px solid #c0622a', borderRadius: 3, padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  quickLinksTitle: { fontSize: 13, fontWeight: 700, color: '#6b7a8d', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'Arial, sans-serif', marginBottom: 14 },
  quickLinkItem: { display: 'flex', alignItems: 'center', gap: 12, padding: '11px 0', borderBottom: '1px solid #f0f2f5', cursor: 'pointer' },
  quickLinkIcon: { width: 30, height: 30, background: '#f0f2f5', borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1a3a5c', fontSize: 13, flexShrink: 0 },
  quickLinkLabel: { flex: 1, fontSize: 13, color: '#1a3a5c', fontFamily: 'Arial, sans-serif' },
  quickLinkArrow: { color: '#c0622a', fontSize: 12 },

  trustCard: { background: '#edf6f0', border: '1px solid #c8e6d0', borderRadius: 3, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 10 },
  trustIcon: { color: '#2d7a4a', fontSize: 18, flexShrink: 0 },
  trustText: { fontSize: 12, color: '#2d5a3a', fontFamily: 'Arial, sans-serif', lineHeight: 1.5 },

  // Content area
  contentArea: { display: 'flex', flexDirection: 'column', gap: 0 },
  tabBar: { display: 'flex', gap: 0, background: '#fff', border: '1px solid #dde3ea', borderBottom: 'none', borderRadius: '3px 3px 0 0', overflow: 'hidden' },
  tabBtn: { display: 'flex', alignItems: 'center', padding: '14px 24px', background: 'transparent', border: 'none', borderRight: '1px solid #dde3ea', color: '#6b7a8d', fontSize: 13, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer', letterSpacing: '0.02em', transition: 'all 0.2s' },
  tabBtnActive: { background: '#1a3a5c', color: '#fff' },

  panel: { background: '#fff', border: '1px solid #dde3ea', borderRadius: '0 3px 3px 3px', padding: 28, minHeight: 400 },
  panelHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, paddingBottom: 16, borderBottom: '2px solid #f0f2f5' },
  panelTitle: { fontSize: 18, fontWeight: 700, color: '#1a3a5c', display: 'flex', alignItems: 'center', gap: 10, margin: 0 },
  panelTitleIcon: { color: '#c0622a', fontSize: 16 },
  panelAction: { display: 'flex', alignItems: 'center', gap: 7, padding: '8px 18px', background: '#c0622a', color: '#fff', border: 'none', borderRadius: 3, fontSize: 12, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer', letterSpacing: '0.02em' },

  // Loading & empty
  loadingBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: '60px 0' },
  spinner: { width: 36, height: 36, border: '3px solid #dde3ea', borderTopColor: '#1a3a5c', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  spinnerIcon: { fontSize: 24, color: '#1a3a5c', animation: 'spin 1s linear infinite' },
  loadingText: { color: '#6b7a8d', fontFamily: 'Arial, sans-serif', fontSize: 14, margin: 0 },
  emptyBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 0', textAlign: 'center' },
  emptyIcon: { fontSize: 48, color: '#c0d0e0', marginBottom: 16 },
  emptyText: { color: '#6b7a8d', fontFamily: 'Arial, sans-serif', fontSize: 15, margin: '0 0 20px' },
  emptyBtn: { display: 'inline-flex', alignItems: 'center', gap: 7, padding: '10px 22px', background: '#1a3a5c', color: '#fff', border: 'none', borderRadius: 3, fontSize: 13, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer' },

  // Issues
  issueList: { display: 'flex', flexDirection: 'column', gap: 12 },
  issueCard: { display: 'flex', alignItems: 'center', gap: 16, padding: '18px 20px', border: '1px solid #dde3ea', borderLeft: '3px solid #1a3a5c', borderRadius: 3, cursor: 'pointer', background: '#fafbfc', transition: 'all 0.2s' },
  issueCardLeft: { flex: 1 },
  issueTitleRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 8, flexWrap: 'wrap' },
  issueTitle: { fontSize: 15, fontWeight: 700, color: '#1a3a5c', margin: 0 },
  issueDesc: { fontSize: 13, color: '#6b7a8d', fontFamily: 'Arial, sans-serif', margin: '0 0 12px', lineHeight: 1.5 },
  issueFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  issueTime: { fontSize: 12, color: '#9aa5b4', fontFamily: 'Arial, sans-serif', display: 'flex', alignItems: 'center' },
  issueArrow: { color: '#c0622a', fontSize: 14, flexShrink: 0 },
  distanceBadge: { fontSize: 12, color: '#1a3a5c', fontFamily: 'Arial, sans-serif', display: 'flex', alignItems: 'center', background: '#eef1f5', padding: '3px 10px', borderRadius: 20 },

  // Map
  mapContainer: { height: 380, borderRadius: 3, overflow: 'hidden', marginBottom: 20, border: '1px solid #dde3ea' },
  nearbyListWrap: { display: 'flex', flexDirection: 'column', gap: 10 },
  nearbyListTitle: { fontSize: 14, fontWeight: 700, color: '#1a3a5c', marginBottom: 12, fontFamily: 'Arial, sans-serif' },
  popupBtn: { padding: '5px 14px', background: '#1a3a5c', border: 'none', borderRadius: 3, color: '#fff', cursor: 'pointer', fontSize: 12 },

  // View btn
  viewBtn: { display: 'inline-flex', alignItems: 'center', padding: '6px 14px', background: 'transparent', border: '1.5px solid #1a3a5c', color: '#1a3a5c', borderRadius: 3, fontSize: 12, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer' },

  // Footer
  footer: { background: '#1a3a5c', padding: '18px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 32, fontSize: 12, color: 'rgba(255,255,255,0.5)', fontFamily: 'Arial, sans-serif' },
  footerRight: { display: 'flex', alignItems: 'center', color: 'rgba(255,255,255,0.6)' },
};

// Inject global styles
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes spin { to { transform: rotate(360deg); } }

  .issue-card:hover { border-left-color: #c0622a !important; background: #fff !important; box-shadow: 0 4px 16px rgba(26,58,92,0.1); transform: translateX(3px); }
  .quick-link:hover { background: #f0f2f5; border-radius: 3px; }
  .quick-link:hover .quick-link-arrow { transform: translateX(3px); }
  .topbar-link:hover { color: #fff; }

  .priority-high { background: #c0622a; color: white; padding: 3px 12px; border-radius: 2px; font-size: 11px; font-weight: 700; font-family: Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.05em; }
  .priority-medium { background: #7a5c1a; color: white; padding: 3px 12px; border-radius: 2px; font-size: 11px; font-weight: 700; font-family: Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.05em; }
  .priority-low { background: #2d7a4a; color: white; padding: 3px 12px; border-radius: 2px; font-size: 11px; font-weight: 700; font-family: Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.05em; }

  .status-pending { background: #fff8ec; color: #7a5c1a; border: 1px solid #e8d5a0; padding: 3px 10px; border-radius: 2px; font-size: 11px; font-weight: 600; font-family: Arial, sans-serif; display: inline-flex; align-items: center; gap: 5px; }
  .status-progress { background: #eef3ff; color: #1a3a5c; border: 1px solid #b0c0da; padding: 3px 10px; border-radius: 2px; font-size: 11px; font-weight: 600; font-family: Arial, sans-serif; display: inline-flex; align-items: center; gap: 5px; }
  .status-resolved { background: #edf6f0; color: #2d7a4a; border: 1px solid #a0cca8; padding: 3px 10px; border-radius: 2px; font-size: 11px; font-weight: 600; font-family: Arial, sans-serif; display: inline-flex; align-items: center; gap: 5px; }
`;
document.head.appendChild(styleSheet);

export default UserDashboard;