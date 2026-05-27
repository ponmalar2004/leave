import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Settings, Menu, LogOut, FileClock } from 'lucide-react';
import './Sidebar.css';

const Sidebar = ({ onLogout, isCollapsed, onToggle }) => {
  const navItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={18} />, path: '/' },
    { name: 'Leave History', icon: <FileClock size={18} />, path: '/history' },
    { name: 'User Profile', icon: <Users size={18} />, path: '/profile' },
  ];

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        {!isCollapsed && <h2 className="system-menu-title">SYSTEM MENU</h2>}
        <div className={`menu-toggle-wrapper ${isCollapsed ? 'is-active' : ''}`} onClick={onToggle}>
          <Menu size={18} className="menu-toggle-icon" />
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            title={isCollapsed ? item.name : ''}
          >
            <span className="nav-icon">{item.icon}</span>
            {!isCollapsed && <span className="nav-text">{item.name}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={onLogout} title={isCollapsed ? 'Logout' : ''}>
          <LogOut size={18} />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;