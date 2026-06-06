import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import {
  FaFilter, FaCheck, FaSpinner, FaUsers, FaChartBar,
  FaSignOutAlt, FaUser, FaClock, FaExclamationTriangle,
  FaCheckCircle, FaEdit, FaEye, FaMapMarkerAlt, FaShieldAlt,
  FaArrowRight, FaDownload, FaSearch, FaSort, FaTrash, FaCog
} from 'react-icons/fa';
import { MdReportProblem, MdDashboard } from 'react-icons/md';
import { RiGovernmentLine, RiAdminLine } from 'react-icons/ri';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import SettingsModal from './SettingsModal';
import ProfileModal from './ProfileModal';

const AdminDashboard = () => {
  const [issues, setIssues] = useState([]);
  const [filteredIssues, setFilteredIssues] = useState([]);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ category: '', priority: '', status: '', search: '' });
  const [activeTab, setActiveTab] = useState('issues');
  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(false);
  const [sortBy, setSortBy] = useState('priority');
  const [sortOrder, setSortOrder] = useState('desc');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [userProfile, setUserProfile] = useState({ name: '', email: '', phone: '', location: '' });
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { fetchIssues(); fetchStats(); fetchUsers(); fetchUserProfile(); }, []);
  useEffect(() => { applyFilters(); }, [filters, issues, sortBy, sortOrder]);

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/user/profile', { headers: { 'Authorization': `Bearer ${token}` } });
      if (response.data) setUserProfile({ name: response.data.name || user?.name || '', email: response.data.email || user?.email || '', phone: response.data.phone || '', location: response.data.location || '' });
    } catch { setUserProfile({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', location: user?.location || '' }); }
  };

  const handleProfileUpdate = (updatedData) => {
    setUserProfile(updatedData);
    const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
    storedUser.name = updatedData.name;
    localStorage.setItem('user', JSON.stringify(storedUser));
  };

  const fetchIssues = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/issues', { headers: { 'Authorization': `Bearer ${token}` } });
      setIssues(response.data); setFilteredIssues(response.data);
    } catch { toast.error('Failed to fetch issues'); }
    finally { setLoading(false); }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/admin/stats', { headers: { 'Authorization': `Bearer ${token}` } });
      setStats(response.data);
    } catch (e) { console.error(e); }
  };

  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/admin/users', { headers: { 'Authorization': `Bearer ${token}` } });
      setUsers(response.data);
    } catch { toast.error('Failed to fetch users'); }
    finally { setUsersLoading(false); }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (window.confirm(`Are you sure you want to delete user "${userName}"? This will also delete all their reported issues.`)) {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.delete(`http://localhost:5000/api/admin/users/${userId}`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (response.status === 200) { toast.success(`User "${userName}" deleted successfully`); fetchUsers(); fetchStats(); }
      } catch (error) { toast.error(error.response?.data?.message || 'Failed to delete user'); }
    }
  };

  const applyFilters = () => {
    let filtered = [...issues];
    if (filters.search) filtered = filtered.filter(i => i.title.toLowerCase().includes(filters.search.toLowerCase()) || i.description.toLowerCase().includes(filters.search.toLowerCase()) || i.user_name.toLowerCase().includes(filters.search.toLowerCase()));
    if (filters.category) filtered = filtered.filter(i => i.category === filters.category);
    if (filters.priority) filtered = filtered.filter(i => i.priority === filters.priority);
    if (filters.status) filtered = filtered.filter(i => i.status === filters.status);
    filtered.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'priority') { const o = { high: 3, medium: 2, low: 1 }; comparison = o[b.priority] - o[a.priority]; }
      else if (sortBy === 'date') comparison = new Date(b.created_at) - new Date(a.created_at);
      else if (sortBy === 'status') { const o = { pending: 1, in_progress: 2, resolved: 3 }; comparison = o[a.status] - o[b.status]; }
      return sortOrder === 'desc' ? comparison : -comparison;
    });
    setFilteredIssues(filtered);
  };

  const handleStatusChange = async (issueId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/issues/${issueId}/status`, { status: newStatus }, { headers: { 'Authorization': `Bearer ${token}` } });
      toast.success('Status updated successfully'); fetchIssues(); fetchStats();
    } catch { toast.error('Failed to update status'); }
  };

  const getPriorityClass = (p) => ({ high: 'priority-high', medium: 'priority-medium', low: 'priority-low' }[p] || '');
  const getStatusClass = (s) => ({ pending: 'status-pending', in_progress: 'status-progress', resolved: 'status-resolved' }[s] || '');
  const getStatusIcon = (s) => ({ pending: <FaClock />, in_progress: <FaEdit />, resolved: <FaCheckCircle /> }[s] || <FaExclamationTriangle />);
  const handleViewIssue = (id) => navigate(`/issue/${id}`);
  const clearFilters = () => setFilters({ category: '', priority: '', status: '', search: '' });

  const exportData = () => {
    const dataStr = JSON.stringify(filteredIssues, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const link = document.createElement('a');
    link.setAttribute('href', dataUri);
    link.setAttribute('download', `issues-export-${new Date().toISOString()}.json`);
    link.click();
    toast.success('Data exported successfully!');
  };

  return (
    <div style={styles.container}>

      {/* Top Info Bar */}
      <div style={styles.topBar}>
        <div style={styles.topBarInner}>
          <span style={styles.topBarItem}><RiAdminLine style={{ marginRight: 5 }} />Administration Portal</span>
          <span style={styles.topBarItem}><FaShieldAlt style={{ marginRight: 5 }} />All actions are logged and monitored</span>
          <span style={styles.topBarItem}>{userProfile.name || user?.name} &nbsp;<span style={styles.topBarAdminBadge}>ADMIN</span></span>
        </div>
      </div>

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logoSection}>
            <div style={styles.logoIconWrap}><RiAdminLine style={styles.logoIconInner} /></div>
            <div>
              <h1 style={styles.logoText}>UrbanResolve</h1>
              <p style={styles.logoSubtext}>Admin Control Panel</p>
            </div>
          </div>
          <nav style={styles.nav}>
            <span style={{ ...styles.navItem, ...(activeTab === 'issues' ? styles.navItemActive : {}) }} onClick={() => setActiveTab('issues')}><MdReportProblem style={{ marginRight: 5 }} />Issues</span>
            <span style={{ ...styles.navItem, ...(activeTab === 'users' ? styles.navItemActive : {}) }} onClick={() => setActiveTab('users')}><FaUsers style={{ marginRight: 5 }} />Users</span>
            <span style={{ ...styles.navItem, ...(activeTab === 'analytics' ? styles.navItemActive : {}) }} onClick={() => setActiveTab('analytics')}><FaChartBar style={{ marginRight: 5 }} />Analytics</span>
          </nav>
          <div style={styles.headerActions}>
            <div style={styles.adminChip}><RiAdminLine style={{ fontSize: 13 }} /><span>{userProfile.name || user?.name}</span><span style={styles.adminPill}>Admin</span></div>
            <button style={styles.iconBtn} onClick={() => setIsProfileOpen(true)} title="Profile"><FaUser /></button>
            <button style={styles.iconBtn} onClick={() => setIsSettingsOpen(true)} title="Settings"><FaCog /></button>
            <button style={styles.logoutBtn} onClick={logout}><FaSignOutAlt /></button>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <div style={styles.heroBanner}>
        <div style={styles.heroBannerInner}>
          <div style={styles.heroBreadcrumb}>Administration <span style={styles.breadcrumbSep}>›</span> Control Panel</div>
          <h2 style={styles.heroTitle}>Admin Dashboard</h2>
          <p style={styles.heroSubtitle}>Manage and monitor all civic issues across the city</p>
        </div>
        {stats && (
          <div style={styles.heroStats}>
            <div style={styles.heroStat}><span style={styles.heroStatVal}>{stats.total_issues || 0}</span><span style={styles.heroStatLabel}>Total Issues</span></div>
            <div style={styles.heroStatDiv} />
            <div style={styles.heroStat}><span style={styles.heroStatVal}>{stats.status_counts?.pending || 0}</span><span style={styles.heroStatLabel}>Pending</span></div>
            <div style={styles.heroStatDiv} />
            <div style={styles.heroStat}><span style={styles.heroStatVal}>{stats.status_counts?.in_progress || 0}</span><span style={styles.heroStatLabel}>In Progress</span></div>
            <div style={styles.heroStatDiv} />
            <div style={styles.heroStat}><span style={styles.heroStatVal}>{stats.status_counts?.resolved || 0}</span><span style={styles.heroStatLabel}>Resolved</span></div>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      {stats && (
        <div style={styles.statsStrip}>
          <div style={styles.statsStripInner}>
            {[
              { label: 'Total Issues', value: stats.total_issues || 0, icon: <MdReportProblem />, accent: '#1a3a5c' },
              { label: 'Pending', value: stats.status_counts?.pending || 0, icon: <FaClock />, accent: '#c0622a' },
              { label: 'In Progress', value: stats.status_counts?.in_progress || 0, icon: <FaEdit />, accent: '#1a3a5c' },
              { label: 'Resolved', value: stats.status_counts?.resolved || 0, icon: <FaCheckCircle />, accent: '#2d7a4a' },
            ].map((s, i) => (
              <div key={i} style={styles.statCard}>
                <div style={{ ...styles.statIconBox, background: s.accent }}>{s.icon}</div>
                <div><div style={styles.statValue}>{s.value}</div><div style={styles.statLabel}>{s.label}</div></div>
                <FaArrowRight style={styles.statArrow} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div style={styles.mainContent}>

        {/* Tab Bar */}
        <div style={styles.tabBar}>
          {[
            { key: 'issues', label: 'Issues Management', icon: <MdReportProblem /> },
            { key: 'users', label: 'Registered Users', icon: <FaUsers /> },
            { key: 'analytics', label: 'Analytics', icon: <FaChartBar /> },
          ].map(tab => (
            <button key={tab.key} style={{ ...styles.tabBtn, ...(activeTab === tab.key ? styles.tabBtnActive : {}) }} onClick={() => setActiveTab(tab.key)}>
              {tab.icon}<span style={{ marginLeft: 7 }}>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Panel */}
        <div style={styles.panel}>

          {/* ── ISSUES TAB ── */}
          {activeTab === 'issues' && (
            <>
              <div style={styles.panelHeader}>
                <h3 style={styles.panelTitle}><MdReportProblem style={styles.panelIcon} /> Issues Management</h3>
                <div style={styles.panelHeaderActions}>
                  <button onClick={exportData} style={styles.exportBtn}><FaDownload style={{ marginRight: 6 }} />Export JSON</button>
                  <button onClick={clearFilters} style={styles.clearBtn}>Clear Filters</button>
                </div>
              </div>

              {/* Filters */}
              <div style={styles.filtersRow}>
                <div style={styles.searchWrap}>
                  <FaSearch style={styles.searchIcon} />
                  <input
                    type="text"
                    placeholder="Search by title, description or reporter..."
                    value={filters.search}
                    onChange={e => setFilters({ ...filters, search: e.target.value })}
                    style={styles.searchInput}
                    className="gov-input"
                  />
                </div>
                <div style={styles.filterSelects}>
                  {[
                    { key: 'category', label: 'All Categories', options: [['pothole','Pothole'],['garbage','Garbage'],['streetlight','Streetlight'],['drainage','Drainage'],['water_leakage','Water Leakage'],['other','Other']] },
                    { key: 'priority', label: 'All Priorities', options: [['high','High'],['medium','Medium'],['low','Low']] },
                    { key: 'status', label: 'All Statuses', options: [['pending','Pending'],['in_progress','In Progress'],['resolved','Resolved']] },
                  ].map(f => (
                    <select key={f.key} value={filters[f.key]} onChange={e => setFilters({ ...filters, [f.key]: e.target.value })} style={styles.filterSelect} className="gov-input">
                      <option value="">{f.label}</option>
                      {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  ))}
                </div>
              </div>

              {/* Sort Bar */}
              <div style={styles.sortBar}>
                <span style={styles.sortLabel}><FaSort style={{ marginRight: 5 }} />Sort by:</span>
                {['priority', 'date', 'status'].map(s => (
                  <button key={s} onClick={() => setSortBy(s)} style={{ ...styles.sortBtn, ...(sortBy === s ? styles.sortBtnActive : {}) }}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
                <button onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')} style={styles.sortOrderBtn}>
                  {sortOrder === 'desc' ? '↓ Desc' : '↑ Asc'}
                </button>
                <span style={styles.resultsCount}>{filteredIssues.length} issue{filteredIssues.length !== 1 ? 's' : ''}</span>
              </div>

              {loading ? (
                <div style={styles.loadingBox}><div style={styles.spinner} /><p style={styles.loadingText}>Loading issues...</p></div>
              ) : filteredIssues.length === 0 ? (
                <div style={styles.emptyBox}><MdReportProblem style={styles.emptyIcon} /><p style={styles.emptyText}>No issues match the current filters</p></div>
              ) : (
                <div style={styles.issueList}>
                  {filteredIssues.map(issue => (
                    <div key={issue.id} style={styles.issueCard} className="issue-row">
                      <div style={styles.issueLeft}>
                        <div style={styles.issueTitleRow}>
                          <h4 style={styles.issueTitle}>{issue.title}</h4>
                          <span className={getPriorityClass(issue.priority)}>{issue.priority.toUpperCase()}</span>
                        </div>
                        <p style={styles.issueDesc}>{issue.description}</p>
                        <div style={styles.issueMeta}>
                          <span style={styles.metaItem}><FaUser style={{ marginRight: 4 }} />{issue.user_name}</span>
                          <span style={styles.metaItem}><FaMapMarkerAlt style={{ marginRight: 4 }} />{issue.location_text?.substring(0, 35)}...</span>
                          <span style={styles.metaItem}><FaClock style={{ marginRight: 4 }} />{formatDistanceToNow(new Date(issue.created_at), { addSuffix: true })}</span>
                        </div>
                      </div>
                      <div style={styles.issueRight}>
                        <select
                          value={issue.status}
                          onChange={e => handleStatusChange(issue.id, e.target.value)}
                          className={getStatusClass(issue.status)}
                          style={styles.statusSelect}
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                        </select>
                        <button onClick={() => handleViewIssue(issue.id)} style={styles.viewBtn}>
                          <FaEye style={{ marginRight: 5 }} />View Details <FaArrowRight style={{ marginLeft: 5, fontSize: 11 }} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ── USERS TAB ── */}
          {activeTab === 'users' && (
            <>
              <div style={styles.panelHeader}>
                <h3 style={styles.panelTitle}><FaUsers style={styles.panelIcon} /> Registered Users</h3>
                <span style={styles.resultsCount}>{users.length} user{users.length !== 1 ? 's' : ''}</span>
              </div>
              {usersLoading ? (
                <div style={styles.loadingBox}><div style={styles.spinner} /><p style={styles.loadingText}>Loading users...</p></div>
              ) : users.length === 0 ? (
                <div style={styles.emptyBox}><FaUsers style={styles.emptyIcon} /><p style={styles.emptyText}>No users found</p></div>
              ) : (
                <div style={styles.userList}>
                  {/* Table header */}
                  <div style={styles.tableHeader}>
                    <span style={{ flex: '0 0 44px' }}></span>
                    <span style={{ flex: 2 }}>Name / Email</span>
                    <span style={{ flex: 2 }}>Contact & Location</span>
                    <span style={{ flex: '0 0 80px', textAlign: 'center' }}>Role</span>
                    <span style={{ flex: '0 0 100px', textAlign: 'center' }}>Joined</span>
                    <span style={{ flex: '0 0 100px', textAlign: 'right' }}>Actions</span>
                  </div>
                  {users.map(u => (
                    <div key={u.id} style={styles.userRow} className="user-row">
                      <div style={{ flex: '0 0 44px' }}>
                        <div style={{ ...styles.userAvatar, background: u.role === 'admin' ? '#1a3a5c' : '#c0622a' }}><FaUser /></div>
                      </div>
                      <div style={{ flex: 2 }}>
                        <div style={styles.userName}>{u.name}</div>
                        <div style={styles.userEmail}>{u.email}</div>
                      </div>
                      <div style={{ flex: 2 }}>
                        <div style={styles.userMeta}>📞 {u.phone || '—'}</div>
                        <div style={styles.userMeta}>📍 {u.location || 'Not provided'}</div>
                      </div>
                      <div style={{ flex: '0 0 80px', textAlign: 'center' }}>
                        {u.role === 'admin'
                          ? <span style={styles.adminPill}>Admin</span>
                          : <span style={styles.citizenPill}>Citizen</span>}
                      </div>
                      <div style={{ flex: '0 0 100px', textAlign: 'center', fontSize: 12, color: '#6b7a8d', fontFamily: 'Arial, sans-serif' }}>
                        {new Date(u.created_at).toLocaleDateString()}
                      </div>
                      <div style={{ flex: '0 0 100px', textAlign: 'right' }}>
                        {u.role !== 'admin' && (
                          <button onClick={() => handleDeleteUser(u.id, u.name)} style={styles.deleteBtn}>
                            <FaTrash style={{ marginRight: 5 }} />Delete
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ── ANALYTICS TAB ── */}
          {activeTab === 'analytics' && stats && (
            <>
              <div style={styles.panelHeader}>
                <h3 style={styles.panelTitle}><FaChartBar style={styles.panelIcon} /> Analytics Overview</h3>
                <button onClick={exportData} style={styles.exportBtn}><FaDownload style={{ marginRight: 6 }} />Export Data</button>
              </div>
              <div style={styles.analyticsGrid}>

                {/* Category breakdown */}
                <div style={styles.analyticsCard}>
                  <div style={styles.analyticsCardHeader}>
                    <div style={{ ...styles.analyticsCardIcon, background: '#1a3a5c' }}><MdReportProblem /></div>
                    <h4 style={styles.analyticsCardTitle}>Issues by Category</h4>
                  </div>
                  <div style={styles.barList}>
                    {Object.entries(stats.category_counts || {}).map(([cat, count]) => (
                      <div key={cat} style={styles.barItem}>
                        <span style={styles.barLabel}>{cat.replace('_', ' ')}</span>
                        <div style={styles.barTrack}>
                          <div style={{ ...styles.barFill, width: `${(count / (stats.total_issues || 1)) * 100}%`, background: '#1a3a5c' }} />
                        </div>
                        <span style={styles.barCount}>{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Priority breakdown */}
                <div style={styles.analyticsCard}>
                  <div style={styles.analyticsCardHeader}>
                    <div style={{ ...styles.analyticsCardIcon, background: '#c0622a' }}><FaExclamationTriangle /></div>
                    <h4 style={styles.analyticsCardTitle}>Issues by Priority</h4>
                  </div>
                  <div style={styles.barList}>
                    {Object.entries(stats.priority_counts || {}).map(([pri, count]) => {
                      const color = pri === 'high' ? '#c0622a' : pri === 'medium' ? '#7a5c1a' : '#2d7a4a';
                      return (
                        <div key={pri} style={styles.barItem}>
                          <span style={styles.barLabel}>{pri}</span>
                          <div style={styles.barTrack}>
                            <div style={{ ...styles.barFill, width: `${(count / (stats.total_issues || 1)) * 100}%`, background: color }} />
                          </div>
                          <span style={styles.barCount}>{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Status summary — full width */}
                <div style={{ ...styles.analyticsCard, gridColumn: 'span 2' }}>
                  <div style={styles.analyticsCardHeader}>
                    <div style={{ ...styles.analyticsCardIcon, background: '#2d7a4a' }}><FaCheckCircle /></div>
                    <h4 style={styles.analyticsCardTitle}>Resolution Status Summary</h4>
                  </div>
                  <div style={styles.statusSummaryGrid}>
                    {[
                      { label: 'Pending', value: stats.status_counts?.pending || 0, color: '#c0622a', bg: '#fff3ed', border: '#f8d5c0' },
                      { label: 'In Progress', value: stats.status_counts?.in_progress || 0, color: '#1a3a5c', bg: '#eef1f5', border: '#c0ccd8' },
                      { label: 'Resolved', value: stats.status_counts?.resolved || 0, color: '#2d7a4a', bg: '#edf6f0', border: '#b8dfc4' },
                      { label: 'Total', value: stats.total_issues || 0, color: '#1a3a5c', bg: '#f0f2f5', border: '#dde3ea' },
                    ].map(s => (
                      <div key={s.label} style={{ ...styles.summaryBox, background: s.bg, border: `1px solid ${s.border}` }}>
                        <div style={{ ...styles.summaryValue, color: s.color }}>{s.value}</div>
                        <div style={styles.summaryLabel}>{s.label}</div>
                        <div style={styles.summaryPct}>{Math.round((s.value / (stats.total_issues || 1)) * 100)}%</div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <div style={styles.footer}>
        <span>© 2024 UrbanResolve — Administration Portal</span>
        <span style={styles.footerRight}><FaShieldAlt style={{ marginRight: 5 }} />All actions are logged and monitored</span>
      </div>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} user={userProfile} onUpdate={handleProfileUpdate} />
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', background: '#f0f2f5', fontFamily: "'Georgia', 'Times New Roman', serif", color: '#1a2a3a' },

  topBar: { background: '#0f2540', padding: '8px 0' },
  topBarInner: { maxWidth: 1400, margin: '0 auto', padding: '0 32px', display: 'flex', gap: 32, alignItems: 'center', fontSize: 12, color: 'rgba(255,255,255,0.65)' },
  topBarItem: { display: 'flex', alignItems: 'center' },
  topBarAdminBadge: { background: '#c0622a', color: '#fff', padding: '1px 8px', borderRadius: 2, fontSize: 10, fontWeight: 700, fontFamily: 'Arial, sans-serif', letterSpacing: '0.06em', marginLeft: 6 },

  header: { background: '#fff', borderBottom: '3px solid #1a3a5c', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  headerInner: { maxWidth: 1400, margin: '0 auto', padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 },
  logoSection: { display: 'flex', alignItems: 'center', gap: 14 },
  logoIconWrap: { width: 48, height: 48, background: '#1a3a5c', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  logoIconInner: { fontSize: 26, color: '#fff' },
  logoText: { fontSize: 22, fontWeight: 700, color: '#1a3a5c', margin: 0 },
  logoSubtext: { fontSize: 11, color: '#c0622a', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0, fontFamily: 'Arial, sans-serif' },
  nav: { display: 'flex', alignItems: 'center', gap: 6 },
  navItem: { display: 'flex', alignItems: 'center', fontSize: 14, color: '#6b7a8d', cursor: 'pointer', fontFamily: 'Arial, sans-serif', fontWeight: 500, padding: '8px 16px', borderRadius: 3, transition: 'all 0.15s' },
  navItemActive: { background: '#1a3a5c', color: '#fff' },
  headerActions: { display: 'flex', alignItems: 'center', gap: 10 },
  adminChip: { display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px', background: '#f0f2f5', border: '1px solid #dde3ea', borderRadius: 20, fontSize: 13, color: '#1a3a5c', fontFamily: 'Arial, sans-serif', fontWeight: 600 },
  adminPill: { background: '#c0622a', color: '#fff', padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700, fontFamily: 'Arial, sans-serif', letterSpacing: '0.04em' },
  citizenPill: { background: '#1a3a5c', color: '#fff', padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700, fontFamily: 'Arial, sans-serif', letterSpacing: '0.04em' },
  iconBtn: { width: 36, height: 36, background: '#f0f2f5', border: '1px solid #dde3ea', borderRadius: 3, color: '#1a3a5c', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 },
  logoutBtn: { width: 36, height: 36, background: '#c0622a', border: 'none', borderRadius: 3, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 },

  heroBanner: { background: '#1a3a5c', padding: '36px 0 0' },
  heroBannerInner: { maxWidth: 1400, margin: '0 auto', padding: '0 32px 28px' },
  heroBreadcrumb: { fontSize: 11, color: 'rgba(255,255,255,0.45)', fontFamily: 'Arial, sans-serif', marginBottom: 10, letterSpacing: '0.04em' },
  breadcrumbSep: { margin: '0 6px', color: '#c0622a' },
  heroTitle: { fontSize: 38, fontWeight: 700, color: '#fff', margin: '0 0 8px', lineHeight: 1.15 },
  heroSubtitle: { fontSize: 15, color: 'rgba(255,255,255,0.6)', fontFamily: 'Arial, sans-serif', margin: 0 },
  heroStats: { maxWidth: 1400, margin: '0 auto', padding: '0 32px', display: 'flex', alignItems: 'center', gap: 0, background: 'rgba(0,0,0,0.15)', borderTop: '1px solid rgba(255,255,255,0.1)' },
  heroStat: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 40px' },
  heroStatVal: { fontSize: 28, fontWeight: 700, color: '#fff', lineHeight: 1 },
  heroStatLabel: { fontSize: 11, color: 'rgba(255,255,255,0.55)', fontFamily: 'Arial, sans-serif', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.06em' },
  heroStatDiv: { width: 1, height: 40, background: 'rgba(255,255,255,0.15)' },

  statsStrip: { background: '#fff', borderBottom: '1px solid #dde3ea', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' },
  statsStripInner: { maxWidth: 1400, margin: '0 auto', padding: '0 32px', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)' },
  statCard: { display: 'flex', alignItems: 'center', gap: 16, padding: '20px 16px', borderRight: '1px solid #eef0f3', cursor: 'pointer' },
  statIconBox: { width: 44, height: 44, borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18, flexShrink: 0 },
  statValue: { fontSize: 28, fontWeight: 700, color: '#1a3a5c', lineHeight: 1 },
  statLabel: { fontSize: 12, color: '#6b7a8d', fontFamily: 'Arial, sans-serif', marginTop: 3 },
  statArrow: { marginLeft: 'auto', color: '#c0622a', fontSize: 12 },

  mainContent: { maxWidth: 1400, margin: '0 auto', padding: '28px 32px 40px' },

  tabBar: { display: 'flex', gap: 0, background: '#fff', border: '1px solid #dde3ea', borderBottom: 'none', borderRadius: '3px 3px 0 0', overflow: 'hidden' },
  tabBtn: { display: 'flex', alignItems: 'center', padding: '14px 28px', background: 'transparent', border: 'none', borderRight: '1px solid #dde3ea', color: '#6b7a8d', fontSize: 13, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' },
  tabBtnActive: { background: '#1a3a5c', color: '#fff' },

  panel: { background: '#fff', border: '1px solid #dde3ea', borderRadius: '0 3px 3px 3px', padding: 28, minHeight: 500 },
  panelHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, paddingBottom: 16, borderBottom: '2px solid #f0f2f5', flexWrap: 'wrap', gap: 12 },
  panelTitle: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 18, fontWeight: 700, color: '#1a3a5c', margin: 0 },
  panelIcon: { color: '#c0622a', fontSize: 16 },
  panelHeaderActions: { display: 'flex', gap: 10 },
  exportBtn: { display: 'flex', alignItems: 'center', padding: '8px 18px', background: '#2d7a4a', border: 'none', borderRadius: 3, color: '#fff', fontSize: 12, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer' },
  clearBtn: { padding: '8px 18px', background: '#fff', border: '1.5px solid #dde3ea', borderRadius: 3, color: '#6b7a8d', fontSize: 12, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer' },

  filtersRow: { display: 'flex', gap: 14, marginBottom: 14, flexWrap: 'wrap' },
  searchWrap: { flex: 1, minWidth: 220, position: 'relative' },
  searchIcon: { position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#9aa5b4', fontSize: 13 },
  searchInput: { width: '100%', padding: '10px 14px 10px 38px', border: '1.5px solid #dde3ea', borderRadius: 3, fontSize: 13, color: '#1a2a3a', fontFamily: 'Arial, sans-serif', background: '#fff', outline: 'none', boxSizing: 'border-box' },
  filterSelects: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  filterSelect: { padding: '10px 14px', border: '1.5px solid #dde3ea', borderRadius: 3, fontSize: 13, color: '#1a2a3a', fontFamily: 'Arial, sans-serif', background: '#fff', outline: 'none', cursor: 'pointer' },

  sortBar: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18, padding: '10px 0', borderTop: '1px solid #f0f2f5', borderBottom: '1px solid #f0f2f5', flexWrap: 'wrap' },
  sortLabel: { display: 'flex', alignItems: 'center', fontSize: 12, color: '#6b7a8d', fontFamily: 'Arial, sans-serif', marginRight: 4 },
  sortBtn: { padding: '5px 14px', background: 'transparent', border: '1px solid #dde3ea', borderRadius: 20, color: '#6b7a8d', fontSize: 12, fontFamily: 'Arial, sans-serif', cursor: 'pointer' },
  sortBtnActive: { background: '#1a3a5c', color: '#fff', borderColor: '#1a3a5c' },
  sortOrderBtn: { padding: '5px 14px', background: '#f0f2f5', border: '1px solid #dde3ea', borderRadius: 20, color: '#1a3a5c', fontSize: 12, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer' },
  resultsCount: { marginLeft: 'auto', fontSize: 12, color: '#9aa5b4', fontFamily: 'Arial, sans-serif' },

  loadingBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 0', gap: 14 },
  spinner: { width: 36, height: 36, border: '3px solid #dde3ea', borderTopColor: '#1a3a5c', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  loadingText: { color: '#6b7a8d', fontFamily: 'Arial, sans-serif', fontSize: 14, margin: 0 },
  emptyBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 0' },
  emptyIcon: { fontSize: 48, color: '#c0d0e0', marginBottom: 14 },
  emptyText: { color: '#6b7a8d', fontFamily: 'Arial, sans-serif', fontSize: 14, margin: 0 },

  issueList: { display: 'flex', flexDirection: 'column', gap: 10 },
  issueCard: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20, padding: '18px 20px', border: '1px solid #dde3ea', borderLeft: '3px solid #1a3a5c', borderRadius: 3, background: '#fafbfc', transition: 'all 0.2s' },
  issueLeft: { flex: 1 },
  issueTitleRow: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8, flexWrap: 'wrap' },
  issueTitle: { fontSize: 15, fontWeight: 700, color: '#1a3a5c', margin: 0 },
  issueDesc: { fontSize: 13, color: '#6b7a8d', fontFamily: 'Arial, sans-serif', margin: '0 0 10px', lineHeight: 1.5 },
  issueMeta: { display: 'flex', flexWrap: 'wrap', gap: 16 },
  metaItem: { display: 'flex', alignItems: 'center', fontSize: 12, color: '#9aa5b4', fontFamily: 'Arial, sans-serif' },
  issueRight: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, flexShrink: 0 },
  statusSelect: { padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none', outline: 'none' },
  viewBtn: { display: 'flex', alignItems: 'center', padding: '7px 16px', background: 'transparent', border: '1.5px solid #1a3a5c', borderRadius: 3, color: '#1a3a5c', fontSize: 12, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer' },

  userList: { display: 'flex', flexDirection: 'column', gap: 0 },
  tableHeader: { display: 'flex', alignItems: 'center', gap: 16, padding: '10px 16px', background: '#f0f2f5', borderRadius: '3px 3px 0 0', fontSize: 11, fontWeight: 700, color: '#6b7a8d', fontFamily: 'Arial, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 1 },
  userRow: { display: 'flex', alignItems: 'center', gap: 16, padding: '14px 16px', border: '1px solid #eef0f3', borderTop: 'none', background: '#fff', transition: 'background 0.15s' },
  userAvatar: { width: 36, height: 36, borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 15, flexShrink: 0 },
  userName: { fontSize: 14, fontWeight: 700, color: '#1a3a5c', margin: '0 0 2px' },
  userEmail: { fontSize: 12, color: '#6b7a8d', fontFamily: 'Arial, sans-serif', margin: 0 },
  userMeta: { fontSize: 12, color: '#6b7a8d', fontFamily: 'Arial, sans-serif', margin: '0 0 2px' },
  deleteBtn: { display: 'inline-flex', alignItems: 'center', padding: '6px 12px', background: '#fff3ed', border: '1.5px solid #f8d5c0', borderRadius: 3, color: '#c0622a', fontSize: 12, fontFamily: 'Arial, sans-serif', fontWeight: 600, cursor: 'pointer' },

  analyticsGrid: { display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 20 },
  analyticsCard: { background: '#fafbfc', border: '1px solid #dde3ea', borderTop: '3px solid #1a3a5c', borderRadius: 3, padding: 22 },
  analyticsCardHeader: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 },
  analyticsCardIcon: { width: 36, height: 36, borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 16, flexShrink: 0 },
  analyticsCardTitle: { fontSize: 15, fontWeight: 700, color: '#1a3a5c', margin: 0 },
  barList: { display: 'flex', flexDirection: 'column', gap: 12 },
  barItem: { display: 'flex', alignItems: 'center', gap: 12 },
  barLabel: { width: 100, fontSize: 12, color: '#3a4a5a', fontFamily: 'Arial, sans-serif', textTransform: 'capitalize', flexShrink: 0 },
  barTrack: { flex: 1, height: 8, background: '#eef0f3', borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4, transition: 'width 0.5s ease' },
  barCount: { width: 28, textAlign: 'right', fontSize: 13, fontWeight: 700, color: '#1a3a5c' },
  statusSummaryGrid: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginTop: 4 },
  summaryBox: { borderRadius: 3, padding: '18px 16px', textAlign: 'center' },
  summaryValue: { fontSize: 32, fontWeight: 700, lineHeight: 1, marginBottom: 6 },
  summaryLabel: { fontSize: 12, color: '#6b7a8d', fontFamily: 'Arial, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 },
  summaryPct: { fontSize: 13, fontWeight: 600, color: '#9aa5b4', fontFamily: 'Arial, sans-serif' },

  footer: { background: '#1a3a5c', padding: '18px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, fontSize: 12, color: 'rgba(255,255,255,0.5)', fontFamily: 'Arial, sans-serif' },
  footerRight: { display: 'flex', alignItems: 'center', color: 'rgba(255,255,255,0.6)' },
};

const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes spin { to { transform: rotate(360deg); } }
  .gov-input:focus { border-color: #1a3a5c !important; box-shadow: 0 0 0 3px rgba(26,58,92,0.1); }
  .issue-row:hover { border-left-color: #c0622a !important; background: #fff !important; box-shadow: 0 2px 12px rgba(26,58,92,0.08); }
  .user-row:hover { background: #fafbfc !important; }

  .priority-high { background: #c0622a; color: white; padding: 3px 12px; border-radius: 2px; font-size: 11px; font-weight: 700; font-family: Arial, sans-serif; letter-spacing: 0.05em; }
  .priority-medium { background: #7a5c1a; color: white; padding: 3px 12px; border-radius: 2px; font-size: 11px; font-weight: 700; font-family: Arial, sans-serif; letter-spacing: 0.05em; }
  .priority-low { background: #2d7a4a; color: white; padding: 3px 12px; border-radius: 2px; font-size: 11px; font-weight: 700; font-family: Arial, sans-serif; letter-spacing: 0.05em; }

  .status-pending { background: #fff8ec; color: #7a5c1a; border: 1px solid #e8d5a0; padding: 5px 10px; border-radius: 2px; font-size: 11px; font-weight: 600; font-family: Arial, sans-serif; }
  .status-progress { background: #eef3ff; color: #1a3a5c; border: 1px solid #b0c0da; padding: 5px 10px; border-radius: 2px; font-size: 11px; font-weight: 600; font-family: Arial, sans-serif; }
  .status-resolved { background: #edf6f0; color: #2d7a4a; border: 1px solid #a0cca8; padding: 5px 10px; border-radius: 2px; font-size: 11px; font-weight: 600; font-family: Arial, sans-serif; }

  select option { background: #fff; color: #1a2a3a; }
`;
document.head.appendChild(styleSheet);

export default AdminDashboard;