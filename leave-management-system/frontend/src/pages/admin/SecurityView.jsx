import { useState } from 'react';
import { profileService } from '../../services/api';
import './SecurityView.css';

export default function SecurityView() {
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd,     setNewPwd]     = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [loading,    setLoading]    = useState(false);
  const [msg,        setMsg]        = useState('');
  const [msgType,    setMsgType]    = useState('success');

  const showMsg = (text, type = 'success') => {
    setMsg(text); setMsgType(type);
    setTimeout(() => setMsg(''), 4000);
  };

  const handleUpdate = async () => {
    if (!currentPwd || !newPwd || !confirmPwd) return showMsg('All fields are required', 'error');
    if (newPwd !== confirmPwd) return showMsg('New password and confirm password do not match', 'error');
    if (newPwd.length < 6) return showMsg('New password must be at least 6 characters', 'error');

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user?.user_id) return showMsg('Session expired. Please log in again.', 'error');

    setLoading(true);
    try {
      await profileService.updatePassword(user.user_id, { current_password: currentPwd, new_password: newPwd, confirm_password: confirmPwd });
      showMsg('Password updated successfully!');
      setCurrentPwd(''); setNewPwd(''); setConfirmPwd('');
    } catch (err) {
      showMsg(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const sidebarColor = '#1e1b4b';

  return (
    <div className="security-container">
      <h4 className="security-title">Security Credentials</h4>
      {[
        ['Current Password',     currentPwd, setCurrentPwd],
        ['New Password',         newPwd,     setNewPwd],
        ['Confirm New Password', confirmPwd, setConfirmPwd],
      ].map(([label, val, setter]) => (
        <div className="security-field" key={label}>
          <label className="security-label">{label}</label>
          <input type="password" className="security-input" value={val} onChange={(e) => setter(e.target.value)} placeholder="••••••••" />
        </div>
      ))}

      {msg && (
        <div style={{ padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px', background: msgType === 'success' ? '#dcfce7' : '#fee2e2', color: msgType === 'success' ? '#15803d' : '#b91c1c', border: `1px solid ${msgType === 'success' ? '#bbf7d0' : '#fecaca'}` }}>
          {msg}
        </div>
      )}

      <button className="security-button" style={{ background: sidebarColor, opacity: loading ? 0.7 : 1 }} onClick={handleUpdate} disabled={loading}>
        {loading ? 'Updating...' : 'Update Password'}
      </button>
    </div>
  );
}
