import { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { userService } from '../../services/api';
import './AdminUserRegistry.css';

export default function AdminUserRegistry({ users, refresh, showAlert }) {
  const [editingId,      setEditingId]      = useState(null);
  const [editUsername,   setEditUsername]   = useState('');
  const [editEmail,      setEditEmail]      = useState('');
  const [editDepartment, setEditDepartment] = useState('');
  const [editRole,       setEditRole]       = useState('employee');
  const [editReporting,  setEditReporting]  = useState('');

  const [username,    setUsername]    = useState('');
  const [email,       setEmail]       = useState('');
  const [password,    setPassword]    = useState('');
  const [role,        setRole]        = useState('employee');
  const [department,  setDepartment]  = useState('');
  const [reportingTo, setReportingTo] = useState('');
  const [reporters,   setReporters]   = useState([]);

  const [searchQuery,   setSearchQuery]   = useState('');
  const [sortBy,        setSortBy]        = useState('');
  const [isCreating,    setIsCreating]    = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null);

  const toast = (msg, type = 'success') => { if (showAlert) showAlert(msg, type); };

  const fetchManagers = async () => {
    try {
      const data = await userService.getAll();
      setReporters(data.filter(u => u.role === 'manager'));
    } catch (err) {
      console.error('Failed to load managers:', err);
    }
  };

  useEffect(() => { fetchManagers(); }, []);
  useEffect(() => { setReportingTo(''); }, [department, role]);
  useEffect(() => { setEditReporting(''); }, [editDepartment, editRole]);

  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    setPassword(Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join(''));
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!username || !email || !password || !role) { toast('Username, email, password and role are required', 'error'); return; }
    try {
      await userService.create({ username, email, password, role, department: department || null, reporting_to: reportingTo || null });
      toast('User created successfully');
      setUsername(''); setEmail(''); setPassword(''); setRole('employee'); setDepartment(''); setReportingTo(''); setIsCreating(false);
      refresh(); fetchManagers();
    } catch (err) {
      toast(err.message || 'Failed to create user', 'error');
    }
  };

  const handleSave = async (id) => {
    try {
      await userService.update(id, { username: editUsername, email: editEmail, department: editDepartment, role: editRole, reporting_to: editReporting || null });
      toast('User updated successfully');
      refresh(); setEditingId(null); fetchManagers();
    } catch (err) {
      toast('Failed to update user', 'error');
    }
  };

  const handleDelete = (id) => {
    setConfirmDialog({
      message: 'Are you sure you want to delete this user profile? This action is permanent.',
      onConfirm: async () => {
        try {
          await userService.remove(id);
          toast('User profile deleted');
          refresh(); fetchManagers();
        } catch (err) {
          toast('Failed to delete user', 'error');
        }
        setConfirmDialog(null);
      },
    });
  };

  const startEdit = (u) => {
    setEditingId(u.user_id); setEditUsername(u.username || ''); setEditEmail(u.email || '');
    setEditRole(u.role || 'employee'); setEditDepartment(u.department || ''); setEditReporting(u.reporting_to || '');
  };

  let filteredUsers = users.filter(u =>
    [u.username, u.email, u.department, u.role].some(v => v?.toLowerCase().includes(searchQuery.toLowerCase()))
  );
  if (sortBy === 'roles') filteredUsers.sort((a, b) => (a.role || '').localeCompare(b.role || ''));
  else if (sortBy === 'dept') filteredUsers.sort((a, b) => (a.department || '').localeCompare(b.department || ''));

  return (
    <div className="registry-wrapper">
      {/* Create User Card */}
      <div className="registry-card">
        <div className="card-header">
          <div>
            <h4 className="card-title">Account Provisioning Desk</h4>
            <p className="card-subtitle">Provision a brand new profile layout directly into your database schema.</p>
          </div>
          {!isCreating && <button className="primary-btn" onClick={() => setIsCreating(true)}>+ Create New User</button>}
        </div>

        {isCreating && (
          <form className="create-form" onSubmit={handleCreateUser}>
            <div className="form-grid">
              <div className="form-group">
                <label>LOGIN USERNAME</label>
                <input type="text" placeholder="Enter login name..." value={username} onChange={(e) => setUsername(e.target.value)} />
              </div>
              <div className="form-group">
                <label>CORPORATE EMAIL</label>
                <input type="email" placeholder="Corporate Email..." value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="form-group">
                <label>ASSIGN PASSWORD</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input type="text" placeholder="Password..." value={password} onChange={(e) => setPassword(e.target.value)} style={{ flex: 1 }} />
                  <button type="button" className="primary-btn" onClick={generateRandomPassword} style={{ padding: '0 12px', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>Generate</button>
                </div>
              </div>
              <div className="form-group">
                <label>ROLE</label>
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="employee">employee</option>
                  <option value="manager">manager</option>
                  <option value="admin">admin</option>
                </select>
              </div>
              <div className="form-group">
                <label>DEPARTMENT</label>
                <select value={department} onChange={(e) => setDepartment(e.target.value)}>
                  <option value="">Select Department</option>
                  <option value="Admin">Admin</option>
                  <option value="AvantCare">AvantCare</option>
                  <option value="AvantNet">AvantNet</option>
                </select>
              </div>
              {role === 'employee' && department && (
                <div className="form-group">
                  <label>REPORTING TO</label>
                  <select value={reportingTo} onChange={(e) => setReportingTo(e.target.value)}>
                    <option value="">Select Manager</option>
                    {reporters.filter(m => m.department === department).map(m => (
                      <option key={m.user_id} value={m.username}>{m.username}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            <div className="form-actions">
              <button className="success-btn" type="submit">Commit & Save User</button>
              <button className="secondary-btn" type="button" onClick={() => setIsCreating(false)}>Cancel</button>
            </div>
          </form>
        )}
      </div>

      {/* Users Table Card */}
      <div className="registry-card">
        <div className="table-header">
          <div>
            <h4 className="card-title">Staff Database Registry</h4>
            <p className="card-subtitle">Modify attributes or delete users.</p>
          </div>
          <div className="table-controls">
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sort-select">
              <option value="">Sort By...</option>
              <option value="roles">Roles</option>
              <option value="dept">Department</option>
            </select>
            <input type="text" placeholder="Search users..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="search-input" />
          </div>
        </div>

        <table className="user-table">
          <thead>
            <tr><th>USER ID</th><th>USERNAME</th><th>EMAIL</th><th>DEPARTMENT</th><th>ROLE</th><th>REPORTING TO</th><th>ACTIONS</th></tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr key={u.user_id}>
                <td>{u.user_id}</td>
                <td>{editingId === u.user_id ? <input value={editUsername} onChange={(e) => setEditUsername(e.target.value)} /> : <span className="username-text">{u.username}</span>}</td>
                <td>{editingId === u.user_id ? <input value={editEmail} onChange={(e) => setEditEmail(e.target.value)} /> : u.email}</td>
                <td>
                  {editingId === u.user_id ? (
                    <select value={editDepartment} onChange={(e) => setEditDepartment(e.target.value)}>
                      <option value="Admin">Admin</option>
                      <option value="AvantCare">AvantCare</option>
                      <option value="AvantNet">AvantNet</option>
                    </select>
                  ) : u.department}
                </td>
                <td>
                  {editingId === u.user_id ? (
                    <select value={editRole} onChange={(e) => setEditRole(e.target.value)}>
                      <option value="employee">employee</option>
                      <option value="manager">manager</option>
                      <option value="admin">admin</option>
                    </select>
                  ) : <span className="role-badge">{u.role}</span>}
                </td>
                <td>
                  {editingId === u.user_id ? (
                    <select value={editReporting} onChange={(e) => setEditReporting(e.target.value)}>
                      <option value="">Select Manager</option>
                      {reporters.filter(m => m.department === editDepartment).map(m => (
                        <option key={m.user_id} value={m.username}>{m.username}</option>
                      ))}
                    </select>
                  ) : (u.reporting_to || <span className="text-muted">N/A</span>)}
                </td>
                <td>
                  <div className="action-buttons">
                    {editingId === u.user_id ? (
                      <>
                        <button className="save-btn"   onClick={() => handleSave(u.user_id)}>Save</button>
                        <button className="cancel-btn" onClick={() => setEditingId(null)}>Cancel</button>
                      </>
                    ) : (
                      <>
                        <button className="edit-btn"   onClick={() => startEdit(u)}>Edit</button>
                        <button className="delete-btn" onClick={() => handleDelete(u.user_id)}>Delete</button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Delete Confirm Modal */}
      {confirmDialog && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: '#fff', borderRadius: '16px', padding: '2.5rem', width: '100%', maxWidth: '450px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
              <Trash2 size={32} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1e293b', margin: 0 }}>Confirm Deletion</h3>
            <p style={{ fontSize: '0.95rem', color: '#64748b', margin: 0, lineHeight: '1.5' }}>{confirmDialog.message}</p>
            <div style={{ display: 'flex', gap: '1rem', width: '100%', marginTop: '1rem' }}>
              <button className="secondary-btn" style={{ flex: 1, padding: '0.75rem 1rem', borderRadius: '10px' }} onClick={() => setConfirmDialog(null)}>Cancel</button>
              <button style={{ flex: 1, padding: '0.75rem 1rem', borderRadius: '10px', backgroundColor: '#ef4444', color: '#fff', border: 'none', fontWeight: '600', cursor: 'pointer' }} onClick={confirmDialog.onConfirm}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
