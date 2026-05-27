import { useState } from 'react';
import { LayoutDashboard, CalendarPlus, History, Shield, User, Lock, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NavItem from '../components/layout/NavItem';

const colors = {
  sidebar: '#1e1b4b',
  active:  '#6366f1',
  bg:      '#f8fafc',
  white:   '#ffffff',
  text:    '#1e293b',
  muted:   '#64748b',
};

export { colors };

const AppLayout = ({ activeTab, setActiveTab, children, alertMessage, alertType, onCloseAlert }) => {
  const { userRole, userName, fullName, profilePic, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(true);

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%', backgroundColor: colors.bg, fontFamily: 'Inter, sans-serif' }}>
      {/* ── Sidebar ── */}
      <aside style={{
        width: isMenuOpen ? '240px' : '70px',
        backgroundColor: colors.sidebar,
        transition: '0.3s',
        display: 'flex',
        flexDirection: 'column',
        padding: '16px',
        position: 'fixed',
        height: '100vh',
        zIndex: 100,
      }}>
        <div
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          style={{ color: '#fff', fontSize: '22px', cursor: 'pointer', marginBottom: '24px', textAlign: 'left', paddingLeft: '10px', width: '100%' }}
        >
          ☰
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {/* EMPLOYEE */}
          {userRole === 'employee' && (
            <>
              <NavItem label="Dashboard"   icon={<LayoutDashboard size={18} />} active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} colors={colors} isOpen={isMenuOpen} />
              <NavItem label="Apply Leave" icon={<CalendarPlus size={18} />}    active={activeTab === 'apply'}     onClick={() => setActiveTab('apply')}     colors={colors} isOpen={isMenuOpen} />
              <NavItem label="History"     icon={<History size={18} />}         active={activeTab === 'history'}   onClick={() => setActiveTab('history')}   colors={colors} isOpen={isMenuOpen} />
            </>
          )}

          {/* MANAGER */}
          {userRole === 'manager' && (
            <>
              <NavItem label="Dashboard"      icon={<LayoutDashboard size={18} />} active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} colors={colors} isOpen={isMenuOpen} />
              <NavItem label="Leave Requests" icon={<CalendarPlus size={18} />}    active={activeTab === 'leaves'}    onClick={() => setActiveTab('leaves')}    colors={colors} isOpen={isMenuOpen} />
            </>
          )}

          {/* ADMIN */}
          {userRole === 'admin' && (
            <>
              <NavItem label="Dashboard"     icon={<LayoutDashboard size={18} />} active={activeTab === 'dashboard'}   onClick={() => setActiveTab('dashboard')}   colors={colors} isOpen={isMenuOpen} />
              <NavItem label="User Registry" icon={<Shield size={18} />}          active={activeTab === 'admin-panel'} onClick={() => setActiveTab('admin-panel')} colors={colors} isOpen={isMenuOpen} />
            </>
          )}

          {/* COMMON */}
          <div style={{ margin: '18px 0 8px', color: '#a5b4fc', fontSize: '10px', fontWeight: 'bold', textAlign: isMenuOpen ? 'left' : 'center', paddingLeft: isMenuOpen ? '10px' : '0' }}>
            {isMenuOpen ? 'ACCOUNT' : 'ACC'}
          </div>

          <NavItem label="Profile" icon={<User size={18} />} active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} colors={colors} isOpen={isMenuOpen} />

          {userRole !== 'employee' && (
            <NavItem label="Security" icon={<Lock size={18} />} active={activeTab === 'security'} onClick={() => setActiveTab('security')} colors={colors} isOpen={isMenuOpen} />
          )}
        </nav>

        <div style={{ marginTop: 'auto', paddingTop: '16px' }}>
          <button
            onClick={logout}
            style={{ width: '100%', padding: '12px', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', fontSize: '14px', boxSizing: 'border-box' }}
          >
            <LogOut size={18} />
            {isMenuOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* ── Main content area ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', backgroundColor: colors.bg, marginLeft: isMenuOpen ? '240px' : '70px', transition: 'margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}>

        {/* ── Header ── */}
        <header style={{ height: '60px', background: colors.white, padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0' }}>
          <h3 style={{ fontWeight: '700', color: colors.text, margin: 0 }}>
            {activeTab.toUpperCase()}
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: '700', fontSize: '14px' }}>{fullName || userName}</div>
              <div style={{ fontSize: '10px', color: colors.active, fontWeight: '800' }}>{userRole?.toUpperCase()}</div>
            </div>
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#f1f5f9', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: colors.sidebar, overflow: 'hidden' }}>
              {profilePic
                ? <img src={profilePic} alt="profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : (fullName?.[0] || userName?.[0] || '?')}
            </div>
          </div>
        </header>

        {/* ── Alert banner ── */}
        {alertMessage && (
          <div style={{
            padding: '12px 24px',
            backgroundColor: alertType === 'success' ? '#dcfce7' : '#fee2e2',
            color: alertType === 'success' ? '#15803d' : '#b91c1c',
            borderBottom: `1px solid ${alertType === 'success' ? '#bbf7d0' : '#fecaca'}`,
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            fontSize: '14px', fontWeight: '600',
          }}>
            <span>{alertMessage}</span>
            <button onClick={onCloseAlert} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: 'inherit' }}>×</button>
          </div>
        )}

        {/* ── Page content ── */}
        <main style={{ padding: '20px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: colors.bg }}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
