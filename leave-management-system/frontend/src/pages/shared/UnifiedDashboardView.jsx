import { useState } from 'react';
import { leaveService } from '../../services/api';
import StatCard from '../../components/cards/StatCard';
import './UnifiedDashboardView.css';

export default function UnifiedDashboardView({ userRole, userName, users, leaves, setActiveTab, fetchLeaves, showAlert }) {
  const [fromDate,     setFromDate]     = useState('');
  const [toDate,       setToDate]       = useState('');
  const [reason,       setReason]       = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestLeave = async (e) => {
    e.preventDefault();
    if (!fromDate || !toDate) { if (showAlert) showAlert('Please select both start and end dates.', 'error'); return; }

    const currentUser = users.find(u => u.username?.toUpperCase() === userName?.toUpperCase());
    if (!currentUser) { if (showAlert) showAlert('Could not identify your profile.', 'error'); return; }

    setIsSubmitting(true);
    try {
      await leaveService.apply({ employee_id: currentUser.user_id, from_date: fromDate, to_date: toDate, reason });
      if (showAlert) showAlert('Leave request submitted.');
      setFromDate(''); setToDate(''); setReason('');
      if (fetchLeaves) fetchLeaves();
    } catch (err) {
      if (showAlert) showAlert(err.message || 'Failed to submit request.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDeptStats = (dept) => {
    const deptUsers = users.filter(u => u.department === dept);
    return {
      managers:  deptUsers.filter(u => u.role?.toLowerCase() === 'manager').length,
      employees: deptUsers.filter(u => u.role?.toLowerCase() === 'employee').length,
    };
  };

  const renderDeptBox = () => (
    <div className="dashboard-card">
      <h4 className="section-title">Department Overview</h4>
      <div className="department-grid">
        {['AvantCare', 'AvantNet'].map(dept => {
          const stats = getDeptStats(dept);
          return (
            <div key={dept} className="department-box">
              <h5>{dept}</h5>
              <div className="dept-row"><span>Managers:</span><strong>{stats.managers}</strong></div>
              <div className="dept-row"><span>Employees:</span><strong>{stats.employees}</strong></div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const formatDate = (d) => (d ? d.split('T')[0] : '---');

  // ADMIN view
  if (userRole === 'admin') {
    const adminCount   = users.filter(u => u.role?.toLowerCase() === 'admin').length;
    const managerCount = users.filter(u => u.role?.toLowerCase() === 'manager').length;
    const staffCount   = users.length - adminCount - managerCount;

    return (
      <div className="dashboard-wrapper">
        <div className="stats-grid">
          <StatCard title="Total Registrations" value={users.length}  color="#6366f1" icon="👥" />
          <StatCard title="Administrators"       value={adminCount}   color="#ec4899" icon="🛡️" />
          <StatCard title="Managers"             value={managerCount} color="#06b6d4" icon="💼" />
          <StatCard title="Staff"                value={staffCount}   color="#10b981" icon="🏢" />
        </div>
        {renderDeptBox()}
        <div className="dashboard-card">
          <h4 className="section-title">Administrative Operations Desk</h4>
          <p className="section-subtitle">Modify user registry permissions and manage secure system operations.</p>
          <button className="primary-btn" onClick={() => setActiveTab('admin-panel')}>Open User Database Settings →</button>
        </div>
      </div>
    );
  }

  // MANAGER view
  const pendingCount  = leaves.filter(l => l.status === 'pending').length;
  const approvedCount = leaves.filter(l => l.status === 'approved').length;
  const rejectedCount = leaves.filter(l => l.status === 'rejected').length;

  return (
    <div className="dashboard-wrapper">
      <div className="stats-grid">
        <StatCard title="Total Staff Members" value={users.length}   color="#6366f1" icon="👥" />
        <StatCard title="Pending Requests"    value={pendingCount}   color="#eab308" icon="⏳" />
        <StatCard title="Approved Leaves"     value={approvedCount}  color="#22c55e" icon="✅" />
        <StatCard title="Rejected Leaves"     value={rejectedCount}  color="#ef4444" icon="❌" />
      </div>

      {userRole !== 'manager' && renderDeptBox()}

      <div className="dashboard-card">
        <div className="activity-header">
          <div>
            <h4 className="section-title">Recent Activity Overview</h4>
            <p className="section-subtitle">Snapshot of recent leave records.</p>
          </div>
          <button className="secondary-btn" onClick={() => setActiveTab('leaves')}>Manage Applications →</button>
        </div>
        <table className="activity-table">
          <thead><tr><th>Employee</th><th>Duration</th><th>Reason</th><th>Status</th></tr></thead>
          <tbody>
            {leaves.length > 0 ? (
              leaves.slice(0, 5).map((leaf) => (
                <tr key={leaf.request_id}>
                  <td className="employee-name">{leaf.employee_name || 'Staff User'}</td>
                  <td>{formatDate(leaf.from_date)} to {formatDate(leaf.to_date)}</td>
                  <td>{leaf.reason || '---'}</td>
                  <td>
                    <span className={leaf.status === 'approved' ? 'status-approved' : leaf.status === 'rejected' ? 'status-rejected' : 'status-pending'}>
                      {leaf.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="4" className="empty-row">No historical entries available.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
