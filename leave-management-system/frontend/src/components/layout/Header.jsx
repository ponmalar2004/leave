import React from 'react';
import { User as UserIcon } from 'lucide-react';
import './Header.css';

const Header = ({ title, user }) => {
  return (
    <header className="page-header">
      <div className="header-left">
        <h1 className="page-title">{title}</h1>
      </div>

      <div className="header-right">
        <div className="user-profile">
          <div className="user-info">
            <span className="user-role-label">{user?.username?.toUpperCase() || 'ADMIN'}</span>
            <span className="user-role-sub">{user?.role?.toUpperCase() || 'ADMIN'}</span>
          </div>
          <div className="user-avatar-square">
            {user?.username?.charAt(0).toUpperCase() || 'A'}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
