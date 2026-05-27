import React, { useState, useEffect } from 'react';
import './ManagerLeaveView.css';

const ManagerLeaveView = () => {
  const [leaves, setLeaves] = useState([]); 
  const [remarks, setRemarks] = useState({});

  useEffect(() => {
    fetch('http://localhost:5000/api/all-requests')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setLeaves(data);
        } else {
          setLeaves([]);
        }
      })
      .catch(() => setLeaves([]));
  }, []);

  const handleAction = (id, status) => {
    fetch(`http://localhost:5000/api/leaves/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, manager_comment: remarks[id] || "" }),
    }).then(() => window.location.reload());
  };

  return (
    <div className="leaveview-container">
      <h2 className="leaveview-title">LEAVES</h2>
      <table className="leaveview-table">
        <thead>
          <tr>
            <th>EMPLOYEE ID</th>
            <th>EMPLOYEE</th>
            <th>START DATE</th>
            <th>END DATE</th>
            <th>REASON</th>
            <th>COMMENT BOX</th>
            <th>ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          {leaves.length > 0 ? leaves.map((leaf) => (
            <tr key={leaf.request_id}>
              <td className="employee-id">{leaf.employee_id || 'N/A'}</td>
              <td className="employee-name">{leaf.employee_name || 'Staff'}</td>
              <td>{leaf.from_date}</td>
              <td>{leaf.to_date}</td>
              <td className="leave-reason">{leaf.reason || 'Not Provided'}</td>
              <td>
                <input 
                  type="text" 
                  placeholder="Add comment..." 
                  onChange={(e) => setRemarks({ ...remarks, [leaf.request_id]: e.target.value })}
                  className="comment-input"
                />
              </td>
              <td>
                <button 
                  onClick={() => handleAction(leaf.request_id, 'approved')} 
                  className="btn-approve"
                >
                  ✔
                </button>
                <button 
                  onClick={() => handleAction(leaf.request_id, 'rejected')} 
                  className="btn-reject"
                >
                  ✖
                </button>
              </td>
            </tr>
          )) : (
            <tr>
              <td colSpan="7" className="no-data">
                No active leave requests found in database.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ManagerLeaveView;
