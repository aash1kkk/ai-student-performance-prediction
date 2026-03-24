import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import { AIEngine } from '../lib/aiEngine.js';

const STUDENT_NAV = [
  { id:'student-overview',       icon:'📊', label:'Dashboard' },
  { id:'student-predictions',    icon:'🤖', label:'AI Predictions' },
  { id:'student-attendance',     icon:'📅', label:'Attendance' },
  { id:'student-recommendations',icon:'💡', label:'Study Plan' },
  { id:'student-history',        icon:'📈', label:'Grade History' },
];
const TEACHER_NAV = [
  { id:'teacher-overview',  icon:'📊', label:'Class Overview' },
  { id:'teacher-students',  icon:'👥', label:'Students' },
  { id:'teacher-atrisk',    icon:'🚨', label:'At-Risk Students' },
  { id:'teacher-reports',   icon:'📄', label:'Reports' },
  { id:'teacher-upload',    icon:'📁', label:'Upload Data' },
];
const ADMIN_NAV = [
  { id:'admin-overview', icon:'🏫', label:'Institution' },
  { id:'admin-users',    icon:'👤', label:'Users' },
  { id:'admin-config',   icon:'⚙️', label:'Configuration' },
  { id:'admin-audit',    icon:'📋', label:'Audit Log' },
];

export default function Sidebar({ currentPage, onNavigate, collapsed, onToggle }) {
  const { currentUser, logout, systemConfig, students, auditLog } = useApp();
  if (!currentUser) return null;

  const navItems = currentUser.role === 'student' ? STUDENT_NAV
                 : currentUser.role === 'teacher' ? TEACHER_NAV : ADMIN_NAV;

  let notifCount = 0;
  if (currentUser.role === 'student') {
    const student = students.find(s => s.id === currentUser.id);
    if (student) {
      const alerts = AIEngine.generateAlerts(student, systemConfig);
      notifCount = alerts.filter(a => a.type === 'danger' || a.type === 'warning').length;
    }
  } else if (currentUser.role === 'teacher') {
    notifCount = students.filter(s => AIEngine.classifyRisk(s, systemConfig) === 'At-Risk').length;
  } else {
    notifCount = auditLog.length > 0 ? 3 : 0;
  }

  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <svg viewBox="0 0 40 40" fill="none" width="32" height="32">
            <circle cx="20" cy="20" r="20" fill="url(#g2)"/>
            <path d="M10 28L20 12L30 28H10Z" fill="white" opacity="0.9"/>
            <circle cx="20" cy="22" r="4" fill="white"/>
            <defs><linearGradient id="g2" x1="0" y1="0" x2="40" y2="40">
              <stop offset="0%" stopColor="#6366f1"/>
              <stop offset="100%" stopColor="#8b5cf6"/>
            </linearGradient></defs>
          </svg>
          <span className="sidebar-brand">EduAI</span>
        </div>
        <button className="sidebar-toggle" onClick={onToggle} aria-label="Toggle sidebar">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12h18M3 6h18M3 18h18"/>
          </svg>
        </button>
      </div>

      <div className="sidebar-user">
        <div className="user-avatar">{currentUser.name.charAt(0).toUpperCase()}</div>
        <div className="user-info">
          <span className="user-name">{currentUser.name}</span>
          <span className="user-role-badge">{currentUser.role}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {navItems.map(item => (
          <button
            key={item.id}
            className={`nav-item${currentPage === item.id ? ' active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span style={{fontSize:'16px',flexShrink:0}}>{item.icon}</span>
            <span className="nav-link-text">{item.label}</span>
          </button>
        ))}
      </nav>

      <button className="sidebar-logout" onClick={logout}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
        </svg>
        <span>Logout</span>
      </button>
    </aside>
  );
}
