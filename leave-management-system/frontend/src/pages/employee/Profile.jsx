import { useEffect, useState } from 'react';
import { Mail, Phone, MapPin, Calendar, Briefcase, User } from 'lucide-react';
import { leaveService } from '../../services/api';
import './Profile.css';

const Profile = () => {
  const [employeeData, setEmployeeData] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('user'));
        const data = await leaveService.getByEmployee(user.user_id);

        setEmployeeData({
          name:           user.username,
          role:           user.employment_type === 'probation' ? 'Probation Employee' : user.role,
          department:     user.department || 'Department',
          email:          user.email,
          phone:          user.phone     || '+91 9876543210',
          location:       user.location  || 'Chennai, India',
          joinDate:       user.join_date || 'Jan 15, 2025',
          manager:        user.reporting_to || 'Not Assigned',
          status:         'Active',
          leaveStats: {
            total:     data.leaveBalances.find(b => b.label === 'Total Leaves')?.count || 0,
            available: data.leaveBalances.find(b => b.label === 'Available')?.count    || 0,
            used:      data.leaveBalances.find(b => b.label === 'Used')?.count          || 0,
          },
          clStats:         data.clStats || { total: 5, used: 0, pending: 0, available: 5 },
          plStats:         data.plStats || { total: 5, used: 0, pending: 0, available: 5 },
          slStats:         data.slStats || { total: 5, used: 0, pending: 0, available: 5 },
          employmentType:  user.employment_type || 'confirmed',
        });
      } catch (err) {
        console.error(err);
      }
    };
    fetchProfile();
  }, []);

  if (!employeeData) return <h2>Loading...</h2>;

  return (
    <div className="profile-container">
      <header className="profile-header-full">
        <h1>My Profile</h1>
        <p className="subtitle">View your personal and work information</p>
      </header>

      <div className="profile-grid-full">
        <div className="card profile-main-card">
          <div className="profile-avatar-large">
            <img src={`https://ui-avatars.com/api/?name=${employeeData.name}&background=e1f0ff&color=3699ff&size=256`} alt="Profile" />
          </div>
          <h2>{employeeData.name}</h2>
          <span className="profile-badge">{employeeData.role}</span>

          <div className="stats-grid-mini">
            {[
              { val: employeeData.leaveStats.total,     lbl: 'Total',     color: '#ffa800' },
              { val: employeeData.leaveStats.available, lbl: 'Available', color: '#3699ff' },
              { val: employeeData.leaveStats.used,      lbl: 'Used',      color: '#b5b5c3' },
            ].map(({ val, lbl, color }) => (
              <div key={lbl} className="stat-box-mini">
                <span className="stat-val" style={{ color }}>{val}</span>
                <span className="stat-lbl">{lbl}</span>
              </div>
            ))}
          </div>

          {/* Leave Breakdown */}
          <div className="profile-breakdown-card" style={{ marginTop: '24px', width: '100%', textAlign: 'left' }}>
            <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#1e293b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
              Leave Type Breakdown
            </h4>
            {employeeData.employmentType === 'probation' && (
              <div style={{ marginBottom: '12px', padding: '8px 12px', backgroundColor: '#e0f2fe', color: '#0369a1', borderRadius: '6px', fontSize: '11px', border: '1px solid #bae6fd' }}>
                <strong>Note:</strong> PL is only applicable to confirmed employees.
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { label: 'Casual Leave (CL)',    stats: employeeData.clStats,  show: true },
                { label: 'Privilege Leave (PL)', stats: employeeData.plStats,  show: employeeData.employmentType !== 'probation' },
                { label: 'Sick Leave (SL)',       stats: employeeData.slStats,  show: true },
              ].filter(x => x.show).map(({ label, stats }) => (
                <div key={label} style={{ backgroundColor: '#f8fafc', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '13px', color: '#334155', marginBottom: '4px' }}>
                    <span>{label}</span>
                    <span style={{ color: '#2563eb' }}>{stats.available} / {stats.total} Left</span>
                  </div>
                  <div style={{ display: 'flex', gap: '12px', fontSize: '11px', color: '#94a3b8' }}>
                    <span>Used: {stats.used}d</span>
                    <span>Pending: {stats.pending}d</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="info-cards">
          <div className="card info-card">
            <h3>Personal Information</h3>
            <div className="info-list">
              <div className="info-item"><label><Mail size={14} /> Email Address</label><span>{employeeData.email}</span></div>
              <div className="info-item"><label><Phone size={14} /> Phone Number</label><span>{employeeData.phone}</span></div>
              <div className="info-item"><label><MapPin size={14} /> Location</label><span>{employeeData.location}</span></div>
              <div className="info-item"><label><User size={14} /> Employment Status</label><span>{employeeData.status}</span></div>
            </div>
          </div>
          <div className="card info-card">
            <h3>Work Information</h3>
            <div className="info-list">
              <div className="info-item"><label><Briefcase size={14} /> Department</label><span>{employeeData.department}</span></div>
              <div className="info-item"><label><Calendar size={14} /> Joining Date</label><span>{employeeData.joinDate}</span></div>
              <div className="info-item"><label><User size={14} /> Reporting Manager</label><span>{employeeData.manager}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
