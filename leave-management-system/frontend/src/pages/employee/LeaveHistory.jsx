import { useState, useEffect } from 'react';
import { Download, Pencil } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { leaveService } from '../../services/api';
import './LeaveHistory.css';

const LeaveHistory = ({ setActiveTab, setEditId }) => {
  const user = JSON.parse(localStorage.getItem('user'));

  const [filterType,   setFilterType]   = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [historyData,  setHistoryData]  = useState([]);
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    if (!user?.user_id) { localStorage.clear(); window.location.reload(); return; }
    const fetchHistory = async () => {
      try {
        const data = await leaveService.getByEmployee(user.user_id);
        setHistoryData(data.leaveHistory);
      } catch (error) {
        console.error('Error fetching history:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const filteredData = historyData.filter(item => {
    const typeMatch   = filterType   === 'all' || item.type.toLowerCase().includes(filterType.toLowerCase());
    const statusMatch = filterStatus === 'all' || item.status === filterStatus;
    return typeMatch && statusMatch;
  });

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(30, 41, 59);
    doc.text('Leave Management System', 14, 20);
    doc.setFontSize(14);
    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'medium');
    doc.text('Leave History Report', 14, 28);
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.text(`Employee Name: ${user?.username || 'Employee'}`, 14, 38);
    doc.text(`Email Address: ${user?.email || 'N/A'}`, 14, 44);
    doc.text(`Date Generated: ${new Date().toLocaleString()}`, 14, 50);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 55, 196, 55);

    autoTable(doc, {
      head:    [['Leave Type', 'Applied On', 'Duration', 'Days', 'Status']],
      body:    filteredData.map(item => [item.type, item.appliedOn, `${item.start} - ${item.end}`, `${item.days} days`, item.status.charAt(0).toUpperCase() + item.status.slice(1)]),
      startY:  60,
      theme:   'striped',
      headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255], fontSize: 10, fontStyle: 'bold' },
      styles:     { fontSize: 9, cellPadding: 4 },
      columnStyles: { 4: { fontStyle: 'bold' } },
      didParseCell: (data) => {
        if (data.column.index === 4) {
          const s = String(data.cell.raw).toLowerCase();
          if (s.includes('approved')) data.cell.styles.textColor = [22, 163, 74];
          else if (s.includes('pending')) data.cell.styles.textColor = [217, 119, 6];
          else if (s.includes('rejected')) data.cell.styles.textColor = [220, 38, 38];
        }
      },
    });
    doc.save(`Leave_History_${user?.username || 'Employee'}_${Date.now()}.pdf`);
  };

  const empType = user?.employment_type || 'confirmed';

  return (
    <div className="history-container">
      <header className="history-header">
        <div>
          <h1>Leave History</h1>
          <p className="subtitle">View and manage your past leave requests</p>
        </div>
        <button className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={handleExportPDF}>
          <Download size={18} /> Export PDF
        </button>
      </header>

      <div className="filters-bar">
        <div className="filter-group">
          <label>Leave Type</label>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="all">All Types</option>
            <option value="casual">Casual Leave</option>
            <option value="sick">Sick Leave</option>
            {empType !== 'probation' && <option value="privilege">Privilege Leave</option>}
          </select>
        </div>
        <div className="filter-group">
          <label>Status</label>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="history-card-full">
        <div className="table-responsive">
          <table className="history-table-full">
            <thead>
              <tr><th>Type</th><th>Applied On</th><th>Duration</th><th>Days</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading leave history...</td></tr>
              ) : filteredData.length === 0 ? (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No leave requests found matching your filters.</td></tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id}>
                    <td><div className="type-cell"><span className="type-name">{item.type}</span></div></td>
                    <td className="date-cell">{item.appliedOn}</td>
                    <td className="date-cell">{item.start} - {item.end}</td>
                    <td><span className="days-badge">{item.days} days</span></td>
                    <td><span className={`status-badge status-${item.status}`}>{item.status}</span></td>
                    <td>
                      {String(item.status).toLowerCase() === 'pending' && (
                        <button
                          onClick={() => { setEditId(item.id); setActiveTab('apply'); }}
                          style={{ border: 'none', backgroundColor: 'transparent', cursor: 'pointer', color: 'var(--primary)', padding: '6px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px', transition: 'background-color 0.2s' }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                          title="Edit Leave Request"
                        >
                          <Pencil size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LeaveHistory;
