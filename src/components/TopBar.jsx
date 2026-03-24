import React from 'react';
import { AIEngine } from '../lib/aiEngine.js';
import { useApp } from '../context/AppContext.jsx';

export default function TopBar({ title }) {
  const { currentUser, systemConfig, students, auditLog } = useApp();

  let notifCount = 0;
  if (currentUser?.role === 'student') {
    const student = students.find(s => s.id === currentUser.id);
    if (student) {
      const alerts = AIEngine.generateAlerts(student, systemConfig);
      notifCount = alerts.filter(a => a.type === 'danger' || a.type === 'warning').length;
    }
  } else if (currentUser?.role === 'teacher') {
    notifCount = students.filter(s => AIEngine.classifyRisk(s, systemConfig) === 'At-Risk').length;
  } else {
    notifCount = auditLog.length > 0 ? 3 : 0;
  }

  const dateStr = new Date().toLocaleDateString('en-IN', {
    weekday:'short', day:'numeric', month:'short', year:'numeric'
  });

  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <h2 className="page-title">{title}</h2>
      </div>
      <div className="top-bar-right">
        <div className="notification-bell" title="Alerts">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/>
          </svg>
          {notifCount > 0 && (
            <span className="notif-badge">{notifCount}</span>
          )}
        </div>
        <div className="top-date">{dateStr}</div>
      </div>
    </header>
  );
}
