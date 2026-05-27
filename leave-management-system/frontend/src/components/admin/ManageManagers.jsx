import React, { useState } from 'react';
import './ManageManagers.css';

const ManageManagers = () => {
  const [managers, setManagers] = useState([
    { id: 1, name: 'Arun Kumar', email: 'arun@company.com' },
    { id: 2, name: 'Priya Dharshini', email: 'priya@company.com' }
  ]);

  const [newManager, setNewManager] = useState({ name: '', email: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (newManager.name && newManager.email) {
      setManagers([...managers, { id: Date.now(), ...newManager }]);
      setNewManager({ name: '', email: '' });
    }
  };

  const handleDelete = (id) => {
    setManagers(managers.filter(m => m.id !== id));
  };

  return (
    <div className="managers-container">
      <h3>Create / Manage Managers</h3>
      
      {/* Form to Add Manager */}
      <form onSubmit={handleAdd} className="manager-form">
        <input 
          type="text" 
          placeholder="Manager Name" 
          value={newManager.name}
          onChange={(e) => setNewManager({...newManager, name: e.target.value})}
          className="form-input"
        />
        <input 
          type="email" 
          placeholder="Manager Email" 
          value={newManager.email}
          onChange={(e) => setNewManager({...newManager, email: e.target.value})}
          className="form-input"
        />
        <button type="submit" className="btn-add">Add Manager</button>
      </form>

      {/* Table to Edit/Delete */}
      <table className="manager-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {managers.map(m => (
            <tr key={m.id}>
              <td>{m.name}</td>
              <td>{m.email}</td>
              <td>
                <button onClick={() => handleDelete(m.id)} className="btn-delete">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ManageManagers;
