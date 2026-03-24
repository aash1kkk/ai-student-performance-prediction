import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { USERS } from '../lib/data.js';

export default function LoginScreen() {
  const { setCurrentUser } = useApp();
  const [selectedRole, setSelectedRole] = useState('student');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  function fillCreds(u, p, r) {
    setUsername(u); setPassword(p); setSelectedRole(r); setError('');
  }

  function handleLogin(e) {
    e.preventDefault();
    setError('');
    const user = USERS.find(u =>
      u.username === username.trim() && u.password === password && u.role === selectedRole
    );
    if (!user) { setError('Invalid username or password.'); return; }
    setCurrentUser(user);
  }

  const roles = [
    { id:'student', icon: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>, label:'Student' },
    { id:'teacher', icon: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>, label:'Teacher' },
    { id:'admin',   icon: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>, label:'Admin' },
  ];

  return (
    <div className="login-screen">
      <div className="login-bg-anim"/>
      <div className="login-card glass-card">
        <div className="login-logo">
          <div className="logo-icon">
            <svg viewBox="0 0 40 40" fill="none" width="40" height="40">
              <circle cx="20" cy="20" r="20" fill="url(#l1)"/>
              <path d="M10 28L20 12L30 28H10Z" fill="white" opacity="0.9"/>
              <circle cx="20" cy="22" r="4" fill="white"/>
              <defs><linearGradient id="l1" x1="0" y1="0" x2="40" y2="40">
                <stop offset="0%" stopColor="#6366f1"/>
                <stop offset="100%" stopColor="#8b5cf6"/>
              </linearGradient></defs>
            </svg>
          </div>
          <div>
            <h1 className="login-title">EduAI</h1>
            <p className="login-subtitle">AI Student Performance System</p>
          </div>
        </div>

        <div className="role-selector">
          <p className="role-label">Select Your Role</p>
          <div className="role-tabs">
            {roles.map(r => (
              <button
                key={r.id}
                className={`role-tab${selectedRole === r.id ? ' active' : ''}`}
                onClick={() => setSelectedRole(r.id)}
              >
                {r.icon}{r.label}
              </button>
            ))}
          </div>
        </div>

        <form className="login-form" onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="login-user">Username</label>
            <input
              id="login-user" type="text" className="form-input"
              placeholder="Enter username" autoComplete="username"
              value={username} onChange={e => setUsername(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="login-pass">Password</label>
            <div className="pass-wrap">
              <input
                id="login-pass" type={showPass ? 'text' : 'password'}
                className="form-input" placeholder="Enter password"
                autoComplete="current-password"
                value={password} onChange={e => setPassword(e.target.value)}
              />
              <button type="button" className="pass-toggle" onClick={() => setShowPass(!showPass)}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              </button>
            </div>
          </div>
          {error && <div className="login-error">{error}</div>}
          <button type="submit" className="btn btn-primary btn-full">
            <span>Sign In</span>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </button>
        </form>

        <div className="login-demo-hints">
          <p className="hint-label">Demo Credentials</p>
          <div className="hint-grid">
            <span className="hint-chip" onClick={() => fillCreds('alice','student123','student')}>👩‍🎓 alice / student123</span>
            <span className="hint-chip" onClick={() => fillCreds('mr.smith','teacher123','teacher')}>👨‍🏫 mr.smith / teacher123</span>
            <span className="hint-chip" onClick={() => fillCreds('admin','admin123','admin')}>🛡️ admin / admin123</span>
          </div>
        </div>
      </div>
    </div>
  );
}
