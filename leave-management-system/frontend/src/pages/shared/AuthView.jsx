import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import './AuthView.css';

export default function AuthView() {
  const { login } = useAuth();
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');

  const colors = {
    sidebar: '#1e1b4b',
    active:  '#6366f1',
  };

  const onSubmit = async () => {
    setError('');
    const result = await login(identity, password);
    if (result?.error) setError(result.error);
  };

  return (
    <div className="auth-container">
      <div className="auth-left" style={{ background: colors.sidebar }}>
        <div className="auth-circle"></div>
        <div className="auth-left-content">
          <div className="logo-box">🏥</div>
          <h1 className="company-title">Avanteec Medical Systems Pvt. Ltd.</h1>
          <h3 className="company-subtitle">Enterprise Resource & Leave System</h3>
          <p className="company-description">
            Optimize resource mapping infrastructure, track administrative
            attendance approvals, and securely calibrate operations metrics
            within our corporate medical environment.
          </p>
        </div>
      </div>

      <div className="auth-right">
        <div className="login-card">
          <div className="auth-tabs">
            <span className="active-tab" style={{ borderBottom: `2px solid ${colors.active}`, color: colors.sidebar }}>
              Sign In
            </span>
          </div>

          <div>
            <div className="input-group">
              <label>CORPORATE EMAIL OR USERNAME</label>
              <input
                type="text"
                placeholder="Username or email..."
                value={identity}
                onChange={(e) => setIdentity(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label>PASSWORD</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && onSubmit()}
              />
            </div>

            {error && (
              <div className="error-message" style={{ color: '#ef4444', fontSize: '13px', marginBottom: '12px' }}>
                {error}
              </div>
            )}

            <button
              type="button"
              className="login-btn"
              style={{ background: colors.sidebar }}
              onClick={onSubmit}
            >
              Access System
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
