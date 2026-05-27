import React from 'react';
import './NavItem.css';

export default function NavItem({ label, icon, active, onClick, colors, isOpen, sub }) {
  return (
    <div 
      onClick={onClick} 
      className={`nav-item ${active ? 'active' : ''} ${sub ? 'sub-item' : ''} ${isOpen ? 'open' : 'closed'}`}
      style={{ backgroundColor: active ? colors.active : 'transparent' }}
    >
      <span className="nav-icon">{icon}</span>
      {isOpen && <span className="nav-label">{label}</span>}
    </div>
  );
}
