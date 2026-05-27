import { useState } from 'react';
import { leaveService } from '../../services/api';
import './ManagerLeaveView.css';

export default function ManagerLeaveView({ leaves, fetchLeaves, users, showAlert }) {
  const [remarks,      setRemarks]      = useState({});
  const [selectedUser, setSelectedUser] = useState(null);

  const handleUserClick = (employeeName) => {
    const user = users?.find(u => u.username === employeeName);
    setSelectedUser(user || { username: employeeName || 'System User', note: 'Detailed profile not available in current database.' });
  };

  const handleAction = async (id, status) => {
    try {
      await leaveService.updateStatus(id, status, remarks[id] || '');
      await fetchLeaves();
      if (showAlert) showAlert(status === 'approved' ? 'Leave Approved successfully.' : 'Leave Rejected.', status === 'approved' ? 'success' : 'error');
    } catch (err) {
      console.error(err);
      if (showAlert) showAlert(err.message || 'Could not update request.', 'error');
    }
  };

  const formatDate = (d) => (d ? d.split('T')[0] : '---');

  return (
    <div className="manager-container">
      {/* Employee modal */}
      {selectedUser && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3>Employee Details</h3>
              <button className="close-btn" onClick={() => setSelectedUser(null)}>×</button>
            </div>
            <div className="avatar-circle">{selectedUser.username?.[0]?.toUpperCase() || 'U'}</div>
            <div className="user-details">
              <div className="detail-row"><span>Name</span><strong>{selectedUser.username}</strong></div>
              {selectedUser.email      && <div className="detail-row"><span>Email</span><strong>{selectedUser.email}</strong></div>}
              {selectedUser.department && <div className="detail-row"><span>Department</span><strong>{selectedUser.department}</strong></div>}
              {selectedUser.role       && <div className="detail-row"><span>Role</span><strong>{selectedUser.role}</strong></div>}
            </div>
            {selectedUser.note && <div className="warning-note">{selectedUser.note}</div>}
            <button className="close-modal-btn" onClick={() => setSelectedUser(null)}>Close</button>
          </div>
        </div>
      )}

      <h2 className="page-title">Leave Applications</h2>

      <div className="table-wrapper">
        <table className="leave-table">
          <thead>
            <tr><th>Employee</th><th>Start Date</th><th>End Date</th><th>Reason</th><th>Manager Comments</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {leaves.length > 0 ? (
              leaves.map((leaf) => (
                <tr key={leaf.request_id}>
                  <td className="employee-name">
                    <span onClick={() => handleUserClick(leaf.employee_name)}>{leaf.employee_name || 'System User'}</span>
                  </td>
                  <td>{formatDate(leaf.from_date)}</td>
                  <td>{formatDate(leaf.to_date)}</td>
                  <td className="reason-text">{leaf.reason || '---'}</td>
                  <td className="comment-cell">
                    {leaf.status === 'pending' ? (
                      <textarea rows="3" placeholder="Write comments..." value={remarks[leaf.request_id] || ''} onChange={(e) => setRemarks({ ...remarks, [leaf.request_id]: e.target.value })} />
                    ) : (
                      <div className="comment-box">
                        <div className="comment-title">Manager Comment</div>
                        <div className="comment-text">{leaf.manager_comment || 'No comments provided.'}</div>
                      </div>
                    )}
                  </td>
                  <td className="action-cell">
                    <div className="action-buttons">
                      {leaf.status === 'pending' ? (
                        <>
                          <button className="approve-btn" onClick={() => handleAction(leaf.request_id, 'approved')}>Approve</button>
                          <button className="reject-btn"  onClick={() => handleAction(leaf.request_id, 'rejected')}>Reject</button>
                        </>
                      ) : (
                        <span className={leaf.status === 'approved' ? 'status-approved' : 'status-rejected'}>{leaf.status}</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="6" className="empty-state">No active leave requests found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
