import { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { leaveService } from '../../services/api';
import './ApplyLeave.css';

const ApplyLeave = ({ setActiveTab, editId, setEditId }) => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    startDate: '', endDate: '', leaveType: 'cl', reason: '', certificate: '', certificateName: ''
  });
  const [existingLeaves,        setExistingLeaves]        = useState([]);
  const [dateError,             setDateError]             = useState('');
  const [warningMessage,        setWarningMessage]        = useState('');
  const [stats,                 setStats]                 = useState(null);
  const [showSlModal,           setShowSlModal]           = useState(false);
  const [hasShownSlWarning,     setHasShownSlWarning]     = useState(false);
  const [totalDays,             setTotalDays]             = useState(0);
  const [showExceededModal,     setShowExceededModal]     = useState(false);
  const [exceededModalMsg,      setExceededModalMsg]      = useState('');
  const [hasShownExceededWarning, setHasShownExceededWarning] = useState(false);

  const user    = JSON.parse(localStorage.getItem('user'));
  const empType = user?.employment_type || 'confirmed';

  // Fetch existing leaves for overlap + balance check
  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        if (!user?.user_id) return;
        const data = await leaveService.getByEmployee(user.user_id);
        const activeLeaves = (data.leaveHistory || []).filter(l => l.status.toLowerCase() !== 'rejected');
        setExistingLeaves(activeLeaves);
        setStats({
          cl: data.clStats || { available: 0, total: 0, used: 0, pending: 0 },
          sl: data.slStats || { available: 0, total: 0, used: 0, pending: 0 },
          pl: data.plStats || { available: 0, total: 0, used: 0, pending: 0 },
        });
      } catch (err) {
        console.error('Error fetching user leaves:', err);
      }
    };
    fetchLeaves();
  }, []);

  // Pre-fill form when editing
  useEffect(() => {
    if (!editId) return;
    const fetchLeaveDetails = async () => {
      try {
        const data  = await leaveService.getById(editId);
        const start = new Date(data.from_date).toISOString().split('T')[0];
        const end   = new Date(data.to_date).toISOString().split('T')[0];
        setFormData({ startDate: start, endDate: end, leaveType: String(data.type_name).toLowerCase(), reason: data.reason || '', certificate: '', certificateName: '' });
      } catch (err) {
        console.error('Error fetching leave details:', err);
      }
    };
    fetchLeaveDetails();
  }, [editId]);

  // Validation on date/type change
  useEffect(() => {
    if (!formData.startDate || !formData.endDate) { setDateError(''); setTotalDays(0); return; }

    const start = new Date(formData.startDate);
    const end   = new Date(formData.endDate);
    if (start > end) { setDateError('End date cannot be before start date'); return; }

    const sm  = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const em  = new Date(end.getFullYear(),   end.getMonth(),   end.getDate());
    const diff = Math.ceil(Math.abs(em - sm) / 86400000) + 1;
    setTotalDays(diff);
    setWarningMessage('');

    if (formData.leaveType === 'cl' && diff > 2) { setDateError('Casual leave cannot exceed 2 consecutive days.'); return; }
    if (empType === 'confirmed' && formData.leaveType === 'pl' && diff > 6) { setDateError('Privilege leave cannot exceed 6 consecutive days.'); return; }
    if (formData.leaveType === 'sl' && diff > 2) {
      setWarningMessage('Note: A medical certificate must be produced upon return for sick leaves exceeding 2 days.');
      if (!hasShownSlWarning) { setShowSlModal(true); setHasShownSlWarning(true); }
    } else {
      if (formData.leaveType !== 'sl' || diff <= 2) setHasShownSlWarning(false);
    }

    if (stats) {
      const typeStats = stats[formData.leaveType];
      if (typeStats) {
        let currentRequestDays = 0;
        if (editId) {
          const cur = existingLeaves.find(l => String(l.id) === String(editId));
          if (cur) currentRequestDays = Number(cur.days) || 0;
        }
        const remaining = typeStats.total - typeStats.used - (typeStats.pending - currentRequestDays);
        if (diff > remaining) {
          const msg = `You only have ${remaining} day(s) of ${formData.leaveType.toUpperCase()} remaining. You cannot apply for ${diff} day(s).`;
          setDateError(msg);
          if (!hasShownExceededWarning) { setExceededModalMsg(msg); setShowExceededModal(true); setHasShownExceededWarning(true); }
          return;
        } else {
          setHasShownExceededWarning(false);
        }
      }
    }

    // Overlap check
    let cur = new Date(sm);
    while (cur <= em) {
      const overlap = existingLeaves.some(leave => {
        const ls = new Date(leave.start); const le = new Date(leave.end);
        const lsm = new Date(ls.getFullYear(), ls.getMonth(), ls.getDate());
        const lem = new Date(le.getFullYear(), le.getMonth(), le.getDate());
        return cur >= lsm && cur <= lem;
      });
      if (overlap) { setDateError('You have already requested leave for one or more of the selected dates.'); return; }
      cur.setDate(cur.getDate() + 1);
    }
    setDateError('');
  }, [formData.startDate, formData.endDate, formData.leaveType, existingLeaves]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) { setFormData(p => ({ ...p, certificate: '', certificateName: '' })); return; }
    if (file.size > 5 * 1024 * 1024) { alert('File size exceeds 5MB limit.'); e.target.value = ''; return; }
    const reader = new FileReader();
    reader.onloadend = () => setFormData(p => ({ ...p, certificate: reader.result, certificateName: file.name }));
    reader.readAsDataURL(file);
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (dateError) { alert(dateError); return; }
    if (!user?.user_id) { alert('User session not found. Please login again.'); return; }

    const start = new Date(formData.startDate);
    const end   = new Date(formData.endDate);
    if (start > end) { alert('End date cannot be before start date'); return; }
    const days = Math.ceil(Math.abs(end - start) / 86400000) + 1;

    if (formData.leaveType === 'cl' && days > 2) { alert('Casual leave cannot exceed 2 consecutive days.'); return; }
    if (empType === 'confirmed' && formData.leaveType === 'pl' && days > 6) { alert('Privilege leave cannot exceed 6 consecutive days.'); return; }

    const leaveTypeId = formData.leaveType === 'cl' ? 1 : formData.leaveType === 'sl' ? 3 : 2;
    const payload = {
      leave_type_id:   leaveTypeId,
      employee_id:     user.user_id,
      reviewed_by:     null,
      from_date:       formData.startDate,
      to_date:         formData.endDate,
      total_days:      days,
      reason:          formData.reason,
      certificate:     formData.certificate,
      certificateName: formData.certificateName,
    };

    try {
      if (editId) {
        await leaveService.update(editId, payload);
      } else {
        await leaveService.apply(payload);
      }
      setSubmitted(true);
      setTimeout(() => { setEditId(null); setActiveTab('dashboard'); }, 3000);
    } catch (err) {
      alert(err.message || 'Error connecting to server. Please ensure backend is running.');
    }
  };

  if (submitted) {
    return (
      <div className="success-container">
        <div className="card success-card">
          <CheckCircle2 size={64} color="var(--status-approved)" />
          <h2>{editId ? 'Leave Request Updated!' : 'Leave Request Submitted!'}</h2>
          <p>Your request has been sent to your manager for approval.</p>
          <p className="redirect-hint">Redirecting to dashboard...</p>
          <button className="btn btn-primary" onClick={() => { setEditId(null); setActiveTab('dashboard'); }}>Back to Dashboard</button>
        </div>
      </div>
    );
  }

  return (
    <div className="apply-leave-container">
      <header className="apply-page-header">
        <button className="back-btn" onClick={() => { setEditId(null); setActiveTab('dashboard'); }}>
          <ArrowLeft size={20} /> Back
        </button>
        <h1>
          {editId ? 'Edit Leave Request' : 'Apply for Leave'}
          {empType === 'probation' && <span style={{ fontSize: '0.9rem', color: '#f59e0b', backgroundColor: '#fef3c7', padding: '4px 10px', borderRadius: '12px', marginLeft: '10px', verticalAlign: 'middle' }}>Probation</span>}
        </h1>
      </header>

      {stats && (
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Casual Leave (CL)',    key: 'cl' },
            { label: 'Sick Leave (SL)',       key: 'sl' },
            ...(empType !== 'probation' ? [{ label: 'Privilege Leave (PL)', key: 'pl' }] : []),
          ].map(({ label, key }) => (
            <div key={key} style={{ flex: 1, padding: '1rem', borderRadius: '10px', backgroundColor: '#fcfcfe', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#3f4254', marginBottom: '0.5rem' }}>{label}</div>
              <div style={{ color: 'var(--primary)', fontWeight: '800' }}>{stats[key].available} / {stats[key].total} Available</div>
            </div>
          ))}
        </div>
      )}

      <div className="card form-card">
        <form onSubmit={handleSubmit} className="apply-leave-form">
          <div className="apply-leave-grid">
            <div className="form-group">
              <label htmlFor="startDate">Start Date</label>
              <input type="date" id="startDate" name="startDate" required value={formData.startDate} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label htmlFor="endDate">End Date</label>
              <input type="date" id="endDate" name="endDate" required value={formData.endDate} onChange={handleChange} />
            </div>
          </div>

          {dateError && (
            <div style={{ color: '#ef4444', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', padding: '10px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
              {dateError}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="leaveType">Leave Type</label>
            <select id="leaveType" name="leaveType" value={formData.leaveType} onChange={handleChange}>
              <option value="sl">SL</option>
              <option value="cl">CL</option>
              {empType !== 'probation' && <option value="pl">PL</option>}
            </select>
          </div>

          {warningMessage && (
            <div style={{ color: '#d97706', backgroundColor: '#fef3c7', border: '1px solid #fde68a', padding: '10px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem', fontWeight: 'bold' }}>
              {warningMessage}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="reason">Reason for Leave</label>
            <textarea id="reason" name="reason" rows="4" placeholder="Please provide a brief reason..." required value={formData.reason} onChange={handleChange}></textarea>
          </div>

          {formData.leaveType === 'sl' && totalDays > 2 && (
            <div className="form-group" style={{ marginTop: '1.5rem', marginBottom: '1.5rem' }}>
              <label htmlFor="certificate" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Upload Medical Certificate</label>
              <input type="file" id="certificate" accept=".pdf,image/*" onChange={handleFileChange} style={{ padding: '10px', border: '1px solid var(--border)', borderRadius: '8px', width: '100%', backgroundColor: '#fcfcfe' }} />
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Supported formats: PDF, PNG, JPG. Max size: 5MB.</p>
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => { setEditId(null); setActiveTab('dashboard'); }}>Cancel</button>
            <button type="submit" className="btn btn-primary">Submit Request</button>
          </div>
        </form>
      </div>

      {/* SL Warning Modal */}
      {showSlModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div style={{ backgroundColor: '#fff', padding: '2rem', borderRadius: '12px', maxWidth: '450px', width: '90%', textAlign: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#fef3c7', color: '#d97706', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 1rem', fontSize: '24px', fontWeight: 'bold' }}>!</div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1e293b', marginBottom: '0.75rem' }}>Medical Certificate Required</h3>
            <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '1.5rem', lineHeight: '1.5' }}>You have selected Sick Leave for more than 2 consecutive days. Please note that you must produce a valid medical certificate upon your return.</p>
            <button onClick={() => setShowSlModal(false)} className="btn btn-primary" style={{ width: '100%' }}>I Understand</button>
          </div>
        </div>
      )}

      {/* Exceeded Modal */}
      {showExceededModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div style={{ backgroundColor: '#fff', padding: '2rem', borderRadius: '12px', maxWidth: '450px', width: '90%', textAlign: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#fee2e2', color: '#ef4444', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 1rem', fontSize: '24px', fontWeight: 'bold' }}>✕</div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1e293b', marginBottom: '0.75rem' }}>Leave Limit Exceeded</h3>
            <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '1.5rem', lineHeight: '1.5' }}>{exceededModalMsg}</p>
            <button onClick={() => setShowExceededModal(false)} className="btn btn-primary" style={{ width: '100%', backgroundColor: '#ef4444', borderColor: '#ef4444' }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplyLeave;
