import React from 'react';
import './StatCard.css';

export default function StatCard({ title, value, color, icon }) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-title">{title}</div>
        <div className="stat-value">{value}</div>
      </div>
      <div 
        className="stat-icon" 
        style={{ background: `${color}15`, color: color }}
      >
        {icon}
      </div>
    </div>
  );
}
