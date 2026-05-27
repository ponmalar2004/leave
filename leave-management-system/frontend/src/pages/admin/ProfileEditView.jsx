import { useRef, useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { profileService } from '../../services/api';
import './ProfileEditView.css';

export default function ProfileEditView() {
  const { fullName, setFullName, profilePic, setProfilePic } = useAuth();
  const fileRef = useRef();

  const [saving,      setSaving]      = useState(false);
  const [msg,         setMsg]         = useState('');
  const [msgType,     setMsgType]     = useState('success');
  const [base64Photo, setBase64Photo] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('profilePhoto');
    if (saved) { setProfilePic(saved); setBase64Photo(saved); }
  }, []);

  const showMsg = (text, type = 'success') => {
    setMsg(text); setMsgType(type);
    setTimeout(() => setMsg(''), 3500);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => { const b64 = reader.result; setProfilePic(b64); setBase64Photo(b64); };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user?.user_id) return showMsg('Session expired. Please log in again.', 'error');
    setSaving(true);
    try {
      await profileService.update(user.user_id, { full_name: fullName, photo_url: base64Photo || null });
      localStorage.setItem('fullName', fullName);
      if (base64Photo) localStorage.setItem('profilePhoto', base64Photo);
      showMsg('Profile saved successfully!');
    } catch (err) {
      showMsg(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRemovePhoto = () => {
    setProfilePic(null); setBase64Photo(null);
    localStorage.removeItem('profilePhoto');
  };

  const sidebarColor = '#1e1b4b';

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-pic">
          {profilePic ? <img src={profilePic} alt="profile" /> : <span className="profile-placeholder">👤</span>}
        </div>
        <div className="profile-actions">
          <button onClick={() => fileRef.current.click()} className="btn-change">Change Photo</button>
          {profilePic && <button onClick={handleRemovePhoto} className="btn-remove">Remove Photo</button>}
        </div>
        <input type="file" ref={fileRef} hidden accept="image/*" onChange={handleFileChange} />
      </div>

      <label className="label-name">Full Name</label>
      <input type="text" placeholder="Name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-name" />

      {msg && (
        <div style={{ padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px', background: msgType === 'success' ? '#dcfce7' : '#fee2e2', color: msgType === 'success' ? '#15803d' : '#b91c1c', border: `1px solid ${msgType === 'success' ? '#bbf7d0' : '#fecaca'}` }}>
          {msg}
        </div>
      )}

      <button onClick={handleSave} disabled={saving} className="btn-save" style={{ background: sidebarColor, opacity: saving ? 0.7 : 1 }}>
        {saving ? 'Saving...' : 'Save Profile'}
      </button>
    </div>
  );
}
