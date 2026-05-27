import React from 'react';
import './LeaveHistory.css';

const LeaveHistory = () => {
  const historyData = [
    { id: 1, name: 'John Doe', type: 'Sick Leave', date: '2026-04-10', status: 'Approved' },
    { id: 2, name: 'Jane Smith', type: 'Annual Leave', date: '2026-03-15', status: 'Rejected' },
    { id: 3, name: 'Arun V.', type: 'Casual Leave', date: '2026-02-20', status: 'Approved' }
  ];

  return (
    <div className="leave-container">
      <h3 className="leave-title">Employee Leave History</h3>
      <table className="leave-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Type</th>
            <th>Date</th>
            <th>Final Status</th>
          </tr>
        </thead>
        <tbody>
          {historyData.map(item => (
            <tr key={item.id}>
              <td>{item.name}</td>
              <td>{item.type}</td>
              <td>{item.date}</td>
              <td className={item.status === 'Approved' ? 'status-approved' : 'status-rejected'}>
                {item.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LeaveHistory;
