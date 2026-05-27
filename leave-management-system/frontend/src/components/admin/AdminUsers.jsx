import React, { useState } from 'react';
import './AdminUsers.css';

const AdminUsers = () => {
  const [users, setUsers] = useState([
    { id: 1, name: 'SURESH', email: 'suresh@company.com', role: 'Manager' },
    { id: 2, name: 'PON MANI', email: 'admin@corehr.com', role: 'Admin' },
    { id: 3, name: 'ANAND', email: 'anand@staff.com', role: 'Employee' }
  ]);

  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentUser, setCurrentUser] = useState({ id: null, name: '', email: '', role: 'Employee' });

  const handleCreateClick = () => {
    setIsEditing(false);
    setCurrentUser({ id: null, name: '', email: '', role: 'Employee' });
    setShowModal(true);
  };

  const handleEditClick = (user) => {
    setIsEditing(true);
    setCurrentUser(user);
    setShowModal(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (isEditing) {
      setUsers(users.map(u => u.id === currentUser.id ? currentUser : u));
    } else {
      setUsers([...users, { ...currentUser, id: Date.now() }]);
    }
    setShowModal(false);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'Admin': return { bg: '#fee2e2', text: '#ef4444' };
      case 'Manager': return { bg: '#eef2ff', text: '#6366f1' };
      default: return { bg: '#f0fdf4', text: '#22c55e' };
    }
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h2>User Management</h2>
        <button onClick={handleCreateClick} className="btn-create">+ Create New User</button>
      </div>

      <table className="admin-table">
        <thead>
          <tr>
            <th>NAME</th>
            <th>EMAIL</th>
            <th>ROLE</th>
            <th className="actions-header">ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => {
            const colors = getRoleColor(user.role);
            return (
              <tr key={user.id}>
                <td className="user-name">{user.name}</td>
                <td className="user-email">{user.email}</td>
                <td>
                  <span className="role-badge" style={{ backgroundColor: colors.bg, color: colors.text }}>
                    {user.role}
                  </span>
                </td>
                <td className="actions-cell">
                  <button onClick={() => handleEditClick(user)} className="btn-edit">Edit</button>
                  <button onClick={() => handleDelete(user.id)} className="btn-delete">Delete</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>{isEditing ? 'Update User' : 'Register User'}</h3>
            <form onSubmit={handleSave}>
              <label className="form-label">FULL NAME</label>
              <input
                type="text"
                value={currentUser.name}
                required
                className="form-input"
                onChange={(e) => setCurrentUser({ ...currentUser, name: e.target.value.toUpperCase() })}
              />

              <label className="form-label">EMAIL ADDRESS</label>
              <input
                type="email"
                value={currentUser.email}
                required
                className="form-input"
                onChange={(e) => setCurrentUser({ ...currentUser, email: e.target.value })}
              />

              <label className="form-label">ASSIGN ROLE</label>
              <select
                value={currentUser.role}
                className="form-select"
                onChange={(e) => setCurrentUser({ ...currentUser, role: e.target.value })}
              >
                <option value="Employee">Employee</option>
                <option value="Manager">Manager</option>
                <option value="Admin">Admin</option>
              </select>

              <div className="modal-actions">
                <button type="button" onClick={() => setShowModal(false)} className="btn-cancel">Cancel</button>
                <button type="submit" className="btn-save">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
