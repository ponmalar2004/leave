import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';

import { useAuth } from './context/AuthContext';
import { userService, leaveService } from './services/api';

import AppLayout        from './layouts/AppLayout';
import AuthView         from './pages/shared/AuthView';

// Employee pages
import Dashboard        from './pages/employee/Dashboard';
import ApplyLeave       from './pages/employee/ApplyLeave';
import LeaveHistory     from './pages/employee/LeaveHistory';
import Profile          from './pages/employee/Profile';

// Manager pages
import ManagerLeaveView from './pages/manager/ManagerLeaveView';

// Admin pages
import AdminUserRegistry from './pages/admin/AdminUserRegistry';
import ProfileEditView   from './pages/admin/ProfileEditView';
import SecurityView      from './pages/admin/SecurityView';

// Shared pages
import UnifiedDashboardView from './pages/shared/UnifiedDashboardView';

import './index.css';

const App = () => {
  const { isLoggedIn, userRole, userName } = useAuth();

  const [activeTab,     setActiveTab]     = useState('dashboard');
  const [editId,        setEditId]        = useState(null);
  const [users,         setUsers]         = useState([]);
  const [leaves,        setLeaves]        = useState([]);
  const [alertMessage,  setAlertMessage]  = useState(null);
  const [alertType,     setAlertType]     = useState('success');

  const showAlert = (message, type = 'success') => {
    setAlertMessage(message);
    setAlertType(type);
    setTimeout(() => setAlertMessage(null), 3000);
  };

  const fetchUsers = async () => {
    try {
      const data = await userService.getAll();
      if (Array.isArray(data)) setUsers(data);
    } catch (err) {
      console.error('fetchUsers:', err.message);
    }
  };

  const fetchLeaves = async () => {
    try {
      const manager = userRole === 'manager' ? userName : null;
      const data = await leaveService.getAllRequests(manager);
      if (Array.isArray(data)) setLeaves(data);
    } catch (err) {
      console.error('fetchLeaves:', err.message);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchUsers();
      fetchLeaves();
    }
  }, [isLoggedIn, userRole]);

  // Reset to dashboard on login
  useEffect(() => {
    if (isLoggedIn) setActiveTab('dashboard');
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return (
      <Router>
        <Routes>
          <Route path="/login" element={<AuthView />} />
          <Route path="*"      element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    );
  }

  // ── Render the correct page based on activeTab + userRole ─────────────────
  const renderPage = () => {
    // EMPLOYEE
    if (userRole === 'employee') {
      if (activeTab === 'dashboard') return <Dashboard setActiveTab={setActiveTab} />;
      if (activeTab === 'apply')     return <ApplyLeave setActiveTab={setActiveTab} editId={editId} setEditId={setEditId} />;
      if (activeTab === 'history')   return <LeaveHistory setActiveTab={setActiveTab} setEditId={setEditId} />;
      if (activeTab === 'profile')   return <Profile />;
    }

    // MANAGER
    if (userRole === 'manager') {
      if (activeTab === 'dashboard') return <UnifiedDashboardView userRole={userRole} userName={userName} users={users} leaves={leaves} setActiveTab={setActiveTab} fetchLeaves={fetchLeaves} />;
      if (activeTab === 'leaves')    return <ManagerLeaveView leaves={leaves} fetchLeaves={fetchLeaves} users={users} showAlert={showAlert} />;
      if (activeTab === 'profile')   return <ProfileEditView />;
      if (activeTab === 'security')  return <SecurityView />;
    }

    // ADMIN
    if (userRole === 'admin') {
      if (activeTab === 'dashboard')   return <UnifiedDashboardView userRole={userRole} userName={userName} users={users} leaves={leaves} setActiveTab={setActiveTab} fetchLeaves={fetchLeaves} />;
      if (activeTab === 'admin-panel') return <AdminUserRegistry users={users} refresh={fetchUsers} showAlert={showAlert} />;
      if (activeTab === 'profile')     return <ProfileEditView />;
      if (activeTab === 'security')    return <SecurityView />;
    }

    return null;
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Navigate to="/" />} />
        <Route
          path="/*"
          element={
            <AppLayout
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              alertMessage={alertMessage}
              alertType={alertType}
              onCloseAlert={() => setAlertMessage(null)}
            >
              {renderPage()}
            </AppLayout>
          }
        />
      </Routes>
    </Router>
  );
};

export default App;
