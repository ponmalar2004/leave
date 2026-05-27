import { useState, useEffect } from 'react';
import { CalendarPlus, Bell, ChevronRight, CheckCircle2, XCircle, AlertCircle, MessageSquare, Clock } from 'lucide-react';
import { leaveService } from '../../services/api';
import './Dashboard.css';

const Dashboard = ({ setActiveTab }) => {
  const user = JSON.parse(localStorage.getItem('user'));

  const [leaveBalances,  setLeaveBalances]  = useState([
    { label: 'Available', count: 0, color: 'var(--primary)' },
    { label: 'Used',      count: 0, color: 'var(--text-muted)' },
    { label: 'Pending',   count: 0, color: 'var(--status-pending)' },
  ]);
  const [leaveHistory,   setLeaveHistory]   = useState([]);
  const [notifications,  setNotifications]  = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [clStats,        setClStats]        = useState({ total: 5, used: 0, pending: 0, available: 5 });
  const [plStats,        setPlStats]        = useState({ total: 5, used: 0, pending: 0, available: 5 });
  const [slStats,        setSlStats]        = useState({ total: 5, used: 0, pending: 0, available: 5 });
  const [selectedNotif,  setSelectedNotif]  = useState(null);
  const [historyPage,    setHistoryPage]    = useState(1);
  const historyPerPage = 5;

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const data = await leaveService.getByEmployee(user.user_id);
        setLeaveBalances(data.leaveBalances);
        setLeaveHistory(data.leaveHistory);
        setNotifications(data.notifications || []);
        setClStats(data.clStats || { total: 5, used: 0, pending: 0, available: 5 });
        setPlStats(data.plStats || { total: 5, used: 0, pending: 0, available: 5 });
        setSlStats(data.slStats || { total: 5, used: 0, pending: 0, available: 5 });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [user.user_id]);

  const currentHistory   = leaveHistory.slice((historyPage - 1) * historyPerPage, historyPage * historyPerPage);
  const totalHistoryPages = Math.ceil(leaveHistory.length / historyPerPage);

  const timeAgo = (dateString) => {
    if (!dateString) return 'Just now';
    const now     = new Date();
    const date    = new Date(dateString);
    const seconds = Math.floor((now - date) / 1000);
    if (seconds < 60)  return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60)  return `${minutes}m ago`;
    const hours   = Math.floor(minutes / 60);
    if (hours < 24)    return `${hours}h ago`;
    const days    = Math.floor(hours / 24);
    if (days === 1)    return 'Yesterday';
    if (days < 30)     return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <h1>Welcome back, {user ? user.username : 'User'}!</h1>
          <p className="subtitle">Here's an overview of your leave status</p>
        </div>
        <button className="btn btn-primary" onClick={() => setActiveTab('apply')}>
          <CalendarPlus size={18} /> Apply Leave
        </button>
      </header>

      <div className="dashboard-grid">
        {/* Profile Card */}
        <div className="card profile-card">
          <div className="profile-info">
            <div className="profile-img">
              <img src={`https://ui-avatars.com/api/?name=${user ? user.username : 'User'}&background=dbeafe&color=2563eb`} alt="Profile" />
            </div>
            <div>
              <h3>{user ? user.username : ''}</h3>
              <p>Mail: {user ? user.email : ''}</p>
              <p className="dept">Department: {user ? user.department : ''}</p>
              <p>Role: {user ? user.role : ''}</p>
            </div>
          </div>
        </div>

        {/* Leave Balances */}
        <div className="balances-row">
          {leaveBalances.map((balance) => (
            <div key={balance.label} className="card balance-card">
              <span className="balance-label">{balance.label}</span>
              <span className="balance-count" style={{ color: balance.color }}>{balance.count}</span>
            </div>
          ))}
        </div>

        {/* Leave Type Breakdown */}
        <div className="card breakdown-card" style={{ gridColumn: 'span 12', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: '700', color: '#3f4254', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.25rem' }}>
            Leave Type Breakdown
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
            {[
              { label: 'Casual Leave (CL)',    stats: clStats },
              { label: 'Privilege Leave (PL)', stats: plStats },
              { label: 'Sick Leave (SL)',       stats: slStats },
            ].map(({ label, stats }) => (
              <div key={label} style={{ padding: '1rem', borderRadius: '10px', border: '1px solid var(--border)', backgroundColor: '#fcfcfe' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: '700', color: '#3f4254', marginBottom: '0.5rem' }}>
                  <span>{label}</span>
                  <span style={{ color: 'var(--primary)', fontWeight: '800' }}>{stats.available} / {stats.total} Left</span>
                </div>
                {label.includes('PL') && stats.total === 0 && (
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontStyle: 'italic', marginTop: '0.25rem' }}>
                    PL not available for probation employees
                  </div>
                )}
                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.8rem', color: '#b5b5c3' }}>
                  <span>Used: <strong>{stats.used}d</strong></span>
                  <span>Pending: <strong>{stats.pending}d</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent History */}
        <div className="card history-card">
          <div className="card-header">
            <h3>Recent Leave History</h3>
            <button className="btn btn-outline" onClick={() => setActiveTab('history')}>
              View All <ChevronRight size={16} />
            </button>
          </div>
          <div className="table-responsive">
            <table className="history-table">
              <thead><tr><th>Type</th><th>Duration</th><th>Status</th></tr></thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="3" style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Loading leaves...</td></tr>
                ) : leaveHistory.length === 0 ? (
                  <tr><td colSpan="3" style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>No recent leaves found</td></tr>
                ) : (
                  currentHistory.map((item) => (
                    <tr key={item.id}>
                      <td>{item.type}</td>
                      <td>{item.start} - {item.end}</td>
                      <td><span className={`status-badge status-${item.status}`}>{item.status}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            {totalHistoryPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem' }}>
                <button className="btn btn-outline" disabled={historyPage === 1} onClick={() => setHistoryPage(p => Math.max(1, p - 1))} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Previous</button>
                <span style={{ fontSize: '0.8rem', alignSelf: 'center', color: 'var(--text-muted)' }}>Page {historyPage} of {totalHistoryPages}</span>
                <button className="btn btn-outline" disabled={historyPage === totalHistoryPages} onClick={() => setHistoryPage(p => p + 1)} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Next</button>
              </div>
            )}
          </div>
        </div>

        {/* Notifications */}
        <div className="card notifications-card">
          <div className="card-header">
            <h3>Notifications</h3>
            <Bell size={18} className="text-muted" />
          </div>
          <div className="notifications-list">
            {loading ? (
              <div className="notif-empty"><p>Loading notifications...</p></div>
            ) : notifications.length === 0 ? (
              <div className="notif-empty">
                <Bell size={28} strokeWidth={1.5} className="text-muted" style={{ marginBottom: '0.25rem' }} />
                <p>No new notifications</p>
              </div>
            ) : (
              notifications.map((notif) => {
                const isApproved = notif.message.toLowerCase().includes('approved');
                const isRejected = notif.message.toLowerCase().includes('rejected');
                let statusIcon     = <AlertCircle size={14} color="#ffa800" />;
                let iconBg         = 'rgba(255, 168, 0, 0.08)';
                let leftBorderColor = 'rgba(255, 168, 0, 0.4)';
                if (isApproved) { statusIcon = <CheckCircle2 size={14} color="#1bc5bd" />; iconBg = 'rgba(27, 197, 189, 0.08)'; leftBorderColor = 'rgba(27, 197, 189, 0.4)'; }
                if (isRejected) { statusIcon = <XCircle size={14} color="#f64e60" />;       iconBg = 'rgba(246, 78, 96, 0.08)';  leftBorderColor = 'rgba(246, 78, 96, 0.4)'; }

                const parts       = notif.message.split(/(Remarks:|Comment:)/);
                const mainMessage = parts[0].trim();
                const remarkLabel = parts[1];
                const remarkText  = parts[2] ? parts[2].trim().replace(/^\"|\"$/g, '') : null;

                return (
                  <div
                    key={notif.id}
                    className="notification-item"
                    style={{ borderLeft: `4px solid ${leftBorderColor}`, cursor: 'pointer' }}
                    onClick={() => setSelectedNotif(notif)}
                  >
                    <div className="notif-header">
                      <div className="notif-title-wrapper">
                        <span className="notif-icon" style={{ backgroundColor: iconBg }}>{statusIcon}</span>
                        <p className="notif-main-msg">{mainMessage}</p>
                      </div>
                      <span className="notif-time-wrapper">
                        <Clock size={12} /> {timeAgo(notif.time)}
                      </span>
                    </div>
                    {remarkText && (
                      <div className="notif-remarks-bubble" style={{ borderLeftColor: isApproved ? '#1bc5bd' : isRejected ? '#f64e60' : '#ffa800' }}>
                        <div className="notif-remarks-header">
                          <MessageSquare size={10} style={{ color: isApproved ? '#1bc5bd' : isRejected ? '#f64e60' : '#ffa800' }} />
                          <span>{remarkLabel === 'Comment:' ? 'Manager Comment' : 'Manager Remarks'}</span>
                        </div>
                        <p className="notif-remarks-text">"{remarkText}"</p>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Notification Details Modal */}
      {selectedNotif && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }} onClick={() => setSelectedNotif(null)}>
          <div style={{ background: '#ffffff', borderRadius: '12px', padding: '2rem', width: '100%', maxWidth: '500px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1e293b', marginBottom: '1.5rem' }}>Leave Request Details</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.95rem' }}>
              <div style={{ display: 'flex', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
                <span style={{ fontWeight: '600', width: '150px', color: '#64748b' }}>Status:</span>
                <span style={{ fontWeight: '500', color: '#0f172a' }}>
                  {selectedNotif.message.toLowerCase().includes('approved') ? 'Approved' : selectedNotif.message.toLowerCase().includes('rejected') ? 'Rejected' : 'Pending'}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <span style={{ fontWeight: '600', color: '#64748b' }}>Manager Comment / Remarks:</span>
                <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem 1rem', borderRadius: '8px', borderLeft: '4px solid #cbd5e1', fontSize: '0.9rem', fontStyle: 'italic', color: '#334155', minHeight: '50px' }}>
                  {selectedNotif.manager_comment || 'No comment provided.'}
                </div>
              </div>
            </div>
            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" style={{ padding: '0.5rem 1.5rem' }} onClick={() => setSelectedNotif(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
